import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import { afterEach, describe, expect, it } from 'vitest';
import {
  generateTotpToken,
  isCronSecretValid,
  isPrivilegedRole,
  issueServerToken,
  registerAuthRoutes,
  requireGovernanceRoles,
  verifyGovernancePinOnServer,
  verifyServerToken,
  verifyTotpWindow,
} from '../../../server/governanceAuth';
import { extractTrustedClientIp, resolveTrustProxyConfig } from '../../../server/rateLimiter';

describe('server/governanceAuth — HMAC-SHA256, MFA & Fail-Closed Security', () => {
  const originalCronSecret = process.env.CRON_SECRET;
  const originalAdminPin = process.env.GOVERNANCE_ADMIN_PIN;
  const originalTotpSecret = process.env.GOVERNANCE_ADMIN_MFA_SECRET;
  const originalTrustProxy = process.env.TRUST_PROXY;

  afterEach(() => {
    if (originalCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalCronSecret;

    if (originalAdminPin === undefined) delete process.env.GOVERNANCE_ADMIN_PIN;
    else process.env.GOVERNANCE_ADMIN_PIN = originalAdminPin;

    if (originalTotpSecret === undefined) delete process.env.GOVERNANCE_ADMIN_MFA_SECRET;
    else process.env.GOVERNANCE_ADMIN_MFA_SECRET = originalTotpSecret;

    if (originalTrustProxy === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = originalTrustProxy;
  });

  it('issues and verifies server-signed HMAC tokens with exact role and recipientId binding', () => {
    const { token, expiresAt } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-ops',
      recipientId: 'adm-1',
      mfaVerified: true,
    });
    expect(token.startsWith('SOV-HMAC-v1.')).toBe(true);
    expect(expiresAt).toBeGreaterThan(Date.now());

    const verified = verifyServerToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.role).toBe('ADMIN');
    expect(verified?.recipientId).toBe('adm-1');
    expect(verified?.mfaVerified).toBe(true);
  });

  it('rejects client-forged GOV-* prefixes, tampered signatures, and expired tokens', () => {
    expect(verifyServerToken('GOV-ADMIN-123456')).toBeNull();
    expect(verifyServerToken('GOV-AUDITOR-999')).toBeNull();
    expect(verifyServerToken('')).toBeNull();
    expect(verifyServerToken(null)).toBeNull();

    const { token } = issueServerToken({ role: 'AUDITOR' });
    const tampered = `${token.slice(0, -4)}XXXX`;
    expect(verifyServerToken(tampered)).toBeNull();

    const expired = issueServerToken({ role: 'ADMIN', ttlMs: -1000 });
    expect(verifyServerToken(expired.token)).toBeNull();
  });

  it('validates governance PINs server-side and rejects empty or wrong PINs', () => {
    process.env.GOVERNANCE_ADMIN_PIN = '9090';
    expect(verifyGovernancePinOnServer('ADMIN', '9090')).toBe(true);
    expect(verifyGovernancePinOnServer('ADMIN', '2026')).toBe(false);
    expect(verifyGovernancePinOnServer('ADMIN', '')).toBe(false);
    expect(verifyGovernancePinOnServer('SUPPORTER', '9090')).toBe(false);
    expect(isPrivilegedRole('ADMIN')).toBe(true);
    expect(isPrivilegedRole('AUDITOR')).toBe(true);
    expect(isPrivilegedRole('PUBLISHER')).toBe(false);
  });

  it('validates RFC 6238 TOTP codes for configured secrets', () => {
    const secret = 'JBSWY3DPEHPK3PXP';
    const now = Date.now();
    const validCode = generateTotpToken(secret, now);
    expect(validCode).toMatch(/^\d{6}$/);
    expect(verifyTotpWindow(secret, validCode, now)).toBe(true);
    expect(verifyTotpWindow(secret, '000000', now)).toBe(false);
  });

  it('enforces 2-step MFA challenge/verify for ADMIN and AUDITOR and rejects unverified tokens', async () => {
    process.env.GOVERNANCE_ADMIN_PIN = '2026';
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app);
    app.get('/api/test/protected', requireGovernanceRoles(['ADMIN', 'AUDITOR']), (_req, res) => {
      res.json({ ok: true });
    });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;

      // Step 1 for AUDITOR without mfaCode must prompt MFA_REQUIRED
      const step1 = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: 'AUDITOR', pin: '2026' }),
      });
      expect(step1.status).toBe(200);
      const step1Data = await step1.json();
      expect(step1Data.status).toBe('MFA_REQUIRED');
      expect(step1Data.challengeId).toBeTruthy();
      expect(step1Data.devOtpPreview).toMatch(/^\d{6}$/);

      // Wrong MFA code must fail
      const wrongStep = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'AUDITOR',
          pin: '2026',
          challengeId: step1Data.challengeId,
          mfaCode: '999999',
        }),
      });
      expect(wrongStep.status).toBe(401);

      // Valid MFA code succeeds and grants access
      const step2 = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'AUDITOR',
          pin: '2026',
          challengeId: step1Data.challengeId,
          mfaCode: step1Data.devOtpPreview,
        }),
      });
      expect(step2.status).toBe(200);
      const step2Data = await step2.json();
      expect(step2Data.mfaVerified).toBe(true);

      const okRes = await fetch(`${baseUrl}/api/test/protected`, {
        headers: { Authorization: `Bearer ${step2Data.token}` },
      });
      expect(okRes.status).toBe(200);

      // Token without mfaVerified is rejected by requireGovernanceRoles
      const noMfa = issueServerToken({ role: 'AUDITOR', mfaVerified: false });
      const blockedRes = await fetch(`${baseUrl}/api/test/protected`, {
        headers: { Authorization: `Bearer ${noMfa.token}` },
      });
      expect(blockedRes.status).toBe(403);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('fails closed for CRON_SECRET when unset and validates exact secret when set', () => {
    delete process.env.CRON_SECRET;
    expect(isCronSecretValid('anything')).toBe(false);
    expect(isCronSecretValid('')).toBe(false);
    expect(isCronSecretValid(null)).toBe(false);

    process.env.CRON_SECRET = 'super-secret-cron-key';
    expect(isCronSecretValid('super-secret-cron-key')).toBe(true);
    expect(isCronSecretValid('wrong-secret')).toBe(false);
    expect(isCronSecretValid(null)).toBe(false);
  });

  it('enforces scrypt Content Supporter register/login, mandatory covenant, duplicate guard, and blocks passwordless session escalation', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-cs-auth-'));
    const csAccountsFilePath = path.join(tmpDir, 'cs_accounts.json');
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app, { csAccountsFilePath });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;

      // Missing covenant -> 400
      const noCov = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'register',
          name: 'ليلى',
          email: 'layla@noor-alamani.org',
          password: 'Password!2026',
          covenantAccepted: false,
        }),
      });
      expect(noCov.status).toBe(400);
      expect((await noCov.json()).error).toBe('COVENANT_REQUIRED');

      // Valid register -> 201 PENDING_EMAIL_VERIFICATION (no active token before email verification)
      const regOk = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'register',
          name: 'ليلى',
          email: 'layla@noor-alamani.org',
          password: 'Password!2026',
          covenantAccepted: true,
        }),
      });
      expect(regOk.status).toBe(201);
      const regData = await regOk.json();
      expect(regData.verificationRequired).toBe(true);
      expect(regData.status).toBe('PENDING_EMAIL_VERIFICATION');
      expect(regData.token).toBeUndefined();
      expect(regData.devPreview?.code).toMatch(/^\d{6}$/);

      // Verify password stored as scrypt hash (never plaintext)
      const persistedRaw = fs.readFileSync(csAccountsFilePath, 'utf-8');
      expect(persistedRaw).not.toContain('Password!2026');
      expect(persistedRaw).toContain('passwordHash');

      // Login BEFORE email verification must be blocked with 403 EMAIL_NOT_VERIFIED
      const unverifiedLogin = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'login',
          email: 'layla@noor-alamani.org',
          password: 'Password!2026',
        }),
      });
      expect(unverifiedLogin.status).toBe(403);
      expect((await unverifiedLogin.json()).error).toBe('EMAIL_NOT_VERIFIED');

      // Verify email using 6-digit OTP -> activates account & issues HMAC token
      const verifyOk = await fetch(`${baseUrl}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'layla@noor-alamani.org',
          code: regData.devPreview.code,
        }),
      });
      expect(verifyOk.status).toBe(200);
      const verifyData = await verifyOk.json();
      expect(verifyData.token.startsWith('SOV-HMAC-v1.')).toBe(true);
      expect(verifyData.profile.emailVerified).toBe(true);

      // Duplicate register -> 409
      const dupRes = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'register',
          name: 'ليلى',
          email: 'layla@noor-alamani.org',
          password: 'Password!2026',
          covenantAccepted: true,
        }),
      });
      expect(dupRes.status).toBe(409);
      expect((await dupRes.json()).error).toBe('ACCOUNT_ALREADY_EXISTS');

      // Wrong password login -> 401
      const badLogin = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'login',
          email: 'layla@noor-alamani.org',
          password: 'wrong-password',
        }),
      });
      expect(badLogin.status).toBe(401);

      // Valid login -> 200
      const okLogin = await fetch(`${baseUrl}/api/content-supporter/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'login',
          email: 'layla@noor-alamani.org',
          password: 'Password!2026',
        }),
      });
      expect(okLogin.status).toBe(200);
      expect((await okLogin.json()).token.startsWith('SOV-HMAC-v1.')).toBe(true);

      // Passwordless /api/governance/session blocked for arbitrary AND sandbox IDs unless ALLOW_DEV_BYPASS=true (non-prod only)
      const prevBypass = process.env.ALLOW_DEV_BYPASS;
      const prevNodeEnv = process.env.NODE_ENV;
      const prevVitest = process.env.VITEST;
      const prevAdminPin = process.env.GOVERNANCE_ADMIN_PIN;
      try {
        delete process.env.ALLOW_DEV_BYPASS;

        const bypassAttempt = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'CONTENT_SUPPORTER', recipientId: 'victim-cs-id' }),
        });
        expect(bypassAttempt.status).toBe(401);

        const csDevWithoutFlag = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'CONTENT_SUPPORTER', recipientId: 'cs-owner-dev' }),
        });
        expect(csDevWithoutFlag.status).toBe(401);

        const spDevWithoutFlag = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'CELEBRITY', recipientId: 'sp-owner-dev' }),
        });
        expect(spDevWithoutFlag.status).toBe(401);

        // Explicit ALLOW_DEV_BYPASS=true works only in non-production
        process.env.ALLOW_DEV_BYPASS = 'true';
        const devOwnerAllowed = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'CONTENT_SUPPORTER', recipientId: 'cs-owner-dev' }),
        });
        expect(devOwnerAllowed.status).toBe(200);

        // Production ALWAYS blocks dev bypass even if ALLOW_DEV_BYPASS=true
        process.env.NODE_ENV = 'production';
        const devOwnerBlockedInProd = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role: 'CONTENT_SUPPORTER', recipientId: 'cs-owner-dev' }),
        });
        expect(devOwnerBlockedInProd.status).toBe(401);
      } finally {
        if (prevBypass === undefined) delete process.env.ALLOW_DEV_BYPASS;
        else process.env.ALLOW_DEV_BYPASS = prevBypass;
        if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = prevNodeEnv;
        if (prevVitest === undefined) delete process.env.VITEST;
        else process.env.VITEST = prevVitest;
        if (prevAdminPin === undefined) delete process.env.GOVERNANCE_ADMIN_PIN;
        else process.env.GOVERNANCE_ADMIN_PIN = prevAdminPin;
      }
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('strips hardcoded fallback PIN (2026) and devOtpPreview outside test runtime (development & production)', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevVitest = process.env.VITEST;
    const prevAdminPin = process.env.GOVERNANCE_ADMIN_PIN;
    const prevTrustProxy = process.env.TRUST_PROXY;

    const app = express();
    app.use(express.json());
    registerAuthRoutes(app);

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;

      process.env.TRUST_PROXY = 'true';
      process.env.NODE_ENV = 'development';
      delete process.env.VITEST;
      delete process.env.GOVERNANCE_ADMIN_PIN;

      const devPinRejected = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '10.77.77.1',
        },
        body: JSON.stringify({ role: 'ADMIN', pin: '2026' }),
      });
      expect(devPinRejected.status).toBe(503);

      process.env.GOVERNANCE_ADMIN_PIN = 'Strong-Pin-9942';
      const devMfaChallenge = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '10.77.77.1',
        },
        body: JSON.stringify({ role: 'ADMIN', pin: 'Strong-Pin-9942' }),
      });
      expect(devMfaChallenge.status).toBe(200);
      const devMfaJson = await devMfaChallenge.json();
      expect(devMfaJson.status).toBe('MFA_REQUIRED');
      expect(devMfaJson.devOtpPreview).toBeUndefined();
    } finally {
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
      if (prevVitest === undefined) delete process.env.VITEST;
      else process.env.VITEST = prevVitest;
      if (prevAdminPin === undefined) delete process.env.GOVERNANCE_ADMIN_PIN;
      else process.env.GOVERNANCE_ADMIN_PIN = prevAdminPin;
      if (prevTrustProxy === undefined) delete process.env.TRUST_PROXY;
      else process.env.TRUST_PROXY = prevTrustProxy;
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('supports unified SSOT /api/auth/* flow: link verification, resend cooldown, anti-enumeration forgot-password, single-use reset & session revocation', async () => {
    process.env.TRUST_PROXY = 'true';
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-unified-auth-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const dispatchedEmails: Array<{ to: string; kind: string; code: string; actionUrl: string }> = [];
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app, {
      identityAccountsFilePath,
      customMailSender: async (payload) => {
        dispatchedEmails.push({
          to: payload.to,
          kind: payload.kind,
          code: payload.code,
          actionUrl: payload.actionUrl,
        });
      },
    });
    app.get('/api/test/publisher-protected', requireGovernanceRoles(['PUBLISHER']), (_req, res) => {
      res.json({ ok: true });
    });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;
      const testHeaders = {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.88.88.1',
      };

      // Reject common weak passwords per NIST SP 800-63B
      const commonPwdRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          name: 'مبادرة الأمل',
          email: 'pub@noor-alamani.org',
          password: 'password',
          covenantAccepted: true,
        }),
      });
      expect(commonPwdRes.status).toBe(400);
      expect((await commonPwdRes.json()).error).toBe('COMMON_PASSWORD');

      // Register PUBLISHER -> SMTP hides devPreview in response
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          name: 'مبادرة الأمل',
          email: 'pub@noor-alamani.org',
          password: 'StrongPub!2026',
          covenantAccepted: true,
        }),
      });
      expect(regRes.status).toBe(201);
      const regJson = await regRes.json();
      expect(regJson.deliveryChannel).toBe('SMTP');
      expect(regJson.devPreview).toBeUndefined();
      expect(dispatchedEmails).toHaveLength(1);

      // Immediate resend hits 60s cooldown
      const resendCooldownRes = await fetch(`${baseUrl}/api/auth/resend-verification`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({ role: 'PUBLISHER', email: 'pub@noor-alamani.org' }),
      });
      expect(resendCooldownRes.status).toBe(429);
      expect((await resendCooldownRes.json()).error).toBe('RESEND_COOLDOWN');

      // Verify using single-use link token from email URL
      const verifyUrl = new URL(dispatchedEmails[0].actionUrl);
      const linkToken = verifyUrl.searchParams.get('token');
      expect(linkToken).toBeTruthy();

      const verifyRes = await fetch(`${baseUrl}/api/auth/verify-email`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({ token: linkToken }),
      });
      expect(verifyRes.status).toBe(200);
      const verifiedSession = await verifyRes.json();
      const oldToken = verifiedSession.token;
      expect(oldToken).toBeTruthy();

      // Reusing same verification token fails
      const reuseVerify = await fetch(`${baseUrl}/api/auth/verify-email`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({ token: linkToken }),
      });
      expect(reuseVerify.status).toBe(400);

      // Anti-enumeration: unknown email returns 200 RESET_DISPATCHED without sending mail
      const unknownForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({ role: 'PUBLISHER', email: 'unknown@noor-alamani.org' }),
      });
      expect(unknownForgot.status).toBe(200);
      expect((await unknownForgot.json()).status).toBe('RESET_DISPATCHED');
      expect(dispatchedEmails).toHaveLength(1);

      // Real forgot password sends email
      const realForgot = await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({ role: 'PUBLISHER', email: 'pub@noor-alamani.org' }),
      });
      expect(realForgot.status).toBe(200);
      expect(dispatchedEmails).toHaveLength(2);
      expect(dispatchedEmails[1].kind).toBe('PASSWORD_RESET');

      // Complete password reset using 6-digit OTP
      const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          email: 'pub@noor-alamani.org',
          code: dispatchedEmails[1].code,
          newPassword: 'UpdatedPub!2027',
        }),
      });
      expect(resetRes.status).toBe(200);
      expect((await resetRes.json()).status).toBe('PASSWORD_RESET_SUCCESS');

      // Single-use: repeating same reset OTP fails
      const replayReset = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          email: 'pub@noor-alamani.org',
          code: dispatchedEmails[1].code,
          newPassword: 'AnotherPwd!2027',
        }),
      });
      expect(replayReset.status).toBe(410);

      // Token issued before password reset must be revoked!
      const revokedRes = await fetch(`${baseUrl}/api/test/publisher-protected`, {
        headers: { Authorization: `Bearer ${oldToken}` },
      });
      expect(revokedRes.status).toBe(401);
      expect((await revokedRes.json()).error).toBe('SESSION_REVOKED_BY_PASSWORD_RESET');

      // Old password fails, new password succeeds
      const oldPwdLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          email: 'pub@noor-alamani.org',
          password: 'StrongPub!2026',
        }),
      });
      expect(oldPwdLogin.status).toBe(401);

      const newPwdLogin = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: testHeaders,
        body: JSON.stringify({
          role: 'PUBLISHER',
          email: 'pub@noor-alamani.org',
          password: 'UpdatedPub!2027',
        }),
      });
      expect(newPwdLogin.status).toBe(200);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('enforces NIST password rules, 5-attempt login lockout, no-store headers, logout token revocation, and MFA rate limiting', async () => {
    process.env.TRUST_PROXY = 'true';
    process.env.GOVERNANCE_ADMIN_PIN = '2026';
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-auth-hardening-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const dispatchedEmails: Array<{ to: string; kind: string; code: string }> = [];
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app, {
      identityAccountsFilePath,
      customMailSender: async (payload) => {
        dispatchedEmails.push({ to: payload.to, kind: payload.kind, code: payload.code });
      },
    });
    app.get('/api/test/cs-protected', requireGovernanceRoles(['CONTENT_SUPPORTER']), (_req, res) => {
      res.json({ ok: true });
    });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;
      const regHeaders = {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.88.88.2',
      };

      // 1. Weak & blocked passwords rejected (repeated chars, email local part, digits-only, common)
      for (const [weakPwd, expectedErr] of [
        ['aaaaaa11', 'WEAK_PASSWORD'],
        ['khalid2026!', 'WEAK_PASSWORD'],
        ['98765432', 'WEAK_PASSWORD'],
        ['123456789', 'COMMON_PASSWORD'],
      ] as const) {
        const weakRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: regHeaders,
          body: JSON.stringify({
            role: 'CONTENT_SUPPORTER',
            name: 'خالد',
            email: 'khalid@noor-alamani.org',
            password: weakPwd,
            covenantAccepted: true,
          }),
        });
        expect(weakRes.status).toBe(400);
        expect((await weakRes.json()).error).toBe(expectedErr);
        expect(weakRes.headers.get('cache-control')).toContain('no-store');
      }

      // 2. Register & verify strong account
      const strongReg = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: regHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          name: 'خالد',
          email: 'khalid@noor-alamani.org',
          password: 'Sovereign!2026',
          covenantAccepted: true,
        }),
      });
      expect(strongReg.status).toBe(201);
      expect(dispatchedEmails).toHaveLength(1);

      const verifyRes = await fetch(`${baseUrl}/api/auth/verify-email`, {
        method: 'POST',
        headers: regHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'khalid@noor-alamani.org',
          code: dispatchedEmails[0].code,
        }),
      });
      expect(verifyRes.status).toBe(200);
      const { token } = await verifyRes.json();
      expect(token.startsWith('SOV-HMAC-v1.')).toBe(true);

      // 3. Logout revokes Bearer token immediately
      const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
        method: 'POST',
        headers: {
          ...regHeaders,
          Authorization: `Bearer ${token}`,
        },
      });
      expect(logoutRes.status).toBe(200);
      expect(logoutRes.headers.get('cache-control')).toContain('no-store');

      const verifySessionAfterLogout = await fetch(`${baseUrl}/api/governance/session/verify`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(verifySessionAfterLogout.status).toBe(401);
      expect((await verifySessionAfterLogout.json()).error).toBe('SESSION_REVOKED');

      const protectedAfterLogout = await fetch(`${baseUrl}/api/test/cs-protected`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      expect(protectedAfterLogout.status).toBe(401);
      expect((await protectedAfterLogout.json()).error).toBe('SESSION_REVOKED');

      // 4. 5 failed password attempts trigger ACCOUNT_LOCKED on 6th
      const lockHeaders = {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.88.88.3',
      };
      for (let attempt = 1; attempt <= 5; attempt += 1) {
        const failRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: lockHeaders,
          body: JSON.stringify({
            role: 'CONTENT_SUPPORTER',
            email: 'khalid@noor-alamani.org',
            password: 'WrongPassword!99',
          }),
        });
        expect(failRes.status).toBe(attempt < 5 ? 401 : 429);
      }

      const lockedRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: lockHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'khalid@noor-alamani.org',
          password: 'Sovereign!2026',
        }),
      });
      expect(lockedRes.status).toBe(429);
      const lockedData = await lockedRes.json();
      expect(lockedData.error).toBe('ACCOUNT_LOCKED');
      expect(lockedData.retryAfterSeconds).toBeGreaterThan(0);

      // 5. Resetting password clears lockout
      await fetch(`${baseUrl}/api/auth/forgot-password`, {
        method: 'POST',
        headers: lockHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'khalid@noor-alamani.org',
        }),
      });
      const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
        method: 'POST',
        headers: lockHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'khalid@noor-alamani.org',
          code: dispatchedEmails[dispatchedEmails.length - 1].code,
          newPassword: 'UnlockedPass!2027',
        }),
      });
      expect(resetRes.status).toBe(200);

      const loginAfterReset = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: lockHeaders,
        body: JSON.stringify({
          role: 'CONTENT_SUPPORTER',
          email: 'khalid@noor-alamani.org',
          password: 'UnlockedPass!2027',
        }),
      });
      expect(loginAfterReset.status).toBe(200);

      // 6. Rate limiter protects /api/governance/mfa/challenge
      const rateLimitHeaders = {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '10.88.88.4',
      };
      let got429 = false;
      for (let i = 0; i < 18; i += 1) {
        const res = await fetch(`${baseUrl}/api/governance/mfa/challenge`, {
          method: 'POST',
          headers: rateLimitHeaders,
          body: JSON.stringify({ role: 'AUDITOR', pin: '2026' }),
        });
        if (res.status === 429) {
          got429 = true;
          break;
        }
      }
      expect(got429).toBe(true);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('ignores X-Forwarded-For spoofing in rate limiter when TRUST_PROXY is unset', async () => {
    delete process.env.TRUST_PROXY;
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-xff-guard-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app, { identityAccountsFilePath });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;

      // Rotate spoofed X-Forwarded-For every request; limiter should still throttle socket IP
      let hit429 = false;
      for (let i = 1; i <= 20; i += 1) {
        const res = await fetch(`${baseUrl}/api/auth/forgot-password`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Forwarded-For': `198.51.100.${i}`,
          },
          body: JSON.stringify({ role: 'SUPPORTER', email: `xff-test-${i}@noor-alamani.org` }),
        });
        if (res.status === 429) {
          hit429 = true;
          break;
        }
      }
      expect(hit429).toBe(true);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('enforces per-role governance PIN lockout, MFA attempt lockout, and anti-enumeration unknown-email login lockout', async () => {
    process.env.TRUST_PROXY = 'true';
    process.env.GOVERNANCE_ADMIN_PIN = '2026';
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-lockout-matrix-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const app = express();
    app.use(express.json());
    registerAuthRoutes(app, { identityAccountsFilePath });

    const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;

      // 1) 5 wrong ADMIN PIN attempts -> GOVERNANCE_PIN_LOCKED even with correct PIN on 6th
      for (let i = 1; i <= 5; i += 1) {
        const res = await fetch(`${baseUrl}/api/governance/mfa/challenge`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.99.1.${i}` },
          body: JSON.stringify({ role: 'ADMIN', pin: '0000' }),
        });
        expect(res.status).toBe(i < 5 ? 401 : 429);
      }
      const blockedAdmin = await fetch(`${baseUrl}/api/governance/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.1.99' },
        body: JSON.stringify({ role: 'ADMIN', pin: '2026' }),
      });
      expect(blockedAdmin.status).toBe(429);
      expect((await blockedAdmin.json()).error).toBe('GOVERNANCE_PIN_LOCKED');

      // 2) AUDITOR MFA challenge works independently; 5 wrong MFA OTPs -> MFA_LOCKED
      const audCh = await fetch(`${baseUrl}/api/governance/mfa/challenge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.2.1' },
        body: JSON.stringify({ role: 'AUDITOR', pin: '2026' }),
      });
      expect(audCh.status).toBe(200);
      const { challengeId } = await audCh.json();

      for (let i = 1; i <= 5; i += 1) {
        const res = await fetch(`${baseUrl}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.99.2.${i + 1}` },
          body: JSON.stringify({ role: 'AUDITOR', pin: '2026', challengeId, mfaCode: '000000' }),
        });
        expect(res.status).toBe(i < 5 ? 401 : 429);
        if (i === 5) {
          expect((await res.json()).error).toBe('MFA_LOCKED');
        }
      }

      // 3) Unknown email login increments failure counter & locks on 5th attempt (anti-enumeration)
      for (let i = 1; i <= 5; i += 1) {
        const res = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.99.3.${i}` },
          body: JSON.stringify({
            role: 'SUPPORTER',
            email: 'nonexistent@noor-alamani.org',
            password: 'WrongPassword!12',
          }),
        });
        expect(res.status).toBe(i < 5 ? 401 : 429);
        if (i === 5) {
          expect((await res.json()).error).toBe('ACCOUNT_LOCKED');
        }
      }
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('allows re-registration of unverified email only after verification code expiry and persists state/revocations across restart', async () => {
    process.env.TRUST_PROXY = 'true';
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-persist-restart-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const stateFilePath = `${identityAccountsFilePath}.state.json`;
    const revokedTokensFilePath = `${identityAccountsFilePath}.revoked.json`;

    const app1 = express();
    app1.use(express.json());
    registerAuthRoutes(app1, { identityAccountsFilePath, revokedTokensFilePath });

    const server1 = await new Promise<ReturnType<typeof app1.listen>>((resolve) => {
      const s = app1.listen(0, '127.0.0.1', () => resolve(s));
    });

    let activeToken = '';
    try {
      const port1 = (server1.address() as { port: number }).port;
      const base1 = `http://127.0.0.1:${port1}`;

      // Register unverified account
      const reg1 = await fetch(`${base1}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.1.1' },
        body: JSON.stringify({
          role: 'SUPPORTER',
          name: 'عمر الداعم',
          email: 'omar@noor-alamani.org',
          password: 'FirstPass!2026',
          covenantAccepted: true,
        }),
      });
      expect(reg1.status).toBe(201);

      // Re-registering while verification code is still active -> 409
      const dupActive = await fetch(`${base1}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.1.2' },
        body: JSON.stringify({
          role: 'SUPPORTER',
          name: 'عمر الداعم',
          email: 'omar@noor-alamani.org',
          password: 'SecondPass!2026',
          covenantAccepted: true,
        }),
      });
      expect(dupActive.status).toBe(409);

      // Register second verified account & log it out to persist revocation
      const reg2 = await fetch(`${base1}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.1.3' },
        body: JSON.stringify({
          role: 'PUBLISHER',
          name: 'قناة الوفاء',
          email: 'wafaa@noor-alamani.org',
          password: 'PubPass!2026',
          covenantAccepted: true,
        }),
      });
      const reg2Data = await reg2.json();
      const verify2 = await fetch(`${base1}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.1.4' },
        body: JSON.stringify({
          role: 'PUBLISHER',
          email: 'wafaa@noor-alamani.org',
          code: reg2Data.devPreview.code,
        }),
      });
      activeToken = (await verify2.json()).token;

      const logout2 = await fetch(`${base1}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '10.77.1.5',
          Authorization: `Bearer ${activeToken}`,
        },
      });
      expect(logout2.status).toBe(200);
    } finally {
      await new Promise<void>((resolve) => server1.close(() => resolve()));
    }

    // Expire omar's codeExpiresAt in persisted state file before server restart
    const persistedState = JSON.parse(fs.readFileSync(stateFilePath, 'utf-8'));
    for (const ch of Object.values(persistedState.challenges) as Array<{ email: string; codeExpiresAt: number }>) {
      if (ch.email === 'omar@noor-alamani.org') {
        ch.codeExpiresAt = Date.now() - 1000;
      }
    }
    fs.writeFileSync(stateFilePath, JSON.stringify(persistedState, null, 2), 'utf-8');

    // Simulate restart on same disk files
    const app2 = express();
    app2.use(express.json());
    registerAuthRoutes(app2, { identityAccountsFilePath, revokedTokensFilePath });
    const server2 = await new Promise<ReturnType<typeof app2.listen>>((resolve) => {
      const s = app2.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const port2 = (server2.address() as { port: number }).port;
      const base2 = `http://127.0.0.1:${port2}`;

      // Revoked token from before restart remains rejected
      const verifyRevoked = await fetch(`${base2}/api/governance/session/verify`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      expect(verifyRevoked.status).toBe(401);
      expect((await verifyRevoked.json()).error).toBe('SESSION_REVOKED');

      // Re-registering unverified omar after OTP expiry succeeds (201)
      const regRetry = await fetch(`${base2}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.2.1' },
        body: JSON.stringify({
          role: 'SUPPORTER',
          name: 'عمر المحدث',
          email: 'omar@noor-alamani.org',
          password: 'NewStrong!2026',
          covenantAccepted: true,
        }),
      });
      expect(regRetry.status).toBe(201);

      // Canonical email alias (+tag and Gmail dot) must be rejected as ACCOUNT_ALREADY_EXISTS
      const baseReg = await fetch(`${base2}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.2.2' },
        body: JSON.stringify({
          role: 'PUBLISHER',
          name: 'ناشر أصلي',
          email: 'field.creator@gmail.com',
          password: 'NewStrong!2026',
          covenantAccepted: true,
        }),
      });
      expect(baseReg.status).toBe(201);
      const baseRegJson = await baseReg.json();

      // Verify account so it is permanently active
      await fetch(`${base2}/api/auth/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.2.2' },
        body: JSON.stringify({ role: 'PUBLISHER', email: 'field.creator@gmail.com', code: baseRegJson.devPreview?.code }),
      });

      const aliasReg = await fetch(`${base2}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.77.2.3' },
        body: JSON.stringify({
          role: 'PUBLISHER',
          name: 'ناشر مستعار',
          email: 'fieldcreator+ch2@googlemail.com',
          password: 'NewStrong!2026',
          covenantAccepted: true,
        }),
      });
      expect(aliasReg.status).toBe(409);
      expect((await aliasReg.json()).error).toBe('ACCOUNT_ALREADY_EXISTS');
    } finally {
      await new Promise<void>((resolve) => server2.close(() => resolve()));
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('dispatches governance MFA OTP via email when configured, persists MFA challenges across restarts, and fails closed in production when unconfigured', async () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevVitest = process.env.VITEST;
    const prevSessionSecret = process.env.GOVERNANCE_SESSION_SECRET;
    const prevCronSecret = process.env.CRON_SECRET;
    const prevAdminPin = process.env.GOVERNANCE_ADMIN_PIN;
    const prevAdminEmail = process.env.GOVERNANCE_ADMIN_EMAIL;
    const prevTotpSecret = process.env.GOVERNANCE_ADMIN_MFA_SECRET;
    const prevStaticCode = process.env.GOVERNANCE_ADMIN_MFA_CODE;
    const prevTrustProxy = process.env.TRUST_PROXY;

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-gov-mfa-prod-'));
    const identityAccountsFilePath = path.join(tmpDir, 'identity_accounts.json');
    const sentMfaEmails: Array<{ kind: string; to: string; code: string }> = [];

    try {
      process.env.TRUST_PROXY = 'true';
      process.env.GOVERNANCE_ADMIN_PIN = 'Prod-Strong-Pin-8841';
      delete process.env.GOVERNANCE_ADMIN_MFA_SECRET;
      delete process.env.GOVERNANCE_ADMIN_MFA_CODE;

      // 1. Production without session secret must fail closed with 503 SESSION_SECRET_NOT_CONFIGURED
      process.env.NODE_ENV = 'production';
      delete process.env.VITEST;
      delete process.env.GOVERNANCE_SESSION_SECRET;
      delete process.env.CRON_SECRET;

      const appProdNoSecret = express();
      appProdNoSecret.use(express.json());
      registerAuthRoutes(appProdNoSecret, { identityAccountsFilePath });
      const srvNoSecret = await new Promise<ReturnType<typeof appProdNoSecret.listen>>((resolve) => {
        const s = appProdNoSecret.listen(0, '127.0.0.1', () => resolve(s));
      });
      try {
        const port = (srvNoSecret.address() as { port: number }).port;
        const resNoSecret = await fetch(`http://127.0.0.1:${port}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.1.1' },
          body: JSON.stringify({ role: 'ADMIN', pin: 'Prod-Strong-Pin-8841' }),
        });
        expect(resNoSecret.status).toBe(503);
        expect((await resNoSecret.json()).error).toBe('SESSION_SECRET_NOT_CONFIGURED');
      } finally {
        await new Promise<void>((resolve) => srvNoSecret.close(() => resolve()));
      }

      // 2. Production with session secret but NO MFA delivery channel must fail closed with 503 MFA_DELIVERY_NOT_CONFIGURED
      process.env.GOVERNANCE_SESSION_SECRET = 'prod-persistent-secret-2026';
      delete process.env.GOVERNANCE_ADMIN_EMAIL;

      const appProdNoMfa = express();
      appProdNoMfa.use(express.json());
      registerAuthRoutes(appProdNoMfa, { identityAccountsFilePath });
      const srvNoMfa = await new Promise<ReturnType<typeof appProdNoMfa.listen>>((resolve) => {
        const s = appProdNoMfa.listen(0, '127.0.0.1', () => resolve(s));
      });
      try {
        const port = (srvNoMfa.address() as { port: number }).port;
        const resNoMfa = await fetch(`http://127.0.0.1:${port}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.1.2' },
          body: JSON.stringify({ role: 'ADMIN', pin: 'Prod-Strong-Pin-8841' }),
        });
        expect(resNoMfa.status).toBe(503);
        expect((await resNoMfa.json()).error).toBe('MFA_DELIVERY_NOT_CONFIGURED');
      } finally {
        await new Promise<void>((resolve) => srvNoMfa.close(() => resolve()));
      }

      // 3. Production with GOVERNANCE_ADMIN_EMAIL + mail sender dispatches OTP and persists challenge across restart
      process.env.GOVERNANCE_ADMIN_EMAIL = 'admin-sec@noor-alamani.org';
      const appEmail1 = express();
      appEmail1.use(express.json());
      registerAuthRoutes(appEmail1, {
        identityAccountsFilePath,
        customMailSender: async (payload) => {
          sentMfaEmails.push({ kind: payload.kind, to: payload.to, code: payload.code });
        },
      });
      const srvEmail1 = await new Promise<ReturnType<typeof appEmail1.listen>>((resolve) => {
        const s = appEmail1.listen(0, '127.0.0.1', () => resolve(s));
      });

      let challengeId = '';
      try {
        const port = (srvEmail1.address() as { port: number }).port;
        const resChallenge = await fetch(`http://127.0.0.1:${port}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.1.3' },
          body: JSON.stringify({ role: 'ADMIN', pin: 'Prod-Strong-Pin-8841', recipientId: 'attacker@evil.test' }),
        });
        expect(resChallenge.status).toBe(200);
        const challengeJson = await resChallenge.json();
        expect(challengeJson.status).toBe('MFA_REQUIRED');
        expect(challengeJson.deliveryChannel).toBe('SMTP');
        expect(challengeJson.devOtpPreview).toBeUndefined();
        challengeId = challengeJson.challengeId;
        expect(sentMfaEmails.length).toBe(1);
        expect(sentMfaEmails[0].kind).toBe('GOVERNANCE_MFA_CHALLENGE');
        // Must deliver ONLY to server-configured admin email, never attacker-supplied recipientId
        expect(sentMfaEmails[0].to).toBe('admin-sec@noor-alamani.org');
      } finally {
        await new Promise<void>((resolve) => srvEmail1.close(() => resolve()));
      }

      // Simulate server restart pointing to the same persisted state directory
      const appEmail2 = express();
      appEmail2.use(express.json());
      registerAuthRoutes(appEmail2, { identityAccountsFilePath });
      const srvEmail2 = await new Promise<ReturnType<typeof appEmail2.listen>>((resolve) => {
        const s = appEmail2.listen(0, '127.0.0.1', () => resolve(s));
      });
      try {
        const port = (srvEmail2.address() as { port: number }).port;
        const resVerify = await fetch(`http://127.0.0.1:${port}/api/governance/session`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': '10.99.1.4' },
          body: JSON.stringify({
            role: 'ADMIN',
            pin: 'Prod-Strong-Pin-8841',
            challengeId,
            mfaCode: sentMfaEmails[0].code,
          }),
        });
        expect(resVerify.status).toBe(200);
        const verifyJson = await resVerify.json();
        expect(verifyJson.status).toBe('authenticated');
        expect(verifyJson.mfaVerified).toBe(true);
        expect(typeof verifyJson.token).toBe('string');
      } finally {
        await new Promise<void>((resolve) => srvEmail2.close(() => resolve()));
      }
    } finally {
      if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevNodeEnv;
      if (prevVitest === undefined) delete process.env.VITEST;
      else process.env.VITEST = prevVitest;
      if (prevSessionSecret === undefined) delete process.env.GOVERNANCE_SESSION_SECRET;
      else process.env.GOVERNANCE_SESSION_SECRET = prevSessionSecret;
      if (prevCronSecret === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = prevCronSecret;
      if (prevAdminPin === undefined) delete process.env.GOVERNANCE_ADMIN_PIN;
      else process.env.GOVERNANCE_ADMIN_PIN = prevAdminPin;
      if (prevAdminEmail === undefined) delete process.env.GOVERNANCE_ADMIN_EMAIL;
      else process.env.GOVERNANCE_ADMIN_EMAIL = prevAdminEmail;
      if (prevTotpSecret === undefined) delete process.env.GOVERNANCE_ADMIN_MFA_SECRET;
      else process.env.GOVERNANCE_ADMIN_MFA_SECRET = prevTotpSecret;
      if (prevStaticCode === undefined) delete process.env.GOVERNANCE_ADMIN_MFA_CODE;
      else process.env.GOVERNANCE_ADMIN_MFA_CODE = prevStaticCode;
      if (prevTrustProxy === undefined) delete process.env.TRUST_PROXY;
      else process.env.TRUST_PROXY = prevTrustProxy;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resolves TRUST_PROXY_HOPS accurately and preserves rightmost-hop default for single-hop proxies', () => {
    const prevTrustProxy = process.env.TRUST_PROXY;
    const prevHops = process.env.TRUST_PROXY_HOPS;
    try {
      process.env.TRUST_PROXY = 'true';
      delete process.env.TRUST_PROXY_HOPS;

      const reqMock = {
        headers: { 'x-forwarded-for': '203.0.113.9, 198.51.100.44, 10.0.0.2' },
        ip: '::ffff:127.0.0.1',
      } as unknown as express.Request;

      expect(resolveTrustProxyConfig()).toEqual({ enabled: true, hops: 1 });
      expect(extractTrustedClientIp(reqMock)).toBe('10.0.0.2');

      process.env.TRUST_PROXY_HOPS = '2';
      expect(resolveTrustProxyConfig()).toEqual({ enabled: true, hops: 2 });
      expect(extractTrustedClientIp(reqMock)).toBe('198.51.100.44');

      process.env.TRUST_PROXY = 'false';
      expect(extractTrustedClientIp(reqMock)).toBe('127.0.0.1');
    } finally {
      if (prevTrustProxy === undefined) delete process.env.TRUST_PROXY;
      else process.env.TRUST_PROXY = prevTrustProxy;
      if (prevHops === undefined) delete process.env.TRUST_PROXY_HOPS;
      else process.env.TRUST_PROXY_HOPS = prevHops;
    }
  });
});
