import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express, NextFunction, Request, Response } from 'express';
import type { UserRole } from '../shared/types.ts';
import {
  configureMfaStateFilePath,
  createMfaChallengeForRole,
  generateTotpToken,
  getConfiguredMfaEmail,
  getConfiguredStaticMfaCode,
  resetMfaRoleLockoutsForTests,
  revokePendingMfaChallenge,
  verifyMfaFactorOnServer,
  verifyTotpWindow,
} from './mfaEngine.ts';
import {
  hashPasswordScrypt,
  IdentityAuthEngine,
  verifyPasswordScrypt,
  type IdentityAccountRecord,
  type PortalAccountRole,
} from './identityAuthEngine.ts';
import { persistKvState } from './db/sovereignPersistence.ts';
import {
  dispatchTransactionalAuthEmail,
  isMailProviderConfigured,
  resolveAppBaseUrl,
  type CustomMailSender,
} from './mailerService.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { createRateLimiter, extractTrustedClientIp } from './rateLimiter.ts';

export { generateTotpToken, verifyTotpWindow };

export interface VerifiedTokenPayload {
  role: UserRole;
  sub: string;
  recipientId?: string;
  mfaVerified?: boolean;
  amr?: string[];
  iat: number;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  authSession?: VerifiedTokenPayload;
  isCronAuth?: boolean;
}

const VALID_ROLES: readonly UserRole[] = [
  'SUPPORTER',
  'CONTENT_SUPPORTER',
  'PUBLISHER',
  'CELEBRITY',
  'ADMIN',
  'AUDITOR',
];

const PRIVILEGED_ROLES: readonly UserRole[] = ['ADMIN', 'AUDITOR'];
const TOKEN_PREFIX = 'SOV-HMAC-v1.';
const GOVERNANCE_TTL_MS = 30 * 60 * 1000;
const SCOPED_TTL_MS = 2 * 60 * 60 * 1000;
const RUNTIME_RANDOM_SECRET = crypto.randomBytes(32).toString('hex');

function isTestRuntimeEnv(): boolean {
  return process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';
}

export function isSessionSecretConfigured(): boolean {
  return Boolean((process.env.GOVERNANCE_SESSION_SECRET || '').trim() || (process.env.CRON_SECRET || '').trim());
}

function isEphemeralSecretBlockedInProd(): boolean {
  return (
    process.env.NODE_ENV === 'production' &&
    !isTestRuntimeEnv() &&
    !isSessionSecretConfigured() &&
    process.env.ALLOW_EPHEMERAL_SESSION_SECRET !== 'true'
  );
}

