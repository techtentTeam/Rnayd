import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { UserRole } from '../shared/types.ts';
import {
  type CustomMailSender,
  type MailDispatchResult,
  dispatchTransactionalAuthEmail,
  resolveAppBaseUrl,
  resolveRolePortalTab,
} from './mailerService.ts';
import { canonicalizeEmail } from '../shared/identityNormalization.ts';

export type PortalAccountRole = 'CONTENT_SUPPORTER' | 'SUPPORTER' | 'CELEBRITY' | 'PUBLISHER';
export type CanonicalAccountScope = 'CONTENT_SUPPORTER' | 'SUPPORTER' | 'PUBLISHER';

export interface IdentityAccountRecord {
  id: string;
  role: CanonicalAccountScope;
  portalRole: PortalAccountRole;
  name: string;
  email: string;
  salt: string;
  passwordHash: string;
  titleRole?: string;
  mainRegion?: string;
  covenantAccepted: boolean;
  emailVerified: boolean;
  verifiedAt?: string;
  passwordUpdatedAtMs: number;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

interface AuthChallengeRecord {
  id: string;
  kind: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';
  accountKey: string;
  email: string;
  role: PortalAccountRole;
  tokenHash: string;
  codeHash: string;
  attempts: number;
  lastSentAt: number;
  createdAt: number;
  expiresAt: number;
  codeExpiresAt: number;
}

export interface AuthEngineOptions {
  accountsFilePath?: string;
  legacyCsAccountsFilePath?: string;
  stateFilePath?: string;
  customMailSender?: CustomMailSender;
}

const DEFAULT_ACCOUNTS_FILE = path.resolve(process.cwd(), '.sovereign_identity_accounts.json');
const DEFAULT_LEGACY_CS_FILE = path.resolve(process.cwd(), '.sovereign_cs_accounts.json');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BLOCKED_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  '87654321',
  'password',
  'password123',
  'qwerty12',
  'qwertyuiop',
  'abc12345',
  'admin123',
  'nooralamani',
  '11111111',
  '00000000',
]);
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const VERIFY_CODE_TTL_MS = 15 * 60 * 1000;
const RESET_TTL_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_CHALLENGE_ATTEMPTS = 5;
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCKOUT_MS = 15 * 60 * 1000;

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function constantTimeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

