import { Language, SovereignNotification, UserRole } from '../types';
import { isRTL } from './i18n/translator';
import { canAccessTab } from './roleGuard';
import { isContentSupporterAccountOpened, readContentSupporterProfileFromDisk } from './supporterStorageSync';

const MAX_STORED_NOTIFICATIONS = 50;
const NOTIFICATION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export interface RoleHeaderMeta {
  badgeAr: string;
  badgeEn: string;
  color: string;
}

export type ScopedNotification = SovereignNotification & {
  recipientId?: string;
  actionContext?: Record<string, unknown>;
};

export type NotificationFilterMode = 'ALL' | 'UNREAD' | 'PUBLIC' | 'SCOPED';

export interface NotificationSessionContext {
  isGuestMode: boolean;
  activeAccountId?: string;
  currentTab?: string;
}

export interface SessionProfileSnapshot {
  supporterId?: string;
  supporterIsGuest?: boolean;
  hasSessionActivity?: boolean;
  currentTab?: string;
}

export interface NotificationCenterLabels {
  isAr: boolean;
  isRtl: boolean;
  title: string;
  unreadLabel: string;
  muteTitle: string;
  unmuteTitle: string;
  closeLabel: string;
  pushBannerText: string;
  markReadBtn: string;
  clearBtn: string;
  clearTitle: string;
  emptyTitle: string;
  emptySubtitle: string;
  defaultActionLabel: string;
  enablePushBtn: string;
  iosModalTitle: string;
  iosModalSubtitle: string;
  iosModalIntro: string;
  iosStep1Prefix: string;
  iosStep1Suffix: string;
  iosStep2Prefix: string;
  iosStep3Text: string;
  iosGotItBtn: string;
  langSelectAria: string;
  onlineLabel: string;
  offlineLabel: string;
  scopeGuestNotice: string;
  scopeAccountNotice: string;
  scopePublicTag: string;
  scopePrivateTag: string;
  filterAllLabel: string;
  filterUnreadLabel: string;
  filterPublicLabel: string;
  filterScopedLabel: string;
  emptyFilteredSubtitle: string;
}

/**
 * Reads optional browser supporter profile metadata safely (Yellow Zone helper).
 */
export function readBrowserSessionSnapshot(role: UserRole = 'SUPPORTER'): SessionProfileSnapshot {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    if (role === 'CONTENT_SUPPORTER') {
      const cs = readContentSupporterProfileFromDisk();
      const opened = isContentSupporterAccountOpened(cs);
      const accountId =
        typeof cs.id === 'string' && cs.id.trim()
          ? cs.id.trim()
          : typeof cs.email === 'string' && cs.email.trim()
          ? cs.email.trim()
          : undefined;
      return {
        supporterId: opened ? accountId : undefined,
        supporterIsGuest: !opened,
      };
    }
    const raw = window.localStorage.getItem('noor_supporter_profile');
    if (!raw) return {};
    const parsed = JSON.parse(raw) as {
      id?: string;
      email?: string;
      isGuest?: boolean;
    };
    const accountId = parsed.id || parsed.email || undefined;
    return {
      supporterId: accountId,
      supporterIsGuest: parsed.isGuest === true,
    };
  } catch (err) {
    console.warn('[Noor Al-Amani Session] Failed to parse supporter profile:', err);
    return {};
  }
}

/**
 * Computes deterministic Guest vs Authenticated Account isolation context for the Header bell.
 * [CMD-2026-1117-HEADER-BELL-SESSION-ISOLATION-207]
 */
export function resolveNotificationSessionContext(
  role: UserRole = 'SUPPORTER',
  snapshot: SessionProfileSnapshot = {}
): NotificationSessionContext {
  const isRegisteredSupporter =
    Boolean(snapshot.supporterId) && snapshot.supporterIsGuest === false;
  const isSupporterPortalTab =
    snapshot.currentTab === 'supporter' || snapshot.currentTab === 'contentSupporter';

  if (role === 'CONTENT_SUPPORTER') {
    return {
      isGuestMode: !isRegisteredSupporter,
      activeAccountId: isRegisteredSupporter ? snapshot.supporterId : undefined,
      currentTab: snapshot.currentTab,
    };
  }

  if (role === 'SUPPORTER') {
    const isActiveSession =
      isRegisteredSupporter || Boolean(snapshot.hasSessionActivity) || isSupporterPortalTab;
    return {
      isGuestMode: !isActiveSession,
      activeAccountId: isRegisteredSupporter
        ? snapshot.supporterId
        : isActiveSession
        ? snapshot.supporterId || 'sup-guest'
        : undefined,
      currentTab: snapshot.currentTab,
    };
  }

  return {
    isGuestMode: false,
    activeAccountId: `role:${role.toLowerCase()}`,
    currentTab: snapshot.currentTab,
  };
}

