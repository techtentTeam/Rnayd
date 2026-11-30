import { useState, useEffect, useCallback, useMemo } from 'react';
import { SovereignNotification, UserRole } from '../types';
import { eventBus, SectorEvent } from '../services/eventBus';
import { apiAdapter } from '../services/apiAdapter';
import {
  NotificationFilterMode,
  notificationMatchesRole,
  notificationOwnedByRole,
  playSovereignChime,
  readBrowserSessionSnapshot,
  resolveNotificationSessionContext,
  sanitizeNotificationsList,
  ScopedNotification,
  sortAndFilterNotifications,
} from '../lib/notificationRoleUtils';
import { CONTENT_SUPPORTER_PROFILE_KEY } from '../lib/supporterStorageSync';
import { readSupporterNotifyMinStorage } from '../lib/appSettingsConfig';

const STORAGE_KEY = 'noor_amani_sovereign_notifications_v1';
const SOUND_PREF_KEY = 'noor_amani_notification_sound_enabled';
let swRegistrationTriggered = false;

const INITIAL_NOTIFICATIONS: SovereignNotification[] = [
  { id: 'msg-supporter-101', title: 'تأكيد إسناد القنوات الميدانية', body: 'سجل إسنادك لقنوات الأمل نشط. تم احتساب فتح الروابط المحايدة ضمن مؤشر التمكين الذاتي.', timestamp: new Date().toISOString(), isRead: false, type: 'SUCCESS', targetRole: 'SUPPORTER', actionTab: 'supporter', actionLabelAr: 'سجل إسنادي', actionLabelEn: 'My Support Log' },
  { id: 'msg-publisher-102', title: 'حوكمة فهرسة القناة الميدانية', body: 'تمت مطابقة معايير التوثيق الميداني لقناتك، وخوارزمية العدالة FairScore تمنحك أولوية الظهور العادل.', timestamp: new Date(Date.now() - 1800000).toISOString(), isRead: false, type: 'SYSTEM', targetRole: 'PUBLISHER', actionTab: 'publisher', actionLabelAr: 'بوابة الناشر', actionLabelEn: 'Publisher Portal' },
  { id: 'msg-sponsor-103', title: 'فرصة تبني واحتضان بمسار دلال', body: 'تم إدراج مبادرة نسائية تعليمية جديدة في مسرح الكفالة بانتظار الرعاية والإسناد المباشر.', timestamp: new Date(Date.now() - 3600000).toISOString(), isRead: false, type: 'INFO', targetRole: 'SPONSOR', actionTab: 'dalal', actionLabelAr: 'مسرح الكفالة', actionLabelEn: 'Sponsorship Theatre' },
  { id: 'msg-general-104', title: 'رادار الأزمات الإنسانية الدولية (UN Radar)', body: 'إنذار جديد من تقارير OCHA و IPC لرصد بؤر الاحتياج في غزة والسودان وتوجيه الدعم المرجعي إليها.', timestamp: new Date(Date.now() - 7200000).toISOString(), isRead: true, type: 'WARNING', targetRole: 'ALL', actionTab: 'home', actionLabelAr: 'استعراض الرادار', actionLabelEn: 'View Radar' },
];