export function getSigningSecret(): string {
  return (
    (process.env.GOVERNANCE_SESSION_SECRET || '').trim() ||
    (process.env.CRON_SECRET || '').trim() ||
    RUNTIME_RANDOM_SECRET
  );
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function isValidRole(role: unknown): role is UserRole {
  return typeof role === 'string' && (VALID_ROLES as readonly string[]).includes(role);
}

export function isPrivilegedRole(role: UserRole): boolean {
  return (PRIVILEGED_ROLES as readonly string[]).includes(role);
}

export interface ClaimedAdminCredential {
  salt: string;
  hash: string;
  email?: string;
  claimedAt: number;
}

let claimedAdminCredential: ClaimedAdminCredential | null = null;
let isAdminClaimInProgress = false;

export function hydrateClaimedAdminCredentialFromCloudSql(raw: unknown): void {
  if (!raw || typeof raw !== 'object') return;
  const candidate = raw as Partial<ClaimedAdminCredential>;
  if (
    typeof candidate.salt === 'string' &&
    candidate.salt.length >= 16 &&
    typeof candidate.hash === 'string' &&
    candidate.hash.length >= 64
  ) {
    claimedAdminCredential = {
      salt: candidate.salt,
      hash: candidate.hash,
      email: typeof candidate.email === 'string' ? candidate.email.trim().toLowerCase() : undefined,
      claimedAt: typeof candidate.claimedAt === 'number' ? candidate.claimedAt : Date.now(),
    };
  }
}

export function resetClaimedAdminCredentialForTests(): void {
  if (isTestRuntimeEnv()) {
    claimedAdminCredential = null;
    isAdminClaimInProgress = false;
  }
}

function isAdminPinConfiguredByEnv(): boolean {
  return Boolean((process.env.GOVERNANCE_ADMIN_PIN || '').trim());
}

function isUsingClaimedAdminCredential(role: UserRole): boolean {
  return role === 'ADMIN' && !isAdminPinConfiguredByEnv() && Boolean(claimedAdminCredential);
}

export function isGovernancePinConfigured(role: UserRole): boolean {
  if (!isPrivilegedRole(role)) return false;
  const isTestRuntime = isTestRuntimeEnv();
  const configuredAdminPin = (process.env.GOVERNANCE_ADMIN_PIN || '').trim();
  const configuredAuditorPin = (process.env.GOVERNANCE_AUDITOR_PIN || '').trim();
  if (configuredAdminPin) {
    return true;
  }
  if (role === 'ADMIN' && claimedAdminCredential) {
    return true;
  }
  const expectedAdminPin = isTestRuntime ? '2026' : '';
  const expectedAuditorPin = configuredAuditorPin || expectedAdminPin;
  return Boolean(role === 'AUDITOR' ? expectedAuditorPin : expectedAdminPin);
}

export function verifyGovernancePinOnServer(role: UserRole, pin: string): boolean {
  if (!isPrivilegedRole(role)) return false;
  const trimmed = (pin || '').trim();
  if (!trimmed) return false;

  const isTestRuntime = isTestRuntimeEnv();
  const configuredAdminPin = (process.env.GOVERNANCE_ADMIN_PIN || '').trim();
  const configuredAuditorPin = (process.env.GOVERNANCE_AUDITOR_PIN || '').trim();

  if (role === 'ADMIN' && !configuredAdminPin && claimedAdminCredential) {
    return verifyPasswordScrypt(trimmed, claimedAdminCredential.salt, claimedAdminCredential.hash);
  }

  const expectedAdminPin = configuredAdminPin || (isTestRuntime ? '2026' : '');
  const expectedAuditorPin = configuredAuditorPin || expectedAdminPin;
  const expected = role === 'AUDITOR' ? expectedAuditorPin : expectedAdminPin;
  if (!expected) return false;
  return constantTimeEquals(trimmed, expected);
}

export function issueServerToken(options: {
  role: UserRole;
  sub?: string;
  recipientId?: string;
  ttlMs?: number;
  mfaVerified?: boolean;
  amr?: string[];
}): { token: string; expiresAt: number } {
  const now = Date.now();
  const ttl = options.ttlMs ?? (isPrivilegedRole(options.role) ? GOVERNANCE_TTL_MS : SCOPED_TTL_MS);
  const payload: VerifiedTokenPayload = {
    role: options.role,
    sub: options.sub || `${options.role.toLowerCase()}-session`,
    recipientId: options.recipientId,
    mfaVerified: Boolean(options.mfaVerified),
    amr: options.amr,
    iat: now,
    exp: now + ttl,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return {
    token: `${TOKEN_PREFIX}${encoded}.${sig}`,
    expiresAt: payload.exp,
  };
}

export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  return token || null;
}

export function verifyServerToken(token: string | null): VerifiedTokenPayload | null {
  if (!token || !token.startsWith(TOKEN_PREFIX)) return null;
  const rest = token.slice(TOKEN_PREFIX.length);
  const dotIdx = rest.indexOf('.');
  if (dotIdx <= 0) return null;

  const encoded = rest.slice(0, dotIdx);
  const sig = rest.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as VerifiedTokenPayload;
    if (!parsed || !isValidRole(parsed.role) || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function isCronSecretValid(token: string | null): boolean {
  const expectedCronSecret = (process.env.CRON_SECRET || '').trim();
  if (!expectedCronSecret || !token) return false;
  return constantTimeEquals(token, expectedCronSecret);
}

let activeIdentityEngine: IdentityAuthEngine | null = null;
type AccountSuspensionChecker = (session: VerifiedTokenPayload) => boolean;
let activeAccountSuspensionChecker: AccountSuspensionChecker | null = null;

export function registerAccountSuspensionChecker(checker: AccountSuspensionChecker | null): void {
  activeAccountSuspensionChecker = checker;
}

const DEFAULT_REVOKED_TOKENS_FILE = path.resolve(process.cwd(), '.sovereign_revoked_tokens.json');
const DEFAULT_PIN_FAILURES_FILE = path.resolve(process.cwd(), '.sovereign_pin_failures.json');
let activeRevokedTokensFilePath: string | null = DEFAULT_REVOKED_TOKENS_FILE;
let activePinFailuresFilePath: string | null = DEFAULT_PIN_FAILURES_FILE;
const revokedTokenHashes = new Map<string, number>();

const MAX_GOVERNANCE_PIN_FAILURES = 5;
const GOVERNANCE_PIN_LOCKOUT_MS = 15 * 60 * 1000;
const rolePinFailures = new Map<UserRole, { count: number; lockedUntil: number }>();

function loadPinFailuresFromDisk(filePath: string | null): void {
  rolePinFailures.clear();
  if (!filePath) return;
  try {
    if (!fs.existsSync(filePath)) return;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<
      string,
      { count: number; lockedUntil: number }
    >;
    if (!raw || typeof raw !== 'object') return;
    const now = Date.now();
    for (const [roleKey, entry] of Object.entries(raw)) {
      if (!entry || typeof entry.count !== 'number') continue;
      if (entry.lockedUntil > 0 && entry.lockedUntil <= now) continue;
      rolePinFailures.set(roleKey as UserRole, entry);
    }
  } catch (err) {
    console.warn('[GOVERNANCE AUTH] Failed loading PIN lockouts file:', err);
  }
}

function persistPinFailuresToDisk(): void {
  if (!activePinFailuresFilePath) return;
  try {
    const serialized: Record<string, { count: number; lockedUntil: number }> = {};
    for (const [roleKey, entry] of rolePinFailures.entries()) {
      serialized[roleKey] = entry;
    }
    atomicWriteJsonSync(activePinFailuresFilePath, serialized, { mode: 0o600 });
  } catch (err) {
    console.error('[GOVERNANCE AUTH] Persist PIN lockouts failed:', err);
  }
}

function checkGovernancePinLock(role: UserRole): number | null {
  const entry = rolePinFailures.get(role);
  if (!entry) return null;
  const now = Date.now();
  if (entry.lockedUntil > now) {
    return Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000));
  }
  if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
    rolePinFailures.delete(role);
    persistPinFailuresToDisk();
  }
  return null;
}