/**
 * Pure visibility predicate enforcing strict role + session + recipientId isolation.
 * - Rejects recipient-targeted notices if activeAccountId does not match.
 * - Restricts unauthenticated Guest visitors (role=SUPPORTER, isGuestMode=true) to public 'ALL' broadcasts only.
 * - Enforces AUDITOR, CONTENT_SUPPORTER, CELEBRITY->SPONSOR, PUBLISHER, ADMIN boundaries.
 */
export function notificationMatchesRole(
  notification: ScopedNotification,
  role: UserRole = 'SUPPORTER',
  sessionContext?: NotificationSessionContext
): boolean {
  if (notification.recipientId) {
    if (!sessionContext?.activeAccountId || notification.recipientId !== sessionContext.activeAccountId) {
      return false;
    }
  }

  const target = notification.targetRole;

  if (sessionContext?.isGuestMode) {
    return target === 'ALL';
  }

  if (role === 'ADMIN' || role === 'AUDITOR') {
    return (
      target === 'ADMIN' ||
      target === 'AUDITOR' ||
      target === 'SYSTEM' ||
      target === 'ALL' ||
      !target
    );
  }

  if (role === 'PUBLISHER') {
    return target === 'PUBLISHER' || target === 'ALL';
  }

  if (role === 'CELEBRITY') {
    return target === 'SPONSOR' || target === 'ALL';
  }

  if (role === 'CONTENT_SUPPORTER') {
    return target === 'CONTENT_SUPPORTER' || target === 'ALL' || !target;
  }

  // SUPPORTER strictly scoped to supporter + general alerts
  return target === 'SUPPORTER' || target === 'ALL' || !target;
}

/**
 * Ownership predicate for scoped clearing so clearing one role/guest never wipes another role or user.
 */
export function notificationOwnedByRole(
  notification: ScopedNotification,
  role?: UserRole | 'ALL',
  sessionContext?: NotificationSessionContext
): boolean {
  if (!role || role === 'ALL') return true;
  if (sessionContext?.isGuestMode) return false;
  if (notification.recipientId) {
    if (!sessionContext?.activeAccountId || notification.recipientId !== sessionContext.activeAccountId) {
      return false;
    }
  }
  const target = notification.targetRole;

  if (role === 'ADMIN') {
    return target === 'ADMIN' || target === 'SYSTEM';
  }
  if (role === 'AUDITOR') {
    return target === 'AUDITOR';
  }
  if (role === 'CELEBRITY') {
    return target === 'SPONSOR';
  }
  if (role === 'PUBLISHER') {
    return target === 'PUBLISHER';
  }
  if (role === 'CONTENT_SUPPORTER') {
    return target === 'CONTENT_SUPPORTER' || !target;
  }
  return target === 'SUPPORTER' || !target;
}

/**
 * Role guard for notification actionTab CTA rendering & dispatch (Protocol 18 / Artery 4).
 */
export function canNavigateNotificationAction(
  notification: ScopedNotification,
  role: UserRole = 'SUPPORTER'
): boolean {
  if (!notification.actionTab) return false;
  return canAccessTab(notification.actionTab, role);
}

/**
 * Builds unified navigationContext payload for Header -> AppState cross-sector transitions.
 */
export function buildNotificationNavigationContext(
  notification: ScopedNotification
): Record<string, unknown> | undefined {
  if (!notification.actionTab) return undefined;
  return {
    source: 'notification',
    notificationId: notification.id,
    ...(notification.actionContext || {}),
  };
}

