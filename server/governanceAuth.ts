import crypto from 'crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import type { UserRole } from '../src/types';

export interface VerifiedTokenPayload {
  role: UserRole;
  sub: string;
  recipientId?: string;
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

// Ephemeral process secret if env secret is not supplied; never uses client-known PIN as signing key
const RUNTIME_RANDOM_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return (
    process.env.GOVERNANCE_SESSION_SECRET ||
    process.env.CRON_SECRET ||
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

export function verifyGovernancePinOnServer(role: UserRole, pin: string): boolean {
  if (!isPrivilegedRole(role)) return false;
  const trimmed = (pin || '').trim();
  if (!trimmed) return false;

  const expectedAdminPin = (process.env.GOVERNANCE_ADMIN_PIN || '2026').trim();
  const expectedAuditorPin = (process.env.GOVERNANCE_AUDITOR_PIN || expectedAdminPin).trim();
  const expected = role === 'AUDITOR' ? expectedAuditorPin : expectedAdminPin;
  if (!expected) return false;
  return constantTimeEquals(trimmed, expected);
}

export function issueServerToken(options: {
  role: UserRole;
  sub?: string;
  recipientId?: string;
  ttlMs?: number;
}): { token: string; expiresAt: number } {
  const now = Date.now();
  const ttl = options.ttlMs ?? (isPrivilegedRole(options.role) ? GOVERNANCE_TTL_MS : SCOPED_TTL_MS);
  const payload: VerifiedTokenPayload = {
    role: options.role,
    sub: options.sub || `${options.role.toLowerCase()}-session`,
    recipientId: options.recipientId,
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

export function requireGovernanceRoles(
  allowedRoles: readonly UserRole[],
  options: { allowCron?: boolean; ssotReference?: string } = {}
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const token = extractBearerToken(req);

    if (options.allowCron && isCronSecretValid(token)) {
      req.isCronAuth = true;
      req.authSession = {
        role: 'ADMIN',
        sub: 'SYSTEM_CRON_SCHEDULER',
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

    if (!allowedRoles.includes(session.role)) {
      return res.status(403).json({
        error: 'ROLE_FORBIDDEN',
        message: `Access restricted to roles: ${allowedRoles.join(', ')}.`,
        ssotReference: options.ssotReference || 'SOVP-SEC-AUTH-001',
      });
    }

    req.authSession = session;
    return next();
  };
}

export function registerAuthRoutes(app: Express): void {
  app.post('/api/governance/session', (req, res) => {
    const { role, pin, recipientId } = req.body || {};
    if (!isValidRole(role)) {
      return res.status(400).json({ error: 'INVALID_ROLE', message: 'Valid user role is required.' });
    }

    if (isPrivilegedRole(role)) {
      if (!verifyGovernancePinOnServer(role, typeof pin === 'string' ? pin : '')) {
        console.warn(`[SECURITY ALERT] Failed governance PIN attempt for role=${role} from IP: ${req.ip || 'unknown'}`);
        return res.status(401).json({
          error: 'INVALID_GOVERNANCE_PIN',
          message: 'Governance PIN verification failed.',
          ssotReference: 'SOVP-SEC-AUTH-001',
        });
      }
    }

    const safeRecipientId =
      typeof recipientId === 'string' && recipientId.trim() ? recipientId.trim().slice(0, 64) : undefined;
    const issued = issueServerToken({
      role,
      sub: safeRecipientId || `${role}_PORTAL`,
      recipientId: safeRecipientId,
    });

    return res.json({
      status: 'authenticated',
      role,
      recipientId: safeRecipientId,
      token: issued.token,
      expiresAt: issued.expiresAt,
      authoritySource: 'SOURCE_OF_TRUTH',
    });
  });

  app.get('/api/governance/session/verify', (req, res) => {
    const session = verifyServerToken(extractBearerToken(req));
    if (!session) {
      return res.status(401).json({ authenticated: false, error: 'INVALID_OR_EXPIRED_SESSION' });
    }
    return res.json({
      authenticated: true,
      role: session.role,
      recipientId: session.recipientId,
      expiresAt: session.exp,
    });
  });
}
