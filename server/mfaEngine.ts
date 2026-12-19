import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { UserRole } from '../shared/types.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistKvState } from './db/sovereignPersistence.ts';

interface PendingMfaChallenge {
  challengeId: string;
  role: UserRole;
  code: string;
  recipientId?: string;
  attempts: number;
  createdAt: number;
  expiresAt: number;
}

const MFA_CHALLENGE_TTL_MS = 5 * 60 * 1000;
const MFA_MAX_ATTEMPTS = 5;
const MFA_ROLE_LOCKOUT_MS = 15 * 60 * 1000;
const DEFAULT_MFA_STATE_FILE = path.resolve(process.cwd(), '.sovereign_mfa_state.json');

let activeMfaStateFilePath: string | null =
  process.env.NODE_ENV === 'test' || process.env.VITEST === 'true' ? null : DEFAULT_MFA_STATE_FILE;

const pendingMfaChallenges = new Map<string, PendingMfaChallenge>();
const roleMfaFailures = new Map<UserRole, { count: number; lockedUntil: number }>();

function loadMfaStateFromDisk(filePath: string | null): void {
  pendingMfaChallenges.clear();
  roleMfaFailures.clear();
  if (!filePath) return;
  try {
    if (!fs.existsSync(filePath)) return;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as {
      challenges?: Record<string, PendingMfaChallenge>;
      failures?: Record<string, { count: number; lockedUntil: number }>;
    };
    const now = Date.now();
    if (raw?.challenges && typeof raw.challenges === 'object') {
      for (const [id, entry] of Object.entries(raw.challenges)) {
        if (entry && typeof entry.expiresAt === 'number' && entry.expiresAt > now) {
          pendingMfaChallenges.set(id, entry);
        }
      }
    }
    if (raw?.failures && typeof raw.failures === 'object') {
      for (const [roleKey, fail] of Object.entries(raw.failures)) {
        if (!fail || typeof fail.count !== 'number') continue;
        if (fail.lockedUntil > 0 && fail.lockedUntil <= now) continue;
        roleMfaFailures.set(roleKey as UserRole, fail);
      }
    }
  } catch (err) {
    console.warn('[MFA ENGINE] Failed loading MFA state from disk:', err);
  }
}

function persistMfaStateToDisk(): void {
  if (!activeMfaStateFilePath) return;
  try {
    const challenges: Record<string, PendingMfaChallenge> = {};
    for (const [id, entry] of pendingMfaChallenges.entries()) {
      challenges[id] = entry;
    }
    const failures: Record<string, { count: number; lockedUntil: number }> = {};
    for (const [roleKey, fail] of roleMfaFailures.entries()) {
      failures[roleKey] = fail;
    }
    atomicWriteJsonSync(activeMfaStateFilePath, { challenges, failures }, { mode: 0o600 });
    void persistKvState('mfa_state', 'SECURITY', { challenges, failures });
  } catch (err) {
    console.error('[MFA ENGINE] Failed persisting MFA state to disk:', err);
  }
}

loadMfaStateFromDisk(activeMfaStateFilePath);

export function configureMfaStateFilePath(filePath: string | null): void {
  activeMfaStateFilePath = filePath;
  loadMfaStateFromDisk(filePath);
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function purgeExpiredMfaChallenges(
  now: number = Date.now()
): { purgedChallenges: number; clearedLockouts: number } {
  let purgedChallenges = 0;
  let clearedLockouts = 0;
  for (const [id, entry] of pendingMfaChallenges.entries()) {
    if (now > entry.expiresAt) {
      pendingMfaChallenges.delete(id);
      purgedChallenges++;
    }
  }
  for (const [role, fail] of roleMfaFailures.entries()) {
    if (fail.lockedUntil > 0 && now > fail.lockedUntil) {
      roleMfaFailures.delete(role);
      clearedLockouts++;
    }
  }
  if (purgedChallenges > 0 || clearedLockouts > 0) {
    persistMfaStateToDisk();
  }
  return { purgedChallenges, clearedLockouts };
}

function isRoleMfaLocked(role: UserRole, now: number = Date.now()): number {
  const entry = roleMfaFailures.get(role);
  if (!entry || entry.lockedUntil <= now) return 0;
  return Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000));
}