const ROLE_HEADER_META: Record<UserRole, RoleHeaderMeta> = {
  PUBLISHER: { badgeAr: 'حساب الناشر وصانع المحتوى', badgeEn: 'Publisher Account Portal', color: 'border-teal-200 text-teal-800 bg-teal-50 dark:border-teal-500/30 dark:text-teal-400 dark:bg-teal-500/10' },
  CELEBRITY: { badgeAr: 'حساب الكفيل ومسار دلال', badgeEn: 'Sponsor & Dalal Account', color: 'border-purple-200 text-purple-800 bg-purple-50 dark:border-purple-500/30 dark:text-purple-400 dark:bg-purple-500/10' },
  AUDITOR: { badgeAr: 'حساب مدقق النزاهة والحوكمة', badgeEn: 'Integrity Auditor Portal', color: 'border-cyan-200 text-cyan-800 bg-cyan-50 dark:border-cyan-500/30 dark:text-cyan-400 dark:bg-cyan-500/10' },
  ADMIN: { badgeAr: 'حساب الإشراف والمتابعة', badgeEn: 'Governance Admin Account', color: 'border-amber-200 text-amber-800 bg-amber-50 dark:border-amber-500/30 dark:text-amber-400 dark:bg-amber-500/10' },
  CONTENT_SUPPORTER: { badgeAr: 'حساب مسند المحتوى', badgeEn: 'Content Supporter Account', color: 'border-blue-200 text-blue-800 bg-blue-50 dark:border-blue-500/30 dark:text-blue-400 dark:bg-blue-500/10' },
  SUPPORTER: { badgeAr: 'حساب الداعم الإنساني', badgeEn: 'Humanitarian Supporter Account', color: 'border-emerald-200 text-emerald-800 bg-emerald-50 dark:border-emerald-500/30 dark:text-emerald-400 dark:bg-emerald-500/10' },
};

export function getRoleHeaderInfo(
  role: UserRole = 'SUPPORTER',
  isGuestMode: boolean = false
): RoleHeaderMeta {
  if (isGuestMode && role === 'SUPPORTER') {
    return {
      badgeAr: 'تصفح زائر (بث عام)',
      badgeEn: 'Guest Visitor (Public)',
      color: 'border-stone-300 text-slate-700 bg-stone-100 dark:border-slate-600/70 dark:text-slate-300 dark:bg-slate-800/80',
    };
  }
  return ROLE_HEADER_META[role] || ROLE_HEADER_META.SUPPORTER;
}

