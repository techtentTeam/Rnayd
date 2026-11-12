import { useState, useEffect, useCallback } from 'react';
import { SovereignNotification } from '../types';
import { eventBus, SectorEvent } from '../services/eventBus';

const STORAGE_KEY = 'noor_amani_sovereign_notifications_v1';
const SOUND_PREF_KEY = 'noor_amani_notification_sound_enabled';

const INITIAL_NOTIFICATIONS: SovereignNotification[] = [
  {
    id: 'msg-supporter-101',
    title: 'تأكيد إسناد القنوات الميدانية',
    body: 'سجل إسنادك لقنوات الأمل نشط. تم احتساب فتح الروابط المحايدة ضمن مؤشر التمكين الذاتي.',
    timestamp: new Date().toISOString(),
    isRead: false,
    type: 'SUCCESS',
    targetRole: 'SUPPORTER',
    actionTab: 'supporter',
    actionLabelAr: 'سجل إسنادي',
    actionLabelEn: 'My Support Log',
  },
  {
    id: 'msg-publisher-102',
    title: 'حوكمة فهرسة القناة الميدانية',
    body: 'تمت مطابقة معايير التوثيق الميداني لقناتك، وخوارزمية العدالة FairScore تمنحك أولوية الظهور العادل.',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    isRead: false,
    type: 'SYSTEM',
    targetRole: 'PUBLISHER',
    actionTab: 'publisher',
    actionLabelAr: 'بوابة الناشر',
    actionLabelEn: 'Publisher Portal',
  },
  {
    id: 'msg-sponsor-103',
    title: 'فرصة تبني واحتضان بمسار دلال',
    body: 'تم إدراج مبادرة نسائية تعليمية جديدة في مسرح الكفالة بانتظار الرعاية والإسناد المباشر.',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    isRead: false,
    type: 'INFO',
    targetRole: 'SPONSOR',
    actionTab: 'dalal',
    actionLabelAr: 'مسرح الكفالة',
    actionLabelEn: 'Sponsorship Theatre',
  },
  {
    id: 'msg-general-104',
    title: 'رادار الأزمات الإنسانية الدولية (UN Radar)',
    body: 'إنذار جديد من تقارير OCHA و IPC لرصد بؤر الاحتياج في غزة والسودان وتوجيه الدعم المرجعي إليها.',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    isRead: true,
    type: 'WARNING',
    targetRole: 'ALL',
    actionTab: 'home',
    actionLabelAr: 'استعراض الرادار',
    actionLabelEn: 'View Radar',
  },
];

// Synthetic Sovereign Audio Chime Generator using Web Audio API (Zero external asset dependency)
const playSovereignChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

    // Harmonic double bell tone (E5 -> B5)
    osc1.frequency.setValueAtTime(659.25, ctx.currentTime);
    osc2.frequency.setValueAtTime(987.77, ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime + 0.1);
    osc1.stop(ctx.currentTime + 0.8);
    osc2.stop(ctx.currentTime + 0.8);
  } catch (err) {
    console.warn('[Noor Al-Amani Audio] Could not play chime:', err);
  }
};