function recordRoleMfaFailure(role: UserRole, now: number = Date.now()): number {
  const existing = roleMfaFailures.get(role);
  const currentCount =
    existing && existing.lockedUntil > 0 && existing.lockedUntil <= now ? 0 : existing?.count || 0;
  const nextCount = currentCount + 1;
  if (nextCount >= MFA_MAX_ATTEMPTS) {
    roleMfaFailures.set(role, { count: nextCount, lockedUntil: now + MFA_ROLE_LOCKOUT_MS });
    persistMfaStateToDisk();
    return Math.ceil(MFA_ROLE_LOCKOUT_MS / 1000);
  }
  roleMfaFailures.set(role, { count: nextCount, lockedUntil: 0 });
  persistMfaStateToDisk();
  return 0;
}

export function resetMfaRoleLockoutsForTests(): void {
  roleMfaFailures.clear();
  pendingMfaChallenges.clear();
  persistMfaStateToDisk();
}

function decodeBase32(input: string): Buffer {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const ch of clean) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpToken(base32Secret: string, timestampMs: number = Date.now()): string {
  const key = decodeBase32(base32Secret);
  if (key.length === 0) return '';
  const counter = Math.floor(timestampMs / 30000);
  const msg = Buffer.alloc(8);
  msg.writeUInt32BE(Math.floor(counter / 0x100000000), 0);
  msg.writeUInt32BE(counter >>> 0, 4);
  const hmac = crypto.createHmac('sha1', key).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const codeInt =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(codeInt % 1_000_000).padStart(6, '0');
}

export function verifyTotpWindow(
  base32Secret: string,
  submittedCode: string,
  nowMs: number = Date.now()
): boolean {
  const clean = (submittedCode || '').replace(/\s+/g, '');
  if (!/^\d{6}$/.test(clean) || !base32Secret.trim()) return false;
  for (const step of [-1, 0, 1]) {
    const expected = generateTotpToken(base32Secret, nowMs + step * 30000);
    if (expected && constantTimeEquals(clean, expected)) {
      return true;
    }
  }
  return false;
}

function getConfiguredTotpSecret(role: UserRole): string {
  if (role === 'AUDITOR') {
    return (process.env.GOVERNANCE_AUDITOR_MFA_SECRET || process.env.GOVERNANCE_MFA_TOTP_SECRET || '').trim();
  }
  return (process.env.GOVERNANCE_ADMIN_MFA_SECRET || process.env.GOVERNANCE_MFA_TOTP_SECRET || '').trim();
}

export function getConfiguredStaticMfaCode(role: UserRole): string {
  if (role === 'AUDITOR') {
    return (process.env.GOVERNANCE_AUDITOR_MFA_CODE || '').trim();
  }
  return (process.env.GOVERNANCE_ADMIN_MFA_CODE || '').trim();
}

export function getConfiguredMfaEmail(role: UserRole): string {
  const raw =
    role === 'AUDITOR'
      ? process.env.GOVERNANCE_AUDITOR_MFA_EMAIL || process.env.GOVERNANCE_AUDITOR_EMAIL || ''
      : process.env.GOVERNANCE_ADMIN_MFA_EMAIL || process.env.GOVERNANCE_ADMIN_EMAIL || '';
  const trimmed = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : '';
}

export function revokePendingMfaChallenge(challengeId: string): void {
  if (pendingMfaChallenges.delete(challengeId)) {
    persistMfaStateToDisk();
  }
}

export function createMfaChallengeForRole(
  role: UserRole,
  recipientId?: string
):
  | { locked: false; challengeId: string; expiresAt: number; code: string; requiresExternalTotp: boolean }
  | { locked: true; retryAfterSeconds: number } {
  const now = Date.now();
  purgeExpiredMfaChallenges(now);

  const lockRetry = isRoleMfaLocked(role, now);
  if (lockRetry > 0) {
    return { locked: true, retryAfterSeconds: lockRetry };
  }

  const challengeId = `mfa-${crypto.randomBytes(12).toString('hex')}`;
  const code = String(crypto.randomInt(100000, 1000000));
  const expiresAt = now + MFA_CHALLENGE_TTL_MS;
  const requiresExternalTotp = Boolean(getConfiguredTotpSecret(role));

  pendingMfaChallenges.set(challengeId, {
    challengeId,
    role,
    code,
    recipientId,
    attempts: 0,
    createdAt: now,
    expiresAt,
  });
  persistMfaStateToDisk();

  return { locked: false, challengeId, expiresAt, code, requiresExternalTotp };
}