export function useNotifications(activeRole: UserRole = 'SUPPORTER', currentTab?: string) {
  const [notifications, setNotifications] = useState<ScopedNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return sanitizeNotificationsList(JSON.parse(saved));
    } catch (e) {
      console.warn('Failed to parse notifications from storage:', e);
    }
    return INITIAL_NOTIFICATIONS;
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

  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [hasSessionActivity, setHasSessionActivity] = useState<boolean>(false);
  const [filterMode, setFilterMode] = useState<NotificationFilterMode>('ALL');
  const [profileRevision, setProfileRevision] = useState<number>(0);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.warn('Failed to save notifications to storage:', e);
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
    const nav = navigator as Navigator & { setAppBadge?: (count?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
    if (roleUnreadCount > 0 && nav.setAppBadge) {
      nav.setAppBadge(roleUnreadCount).catch((err) => console.error('Error in Noor Al-Amani Module:', err));
    } else if (roleUnreadCount === 0 && nav.clearAppBadge) {
      nav.clearAppBadge().catch((err) => console.error('Error in Noor Al-Amani Module:', err));
    }
  }, [roleUnreadCount]);

  // Register Service Worker for PWA / FCM (Guarded Single Registration)
  useEffect(() => {
    if (!swRegistrationTriggered && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      swRegistrationTriggered = true;
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then((reg) => console.log('[Noor Al-Amani] Notification Service Worker registered:', reg.scope))
        .catch((err) => console.warn('[Noor Al-Amani] SW registration note:', err));
    }
  }, []);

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
    return () => { active = false; };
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
            n.title === notif.title &&
            n.targetRole === notif.targetRole &&
            n.actionTab === notif.actionTab &&
            Math.abs(nowMs - (Date.parse(n.timestamp) || 0)) < 5000
        );
        if (dupIdx !== -1) {
          const merged = prev.map((item, idx) =>
            idx === dupIdx ? { ...item, body: notif.body, timestamp: nowIso, actionContext: notif.actionContext ?? item.actionContext } : item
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

  // Sovereign Real Live Event Subscriptions
  useEffect(() => {
    const unsubPublisher = eventBus.subscribe('PUBLISHER_VISITED', (event: SectorEvent) => {
      setHasSessionActivity(true);
      if (!readSupporterNotifyMinStorage()) {
        return;
      }
      const data = (event.payload || {}) as {
        publisherName?: string;
        channelName?: string;
        publisher?: { name?: string };
      };
      const name = data.channelName || data.publisherName || data.publisher?.name || 'قناة أمل ميدانية';
      const isContentSupporter = activeRole === 'CONTENT_SUPPORTER';
      addNotification({
        title: 'احتساب إسناد مباشر للقناة',
        body: `تم احتساب فتحك للرابط المرجعي لقناة «${name}» بنجاح في مؤشر التمكين الذاتي.`,
        type: 'SUCCESS',
        targetRole: isContentSupporter ? 'CONTENT_SUPPORTER' : 'SUPPORTER',
        actionTab: isContentSupporter ? 'contentSupporter' : 'supporter',
        recipientId: sessionContext.activeAccountId,
        actionLabelAr: 'سجل إسنادي',
        actionLabelEn: 'My Support Log',
      });
    });

    const unsubWeights = eventBus.subscribe('FAIR_WEIGHTS_UPDATED', () => {
      addNotification({
        title: 'تحديث معايير خوارزمية FairScore',
        body: 'تمت إعادة معايرة أوزان خوارزمية العدالة لضمان التوزيع العادل لفرص الظهور لكافة الناشرين.',
        type: 'SYSTEM',
        targetRole: 'PUBLISHER',
        actionTab: 'publisher',
        actionLabelAr: 'بوابة الناشر',
        actionLabelEn: 'Publisher Portal',
      });
    });

    const unsubReport = eventBus.subscribe('REPORT_SUBMITTED', (event: SectorEvent) => {
      const data = (event.payload || {}) as { reason?: string };
      addNotification({
        title: 'استلام بلاغ تدقيق حوكمي',
        body: `تم تسجيل بلاغ تدقيق برقم أمني مؤرخ (${data.reason || 'مراجعة معايير'}). النظام قيد الفحص المحايد.`,
        type: 'WARNING',
        targetRole: 'ADMIN',
        actionTab: 'admin',
        actionContext: { targetAdminTab: 'REPORTS' },
        actionLabelAr: 'سجل الحوكمة',
        actionLabelEn: 'Audit Log',
      });
    });

    const unsubVerification = eventBus.subscribe('VERIFICATION_REQUEST_ADDED', (event: SectorEvent) => {
      const data = (event.payload || {}) as { publisherName?: string; channelName?: string; category?: string };
      const channelName = data.publisherName || data.channelName || 'قناة ميدانية جديدة';

      // 1. Add Sovereign in-app Notification for Admin & Governance
      addNotification({
        title: 'طلب توثيق جديد في الانتظار',
        body: `وصل طلب توثيق ومراجعة جديد للقناة «${channelName}» بانتظار الفحص والبت الحوكمي.`,
        type: 'INFO',
        targetRole: 'ADMIN',
        actionTab: 'admin',
        actionContext: { targetAdminTab: 'VERIFICATION' },
        actionLabelAr: 'طابور التحقق',
        actionLabelEn: 'Verification Queue',
      });

      // 2. Trigger native Web Notifications API if permission granted
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('منصة نور الأماني | طابور التحقق', {
            body: `طلب توثيق جديد في الانتظار: «${channelName}»`,
            icon: '/pwa-icon-192.png',
            tag: 'verification-queue-alert',
          });
        } catch (e) {
          console.warn('[Noor Al-Amani] Notification trigger note:', e);
        }
      }
    });

    const unsubDecision = eventBus.subscribe('VERIFICATION_DECISION_MADE', (event: SectorEvent) => {
      const d = (event.payload || {}) as { decision?: string; publisherName?: string; note?: string };
      const titleMap: Record<string, string> = { APPROVED: 'اعتماد توثيق القناة الميدانية', REJECTED: 'نتيجة مراجعة طلب التوثيق', NEEDS_INFO: 'طلب استكمال بيانات التوثيق' };
      addNotification({
        title: titleMap[d.decision || ''] || 'تحديث حالة التوثيق',
        body: `القناة «${d.publisherName || 'الميدانية'}»: ${d.note || 'تم تسجيل القرار الحوكمي في طابور التحقق.'}`,
        type: d.decision === 'APPROVED' ? 'SUCCESS' : d.decision === 'REJECTED' ? 'WARNING' : 'INFO',
        targetRole: 'PUBLISHER', actionTab: 'publisher', actionLabelAr: 'بوابة الناشر', actionLabelEn: 'Publisher Portal',
      });
    });

    const unsubResolved = eventBus.subscribe('REPORT_RESOLVED', (event: SectorEvent) => {
      const d = (event.payload || {}) as { reportId?: string };
      addNotification({
        title: 'إغلاق ومعالجة بلاغ حوكمي',
        body: `تم البت في البلاغ رقم (${d.reportId || 'N/A'}) وتحديث سجل النزاهة والحوكمة.`,
        type: 'SUCCESS', targetRole: 'AUDITOR', actionTab: 'analytics', actionLabelAr: 'مؤشرات النزاهة', actionLabelEn: 'Integrity Analytics',
      });
    });

    return () => { unsubPublisher(); unsubWeights(); unsubReport(); unsubVerification(); unsubDecision(); unsubResolved(); };
  }, [addNotification, activeRole, sessionContext.activeAccountId]);

  // Request Notification Permission (Zero window.alert for iframe safety)
  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotificationError('نظام التشغيل / المتصفح الحالي لا يدعم الإشعارات المباشرة.');
      return 'denied' as NotificationPermission;
    }

    try {
      setNotificationError(null);
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === 'granted') {
        const mockToken = `fcm_token_noor_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
        setFcmToken(mockToken);

        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification('منصة نور الأماني', { body: 'تم تفعيل إشعارات الهاتف بنجاح.', icon: '/pwa-icon-192.png', tag: 'welcome-noor' });
        }
      }
      return res;
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      return 'denied' as NotificationPermission;
    }
  }, []);

  return {
    notifications, roleNotifications, filteredRoleNotifications, filterMode, setFilterMode,
    unreadCount, roleUnreadCount, hasOwnedRoleNotifications, isGuestMode: sessionContext.isGuestMode,
    permission, fcmToken, isSoundEnabled, notificationError, requestPermission, clearNotificationError,
    markAsRead, markAllAsRead, clearAll, clearRoleNotifications, toggleSound, addNotification,
  };
}
