import type { ScopedNotification } from './notificationRoleUtils';

const VISITOR_READ_IDS_KEY = 'noor_visitor_read_notif_ids';
const MAX_VISITOR_READ_IDS = 200;

export function readVisitorReadIds(): Set<string> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return new Set();
  }
  try {
    const raw = window.localStorage.getItem(VISITOR_READ_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string' && id.trim().length > 0));
  } catch (err) {
    console.warn('[VisitorNotifStore] Failed to parse read IDs:', err);
    return new Set();
  }
}

export function markVisitorReadIds(ids: string[]): void {
  if (typeof window === 'undefined' || !window.localStorage || ids.length === 0) {
    return;
  }
  try {
    const current = Array.from(readVisitorReadIds());
    const merged = Array.from(new Set([...current, ...ids.filter((id) => typeof id === 'string' && id.trim())]));
    const bounded = merged.slice(-MAX_VISITOR_READ_IDS);
    window.localStorage.setItem(VISITOR_READ_IDS_KEY, JSON.stringify(bounded));
  } catch (err) {
    console.warn('[VisitorNotifStore] Failed to persist read IDs:', err);
  }
}

export function applyVisitorReadState(
  list: ScopedNotification[],
  isGuestMode: boolean
): ScopedNotification[] {
  if (!isGuestMode) return list;
  const readSet = readVisitorReadIds();
  if (readSet.size === 0) return list;
  return list.map((item) => (readSet.has(item.id) && !item.isRead ? { ...item, isRead: true } : item));
}

export function mergeIncomingServerNotifications(
  prev: ScopedNotification[],
  incoming: ScopedNotification[],
  isGuestMode: boolean
): ScopedNotification[] {
  const readSet = isGuestMode ? readVisitorReadIds() : new Set<string>();
  const existingMap = new Map(prev.map((n) => [n.id, n]));
  const incomingIds = new Set<string>();
  const updatedList: ScopedNotification[] = [];

  for (const raw of incoming) {
    if (!raw || typeof raw.id !== 'string') continue;
    incomingIds.add(raw.id);
    const localExisting = existingMap.get(raw.id);
    const mergedRead = Boolean(raw.isRead) || Boolean(localExisting?.isRead) || readSet.has(raw.id);
    updatedList.push({ ...raw, isRead: mergedRead });
  }

  for (const existing of prev) {
    if (!incomingIds.has(existing.id)) {
      updatedList.push(
        isGuestMode && readSet.has(existing.id) ? { ...existing, isRead: true } : existing
      );
    }
  }

  return updatedList;
}

export function upsertScopedNotification(
  prev: ScopedNotification[],
  notif: Omit<ScopedNotification, 'id' | 'timestamp' | 'isRead'>,
  nowMs: number
): { next: ScopedNotification[]; created?: ScopedNotification } {
  const nowIso = new Date(nowMs).toISOString();
  const dupIdx = prev.findIndex(
    (n) =>
      !n.isRead &&
      (notif.templateKey ? n.templateKey === notif.templateKey : n.title === notif.title) &&
      n.targetRole === notif.targetRole &&
      n.actionTab === notif.actionTab &&
      Math.abs(nowMs - (Date.parse(n.timestamp) || 0)) < 5000
  );
  if (dupIdx !== -1) {
    const merged = prev.map((item, idx) =>
      idx === dupIdx
        ? {
            ...item,
            title: notif.title,
            body: notif.body,
            templateParams: notif.templateParams ?? item.templateParams,
            timestamp: nowIso,
            actionContext: notif.actionContext ?? item.actionContext,
          }
        : item
    );
    return { next: merged };
  }
  const created: ScopedNotification = {
    ...notif,
    id: `msg-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: nowIso,
    isRead: false,
  };
  return { next: [created, ...prev], created };
}

export function dispatchBrowserPushAlert(pushAlert?: {
  title: string;
  body: string;
  tag: string;
}): void {
  if (!pushAlert || typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
    return;
  }
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker?.ready) {
      void navigator.serviceWorker.ready
        .then((reg) =>
          reg.showNotification(pushAlert.title, {
            body: pushAlert.body,
            icon: '/pwa-icon-192.png',
            tag: pushAlert.tag,
          })
        )
        .catch((err) => {
          console.debug('[Noor Al-Amani] SW showNotification fallback omitted:', err);
        });
    } else {
      new Notification(pushAlert.title, {
        body: pushAlert.body,
        icon: '/pwa-icon-192.png',
        tag: pushAlert.tag,
      });
    }
  } catch (e) {
    console.warn('[Noor Al-Amani] Notification trigger note:', e);
  }
}