export function useNotifications() {
  const [notifications, setNotifications] = useState<SovereignNotification[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Failed to parse notifications from storage:', e);
    }
    return INITIAL_NOTIFICATIONS;
  });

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

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // Sync OS Launcher App Badge API
  useEffect(() => {
    if (typeof window !== 'undefined' && 'navigator' in window) {
      const nav = navigator as Navigator & {
        setAppBadge?: (count?: number) => Promise<void>;
        clearAppBadge?: () => Promise<void>;
      };

      if (unreadCount > 0 && nav.setAppBadge) {
        nav.setAppBadge(unreadCount).catch((err) => {
          console.error("Error in Noor Al-Amani Module:", err);
        });
      } else if (unreadCount === 0 && nav.clearAppBadge) {
        nav.clearAppBadge().catch((err) => {
          console.error("Error in Noor Al-Amani Module:", err);
        });
      }
    }
  }, [unreadCount]);

  // Register Service Worker for PWA / FCM
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then((reg) => {
          console.log('[Noor Al-Amani] Notification Service Worker registered:', reg.scope);
        })
        .catch((err) => {
          console.warn('[Noor Al-Amani] SW registration note:', err);
        });
    }
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const clearRoleNotifications = useCallback((targetRole?: string) => {
    setNotifications((prev) => {
      if (!targetRole || targetRole === 'ALL') return [];
      return prev.filter((n) => n.targetRole !== targetRole);
    });
  }, []);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled((prev) => !prev);
  }, []);

  const addNotification = useCallback(
    (notif: Omit<SovereignNotification, 'id' | 'timestamp' | 'isRead'>) => {
      const newMsg: SovereignNotification = {
        ...notif,
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        timestamp: new Date().toISOString(),
        isRead: false,
      };

      setNotifications((prev) => [newMsg, ...prev]);

      if (isSoundEnabled) {
        playSovereignChime();
      }
    },
    [isSoundEnabled]
  );

  // Sovereign Real Live Event Subscriptions
  useEffect(() => {
    const unsubPublisher = eventBus.subscribe('PUBLISHER_VISITED', (event: SectorEvent) => {
      const data = (event.payload || {}) as { publisherName?: string; channelName?: string; id?: string };
      const name = data.channelName || data.publisherName || 'قناة أمل ميدانية';
      addNotification({
        title: 'احتساب إسناد مباشر للقناة',
        body: `تم احتساب فتحك للرابط المرجعي لقناة «${name}» بنجاح في مؤشر التمكين الذاتي.`,
        type: 'SUCCESS',
        targetRole: 'SUPPORTER',
        actionTab: 'supporter',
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
        targetRole: 'SYSTEM',
        actionTab: 'publisher',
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

    return () => {
      unsubPublisher();
      unsubWeights();
      unsubReport();
      unsubVerification();
    };
  }, [addNotification]);

  // Request Notification Permission
  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('نظام التشغيل / المتصفح الحالي لا يدعم الإشعارات المباشرة.');
      return 'denied' as NotificationPermission;
    }

    try {
      const res = await Notification.requestPermission();
      setPermission(res);
      if (res === 'granted') {
        // Generate simulated FCM Token for device binding
        const mockToken = `fcm_token_noor_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        setFcmToken(mockToken);

        // Show native test notification
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          reg.showNotification('منصة نور الأماني', {
            body: 'تم تفعيل إشعارات الهاتف بنجاح.',
            icon: '/manifest.json',
            tag: 'welcome-noor',
          });
        }
      }
      return res;
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      return 'denied' as NotificationPermission;
    }
  }, []);

  const sendTestNotification = useCallback(() => {
    const topics = [
      { title: 'إشعار توثيق قناة جديد', body: 'تم توثيق قناة ميدانية جديدة بنجاح وترفيع رتبة الثقة.', type: 'SUCCESS' as const },
      { title: 'نداء دعم إنساني عاجل', body: 'قام أحد الداعمين بفتح رابط تغطية ميدانية مباشرة.', type: 'INFO' as const },
      { title: 'تحديث مؤشر التوازن الإقليمي', body: 'تم تعديل أوزان خوارزمية العدالة لزيادة فرص الاستجابة الميدانية.', type: 'SYSTEM' as const },
    ];
    const picked = topics[Math.floor(Math.random() * topics.length)];
    addNotification(picked);
  }, [addNotification]);

  return {
    notifications,
    unreadCount,
    permission,
    fcmToken,
    isSoundEnabled,
    requestPermission,
    markAsRead,
    markAllAsRead,
    clearAll,
    clearRoleNotifications,
    toggleSound,
    addNotification,
    sendTestNotification,
  };
}
