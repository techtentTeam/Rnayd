import { useState, useEffect, useCallback, useMemo } from 'react';
import { Language, UserRole } from '../types';
import { eventBus, SectorEvent } from '../services/eventBus';
import { apiAdapter } from '../services/apiAdapter';
import { playSovereignChime } from '../services/notificationAudioService';
import {
  buildFairWeightsUpdatedNotice,
  buildPublisherVisitedNotice,
  buildReportResolvedNotice,
  buildReportSubmittedNotice,
  buildVerificationAddedNotice,
  buildVerificationDecisionNotice,
} from '../services/notificationEventMapper';
import {
  NotificationFilterMode,
  notificationMatchesRole,
  notificationOwnedByRole,
  readBrowserSessionSnapshot,
  resolveNotificationSessionContext,
  sanitizeNotificationsList,
  ScopedNotification,
  sortAndFilterNotifications,
} from '../lib/notificationRoleUtils';
import { CONTENT_SUPPORTER_PROFILE_KEY } from '../lib/supporterStorageSync';
import { getNotificationEventLocale } from '../lib/i18n/bundles/bundle3a/notifEventsResolver';

const STORAGE_KEY = 'noor_amani_sovereign_notifications_v1';
const SOUND_PREF_KEY = 'noor_amani_notification_sound_enabled';