function recordGovernancePinFailure(role: UserRole): { locked: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  const prev = rolePinFailures.get(role);
  const current = prev && prev.lockedUntil > 0 && prev.lockedUntil <= now ? 0 : prev?.count || 0;
  const nextCount = current + 1;
  if (nextCount >= MAX_GOVERNANCE_PIN_FAILURES) {
    rolePinFailures.set(role, { count: nextCount, lockedUntil: now + GOVERNANCE_PIN_LOCKOUT_MS });
    persistPinFailuresToDisk();
    return { locked: true, retryAfterSeconds: Math.ceil(GOVERNANCE_PIN_LOCKOUT_MS / 1000) };
  }
  rolePinFailures.set(role, { count: nextCount, lockedUntil: 0 });
  persistPinFailuresToDisk();
  return { locked: false };
}

function clearGovernancePinFailures(role: UserRole): void {
  if (rolePinFailures.delete(role)) {
    persistPinFailuresToDisk();
  }
}

export function purgeExpiredGovernancePinFailures(now: number = Date.now()): number {
  let cleared = 0;
  for (const [role, entry] of rolePinFailures.entries()) {
    if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
      rolePinFailures.delete(role);
      cleared++;
    }
  }
  if (cleared > 0) {
    persistPinFailuresToDisk();
  }
  return cleared;
}

export function purgeExpiredIdentityAuthState(
  now: number = Date.now()
): { purgedChallenges: number; clearedLockouts: number } {
  if (!activeIdentityEngine) {
    return { purgedChallenges: 0, clearedLockouts: 0 };
  }
  return activeIdentityEngine.purgeExpiredState(now);
}

function hashBearerToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function loadRevokedTokensFromDisk(filePath: string | null): void {
  revokedTokenHashes.clear();
  if (!filePath) return;
  try {
    if (!fs.existsSync(filePath)) return;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, number>;
    if (!raw || typeof raw !== 'object') return;
    const now = Date.now();
    for (const [tokenHash, expMs] of Object.entries(raw)) {
      if (typeof expMs === 'number' && expMs > now) {
        revokedTokenHashes.set(tokenHash, expMs);
      }
    }
  } catch (err) {
    console.warn('[GOVERNANCE AUTH] Failed loading revoked tokens file:', err);
  }
}

function persistRevokedTokensToDisk(): void {
  if (!activeRevokedTokensFilePath) return;
  try {
    const serialized: Record<string, number> = {};
    for (const [tokenHash, expMs] of revokedTokenHashes.entries()) {
      serialized[tokenHash] = expMs;
    }
    atomicWriteJsonSync(activeRevokedTokensFilePath, serialized, { mode: 0o600 });
  } catch (err) {
    console.error('[GOVERNANCE AUTH] Persist revoked tokens failed:', err);
  }
}

export function purgeExpiredRevokedTokens(now: number = Date.now()): number {
  let removedCount = 0;
  for (const [tokenHash, expMs] of revokedTokenHashes.entries()) {
    if (now > expMs) {
      revokedTokenHashes.delete(tokenHash);
      removedCount++;
    }
  }
  if (removedCount > 0) {
    persistRevokedTokensToDisk();
  }
  return removedCount;
}

export function revokeServerToken(token: string | null): boolean {
  if (!token) return false;
  purgeExpiredRevokedTokens();
  const session = verifyServerToken(token);
  if (!session) return false;
  revokedTokenHashes.set(hashBearerToken(token), session.exp);
  persistRevokedTokensToDisk();
  return true;
}

export function isServerTokenRevoked(token: string | null): boolean {
  if (!token) return false;
  purgeExpiredRevokedTokens();
  return revokedTokenHashes.has(hashBearerToken(token));
}

function setNoStoreHeaders(res: Response): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
}

