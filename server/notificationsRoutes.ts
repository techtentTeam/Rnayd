import fs from 'fs';
import path from 'path';
import type { Express, Request } from 'express';
import {
  extractBearerToken,
  isPrivilegedRole,
  requireGovernanceRoles,
  VerifiedTokenPayload,
  verifyServerToken,
} from './governanceAuth.ts';

export interface ServerNotifRecord {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  type?: string;
  linkUrl?: string;
  targetRole?: string;
  recipientId?: string;
  actionTab?: string;
  actionLabelAr?: string;
  actionLabelEn?: string;
}

const NOTIFICATIONS_LEDGER_FILE = path.resolve(process.cwd(), '.sovereign_notifications.json');
const MAX_SERVER_NOTIFS = 200;
const SERVER_NOTIF_TTL_MS = 14 * 24 * 60 * 60 * 1000;
const persistentNotifications: ServerNotifRecord[] = [];

try {
  if (fs.existsSync(NOTIFICATIONS_LEDGER_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(NOTIFICATIONS_LEDGER_FILE, 'utf-8'));
    if (Array.isArray(parsed)) {
      persistentNotifications.push(...parsed.slice(0, MAX_SERVER_NOTIFS));
    }
  }
} catch (err) {
  console.warn('[NOTIF LEDGER] Initial load fallback:', err);
}

function persistNotifsToDisk(): void {
  try {
    fs.writeFileSync(NOTIFICATIONS_LEDGER_FILE, JSON.stringify(persistentNotifications, null, 2), 'utf-8');
  } catch (err) {
    console.error('[NOTIF LEDGER] Persist warning:', err);
  }
}

function notifMatchesSession(n: ServerNotifRecord, session: VerifiedTokenPayload): boolean {
  if (n.recipientId && session.recipientId && n.recipientId !== session.recipientId) {
    return false;
  }
  if (n.recipientId && !session.recipientId && session.role !== 'ADMIN') {
    return false;
  }
  const target = n.targetRole || 'ALL';
  if (target === 'ALL' || target === session.role) return true;
  if (session.role === 'CELEBRITY' && target === 'SPONSOR') return true;
  if (session.role === 'CONTENT_SUPPORTER' && target === 'SUPPORTER') return true;
  if (session.role === 'ADMIN' && target === 'SYSTEM') return true;
  return false;
}

function notifOwnedBySession(n: ServerNotifRecord, session: VerifiedTokenPayload): boolean {
  if (n.recipientId && session.recipientId && n.recipientId !== session.recipientId) {
    return false;
  }
  if (n.recipientId && !session.recipientId && session.role !== 'ADMIN') {
    return false;
  }
  const target = n.targetRole || 'ALL';
  if (target === 'ALL') return false;
  if (session.role === 'ADMIN') return target === 'ADMIN' || target === 'SYSTEM';
  if (session.role === 'AUDITOR') return target === 'AUDITOR';
  if (session.role === 'CELEBRITY') return target === 'SPONSOR' || target === 'CELEBRITY';
  if (session.role === 'CONTENT_SUPPORTER') return target === 'SUPPORTER' || target === 'CONTENT_SUPPORTER';
  return target === session.role;
}

function canPushForTargetRole(sessionRole: string, requestedTargetRole: string): boolean {
  if (sessionRole === 'ADMIN') return true;
  if (requestedTargetRole === sessionRole) return true;
  if (sessionRole === 'CELEBRITY' && requestedTargetRole === 'SPONSOR') return true;
  if (sessionRole === 'CONTENT_SUPPORTER' && requestedTargetRole === 'SUPPORTER') return true;
  return false;
}