export function useNotifications(
  activeRole: UserRole = 'SUPPORTER',
  currentTab?: string,
  lang: Language = 'ar'
) {
  const [notifications, setNotifications] = useState<ScopedNotification[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage?.removeItem(STORAGE_KEY);
        const saved = window.sessionStorage?.getItem(STORAGE_KEY);
        if (saved) return sanitizeNotificationsList(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to parse notifications from storage:', e);
    }
    return [];
  });

  const [notificationError, setNotificationError] = useState<string | null>(null);

  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() => {
    try {
      const pref = localStorage.getItem(SOUND_PREF_KEY);
      return pref !== null ? JSON.parse(pref) : true;
    } catch {
      return true;
    }
  });

  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [hasSessionActivity, setHasSessionActivity] = useState<boolean>(false);
  const [filterMode, setFilterMode] = useState<NotificationFilterMode>('ALL');
  const [profileRevision, setProfileRevision] = useState<number>(0);

  // Sync ephemeral notification ledger to sessionStorage (prevents cross-session role leakage on shared devices)
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
      }
    } catch (e) {
      console.warn('Failed to save notifications to sessionStorage:', e);
    }
  }, [notifications]);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_PREF_KEY, JSON.stringify(isSoundEnabled));
    } catch (e) {
      console.warn('Failed to save sound pref:', e);
    }
  }, [isSoundEnabled]);

  // Sync live supporter profile & sound settings updates within the active tab or cross-tab storage
  useEffect(() => {
    const bumpRevision = () => setProfileRevision((rev) => rev + 1);
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === 'noor_supporter_profile' || e.key === CONTENT_SUPPORTER_PROFILE_KEY) {
        bumpRevision();
      }
      if (!e.key || e.key === SOUND_PREF_KEY) {
        try {
          const pref = localStorage.getItem(SOUND_PREF_KEY);
          setIsSoundEnabled(pref !== null ? JSON.parse(pref) !== false : true);
        } catch {
          setIsSoundEnabled(true);
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    const unsubSupported = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', bumpRevision);
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', bumpRevision);
    const unsubSettings = eventBus.subscribe<{ key?: string; value?: boolean }>(
      'SETTINGS_PREF_UPDATED',
      (evt) => {
        if (evt.payload?.key === 'sound' && typeof evt.payload.value === 'boolean') {
          setIsSoundEnabled(evt.payload.value);
        }
      }
    );
    return () => {
      window.removeEventListener('storage', handleStorage);
      unsubSupported();
      unsubProfile();
      unsubSettings();
    };
  }, []);

  const sessionContext = useMemo(() => {
    void profileRevision;
    const profileSnapshot = readBrowserSessionSnapshot(activeRole);
    return resolveNotificationSessionContext(activeRole, {
      ...profileSnapshot,
      hasSessionActivity,
      currentTab,
    });
  }, [activeRole, currentTab, hasSessionActivity, profileRevision]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const roleNotifications = useMemo(
    () =>
      sortAndFilterNotifications(
        notifications.filter((n) => notificationMatchesRole(n, activeRole, sessionContext)),
        'ALL'
      ),
    [notifications, activeRole, sessionContext]
  );

  const filteredRoleNotifications = useMemo(
    () => sortAndFilterNotifications(roleNotifications, filterMode),
    [roleNotifications, filterMode]
  );

  const roleUnreadCount = useMemo(
    () => roleNotifications.filter((n) => !n.isRead).length,
    [roleNotifications]
  );

  const hasOwnedRoleNotifications = useMemo(
    () => roleNotifications.some((n) => notificationOwnedByRole(n, activeRole, sessionContext)),
    [roleNotifications, activeRole, sessionContext]
  );

  // Sync OS Launcher App Badge API strictly with active role/session unread count
  useEffect(() => {
    if (typeof window === 'undefined' || !('navigator' in window)) return;
    const nav = navigator as Navigator & {
      setAppBadge?: (count?: number) => Promise<void>;
      clearAppBadge?: () => Promise<void>;
    };
    if (roleUnreadCount > 0 && nav.setAppBadge) {
      nav.setAppBadge(roleUnreadCount).catch((err) => console.error('Error in Noor Al-Amani Module:', err));
    } else if (roleUnreadCount === 0 && nav.clearAppBadge) {
      nav.clearAppBadge().catch((err) => console.error('Error in Noor Al-Amani Module:', err));
    }
  }, [roleUnreadCount]);

  // Fetch server notification ledger gracefully and merge without losing local items
  useEffect(() => {
    let active = true;
    apiAdapter.fetchNotifications(activeRole, sessionContext.activeAccountId).then((res) => {
      if (!active || !res.success || res.notifications.length === 0) return;
      setNotifications((prev) => {
        const byId = new Set(prev.map((n) => n.id));
        const incoming = (res.notifications as ScopedNotification[]).filter((n) => n && n.id && !byId.has(n.id));
        return incoming.length > 0 ? sanitizeNotificationsList([...incoming, ...prev]) : prev;
      });
    });
    return () => {
      active = false;
    };
  }, [activeRole, sessionContext.activeAccountId]);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    void apiAdapter.markNotificationsRead({ id });
  }, []);

  const markAllAsRead = useCallback(
    (targetRole?: UserRole) => {
      const scopedRole = targetRole || activeRole;
      setNotifications((prev) =>
        prev.map((n) => (notificationMatchesRole(n, scopedRole, sessionContext) ? { ...n, isRead: true } : n))
      );
      void apiAdapter.markNotificationsRead({ role: scopedRole, recipientId: sessionContext.activeAccountId });
    },
    [activeRole, sessionContext]
  );

  const clearAll = useCallback(() => setNotifications([]), []);
  const clearRoleNotifications = useCallback(
    (targetRole?: UserRole | 'ALL') => {
      const scopedRole = targetRole || activeRole;
      setNotifications((prev) =>
        scopedRole === 'ALL' ? [] : prev.filter((n) => !notificationOwnedByRole(n, scopedRole, sessionContext))
      );
      void apiAdapter.clearServerNotifications(scopedRole, sessionContext.activeAccountId);
    },
    [activeRole, sessionContext]
  );
  const clearNotificationError = useCallback(() => setNotificationError(null), []);
  const toggleSound = useCallback(() => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'sound', value: next });
  }, [isSoundEnabled]);

  const addNotification = useCallback(
    (notif: Omit<ScopedNotification, 'id' | 'timestamp' | 'isRead'>) => {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();

      setNotifications((prev) => {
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
          return sanitizeNotificationsList(merged, nowMs);
        }
        const newMsg: ScopedNotification = {
          ...notif,
          id: `msg-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: nowIso,
          isRead: false,
        };
        void apiAdapter.pushNotification(newMsg as unknown as Record<string, unknown>);
        return sanitizeNotificationsList([newMsg, ...prev], nowMs);
      });

      if (isSoundEnabled) {
        playSovereignChime();
      }
    },
    [isSoundEnabled]
  );

  // Sovereign Real Live Event Subscriptions (15-Locale Clean via notificationEventMapper)
  useEffect(() => {
    const unsubPublisher = eventBus.subscribe('PUBLISHER_VISITED', (event: SectorEvent) => {
      setHasSessionActivity(true);
      const notice = buildPublisherVisitedNotice(event, lang, activeRole, sessionContext.activeAccountId);
      if (notice) addNotification(notice);
    });
    const unsubWeights = eventBus.subscribe('FAIR_WEIGHTS_UPDATED', () => {
      addNotification(buildFairWeightsUpdatedNotice(lang));
    });
    const unsubReport = eventBus.subscribe('REPORT_SUBMITTED', (event: SectorEvent) => {
      addNotification(buildReportSubmittedNotice(event, lang));
    });
    const unsubVerification = eventBus.subscribe('VERIFICATION_REQUEST_ADDED', (event: SectorEvent) => {
      const mapped = buildVerificationAddedNotice(event, lang);
      addNotification(mapped.notification);
      if (mapped.pushAlert && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        const pushAlert = mapped.pushAlert;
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
    });
    const unsubDecision = eventBus.subscribe('VERIFICATION_DECISION_MADE', (event: SectorEvent) => {
      addNotification(buildVerificationDecisionNotice(event, lang));
    });
    const unsubResolved = eventBus.subscribe('REPORT_RESOLVED', (event: SectorEvent) => {
      addNotification(buildReportResolvedNotice(event, lang));
    });

    return () => {
      unsubPublisher();
      unsubWeights();
      unsubReport();
      unsubVerification();
      unsubDecision();
      unsubResolved();
    };
  }, [addNotification, activeRole, sessionContext.activeAccountId, lang]);

  // Request Notification Permission cleanly using unified Workbox SW (Zero mock tokens, zero window.alert)
  const requestPermission = useCallback(async () => {
    const copy = getNotificationEventLocale(lang);
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationError(copy.unsupportedBrowserError);
      return 'denied' as NotificationPermission;
    }

    try {
      setNotificationError(null);
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === 'granted' && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(copy.welcomePushTitle, {
          body: copy.welcomePushBody,
          icon: '/pwa-icon-192.png',
          tag: 'welcome-noor',
        });
      }
      return res;
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      return 'denied' as NotificationPermission;
    }
  }, [lang]);

  return {
    notifications,
    roleNotifications,
    filteredRoleNotifications,
    filterMode,
    setFilterMode,
    unreadCount,
    roleUnreadCount,
    hasOwnedRoleNotifications,
    isGuestMode: sessionContext.isGuestMode,
    permission,
    isSoundEnabled,
    notificationError,
    requestPermission,
    clearNotificationError,
    markAsRead,
    markAllAsRead,
    clearAll,
    clearRoleNotifications,
    toggleSound,
    addNotification,
  };
}