export function requireGovernanceRoles(
  allowedRoles: readonly UserRole[],
  options: { allowCron?: boolean; requireMfa?: boolean; ssotReference?: string } = {}
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);

    if (options.allowCron && isCronSecretValid(token)) {
      req.isCronAuth = true;
      req.authSession = {
        role: 'ADMIN',
        sub: 'SYSTEM_CRON_SCHEDULER',
        mfaVerified: true,
        amr: ['cron_secret'],
        iat: Date.now(),
        exp: Date.now() + 60_000,
      };
      return next();
    }

    const session = verifyServerToken(token);
    if (!session) {
      return res.status(401).json({
        error: 'SOVEREIGN_AUTH_REQUIRED',
        message: 'Valid server-signed authorization token is required.',
        ssotReference: options.ssotReference || 'SOVP-SEC-AUTH-001',
      });
    }

    if (isServerTokenRevoked(token)) {
      return res.status(401).json({
        error: 'SESSION_REVOKED',
        message: 'Session has been logged out or revoked. Please sign in again.',
        ssotReference: 'SOVP-SEC-AUTH-003',
      });
    }

    if (
      activeIdentityEngine &&
      activeIdentityEngine.isTokenIssuedBeforePasswordReset(session.sub, session.role, session.iat)
    ) {
      return res.status(401).json({
        error: 'SESSION_REVOKED_BY_PASSWORD_RESET',
        message: 'Session invalidated after password reset. Please sign in again.',
        ssotReference: 'SOVP-SEC-AUTH-002',
      });
    }

    if (!allowedRoles.includes(session.role)) {
      return res.status(403).json({
        error: 'ROLE_FORBIDDEN',
        message: `Access restricted to roles: ${allowedRoles.join(', ')}.`,
        ssotReference: options.ssotReference || 'SOVP-SEC-AUTH-001',
      });
    }

    const enforceMfa = options.requireMfa ?? isPrivilegedRole(session.role);
    if (enforceMfa && isPrivilegedRole(session.role) && session.mfaVerified !== true) {
      return res.status(403).json({
        error: 'MFA_REQUIRED',
        message: `Role ${session.role} requires verified multi-factor authentication (MFA).`,
        ssotReference: options.ssotReference || 'SOVP-SEC-MFA-001',
      });
    }

    if (
      session.role !== 'ADMIN' &&
      activeAccountSuspensionChecker &&
      activeAccountSuspensionChecker(session)
    ) {
      return res.status(403).json({
        error: 'ACCOUNT_SUSPENDED_BY_GOVERNANCE',
        message: 'This account is currently suspended under an active governance restriction.',
        ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001',
      });
    }

    req.authSession = session;
    return next();
  };
}

function buildAuthenticatedResponse(record: IdentityAccountRecord, portalRole: PortalAccountRole) {
  const issued = issueServerToken({
    role: portalRole,
    sub: record.id,
    recipientId: record.id,
    mfaVerified: false,
    amr: ['password_scrypt', 'email_verified'],
  });
  return {
    status: 'authenticated',
    isNewAccount: false,
    emailVerified: true,
    profile: {
      id: record.id,
      name: record.name,
      email: record.email,
      titleRole: record.titleRole,
      mainRegion: record.mainRegion,
      role: portalRole,
      isGuest: false,
      covenantAccepted: record.covenantAccepted,
      emailVerified: true,
      metadata: record.metadata,
    },
    token: issued.token,
    expiresAt: issued.expiresAt,
    authoritySource: 'SOURCE_OF_TRUTH',
  };
}

function getRequestOrigin(req: Request): string | undefined {
  const origin = req.headers.origin;
  if (typeof origin === 'string' && /^https?:\/\//i.test(origin)) return origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (typeof host === 'string' && host.trim()) {
    const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
    return `${proto}://${host.split(',')[0].trim()}`;
  }
  return undefined;
}