export function recordServerNotification(payload: Partial<ServerNotifRecord> & { title: string; body: string }): ServerNotifRecord {
  const nowMs = Date.now();
  const dupIdx = persistentNotifications.findIndex(
    (n) =>
      !n.isRead &&
      n.title === payload.title &&
      n.targetRole === (payload.targetRole || 'ALL') &&
      n.actionTab === payload.actionTab &&
      Math.abs(nowMs - (Date.parse(n.timestamp) || 0)) < 5000
  );
  if (dupIdx !== -1) {
    persistentNotifications[dupIdx] = {
      ...persistentNotifications[dupIdx],
      body: payload.body,
      timestamp: new Date(nowMs).toISOString(),
    };
    persistNotifsToDisk();
    return persistentNotifications[dupIdx];
  }

  const record: ServerNotifRecord = {
    id: payload.id || `srv-msg-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(payload.title),
    body: String(payload.body),
    timestamp: payload.timestamp || new Date(nowMs).toISOString(),
    isRead: Boolean(payload.isRead),
    type: payload.type || 'INFO',
    linkUrl: payload.linkUrl,
    targetRole: payload.targetRole || 'ALL',
    recipientId: payload.recipientId,
    actionTab: payload.actionTab,
    actionLabelAr: payload.actionLabelAr,
    actionLabelEn: payload.actionLabelEn,
  };
  persistentNotifications.unshift(record);
  if (persistentNotifications.length > MAX_SERVER_NOTIFS) {
    persistentNotifications.length = MAX_SERVER_NOTIFS;
  }
  persistNotifsToDisk();
  return record;
}

export function purgeExpiredNotifications(nowMs: number = Date.now()): number {
  const before = persistentNotifications.length;
  const fresh = persistentNotifications
    .filter((n) => {
      const ts = Date.parse(n.timestamp);
      return !Number.isFinite(ts) || nowMs - ts <= SERVER_NOTIF_TTL_MS;
    })
    .slice(0, MAX_SERVER_NOTIFS);
  const purged = before - fresh.length;
  if (purged > 0) {
    persistentNotifications.length = 0;
    persistentNotifications.push(...fresh);
    persistNotifsToDisk();
  }
  return purged;
}

function getOptionalSession(req: Request): VerifiedTokenPayload | null {
  return verifyServerToken(extractBearerToken(req));
}

export function registerNotificationsRoutes(app: Express): void {
  app.get('/api/notifications', (req, res) => {
    const requestedRole = typeof req.query.role === 'string' ? req.query.role.trim() : undefined;
    const session = getOptionalSession(req);

    if (!session) {
      if (requestedRole && requestedRole !== 'ALL') {
        return res.status(401).json({
          error: 'SOVEREIGN_AUTH_REQUIRED',
          message: 'Scoped notifications require a valid authenticated session.',
        });
      }
      const publicItems = persistentNotifications.filter((n) => (n.targetRole || 'ALL') === 'ALL');
      return res.json({ status: 'ok', total: publicItems.length, notifications: publicItems });
    }

    if (requestedRole && requestedRole !== 'ALL' && requestedRole !== session.role && session.role !== 'ADMIN') {
      if (isPrivilegedRole(requestedRole as never) || requestedRole !== session.role) {
        return res.status(403).json({
          error: 'ROLE_FORBIDDEN',
          message: 'Cannot read notifications for another role scope.',
        });
      }
    }

    const items = persistentNotifications.filter((n) => notifMatchesSession(n, session));
    return res.json({ status: 'ok', total: items.length, notifications: items });
  });

  app.post(
    '/api/notifications',
    requireGovernanceRoles(['ADMIN', 'AUDITOR', 'PUBLISHER', 'SUPPORTER', 'CONTENT_SUPPORTER', 'CELEBRITY']),
    (req, res) => {
      const session = (req as Request & { authSession: VerifiedTokenPayload }).authSession;
      const payload = req.body || {};
      if (!payload.title || !payload.body) {
        return res.status(400).json({ error: 'Title and body are required' });
      }

      const requestedTarget = typeof payload.targetRole === 'string' ? payload.targetRole : session.role;
      if (!canPushForTargetRole(session.role, requestedTarget)) {
        return res.status(403).json({
          error: 'ROLE_FORBIDDEN',
          message: `Role ${session.role} cannot publish notifications to targetRole=${requestedTarget}.`,
        });
      }

      const record = recordServerNotification({
        id: payload.id,
        title: String(payload.title),
        body: String(payload.body),
        timestamp: payload.timestamp,
        isRead: Boolean(payload.isRead),
        type: payload.type || 'INFO',
        linkUrl: payload.linkUrl,
        targetRole: requestedTarget,
        recipientId: session.role === 'ADMIN' ? payload.recipientId : session.recipientId,
        actionTab: payload.actionTab,
        actionLabelAr: payload.actionLabelAr,
        actionLabelEn: payload.actionLabelEn,
      });

      return res.json({ status: 'created', notification: record });
    }
  );

  app.patch(
    '/api/notifications/read',
    requireGovernanceRoles(['ADMIN', 'AUDITOR', 'PUBLISHER', 'SUPPORTER', 'CONTENT_SUPPORTER', 'CELEBRITY']),
    (req, res) => {
      const session = (req as Request & { authSession: VerifiedTokenPayload }).authSession;
      const { id } = req.body || {};
      let updated = 0;

      persistentNotifications.forEach((n) => {
        if (!notifMatchesSession(n, session)) return;
        if (id && n.id !== id) return;
        if (!n.isRead) {
          n.isRead = true;
          updated++;
        }
      });

      if (updated > 0) persistNotifsToDisk();
      return res.json({ status: 'ok', updated });
    }
  );

  app.delete(
    '/api/notifications',
    requireGovernanceRoles(['ADMIN', 'AUDITOR', 'PUBLISHER', 'SUPPORTER', 'CONTENT_SUPPORTER', 'CELEBRITY']),
    (req, res) => {
      const session = (req as Request & { authSession: VerifiedTokenPayload }).authSession;
      const requestedRole = typeof req.query.role === 'string' ? req.query.role.trim() : undefined;

      if (requestedRole === 'ALL' || (requestedRole && requestedRole !== session.role && session.role !== 'ADMIN')) {
        return res.status(403).json({
          error: 'ROLE_FORBIDDEN',
          message: 'Cannot clear notifications outside your authenticated role scope.',
        });
      }

      const before = persistentNotifications.length;
      const kept = persistentNotifications.filter((n) => !notifOwnedBySession(n, session));
      persistentNotifications.length = 0;
      persistentNotifications.push(...kept);
      const deleted = before - persistentNotifications.length;
      if (deleted > 0) persistNotifsToDisk();

      return res.json({ status: 'ok', deleted });
    }
  );
}
