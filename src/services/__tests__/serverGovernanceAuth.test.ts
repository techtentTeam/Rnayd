import { afterEach, describe, expect, it } from 'vitest';
import {
  isCronSecretValid,
  isPrivilegedRole,
  issueServerToken,
  verifyGovernancePinOnServer,
  verifyServerToken,
} from '../../../server/governanceAuth';

describe('server/governanceAuth — HMAC-SHA256 & Fail-Closed Security', () => {
  const originalCronSecret = process.env.CRON_SECRET;
  const originalAdminPin = process.env.GOVERNANCE_ADMIN_PIN;

  afterEach(() => {
    if (originalCronSecret === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = originalCronSecret;

    if (originalAdminPin === undefined) delete process.env.GOVERNANCE_ADMIN_PIN;
    else process.env.GOVERNANCE_ADMIN_PIN = originalAdminPin;
  });

  it('issues and verifies server-signed HMAC tokens with exact role and recipientId binding', () => {
    const { token, expiresAt } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-ops',
      recipientId: 'adm-1',
    });
    expect(token.startsWith('SOV-HMAC-v1.')).toBe(true);
    expect(expiresAt).toBeGreaterThan(Date.now());

    const verified = verifyServerToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.role).toBe('ADMIN');
    expect(verified?.recipientId).toBe('adm-1');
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
});