export function registerAuthRoutes(
  app: Express,
  options: {
    csAccountsFilePath?: string;
    identityAccountsFilePath?: string;
    revokedTokensFilePath?: string;
    customMailSender?: CustomMailSender;
  } = {}
): void {
  const engine = new IdentityAuthEngine({
    accountsFilePath: options.identityAccountsFilePath || options.csAccountsFilePath,
    legacyCsAccountsFilePath: options.csAccountsFilePath,
    customMailSender: options.customMailSender,
  });
  activeIdentityEngine = engine;
  const isTestEnv = isTestRuntimeEnv();
  const customAccountFile = options.identityAccountsFilePath || options.csAccountsFilePath;

  activeRevokedTokensFilePath =
    options.revokedTokensFilePath ||
    (customAccountFile
      ? `${customAccountFile}.revoked.json`
      : isTestEnv
      ? null
      : DEFAULT_REVOKED_TOKENS_FILE);
  activePinFailuresFilePath = customAccountFile
    ? `${customAccountFile}.pin_failures.json`
    : isTestEnv
    ? null
    : DEFAULT_PIN_FAILURES_FILE;
  const mfaStateFilePath = customAccountFile
    ? `${customAccountFile}.mfa_state.json`
    : isTestEnv
    ? null
    : path.resolve(process.cwd(), '.sovereign_mfa_state.json');

  loadRevokedTokensFromDisk(activeRevokedTokensFilePath);
  loadPinFailuresFromDisk(activePinFailuresFilePath);
  configureMfaStateFilePath(mfaStateFilePath);

  if (isTestEnv && !customAccountFile) {
    rolePinFailures.clear();
    resetMfaRoleLockoutsForTests();
  }

  if (isEphemeralSecretBlockedInProd()) {
    console.error(
      '[SECURITY CRITICAL] GOVERNANCE_SESSION_SECRET (or CRON_SECRET) is not configured in production. Token issuance is blocked fail-closed until configured.'
    );
  }

  const authRateLimiter = createRateLimiter('authSensitive');

  // Unified SSOT Registration (sends verification email before activation)
  app.post('/api/auth/register', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await engine.register({
      role: body.role,
      name: body.name,
      email: body.email,
      password: body.password,
      covenantAccepted: body.covenantAccepted,
      titleRole: body.titleRole,
      mainRegion: body.mainRegion,
      metadata: body.metadata,
      reqOrigin: getRequestOrigin(req),
      lang: typeof body.lang === 'string' && body.lang.trim() ? body.lang.trim().slice(0, 12) : 'ar',
    });
    return res.status(result.status).json(result.body);
  });

  // Unified SSOT Login (requires verified email + scrypt password + lockout guard)
  app.post('/api/auth/login', authRateLimiter, (req, res) => {
    setNoStoreHeaders(res);
    if (isEphemeralSecretBlockedInProd()) {
      return res.status(503).json({
        error: 'SESSION_SECRET_NOT_CONFIGURED',
        message: 'GOVERNANCE_SESSION_SECRET must be configured in production before issuing sessions.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = engine.login({
      role: body.role,
      email: body.email,
      password: body.password,
    });
    if (!result.ok) {
      return res.status(result.status).json(result.body);
    }
    return res.json(buildAuthenticatedResponse(result.record, result.portalRole));
  });

  // Unified SSOT Logout (server-side token revocation)
  app.post('/api/auth/logout', authRateLimiter, (req, res) => {
    setNoStoreHeaders(res);
    const token = extractBearerToken(req);
    const revoked = revokeServerToken(token);
    return res.json({ status: 'LOGGED_OUT', revoked });
  });

  // Unified SSOT Email Verification (6-digit OTP OR SHA-256 link token)
  app.post('/api/auth/verify-email', authRateLimiter, (req, res) => {
    setNoStoreHeaders(res);
    if (isEphemeralSecretBlockedInProd()) {
      return res.status(503).json({
        error: 'SESSION_SECRET_NOT_CONFIGURED',
        message: 'GOVERNANCE_SESSION_SECRET must be configured in production before issuing sessions.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = engine.verifyEmail({
      role: body.role,
      email: body.email,
      token: body.token,
      code: body.code,
    });
    if (!result.ok) {
      return res.status(result.status).json(result.body);
    }
    return res.json(buildAuthenticatedResponse(result.record, result.portalRole));
  });

  // Unified SSOT Resend Verification Email (cooldown + anti-enumeration)
  app.post('/api/auth/resend-verification', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await engine.resendVerification({
      role: body.role,
      email: body.email,
      reqOrigin: getRequestOrigin(req),
      lang: typeof body.lang === 'string' && body.lang.trim() ? body.lang.trim().slice(0, 12) : 'ar',
    });
    return res.status(result.status).json(result.body);
  });

  // Unified SSOT Forgot Password (OWASP anti-enumeration + 15m SHA-256 challenge)
  app.post('/api/auth/forgot-password', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = await engine.forgotPassword({
      role: body.role,
      email: body.email,
      reqOrigin: getRequestOrigin(req),
      lang: typeof body.lang === 'string' && body.lang.trim() ? body.lang.trim().slice(0, 12) : 'ar',
    });
    return res.status(result.status).json(result.body);
  });

  // Unified SSOT Reset Password (single-use token/OTP + session revocation)
  app.post('/api/auth/reset-password', authRateLimiter, (req, res) => {
    setNoStoreHeaders(res);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const result = engine.resetPassword({
      role: body.role,
      email: body.email,
      token: body.token,
      code: body.code,
      newPassword: body.newPassword,
    });
    return res.status(result.status).json(result.body);
  });

  // Backward-compatible Content Supporter alias wired directly to SSOT engine
  app.post('/api/content-supporter/auth', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const mode = body.mode === 'login' ? 'login' : body.mode === 'register' ? 'register' : null;
    if (!mode) {
      return res.status(400).json({ error: 'INVALID_AUTH_MODE', message: 'Mode must be register or login.' });
    }
    if (mode === 'register') {
      const result = await engine.register({
        role: 'CONTENT_SUPPORTER',
        name: body.name,
        email: body.email,
        password: body.password,
        covenantAccepted: body.covenantAccepted,
        titleRole: body.titleRole,
        mainRegion: body.mainRegion,
        reqOrigin: getRequestOrigin(req),
        lang: typeof body.lang === 'string' && body.lang.trim() ? body.lang.trim().slice(0, 12) : 'ar',
      });
      return res.status(result.status).json(result.body);
    }
    if (isEphemeralSecretBlockedInProd()) {
      return res.status(503).json({
        error: 'SESSION_SECRET_NOT_CONFIGURED',
        message: 'GOVERNANCE_SESSION_SECRET must be configured in production before issuing sessions.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    const result = engine.login({
      role: 'CONTENT_SUPPORTER',
      email: body.email,
      password: body.password,
    });
    if (!result.ok) {
      return res.status(result.status).json(result.body);
    }
    return res.json(buildAuthenticatedResponse(result.record, 'CONTENT_SUPPORTER'));
  });

  const issueGovernanceMfaChallengeResponse = async (
    req: Request,
    res: Response,
    role: UserRole,
    safeRecipientId?: string
  ) => {
    const challenge = createMfaChallengeForRole(role, safeRecipientId);
    if (challenge.locked) {
      return res.status(429).json({
        error: 'MFA_LOCKED',
        retryAfterSeconds: challenge.retryAfterSeconds,
        message: `Too many failed MFA verifications. Retry in ${challenge.retryAfterSeconds}s.`,
        ssotReference: 'SOVP-SEC-MFA-001',
      });
    }

    const isTestRuntime = isTestRuntimeEnv();
    const isProd = process.env.NODE_ENV === 'production';
    const hasTotp = challenge.requiresExternalTotp;
    const hasStaticCode = Boolean(getConfiguredStaticMfaCode(role));
    const configuredEmail = getConfiguredMfaEmail(role);
    const canDispatchEmail = Boolean(configuredEmail && (options.customMailSender || isMailProviderConfigured()));

    let deliveryChannel = hasTotp ? 'TOTP_AUTHENTICATOR' : 'SOVEREIGN_AUTH_CHANNEL';

    if (!hasTotp && !hasStaticCode) {
      if (canDispatchEmail) {
        try {
          const mailResult = await dispatchTransactionalAuthEmail(
            {
              kind: 'GOVERNANCE_MFA_CHALLENGE',
              to: configuredEmail,
              recipientName: safeRecipientId || role,
              role,
              code: challenge.code,
              actionUrl: resolveAppBaseUrl(getRequestOrigin(req)),
              expiresMinutes: 5,
              lang: 'ar',
            },
            options.customMailSender
          );
          deliveryChannel = mailResult.deliveryChannel;
        } catch (err) {
          console.error(`[GOVERNANCE MFA] Email dispatch failed for role=${role}:`, err);
          revokePendingMfaChallenge(challenge.challengeId);
          return res.status(503).json({
            error: 'MFA_EMAIL_DELIVERY_FAILED',
            message: 'Unable to dispatch governance MFA code via configured mail transport.',
            ssotReference: 'SOVP-SEC-MFA-001',
          });
        }
      } else if (isProd && !isTestRuntime) {
        revokePendingMfaChallenge(challenge.challengeId);
        return res.status(503).json({
          error: 'MFA_DELIVERY_NOT_CONFIGURED',
          message:
            'Production governance MFA requires a TOTP secret, static code, or GOVERNANCE_*_EMAIL with SMTP/Resend transport.',
          ssotReference: 'SOVP-SEC-MFA-001',
        });
      }
    }

    return res.json({
      status: 'MFA_REQUIRED',
      mfaRequired: true,
      role,
      challengeId: challenge.challengeId,
      expiresAt: challenge.expiresAt,
      deliveryChannel,
      ...(isTestRuntime && !hasTotp ? { devOtpPreview: challenge.code } : {}),
    });
  };

  const isMfaFactorConfiguredForRole = (role: UserRole): boolean => {
    const hasTotp = Boolean(
      role === 'AUDITOR'
        ? (process.env.GOVERNANCE_AUDITOR_MFA_SECRET || process.env.GOVERNANCE_MFA_TOTP_SECRET || '').trim()
        : (process.env.GOVERNANCE_ADMIN_MFA_SECRET || process.env.GOVERNANCE_MFA_TOTP_SECRET || '').trim()
    );
    const hasStaticCode = Boolean(getConfiguredStaticMfaCode(role));
    const configuredEmail = getConfiguredMfaEmail(role);
    const canDispatchEmail = Boolean(configuredEmail && (options.customMailSender || isMailProviderConfigured()));
    return hasTotp || hasStaticCode || canDispatchEmail;
  };

  app.get('/api/governance/bootstrap/status', (_req, res) => {
    setNoStoreHeaders(res);
    const pinConfiguredByEnv = isAdminPinConfiguredByEnv();
    const claimed = Boolean(claimedAdminCredential);
    const mfaChannelConfigured = isMfaFactorConfiguredForRole('ADMIN');
    const isProd = process.env.NODE_ENV === 'production' && !isTestRuntimeEnv();
    const setupRequired = !pinConfiguredByEnv && !claimed && !isTestRuntimeEnv();
    const singleStepPreviewMode =
      !isProd && !pinConfiguredByEnv && (claimed || setupRequired) && !mfaChannelConfigured;
    return res.json({
      pinConfiguredByEnv,
      claimed,
      setupRequired,
      mfaChannelConfigured,
      singleStepPreviewMode,
      isProd,
      claimedEmailHint: claimedAdminCredential?.email || undefined,
    });
  });

  app.post('/api/governance/bootstrap/claim', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    if (isEphemeralSecretBlockedInProd()) {
      return res.status(503).json({
        error: 'SESSION_SECRET_NOT_CONFIGURED',
        message: 'GOVERNANCE_SESSION_SECRET must be configured in production before issuing sessions.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    if (isAdminPinConfiguredByEnv() || claimedAdminCredential || isAdminClaimInProgress) {
      return res.status(409).json({
        error: 'ADMIN_ALREADY_CONFIGURED',
        message: 'Admin PIN is already configured. Please sign in normally.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawPin = typeof body.pin === 'string' ? body.pin.trim() : '';
    const rawConfirm = typeof body.confirmPin === 'string' ? body.confirmPin.trim() : rawPin;
    const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (rawPin.length < 6) {
      return res.status(400).json({
        error: 'PIN_TOO_SHORT',
        message: 'يرجى اختيار رمز دخول مكون من 6 أحرف أو أرقام على الأقل.',
      });
    }
    if (rawPin !== rawConfirm) {
      return res.status(400).json({
        error: 'PIN_MISMATCH',
        message: 'رمز الدخول وتأكيده غير متطابقين.',
      });
    }
    const safeEmail =
      rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail.slice(0, 120) : undefined;

    isAdminClaimInProgress = true;
    try {
      const { salt, hash } = hashPasswordScrypt(rawPin);
      const record: ClaimedAdminCredential = {
        salt,
        hash,
        email: safeEmail,
        claimedAt: Date.now(),
      };
      claimedAdminCredential = record;
      await persistKvState('admin_bootstrap_credential', 'SECURITY', record);

      const isProd = process.env.NODE_ENV === 'production' && !isTestRuntimeEnv();
      const hasMfa = isMfaFactorConfiguredForRole('ADMIN');
      if (isProd && !hasMfa) {
        return res.status(201).json({
          status: 'CLAIMED_MFA_REQUIRED',
          claimed: true,
          mfaRequired: true,
          message: 'Admin PIN saved securely. Configure an MFA channel in production to sign in.',
        });
      }

      if (!isProd && !hasMfa) {
        const issued = issueServerToken({
          role: 'ADMIN',
          sub: safeEmail || 'ADMIN_PORTAL',
          recipientId: safeEmail,
          mfaVerified: true,
          amr: ['pin_scrypt_claimed', 'single_step_preview'],
        });
        return res.status(201).json({
          status: 'authenticated',
          claimed: true,
          role: 'ADMIN',
          recipientId: safeEmail,
          mfaVerified: true,
          amr: ['pin_scrypt_claimed', 'single_step_preview'],
          token: issued.token,
          expiresAt: issued.expiresAt,
          authoritySource: 'SOURCE_OF_TRUTH',
        });
      }

      return issueGovernanceMfaChallengeResponse(req, res, 'ADMIN', safeEmail);
    } finally {
      isAdminClaimInProgress = false;
    }
  });

  app.post('/api/governance/mfa/challenge', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    const { role, pin, recipientId } = req.body || {};
    if (!isValidRole(role) || !isPrivilegedRole(role)) {
      return res.status(400).json({
        error: 'INVALID_PRIVILEGED_ROLE',
        message: 'MFA challenge is restricted to ADMIN and AUDITOR roles.',
      });
    }

    if (!isGovernancePinConfigured(role)) {
      return res.status(503).json({
        error: 'GOVERNANCE_PIN_NOT_CONFIGURED',
        message: `Server environment variable GOVERNANCE_${role}_PIN is not configured yet.`,
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }

    const pinLockedSec = checkGovernancePinLock(role);
    if (pinLockedSec !== null) {
      return res.status(429).json({
        error: 'GOVERNANCE_PIN_LOCKED',
        retryAfterSeconds: pinLockedSec,
        message: `Too many invalid governance PIN attempts. Retry in ${pinLockedSec}s.`,
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }

    if (!verifyGovernancePinOnServer(role, typeof pin === 'string' ? pin : '')) {
      const lockRes = recordGovernancePinFailure(role);
      if (lockRes.locked) {
        return res.status(429).json({
          error: 'GOVERNANCE_PIN_LOCKED',
          retryAfterSeconds: lockRes.retryAfterSeconds,
          message: 'Too many invalid governance PIN attempts. Role temporarily locked.',
          ssotReference: 'SOVP-SEC-AUTH-001',
        });
      }
      return res.status(401).json({
        error: 'INVALID_GOVERNANCE_PIN',
        message: 'Governance PIN verification failed.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    clearGovernancePinFailures(role);

    const safeRecipientId =
      typeof recipientId === 'string' && recipientId.trim() ? recipientId.trim().slice(0, 64) : undefined;
    return issueGovernanceMfaChallengeResponse(req, res, role, safeRecipientId);
  });

  app.post('/api/governance/session', authRateLimiter, async (req, res) => {
    setNoStoreHeaders(res);
    if (isEphemeralSecretBlockedInProd()) {
      return res.status(503).json({
        error: 'SESSION_SECRET_NOT_CONFIGURED',
        message: 'GOVERNANCE_SESSION_SECRET must be configured in production before issuing sessions.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }
    const { role, pin, recipientId, challengeId, mfaCode } = req.body || {};
    if (!isValidRole(role)) {
      return res.status(400).json({ error: 'INVALID_ROLE', message: 'Valid user role is required.' });
    }

    const safeRecipientId =
      typeof recipientId === 'string' && recipientId.trim() ? recipientId.trim().slice(0, 64) : undefined;

    if (isPrivilegedRole(role)) {
      if (!isGovernancePinConfigured(role)) {
        return res.status(503).json({
          error: 'GOVERNANCE_PIN_NOT_CONFIGURED',
          message: `Server environment variable GOVERNANCE_${role}_PIN is not configured yet.`,
          ssotReference: 'SOVP-SEC-AUTH-001',
        });
      }

      const pinLockedSec = checkGovernancePinLock(role);
      if (pinLockedSec !== null) {
        return res.status(429).json({
          error: 'GOVERNANCE_PIN_LOCKED',
          retryAfterSeconds: pinLockedSec,
          message: `Too many invalid governance PIN attempts. Retry in ${pinLockedSec}s.`,
          ssotReference: 'SOVP-SEC-AUTH-001',
        });
      }

      if (!verifyGovernancePinOnServer(role, typeof pin === 'string' ? pin : '')) {
        console.warn(
          `[SECURITY ALERT] Failed governance PIN attempt for role=${role} from IP: ${extractTrustedClientIp(req)}`
        );
        const lockRes = recordGovernancePinFailure(role);
        if (lockRes.locked) {
          return res.status(429).json({
            error: 'GOVERNANCE_PIN_LOCKED',
            retryAfterSeconds: lockRes.retryAfterSeconds,
            message: 'Too many invalid governance PIN attempts. Role temporarily locked.',
            ssotReference: 'SOVP-SEC-AUTH-001',
          });
        }
        return res.status(401).json({
          error: 'INVALID_GOVERNANCE_PIN',
          message: 'Governance PIN verification failed.',
          ssotReference: 'SOVP-SEC-AUTH-001',
        });
      }
      clearGovernancePinFailures(role);

      const isProdRuntime = process.env.NODE_ENV === 'production' && !isTestRuntimeEnv();
      const allowClaimedSingleStep =
        !isProdRuntime &&
        isUsingClaimedAdminCredential(role) &&
        !isMfaFactorConfiguredForRole(role);

      if (allowClaimedSingleStep) {
        const issued = issueServerToken({
          role,
          sub: safeRecipientId || `${role}_PORTAL`,
          recipientId: safeRecipientId,
          mfaVerified: true,
          amr: ['pin_scrypt_claimed', 'single_step_preview'],
        });
        return res.json({
          status: 'authenticated',
          role,
          recipientId: safeRecipientId,
          mfaVerified: true,
          amr: ['pin_scrypt_claimed', 'single_step_preview'],
          token: issued.token,
          expiresAt: issued.expiresAt,
          authoritySource: 'SOURCE_OF_TRUTH',
        });
      }

      if (typeof mfaCode !== 'string' || !mfaCode.trim()) {
        return issueGovernanceMfaChallengeResponse(req, res, role, safeRecipientId);
      }

      const mfaCheck = verifyMfaFactorOnServer(role, {
        challengeId: typeof challengeId === 'string' ? challengeId : undefined,
        mfaCode,
      });

      if (!mfaCheck.ok) {
        return res.status(mfaCheck.status).json({
          error: mfaCheck.error,
          message: mfaCheck.message,
          ssotReference: 'SOVP-SEC-MFA-001',
        });
      }

      const issued = issueServerToken({
        role,
        sub: safeRecipientId || `${role}_PORTAL`,
        recipientId: safeRecipientId,
        mfaVerified: true,
        amr: ['pin', mfaCheck.method],
      });

      return res.json({
        status: 'authenticated',
        role,
        recipientId: safeRecipientId,
        mfaVerified: true,
        amr: ['pin', mfaCheck.method],
        token: issued.token,
        expiresAt: issued.expiresAt,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }

    const isProd = process.env.NODE_ENV === 'production';
    const allowDevBypass = process.env.ALLOW_DEV_BYPASS === 'true';

    if (isProd || !allowDevBypass) {
      return res.status(401).json({
        error: role === 'CONTENT_SUPPORTER' ? 'CONTENT_SUPPORTER_AUTH_REQUIRED' : 'PORTAL_AUTH_REQUIRED',
        message: 'Portal sessions must authenticate via /api/auth/login or /api/auth/verify-email.',
        ssotReference: 'SOVP-SEC-AUTH-001',
      });
    }

    const issued = issueServerToken({
      role,
      sub: safeRecipientId || `${role}_PORTAL`,
      recipientId: safeRecipientId,
      mfaVerified: false,
      amr: ['dev_sandbox'],
    });

    return res.json({
      status: 'authenticated',
      role,
      recipientId: safeRecipientId,
      mfaVerified: false,
      token: issued.token,
      expiresAt: issued.expiresAt,
      authoritySource: 'SOURCE_OF_TRUTH',
    });
  });

  app.get('/api/governance/session/verify', (req, res) => {
    setNoStoreHeaders(res);
    const token = extractBearerToken(req);
    const session = verifyServerToken(token);
    if (!session) {
      return res.status(401).json({ authenticated: false, error: 'INVALID_OR_EXPIRED_SESSION' });
    }
    if (isServerTokenRevoked(token)) {
      return res.status(401).json({ authenticated: false, error: 'SESSION_REVOKED' });
    }
    if (engine.isTokenIssuedBeforePasswordReset(session.sub, session.role, session.iat)) {
      return res.status(401).json({ authenticated: false, error: 'SESSION_REVOKED_BY_PASSWORD_RESET' });
    }
    return res.json({
      authenticated: true,
      role: session.role,
      recipientId: session.recipientId,
      mfaVerified: Boolean(session.mfaVerified),
      amr: session.amr || [],
      expiresAt: session.exp,
    });
  });
}