export function hashPasswordScrypt(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPasswordScrypt(password: string, salt: string, expectedHex: string): boolean {
  if (!password || !salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function isPortalAccountRole(role: unknown): role is PortalAccountRole {
  return (
    role === 'CONTENT_SUPPORTER' ||
    role === 'SUPPORTER' ||
    role === 'CELEBRITY' ||
    role === 'PUBLISHER'
  );
}

export function canonicalizeRoleScope(role: PortalAccountRole): CanonicalAccountScope {
  if (role === 'CELEBRITY' || role === 'SUPPORTER') return 'SUPPORTER';
  return role;
}

function buildAccountKey(scope: CanonicalAccountScope, email: string): string {
  return `${scope}:${canonicalizeEmail(email)}`;
}

export function validateNewPasswordStrength(
  password: string,
  email?: string
): { ok: true } | { ok: false; error: string; message: string } {
  if (!password || password.length < 8) {
    return {
      ok: false,
      error: 'WEAK_PASSWORD',
      message: 'Password must be at least 8 characters long.',
    };
  }
  if (password.length > 128) {
    return {
      ok: false,
      error: 'PASSWORD_TOO_LONG',
      message: 'Password must not exceed 128 characters.',
    };
  }
  const lowered = password.toLowerCase();
  if (BLOCKED_PASSWORDS.has(lowered)) {
    return {
      ok: false,
      error: 'COMMON_PASSWORD',
      message: 'Please choose a stronger, less predictable password.',
    };
  }
  if (/(.)\1{5,}/.test(password)) {
    return {
      ok: false,
      error: 'WEAK_PASSWORD',
      message: 'Password must not repeat the same character excessively.',
    };
  }
  if (typeof email === 'string' && email.includes('@')) {
    const localPart = email.trim().toLowerCase().split('@')[0] || '';
    if (localPart.length >= 4 && lowered.includes(localPart)) {
      return {
        ok: false,
        error: 'WEAK_PASSWORD',
        message: 'Password must not contain your email address.',
      };
    }
  }
  if (password.length < 14) {
    const hasLetter = /[a-zA-Z\u0600-\u06FF]/.test(password);
    const hasDigitOrSymbol = /[0-9\W_]/.test(password);
    if (!hasLetter || !hasDigitOrSymbol) {
      return {
        ok: false,
        error: 'WEAK_PASSWORD',
        message: 'Use a mix of letters and numbers or symbols (or a 14+ character passphrase).',
      };
    }
  }
  return { ok: true };
}

function sanitizeTextField(val: unknown, maxLen: number = 80): string | undefined {
  if (typeof val !== 'string') return undefined;
  const cleaned = val.replace(/[<>]/g, '').trim().slice(0, maxLen);
  return cleaned || undefined;
}

const MAX_LOGIN_FAILURES_TRACKED = 10_000;

export class IdentityAuthEngine {
  private readonly accountsFilePath: string;
  private readonly stateFilePath: string;
  private readonly customMailSender?: CustomMailSender;
  private readonly accounts = new Map<string, IdentityAccountRecord>();
  private readonly challengesById = new Map<string, AuthChallengeRecord>();
  private readonly loginFailures = new Map<string, { count: number; lockedUntil: number }>();

  constructor(options: AuthEngineOptions = {}) {
    this.accountsFilePath = options.accountsFilePath || DEFAULT_ACCOUNTS_FILE;
    this.stateFilePath = options.stateFilePath || `${this.accountsFilePath}.state.json`;
    this.customMailSender = options.customMailSender;
    this.loadAccounts(options.legacyCsAccountsFilePath);
    this.loadAuthState();
  }

  private loadAccounts(legacyCsFile?: string): void {
    const readMapFile = (filePath: string, isLegacyCs: boolean) => {
      try {
        if (!fs.existsSync(filePath)) return;
        const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as Record<string, Partial<IdentityAccountRecord>>;
        if (!raw || typeof raw !== 'object') return;
        for (const [key, rec] of Object.entries(raw)) {
          if (!rec || !rec.email || !rec.salt || !rec.passwordHash) continue;
          const scope: CanonicalAccountScope = isLegacyCs
            ? 'CONTENT_SUPPORTER'
            : rec.role === 'PUBLISHER' || rec.role === 'SUPPORTER' || rec.role === 'CONTENT_SUPPORTER'
            ? rec.role
            : 'CONTENT_SUPPORTER';
          const normalizedEmail = rec.email.trim().toLowerCase();
          const mapKey = buildAccountKey(scope, normalizedEmail);
          if (this.accounts.has(mapKey)) continue;
          this.accounts.set(mapKey, {
            id: rec.id || `${scope.toLowerCase()}-${sha256Hex(mapKey).slice(0, 12)}`,
            role: scope,
            portalRole: isLegacyCs ? 'CONTENT_SUPPORTER' : (rec.portalRole || scope),
            name: rec.name || normalizedEmail,
            email: normalizedEmail,
            salt: rec.salt,
            passwordHash: rec.passwordHash,
            titleRole: rec.titleRole,
            mainRegion: rec.mainRegion,
            covenantAccepted: Boolean(rec.covenantAccepted),
            emailVerified: typeof rec.emailVerified === 'boolean' ? rec.emailVerified : isLegacyCs,
            verifiedAt: rec.verifiedAt,
            passwordUpdatedAtMs: typeof rec.passwordUpdatedAtMs === 'number' ? rec.passwordUpdatedAtMs : 0,
            metadata: rec.metadata,
            createdAt: rec.createdAt || new Date().toISOString(),
            updatedAt: rec.updatedAt || new Date().toISOString(),
          });
        }
      } catch (err) {
        console.warn('[IDENTITY AUTH] Failed loading accounts file:', err);
      }
    };

    readMapFile(this.accountsFilePath, false);
    if (legacyCsFile) {
      readMapFile(legacyCsFile, true);
    } else if (this.accountsFilePath === DEFAULT_ACCOUNTS_FILE) {
      readMapFile(DEFAULT_LEGACY_CS_FILE, true);
    }
  }

  private persistAccounts(): void {
    try {
      const dir = path.dirname(this.accountsFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const serialized: Record<string, IdentityAccountRecord> = {};
      for (const [k, v] of this.accounts.entries()) {
        serialized[k] = v;
      }
      const tmp = `${this.accountsFilePath}.tmp-${process.pid}-${Date.now()}`;
      fs.writeFileSync(tmp, JSON.stringify(serialized, null, 2), { encoding: 'utf-8', mode: 0o600 });
      fs.renameSync(tmp, this.accountsFilePath);
      try {
        fs.chmodSync(this.accountsFilePath, 0o600);
      } catch {
        // Ignore on filesystems that do not support POSIX chmod
      }
    } catch (err) {
      console.error('[IDENTITY AUTH] Persist failed:', err);
    }
  }

  private loadAuthState(): void {
    try {
      if (!fs.existsSync(this.stateFilePath)) return;
      const raw = JSON.parse(fs.readFileSync(this.stateFilePath, 'utf-8')) as {
        challenges?: Record<string, AuthChallengeRecord>;
        loginFailures?: Record<string, { count: number; lockedUntil: number }>;
      };
      const now = Date.now();
      if (raw?.challenges && typeof raw.challenges === 'object') {
        for (const [id, ch] of Object.entries(raw.challenges)) {
          if (ch && typeof ch.expiresAt === 'number' && ch.expiresAt > now) {
            this.challengesById.set(id, ch);
          }
        }
      }
      if (raw?.loginFailures && typeof raw.loginFailures === 'object') {
        for (const [key, entry] of Object.entries(raw.loginFailures)) {
          if (!entry || typeof entry.count !== 'number') continue;
          if (entry.lockedUntil > 0 && entry.lockedUntil <= now) continue;
          this.loginFailures.set(key, entry);
        }
      }
    } catch (err) {
      console.warn('[IDENTITY AUTH] Failed loading auth state file:', err);
    }
  }

  private purgeExpiredLoginFailures(now: number = Date.now()): void {
    for (const [key, entry] of this.loginFailures.entries()) {
      if (entry.lockedUntil > 0 && entry.lockedUntil <= now) {
        this.loginFailures.delete(key);
      }
    }
    while (this.loginFailures.size > MAX_LOGIN_FAILURES_TRACKED) {
      const oldestKey = this.loginFailures.keys().next().value;
      if (oldestKey === undefined) break;
      this.loginFailures.delete(oldestKey);
    }
  }

  private setLoginFailure(accountKey: string, entry: { count: number; lockedUntil: number }): void {
    this.purgeExpiredLoginFailures();
    this.loginFailures.delete(accountKey);
    this.loginFailures.set(accountKey, entry);
  }

  private persistAuthState(): void {
    try {
      const now = Date.now();
      this.purgeChallenges(now);
      this.purgeExpiredLoginFailures(now);
      const dir = path.dirname(this.stateFilePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      const challenges: Record<string, AuthChallengeRecord> = {};
      for (const [id, ch] of this.challengesById.entries()) {
        challenges[id] = ch;
      }
      const loginFailures: Record<string, { count: number; lockedUntil: number }> = {};
      for (const [key, entry] of this.loginFailures.entries()) {
        loginFailures[key] = entry;
      }
      const tmp = `${this.stateFilePath}.tmp-${process.pid}-${Date.now()}`;
      fs.writeFileSync(tmp, JSON.stringify({ challenges, loginFailures }, null, 2), {
        encoding: 'utf-8',
        mode: 0o600,
      });
      fs.renameSync(tmp, this.stateFilePath);
      try {
        fs.chmodSync(this.stateFilePath, 0o600);
      } catch {
        // Ignore on filesystems that do not support POSIX chmod
      }
    } catch (err) {
      console.error('[IDENTITY AUTH] Auth state persist failed:', err);
    }
  }

  private purgeChallenges(now: number = Date.now()): number {
    let removed = 0;
    for (const [id, ch] of this.challengesById.entries()) {
      if (now > ch.expiresAt) {
        this.challengesById.delete(id);
        removed++;
      }
    }
    return removed;
  }

  public purgeExpiredState(now: number = Date.now()): { purgedChallenges: number; clearedLockouts: number } {
    const purgedChallenges = this.purgeChallenges(now);
    let clearedLockouts = 0;
    for (const [key, entry] of this.loginFailures.entries()) {
      if (entry.lockedUntil > 0 && now > entry.lockedUntil) {
        this.loginFailures.delete(key);
        clearedLockouts++;
      }
    }
    if (purgedChallenges > 0 || clearedLockouts > 0) {
      this.persistAuthState();
    }
    return { purgedChallenges, clearedLockouts };
  }

  private clearChallengesForAccount(accountKey: string, kind: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET'): void {
    for (const [id, ch] of this.challengesById.entries()) {
      if (ch.accountKey === accountKey && ch.kind === kind) {
        this.challengesById.delete(id);
      }
    }
  }

  private findActiveChallengeByAccount(
    accountKey: string,
    kind: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET'
  ): AuthChallengeRecord | undefined {
    this.purgeChallenges();
    for (const ch of this.challengesById.values()) {
      if (ch.accountKey === accountKey && ch.kind === kind) {
        return ch;
      }
    }
    return undefined;
  }

  public isTokenIssuedBeforePasswordReset(sub: string, role: UserRole, iatMs: number): boolean {
    if (!isPortalAccountRole(role)) return false;
    for (const rec of this.accounts.values()) {
      if (rec.id === sub && rec.passwordUpdatedAtMs > 0 && iatMs < rec.passwordUpdatedAtMs) {
        return true;
      }
    }
    return false;
  }

  private async issueAndSendChallenge(params: {
    record: IdentityAccountRecord;
    portalRole: PortalAccountRole;
    kind: 'EMAIL_VERIFICATION' | 'PASSWORD_RESET';
    reqOrigin?: string;
    lang?: string;
  }): Promise<{ challenge: AuthChallengeRecord; mailResult: MailDispatchResult }> {
    const now = Date.now();
    const accountKey = buildAccountKey(params.record.role, params.record.email);
    this.clearChallengesForAccount(accountKey, params.kind);

    const rawToken = crypto.randomBytes(32).toString('hex');
    const rawCode = String(crypto.randomInt(100000, 1000000));
    const expiresAt =
      now + (params.kind === 'EMAIL_VERIFICATION' ? VERIFY_TOKEN_TTL_MS : RESET_TTL_MS);
    const codeExpiresAt =
      now + (params.kind === 'EMAIL_VERIFICATION' ? VERIFY_CODE_TTL_MS : RESET_TTL_MS);

    const challenge: AuthChallengeRecord = {
      id: `chg-${crypto.randomBytes(10).toString('hex')}`,
      kind: params.kind,
      accountKey,
      email: params.record.email,
      role: params.portalRole,
      tokenHash: sha256Hex(rawToken),
      codeHash: sha256Hex(rawCode),
      attempts: 0,
      lastSentAt: now,
      createdAt: now,
      expiresAt,
      codeExpiresAt,
    };
    this.challengesById.set(challenge.id, challenge);
    this.persistAuthState();

    const baseUrl = resolveAppBaseUrl(params.reqOrigin);
    const tab = resolveRolePortalTab(params.portalRole);
    const actionName = params.kind === 'EMAIL_VERIFICATION' ? 'verify-email' : 'reset-password';
    const actionUrl =
      `${baseUrl}/?tab=${encodeURIComponent(tab)}&authAction=${actionName}` +
      `&token=${encodeURIComponent(rawToken)}` +
      `&role=${encodeURIComponent(params.portalRole)}`;

    const expiresMinutes = 15;
    const mailResult = await dispatchTransactionalAuthEmail(
      {
        kind: params.kind,
        to: params.record.email,
        recipientName: params.record.name,
        role: params.portalRole,
        code: rawCode,
        actionUrl,
        expiresMinutes,
        linkExpiresHours: params.kind === 'EMAIL_VERIFICATION' ? 24 : undefined,
        lang: params.lang,
      },
      this.customMailSender
    );

    return { challenge, mailResult };
  }

  public async register(input: {
    role: unknown;
    name: unknown;
    email: unknown;
    password: unknown;
    covenantAccepted?: unknown;
    titleRole?: unknown;
    mainRegion?: unknown;
    metadata?: Record<string, unknown>;
    reqOrigin?: string;
    lang?: string;
  }): Promise<{
    status: number;
    body: Record<string, unknown>;
  }> {
    if (!isPortalAccountRole(input.role)) {
      return {
        status: 400,
        body: { error: 'INVALID_PORTAL_ROLE', message: 'Unsupported account role for self-registration.' },
      };
    }

    const portalRole = input.role;
    const scope = canonicalizeRoleScope(portalRole);
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    const cleanName = sanitizeTextField(input.name, 80) || '';

    if (!email || !EMAIL_PATTERN.test(email) || email === 'guest@noor-alamani.org') {
      return {
        status: 400,
        body: { error: 'INVALID_EMAIL', message: 'Valid non-guest email is required.' },
      };
    }

    if (cleanName.length < 2) {
      return {
        status: 400,
        body: { error: 'INVALID_NAME', message: 'Full name must be at least 2 characters.' },
      };
    }

    const pwdCheck = validateNewPasswordStrength(password, email);
    if (!pwdCheck.ok) {
      return {
        status: 400,
        body: { error: pwdCheck.error, message: pwdCheck.message },
      };
    }

    if (input.covenantAccepted !== true) {
      return {
        status: 400,
        body: { error: 'COVENANT_REQUIRED', message: 'Humanitarian covenant acceptance is required.' },
      };
    }

    const accountKey = buildAccountKey(scope, email);
    const existingAccount = this.accounts.get(accountKey);
    if (existingAccount) {
      const activeVerification = this.findActiveChallengeByAccount(accountKey, 'EMAIL_VERIFICATION');
      const canOverwriteUnverified =
        existingAccount.emailVerified === false &&
        (!activeVerification || Date.now() > activeVerification.codeExpiresAt);
      if (!canOverwriteUnverified) {
        return {
          status: 409,
          body: {
            error: 'ACCOUNT_ALREADY_EXISTS',
            message: 'An account with this email already exists. Please sign in.',
          },
        };
      }
      this.clearChallengesForAccount(accountKey, 'EMAIL_VERIFICATION');
      this.loginFailures.delete(accountKey);
      this.persistAuthState();
    }

    const nowIso = new Date().toISOString();
    const idPrefix = scope === 'CONTENT_SUPPORTER' ? 'cs' : scope === 'PUBLISHER' ? 'pub-acc' : 'sp';
    const id = `${idPrefix}-${sha256Hex(accountKey).slice(0, 12)}`;
    const { salt, hash } = hashPasswordScrypt(password);

    const record: IdentityAccountRecord = {
      id,
      role: scope,
      portalRole,
      name: cleanName,
      email,
      salt,
      passwordHash: hash,
      titleRole: sanitizeTextField(input.titleRole, 80),
      mainRegion: sanitizeTextField(input.mainRegion, 80),
      covenantAccepted: true,
      emailVerified: false,
      passwordUpdatedAtMs: Date.now(),
      metadata: input.metadata && typeof input.metadata === 'object' ? input.metadata : undefined,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    this.accounts.set(accountKey, record);
    this.persistAccounts();

    try {
      const { challenge, mailResult } = await this.issueAndSendChallenge({
        record,
        portalRole,
        kind: 'EMAIL_VERIFICATION',
        reqOrigin: input.reqOrigin,
        lang: input.lang,
      });

      return {
        status: 201,
        body: {
          status: 'PENDING_EMAIL_VERIFICATION',
          isNewAccount: true,
          emailVerified: false,
          verificationRequired: true,
          deliveryChannel: mailResult.deliveryChannel,
          expiresAt: challenge.codeExpiresAt,
          ...(mailResult.devPreview ? { devPreview: mailResult.devPreview } : {}),
          profile: {
            id: record.id,
            name: record.name,
            email: record.email,
            titleRole: record.titleRole,
            mainRegion: record.mainRegion,
            role: portalRole,
            isGuest: false,
            covenantAccepted: true,
            emailVerified: false,
          },
        },
      };
    } catch (err) {
      console.error('[IDENTITY AUTH] Email dispatch failure on registration:', err);
      return {
        status: 503,
        body: {
          error: 'EMAIL_DISPATCH_FAILED',
          message: 'Account was saved, but verification email delivery failed. Please retry sending verification.',
        },
      };
    }
  }

  public login(input: {
    role: unknown;
    email: unknown;
    password: unknown;
  }):
    | { ok: true; record: IdentityAccountRecord; portalRole: PortalAccountRole }
    | { ok: false; status: number; body: Record<string, unknown> } {
    if (!isPortalAccountRole(input.role)) {
      return {
        ok: false,
        status: 400,
        body: { error: 'INVALID_PORTAL_ROLE', message: 'Unsupported account role for login.' },
      };
    }

    const portalRole = input.role;
    const scope = canonicalizeRoleScope(portalRole);
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';

    if (!email || !EMAIL_PATTERN.test(email) || email === 'guest@noor-alamani.org') {
      return {
        ok: false,
        status: 400,
        body: { error: 'INVALID_EMAIL', message: 'Valid non-guest email is required.' },
      };
    }

    const accountKey = buildAccountKey(scope, email);
    const existing = this.accounts.get(accountKey);
    const now = Date.now();
    const lockState = this.loginFailures.get(accountKey);
    if (lockState && lockState.lockedUntil > now) {
      const retryAfterSeconds = Math.max(1, Math.ceil((lockState.lockedUntil - now) / 1000));
      return {
        ok: false,
        status: 429,
        body: {
          error: 'ACCOUNT_LOCKED',
          retryAfterSeconds,
          message: `Account temporarily locked due to repeated failed attempts. Retry in ${retryAfterSeconds}s or reset password.`,
        },
      };
    }

    if (password.length < 6 || !existing || !verifyPasswordScrypt(password, existing.salt, existing.passwordHash)) {
      const currentCount =
        lockState && lockState.lockedUntil > 0 && lockState.lockedUntil <= now ? 0 : lockState?.count || 0;
      const nextCount = currentCount + 1;
      if (nextCount >= LOGIN_MAX_ATTEMPTS) {
        this.setLoginFailure(accountKey, { count: nextCount, lockedUntil: now + LOGIN_LOCKOUT_MS });
        this.persistAuthState();
        const retryAfterSeconds = Math.ceil(LOGIN_LOCKOUT_MS / 1000);
        return {
          ok: false,
          status: 429,
          body: {
            error: 'ACCOUNT_LOCKED',
            retryAfterSeconds,
            message: `Account temporarily locked due to repeated failed attempts. Retry in ${retryAfterSeconds}s or reset password.`,
          },
        };
      }
      this.setLoginFailure(accountKey, { count: nextCount, lockedUntil: 0 });
      this.persistAuthState();
      return {
        ok: false,
        status: 401,
        body: { error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
      };
    }

    if (this.loginFailures.has(accountKey)) {
      this.loginFailures.delete(accountKey);
      this.persistAuthState();
    }

    if (!existing.emailVerified) {
      return {
        ok: false,
        status: 403,
        body: {
          error: 'EMAIL_NOT_VERIFIED',
          verificationRequired: true,
          email: existing.email,
          role: portalRole,
          message: 'Please verify your email address before signing in.',
        },
      };
    }

    return { ok: true, record: existing, portalRole };
  }

  public verifyEmail(input: {
    role?: unknown;
    email?: unknown;
    token?: unknown;
    code?: unknown;
  }):
    | { ok: true; record: IdentityAccountRecord; portalRole: PortalAccountRole }
    | { ok: false; status: number; body: Record<string, unknown> } {
    this.purgeChallenges();
    const rawToken = typeof input.token === 'string' ? input.token.trim() : '';
    const rawCode = typeof input.code === 'string' ? input.code.replace(/\s+/g, '') : '';

    let matchedChallenge: AuthChallengeRecord | undefined;

    if (rawToken) {
      const tokenHash = sha256Hex(rawToken);
      for (const ch of this.challengesById.values()) {
        if (ch.kind === 'EMAIL_VERIFICATION' && constantTimeHexEqual(ch.tokenHash, tokenHash)) {
          matchedChallenge = ch;
          break;
        }
      }
      if (!matchedChallenge) {
        return {
          ok: false,
          status: 400,
          body: { error: 'INVALID_OR_EXPIRED_TOKEN', message: 'Verification link is invalid or expired.' },
        };
      }
    } else {
      if (!isPortalAccountRole(input.role)) {
        return {
          ok: false,
          status: 400,
          body: { error: 'INVALID_PORTAL_ROLE', message: 'Valid portal role is required.' },
        };
      }
      const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
      if (!email || !EMAIL_PATTERN.test(email)) {
        return {
          ok: false,
          status: 400,
          body: { error: 'INVALID_EMAIL', message: 'Valid email is required.' },
        };
      }
      if (!/^\d{6}$/.test(rawCode)) {
        return {
          ok: false,
          status: 400,
          body: { error: 'INVALID_VERIFICATION_CODE', message: 'A 6-digit verification code is required.' },
        };
      }

      const accountKey = buildAccountKey(canonicalizeRoleScope(input.role), email);
      matchedChallenge = this.findActiveChallengeByAccount(accountKey, 'EMAIL_VERIFICATION');
      if (!matchedChallenge) {
        return {
          ok: false,
          status: 410,
          body: { error: 'VERIFICATION_EXPIRED', message: 'Verification code expired. Please request a new one.' },
        };
      }
      if (Date.now() > matchedChallenge.codeExpiresAt) {
        this.challengesById.delete(matchedChallenge.id);
        this.persistAuthState();
        return {
          ok: false,
          status: 410,
          body: { error: 'VERIFICATION_EXPIRED', message: 'Verification code expired. Please request a new one.' },
        };
      }

      matchedChallenge.attempts += 1;
      if (matchedChallenge.attempts > MAX_CHALLENGE_ATTEMPTS) {
        this.challengesById.delete(matchedChallenge.id);
        this.persistAuthState();
        return {
          ok: false,
          status: 429,
          body: { error: 'VERIFICATION_LOCKED', message: 'Too many invalid attempts. Request a new code.' },
        };
      }

      if (!constantTimeHexEqual(matchedChallenge.codeHash, sha256Hex(rawCode))) {
        this.persistAuthState();
        return {
          ok: false,
          status: 401,
          body: { error: 'INVALID_VERIFICATION_CODE', message: 'Incorrect 6-digit verification code.' },
        };
      }
    }

    const record = this.accounts.get(matchedChallenge.accountKey);
    if (!record) {
      this.challengesById.delete(matchedChallenge.id);
      this.persistAuthState();
      return {
        ok: false,
        status: 404,
        body: { error: 'ACCOUNT_NOT_FOUND', message: 'Account not found.' },
      };
    }

    const nowIso = new Date().toISOString();
    record.emailVerified = true;
    record.verifiedAt = record.verifiedAt || nowIso;
    record.updatedAt = nowIso;
    this.accounts.set(matchedChallenge.accountKey, record);
    this.clearChallengesForAccount(matchedChallenge.accountKey, 'EMAIL_VERIFICATION');
    this.persistAccounts();
    this.persistAuthState();

    return { ok: true, record, portalRole: matchedChallenge.role };
  }

  public async resendVerification(input: {
    role: unknown;
    email: unknown;
    reqOrigin?: string;
    lang?: string;
  }): Promise<{ status: number; body: Record<string, unknown> }> {
    if (!isPortalAccountRole(input.role)) {
      return {
        status: 400,
        body: { error: 'INVALID_PORTAL_ROLE', message: 'Valid portal role is required.' },
      };
    }
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    if (!email || !EMAIL_PATTERN.test(email) || email === 'guest@noor-alamani.org') {
      return {
        status: 400,
        body: { error: 'INVALID_EMAIL', message: 'Valid non-guest email is required.' },
      };
    }

    const scope = canonicalizeRoleScope(input.role);
    const accountKey = buildAccountKey(scope, email);
    const record = this.accounts.get(accountKey);

    // Anti-enumeration: if account does not exist or is already verified, return generic 200
    if (!record || record.emailVerified) {
      return {
        status: 200,
        body: {
          status: 'VERIFICATION_DISPATCHED',
          message: 'If this account requires activation, a verification email has been dispatched.',
        },
      };
    }

    const existingChallenge = this.findActiveChallengeByAccount(accountKey, 'EMAIL_VERIFICATION');
    if (existingChallenge) {
      const elapsed = Date.now() - existingChallenge.lastSentAt;
      if (elapsed < RESEND_COOLDOWN_MS) {
        const retryAfterSeconds = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
        return {
          status: 429,
          body: {
            error: 'RESEND_COOLDOWN',
            retryAfterSeconds,
            message: `Please wait ${retryAfterSeconds}s before requesting another verification email.`,
          },
        };
      }
    }

    const { challenge, mailResult } = await this.issueAndSendChallenge({
      record,
      portalRole: input.role,
      kind: 'EMAIL_VERIFICATION',
      reqOrigin: input.reqOrigin,
      lang: input.lang,
    });

    return {
      status: 200,
      body: {
        status: 'VERIFICATION_DISPATCHED',
        deliveryChannel: mailResult.deliveryChannel,
        expiresAt: challenge.codeExpiresAt,
        ...(mailResult.devPreview ? { devPreview: mailResult.devPreview } : {}),
        message: 'Verification email dispatched.',
      },
    };
  }

  public async forgotPassword(input: {
    role: unknown;
    email: unknown;
    reqOrigin?: string;
    lang?: string;
  }): Promise<{ status: number; body: Record<string, unknown> }> {
    if (!isPortalAccountRole(input.role)) {
      return {
        status: 400,
        body: { error: 'INVALID_PORTAL_ROLE', message: 'Valid portal role is required.' },
      };
    }
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    if (!email || !EMAIL_PATTERN.test(email) || email === 'guest@noor-alamani.org') {
      return {
        status: 400,
        body: { error: 'INVALID_EMAIL', message: 'Valid non-guest email is required.' },
      };
    }

    const scope = canonicalizeRoleScope(input.role);
    const accountKey = buildAccountKey(scope, email);
    const record = this.accounts.get(accountKey);

    const genericSuccess = {
      status: 'RESET_DISPATCHED',
      message: 'If an account matches this email, password reset instructions have been sent.',
    };

    if (!record) {
      return { status: 200, body: genericSuccess };
    }

    const existingChallenge = this.findActiveChallengeByAccount(accountKey, 'PASSWORD_RESET');
    if (existingChallenge && Date.now() - existingChallenge.lastSentAt < RESEND_COOLDOWN_MS) {
      return { status: 200, body: genericSuccess };
    }

    const { challenge, mailResult } = await this.issueAndSendChallenge({
      record,
      portalRole: input.role,
      kind: 'PASSWORD_RESET',
      reqOrigin: input.reqOrigin,
      lang: input.lang,
    });

    return {
      status: 200,
      body: {
        ...genericSuccess,
        deliveryChannel: mailResult.deliveryChannel,
        expiresAt: challenge.expiresAt,
        ...(mailResult.devPreview ? { devPreview: mailResult.devPreview } : {}),
      },
    };
  }

  public resetPassword(input: {
    role?: unknown;
    email?: unknown;
    token?: unknown;
    code?: unknown;
    newPassword: unknown;
  }): { status: number; body: Record<string, unknown> } {
    this.purgeChallenges();
    const newPassword = typeof input.newPassword === 'string' ? input.newPassword : '';
    const pwdCheck = validateNewPasswordStrength(newPassword);
    if (!pwdCheck.ok) {
      return {
        status: 400,
        body: { error: pwdCheck.error, message: pwdCheck.message },
      };
    }

    const rawToken = typeof input.token === 'string' ? input.token.trim() : '';
    const rawCode = typeof input.code === 'string' ? input.code.replace(/\s+/g, '') : '';

    let matchedChallenge: AuthChallengeRecord | undefined;

    if (rawToken) {
      const tokenHash = sha256Hex(rawToken);
      for (const ch of this.challengesById.values()) {
        if (ch.kind === 'PASSWORD_RESET' && constantTimeHexEqual(ch.tokenHash, tokenHash)) {
          matchedChallenge = ch;
          break;
        }
      }
      if (!matchedChallenge) {
        return {
          status: 400,
          body: { error: 'INVALID_OR_EXPIRED_TOKEN', message: 'Password reset link is invalid or expired.' },
        };
      }
    } else {
      if (!isPortalAccountRole(input.role)) {
        return {
          status: 400,
          body: { error: 'INVALID_PORTAL_ROLE', message: 'Valid portal role is required.' },
        };
      }
      const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
      if (!email || !EMAIL_PATTERN.test(email)) {
        return {
          status: 400,
          body: { error: 'INVALID_EMAIL', message: 'Valid email is required.' },
        };
      }
      if (!/^\d{6}$/.test(rawCode)) {
        return {
          status: 400,
          body: { error: 'INVALID_RESET_CODE', message: 'A 6-digit reset code is required.' },
        };
      }

      const accountKey = buildAccountKey(canonicalizeRoleScope(input.role), email);
      matchedChallenge = this.findActiveChallengeByAccount(accountKey, 'PASSWORD_RESET');
      if (!matchedChallenge || Date.now() > matchedChallenge.expiresAt) {
        if (matchedChallenge) {
          this.challengesById.delete(matchedChallenge.id);
          this.persistAuthState();
        }
        return {
          status: 410,
          body: { error: 'RESET_EXPIRED', message: 'Reset code has expired. Please request a new one.' },
        };
      }

      matchedChallenge.attempts += 1;
      if (matchedChallenge.attempts > MAX_CHALLENGE_ATTEMPTS) {
        this.challengesById.delete(matchedChallenge.id);
        this.persistAuthState();
        return {
          status: 429,
          body: { error: 'RESET_LOCKED', message: 'Too many invalid reset attempts. Request a new code.' },
        };
      }

      if (!constantTimeHexEqual(matchedChallenge.codeHash, sha256Hex(rawCode))) {
        this.persistAuthState();
        return {
          status: 401,
          body: { error: 'INVALID_RESET_CODE', message: 'Incorrect 6-digit password reset code.' },
        };
      }
    }

    const record = this.accounts.get(matchedChallenge.accountKey);
    if (!record) {
      this.challengesById.delete(matchedChallenge.id);
      this.persistAuthState();
      return {
        status: 404,
        body: { error: 'ACCOUNT_NOT_FOUND', message: 'Account not found.' },
      };
    }

    const emailBoundPwdCheck = validateNewPasswordStrength(newPassword, record.email);
    if (!emailBoundPwdCheck.ok) {
      return {
        status: 400,
        body: { error: emailBoundPwdCheck.error, message: emailBoundPwdCheck.message },
      };
    }

    const { salt, hash } = hashPasswordScrypt(newPassword);
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    record.salt = salt;
    record.passwordHash = hash;
    record.passwordUpdatedAtMs = nowMs;
    record.emailVerified = true;
    record.verifiedAt = record.verifiedAt || nowIso;
    record.updatedAt = nowIso;

    this.accounts.set(matchedChallenge.accountKey, record);
    this.loginFailures.delete(matchedChallenge.accountKey);
    this.clearChallengesForAccount(matchedChallenge.accountKey, 'PASSWORD_RESET');
    this.clearChallengesForAccount(matchedChallenge.accountKey, 'EMAIL_VERIFICATION');
    this.persistAccounts();
    this.persistAuthState();

    return {
      status: 200,
      body: {
        status: 'PASSWORD_RESET_SUCCESS',
        email: record.email,
        role: matchedChallenge.role,
        message: 'Your password has been reset successfully. You can now sign in.',
      },
    };
  }
}
