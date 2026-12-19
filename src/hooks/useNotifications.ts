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
  resolveEffectiveNotificationPersona,
  resolveNotificationSessionContext,
  sanitizeNotificationsList,
  ScopedNotification,
  sortAndFilterNotifications,
} from '../lib/notificationRoleUtils';
import {
  applyVisitorReadState,
  dispatchBrowserPushAlert,
  markVisitorReadIds,
  mergeIncomingServerNotifications,
  upsertScopedNotification,
} from '../lib/visitorNotificationReadStore';
import { CONTENT_SUPPORTER_PROFILE_KEY, SUPPORTER_PROFILE_KEY } from '../lib/supporterStorageSync';
import {
  readNotificationSoundStorage,
  resolveActiveSettingsScope,
  SETTINGS_SCOPED_PREFIX,
  writeNotificationSoundStorage,
} from '../lib/appSettingsConfig';
import { getNotificationEventLocale } from '../lib/i18n/bundles/bundle3a/notifEventsResolver';

const STORAGE_KEY = 'noor_amani_sovereign_notifications_v1';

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
  const [profileRevision, setProfileRevision] = useState<number>(0);

  const activeSettingsScope = useMemo(() => {
    void profileRevision;
    return resolveActiveSettingsScope(activeRole).scope;
  }, [activeRole, profileRevision]);

  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() =>
    readNotificationSoundStorage(resolveActiveSettingsScope(activeRole).scope)
  );

  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  const [filterMode, setFilterMode] = useState<NotificationFilterMode>('ALL');

  useEffect(() => {
    setIsSoundEnabled(readNotificationSoundStorage(activeSettingsScope));
  }, [activeSettingsScope]);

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
    const bumpRevision = () => setProfileRevision((rev) => rev + 1);
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === SUPPORTER_PROFILE_KEY || e.key === CONTENT_SUPPORTER_PROFILE_KEY) {
        bumpRevision();
      }
      if (!e.key || e.key.startsWith(SETTINGS_SCOPED_PREFIX)) {
        setIsSoundEnabled(readNotificationSoundStorage(activeSettingsScope));
        bumpRevision();
      }
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', bumpRevision);
    const unsubSupported = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', bumpRevision);
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', bumpRevision);
    const unsubTab = eventBus.subscribe('SECTOR_TAB_CHANGED', bumpRevision);
    const unsubSettings = eventBus.subscribe<{ key?: string; value?: boolean; scope?: string }>(
      'SETTINGS_PREF_UPDATED',
      (evt) => {
        if (evt.payload?.scope && evt.payload.scope !== activeSettingsScope) return;
        if (evt.payload?.key === 'sound' && typeof evt.payload.value === 'boolean') {
          setIsSoundEnabled(evt.payload.value);
        } else if (evt.payload?.key === 'supporterNotifyMin') {
          bumpRevision();
        }
      }
    );
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', bumpRevision);
      unsubSupported();
      unsubProfile();
      unsubTab();
      unsubSettings();
    };
  }, [activeSettingsScope]);

  const sessionContext = useMemo(() => {
    void profileRevision;
    const profileSnapshot = readBrowserSessionSnapshot(activeRole);
    return resolveNotificationSessionContext(activeRole, {
      ...profileSnapshot,
      hasSessionActivity: false,
      currentTab,
    });
  }, [activeRole, currentTab, profileRevision]);

  const effectivePersona = useMemo(
    () => resolveEffectiveNotificationPersona(activeRole, sessionContext),
    [activeRole, sessionContext]
  );

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const roleNotifications = useMemo(() => {
    const matched = notifications.filter((n) => notificationMatchesRole(n, activeRole, sessionContext));
    return sortAndFilterNotifications(applyVisitorReadState(matched, sessionContext.isGuestMode), 'ALL');
  }, [notifications, activeRole, sessionContext]);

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

  useEffect(() => {
    let active = true;
    const fetchRole = sessionContext.isGuestMode ? 'VISITOR' : activeRole;
    apiAdapter
      .fetchNotifications(fetchRole, sessionContext.activeAccountId, {
        isGuestMode: sessionContext.isGuestMode,
      })
      .then((res) => {
        if (!active || !res.success || res.notifications.length === 0) return;
        setNotifications((prev) =>
          sanitizeNotificationsList(
            mergeIncomingServerNotifications(
              prev,
              res.notifications as ScopedNotification[],
              sessionContext.isGuestMode
            )
          )
        );
      });
    return () => {
      active = false;
    };
  }, [activeRole, sessionContext.activeAccountId, sessionContext.isGuestMode]);

  const markAsRead = useCallback(
    (id: string) => {
      if (sessionContext.isGuestMode) {
        markVisitorReadIds([id]);
      } else {
        void apiAdapter.markNotificationsRead({
          id,
          role: activeRole,
          recipientId: sessionContext.activeAccountId,
        });
      }
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    },
    [activeRole, sessionContext.activeAccountId, sessionContext.isGuestMode]
  );

  const markAllAsRead = useCallback(
    (targetRole?: UserRole) => {
      const scopedRole = targetRole || activeRole;
      if (sessionContext.isGuestMode) {
        const guestIds = roleNotifications.filter((n) => !n.isRead).map((n) => n.id);
        markVisitorReadIds(guestIds);
      } else {
        void apiAdapter.markNotificationsRead({
          role: scopedRole,
          recipientId: sessionContext.activeAccountId,
        });
      }
      setNotifications((prev) =>
        prev.map((n) => (notificationMatchesRole(n, scopedRole, sessionContext) ? { ...n, isRead: true } : n))
      );
    },
    [activeRole, roleNotifications, sessionContext]
  );

  const clearAll = useCallback(() => setNotifications([]), []);
  const clearRoleNotifications = useCallback(
    (targetRole?: UserRole | 'ALL') => {
      const scopedRole = targetRole || activeRole;
      setNotifications((prev) =>
        scopedRole === 'ALL' ? [] : prev.filter((n) => !notificationOwnedByRole(n, scopedRole, sessionContext))
      );
      if (!sessionContext.isGuestMode) {
        void apiAdapter.clearServerNotifications(scopedRole, sessionContext.activeAccountId);
      }
    },
    [activeRole, sessionContext]
  );
  const clearNotificationError = useCallback(() => setNotificationError(null), []);
  const toggleSound = useCallback(() => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    writeNotificationSoundStorage(next, activeSettingsScope);
    eventBus.publish('SETTINGS_PREF_UPDATED', {
      key: 'sound',
      value: next,
      scope: activeSettingsScope,
    });
  }, [isSoundEnabled, activeSettingsScope]);

  const addNotification = useCallback(
    (notif: Omit<ScopedNotification, 'id' | 'timestamp' | 'isRead'>) => {
      const nowMs = Date.now();
      setNotifications((prev) => {
        const { next, created } = upsertScopedNotification(prev, notif, nowMs);
        if (created) {
          void apiAdapter.pushNotification(created as unknown as Record<string, unknown>);
        }
        return sanitizeNotificationsList(next, nowMs);
      });
      if (isSoundEnabled) playSovereignChime();
    },
    [isSoundEnabled]
  );

  useEffect(() => {
    const unsubPublisher = eventBus.subscribe('PUBLISHER_VISITED', (event: SectorEvent) => {
      const notice = buildPublisherVisitedNotice(
        event,
        lang,
        activeRole,
        sessionContext.activeAccountId,
        sessionContext.isGuestMode,
        activeSettingsScope
      );
      if (notice) addNotification(notice);
    });
    const unsubAdminDispatch = eventBus.subscribe<ScopedNotification>(
      'ADMIN_NOTIFICATION_DISPATCHED',
      (event) => {
        const dispatched = event.payload;
        if (!dispatched || typeof dispatched.id !== 'string') return;
        setNotifications((prev) => {
          const withoutDup = prev.filter((item) => item.id !== dispatched.id);
          return sanitizeNotificationsList([dispatched, ...withoutDup]);
        });
        if (isSoundEnabled && notificationMatchesRole(dispatched, activeRole, sessionContext)) {
          playSovereignChime();
        }
      }
    );
    const unsubWeights = eventBus.subscribe('FAIR_WEIGHTS_UPDATED', () => {
      addNotification(buildFairWeightsUpdatedNotice(lang));
    });
    const unsubReport = eventBus.subscribe('REPORT_SUBMITTED', (event: SectorEvent) => {
      addNotification(buildReportSubmittedNotice(event, lang));
    });
    const unsubVerification = eventBus.subscribe('VERIFICATION_REQUEST_ADDED', (event: SectorEvent) => {
      const mapped = buildVerificationAddedNotice(event, lang);
      addNotification(mapped.notification);
      dispatchBrowserPushAlert(mapped.pushAlert);
    });
    const unsubDecision = eventBus.subscribe('VERIFICATION_DECISION_MADE', (event: SectorEvent) => {
      addNotification(buildVerificationDecisionNotice(event, lang));
    });
    const unsubResolved = eventBus.subscribe('REPORT_RESOLVED', (event: SectorEvent) => {
      addNotification(buildReportResolvedNotice(event, lang));
    });

    return () => {
      unsubPublisher();
      unsubAdminDispatch();
      unsubWeights();
      unsubReport();
      unsubVerification();
      unsubDecision();
      unsubResolved();
    };
  }, [addNotification, activeRole, sessionContext, lang, isSoundEnabled, activeSettingsScope]);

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
    effectivePersona,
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