function getTimestampMs(timestamp?: string): number {
  const parsed = timestamp ? Date.parse(timestamp) : NaN;
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Purges notifications older than 14 days, sorts newest-first, and caps at 50 entries.
 */
export function sanitizeNotificationsList(
  list: SovereignNotification[],
  nowMs: number = Date.now()
): SovereignNotification[] {
  if (!Array.isArray(list)) return [];
  const valid = list.filter((item) => {
    if (!item || typeof item.id !== 'string' || typeof item.title !== 'string') {
      return false;
    }
    const ts = Date.parse(item.timestamp);
    if (Number.isNaN(ts)) return true;
    return nowMs - ts <= NOTIFICATION_TTL_MS;
  });
  return [...valid]
    .sort((a, b) => getTimestampMs(b.timestamp) - getTimestampMs(a.timestamp))
    .slice(0, MAX_STORED_NOTIFICATIONS);
}

/**
 * Deterministic sorting (Unread first, then timestamp DESC) and scope/read-state filtering.
 */
export function sortAndFilterNotifications(
  list: ScopedNotification[],
  filterMode: NotificationFilterMode = 'ALL'
): ScopedNotification[] {
  const filtered = list.filter((n) => {
    if (filterMode === 'UNREAD') return !n.isRead;
    if (filterMode === 'PUBLIC') return n.targetRole === 'ALL';
    if (filterMode === 'SCOPED') return n.targetRole !== 'ALL';
    return true;
  });
  return [...filtered].sort((a, b) => {
    if (a.isRead !== b.isRead) return a.isRead ? 1 : -1;
    return getTimestampMs(b.timestamp) - getTimestampMs(a.timestamp);
  });
}

/**
 * Synthetic Sovereign Audio Chime Generator using Web Audio API (Zero external asset dependency).
 */
export function playSovereignChime(): void {
  try {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';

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
}

export function getNotificationCenterLabels(lang: Language): NotificationCenterLabels {
  const isAr = lang === 'ar';
  const rtl = isRTL(lang);

  return {
    isAr,
    isRtl: rtl,
    title: isAr ? 'مركز التنبيهات المخصص' : 'Dedicated Notifications',
    unreadLabel: isAr ? 'تنبيهات غير مقروءة لحسابك:' : 'Unread for your account:',
    muteTitle: isAr ? 'كتم الصوت' : 'Mute',
    unmuteTitle: isAr ? 'تفعيل الصوت' : 'Unmute',
    closeLabel: isAr ? 'إغلاق مركز التنبيهات' : 'Close notifications',
    pushBannerText: isAr ? 'تفعيل إشعارات PWA / iOS' : 'Enable PWA/iOS Push',
    markReadBtn: isAr ? 'تحديد تنبيهاتي كمقروءة' : 'Mark my read',
    clearBtn: isAr ? 'مسح تنبيهاتي' : 'Clear my',
    clearTitle: isAr ? 'مسح تنبيهات هذا الحساب' : 'Clear account notifications',
    emptyTitle: isAr ? 'لا توجد تنبيهات جديدة خاصة بهذا الحساب حالياً' : 'No new notifications for this account',
    emptySubtitle: isAr
      ? 'التنبيهات تصل تلقائياً فور تسجيل أي نشاط أو تحديث يخصك'
      : 'Updates arrive automatically when relevant actions occur',
    defaultActionLabel: isAr ? 'الانتقال' : 'Open',
    enablePushBtn: isAr ? 'تفعيل الإشعارات المباشرة (PWA)' : 'Enable Push Notifications',
    iosModalTitle: isAr ? 'تفعيل الإشعارات على iOS / Safari' : 'Enable Notifications on iOS',
    iosModalSubtitle: isAr
      ? 'متطلبات نظام Apple لتشغيل إشعارات الخلفية'
      : 'Apple iOS requirement for background push',
    iosModalIntro: isAr
      ? 'تشترط شركة Apple تثبيت التطبيق على الشاشة الرئيسية أولاً لتفعيل استقبال الإشعارات على iPhone:'
      : 'Apple iOS requires adding this app to your Home Screen to enable background notifications:',
    iosStep1Prefix: isAr ? 'اضغط على زر المشاركة' : 'Tap the Share button',
    iosStep1Suffix: isAr ? 'في أسفل المتصفح' : 'at the bottom of Safari',
    iosStep2Prefix: isAr ? 'اختر "الإضافة إلى الشاشة الرئيسية"' : 'Select "Add to Home Screen"',
    iosStep3Text: isAr
      ? 'افتح التطبيق المثبت من الشاشة الرئيسية واضغط "تفعيل"'
      : 'Open the installed App and tap "Enable"',
    iosGotItBtn: isAr ? 'فهمت ذلك، إغلاق' : 'Got it, Close',
    langSelectAria: isAr ? 'اختيار لغة المنصة' : 'Select Platform Language',
    onlineLabel: isAr ? 'الاتصال: نشط' : 'Immunity: Active',
    offlineLabel: isAr ? 'الاتصال: صامد' : 'Immunity: Resilient',
    scopeGuestNotice: isAr
      ? 'وضع الزائر العام: تُعرض تنبيهات الرادار والبث العام فقط، وتُعزل إشعارات الحسابات الخاصة.'
      : 'Guest Visitor Scope: showing public broadcasts only; personal account alerts stay isolated.',
    scopeAccountNotice: isAr
      ? 'نطاق معزول لهذا الدور/الحساب — تُحجب تنبيهات الأدوار والمستخدمين الآخرين.'
      : 'Session-Isolated Scope: strictly separated from other roles and user accounts.',
    scopePublicTag: isAr ? 'بث عام' : 'Public',
    scopePrivateTag: isAr ? 'خاص بالدور' : 'Scoped',
    filterAllLabel: isAr ? 'الكل' : 'All',
    filterUnreadLabel: isAr ? 'غير مقروء' : 'Unread',
    filterPublicLabel: isAr ? 'بث عام' : 'Public',
    filterScopedLabel: isAr ? 'مخصص' : 'Scoped',
    emptyFilteredSubtitle: isAr
      ? 'لا توجد تنبيهات مطابقة لهذا المرشح حالياً؛ بدّل إلى "الكل" لاستعراض السجل الكامل.'
      : 'No notifications match this filter right now; switch to "All" to view the full list.',
  };
}