export function verifyMfaFactorOnServer(
  role: UserRole,
  options: { challengeId?: string; mfaCode?: string }
): { ok: true; method: 'totp' | 'otp' } | { ok: false; status: 401 | 429; error: string; message: string; retryAfterSeconds?: number } {
  const now = Date.now();
  purgeExpiredMfaChallenges(now);

  const lockRetry = isRoleMfaLocked(role, now);
  if (lockRetry > 0) {
    return {
      ok: false,
      status: 429,
      error: 'MFA_LOCKED',
      retryAfterSeconds: lockRetry,
      message: `Too many invalid MFA attempts. Retry in ${lockRetry}s.`,
    };
  }

  const cleanCode = (options.mfaCode || '').trim();
  if (!cleanCode) {
    return {
      ok: false,
      status: 401,
      error: 'MFA_CODE_REQUIRED',
      message: 'A 6-digit MFA verification code is required.',
    };
  }

  const totpSecret = getConfiguredTotpSecret(role);
  if (totpSecret && verifyTotpWindow(totpSecret, cleanCode)) {
    if (options.challengeId) pendingMfaChallenges.delete(options.challengeId);
    roleMfaFailures.delete(role);
    persistMfaStateToDisk();
    return { ok: true, method: 'totp' };
  }

  const staticCode = getConfiguredStaticMfaCode(role);
  if (staticCode && constantTimeEquals(cleanCode, staticCode)) {
    if (options.challengeId) pendingMfaChallenges.delete(options.challengeId);
    roleMfaFailures.delete(role);
    persistMfaStateToDisk();
    return { ok: true, method: 'otp' };
  }

  if (!options.challengeId) {
    const lockedSecs = recordRoleMfaFailure(role, now);
    if (lockedSecs > 0) {
      return {
        ok: false,
        status: 429,
        error: 'MFA_LOCKED',
        retryAfterSeconds: lockedSecs,
        message: 'Too many invalid MFA attempts. Role MFA temporarily locked.',
      };
    }
    return {
      ok: false,
      status: 401,
      error: 'INVALID_MFA_CODE',
      message: 'MFA challengeId or valid TOTP authenticator code is required.',
    };
  }

  const challenge = pendingMfaChallenges.get(options.challengeId);
  if (!challenge || challenge.role !== role) {
    const lockedSecs = recordRoleMfaFailure(role, now);
    if (lockedSecs > 0) {
      return {
        ok: false,
        status: 429,
        error: 'MFA_LOCKED',
        retryAfterSeconds: lockedSecs,
        message: 'Too many invalid MFA attempts. Role MFA temporarily locked.',
      };
    }
    return {
      ok: false,
      status: 401,
      error: 'MFA_CHALLENGE_EXPIRED',
      message: 'MFA challenge is invalid or expired. Please request a new code.',
    };
  }

  challenge.attempts += 1;
  if (challenge.attempts > MFA_MAX_ATTEMPTS) {
    pendingMfaChallenges.delete(options.challengeId);
    recordRoleMfaFailure(role, now);
    persistMfaStateToDisk();
    return {
      ok: false,
      status: 429,
      error: 'MFA_LOCKED',
      message: 'Too many invalid MFA attempts. Challenge invalidated.',
    };
  }

  if (!constantTimeEquals(cleanCode, challenge.code)) {
    const lockedSecs = recordRoleMfaFailure(role, now);
    if (lockedSecs > 0) {
      pendingMfaChallenges.delete(options.challengeId);
    }
    persistMfaStateToDisk();
    if (lockedSecs > 0) {
      return {
        ok: false,
        status: 429,
        error: 'MFA_LOCKED',
        retryAfterSeconds: lockedSecs,
        message: 'Too many invalid MFA attempts. Role MFA temporarily locked.',
      };
    }
    return {
      ok: false,
      status: 401,
      error: 'INVALID_MFA_CODE',
      message: 'Invalid 6-digit MFA verification code.',
    };
  }

  pendingMfaChallenges.delete(options.challengeId);
  roleMfaFailures.delete(role);
  persistMfaStateToDisk();
  return { ok: true, method: 'otp' };
}
