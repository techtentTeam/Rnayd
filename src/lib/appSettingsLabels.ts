import { Language } from '../types';
import { isRTL } from './i18n';
import { SETTINGS_LOCALE_OVERRIDES } from './appSettingsLocaleOverrides';
import { SETTINGS_GENERAL_PWA_NOTIF_OVERRIDES } from './appSettingsGeneralLocales';

/**
 * Unified 15-Locale Labels for Header Settings Hub
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export interface AppSettingsLabels {
  isAr: boolean;
  isRtl: boolean;
  modalTitle: string;
  modalSubtitle: string;
  closeAria: string;
  tabGeneral: string;
  tabSupporter: string;
  tabPublisher: string;
  tabSponsor: string;
  tabAuditor: string;
  tabDev: string;
  langTitle: string;
  langDesc: string;
  langAria: string;
  readingTitle: string;
  readingDesc: string;
  readingActiveBadge: string;
  dataSaverTitle: string;
  dataSaverDesc: string;
  soundTitle: string;
  soundDesc: string;
  pwaTitle: string;
  pwaDesc: string;
  pwaOpenBtn: string;
  pwaInstalledBadge: string;
  tempCacheTitle: string;
  tempCacheDesc: string;
  tempCacheBtn: string;
  tempCacheDone: string;
  supporterCacheTitle: string;
  supporterCacheDesc: string;
  supporterCacheBtn: string;
  supporterCacheConfirm: string;
  supporterCacheCancel: string;
  supporterCacheDone: string;
  supporterHeader: string;
  supporterIntro: string;
  supporterNotifyTitle: string;
  supporterNotifyDesc: string;
  outboundSecurityTitle: string;
  outboundSecurityDesc: string;
  enforcedBadge: string;
  openSupporterPortalBtn: string;
  publisherHeader: string;
  publisherIntro: string;
  publisherVerifLabel: string;
  publisherFairScoreLabel: string;
  publisherUnverifiedSession: string;
  publisherScoreUnavailable: string;
  publisherVerifiedActive: string;
  openPublisherPortalBtn: string;
  sponsorHeader: string;
  sponsorIntro: string;
  ghostModeTitle: string;
  ghostModeDesc: string;
  openDalalBtn: string;
  auditorHeader: string;
  auditorIntro: string;
  auditorSessionStatusLabel: string;
  auditorSessionVerified: string;
  auditorSessionPending: string;
  openErrorsBtn: string;
  openAnalyticsBtn: string;
  openAdminPortalBtn: string;
  auditorMfaTitle: string;
  auditorPinPlaceholder: string;
  auditorShowPinAria: string;
  auditorHidePinAria: string;
  auditorMfaCodeLabel: string;
  auditorMfaSubmitPin: string;
  auditorMfaSubmitCode: string;
  auditorMfaResetBtn: string;
  auditorMfaLogoutBtn: string;
  auditorMfaDevPreviewLabel: string;
  exitSandboxBtn: string;
  sandboxActiveBadge: string;
  devHeader: string;
  devDesc: string;
  sweeperTitle: string;
  sweeperDesc: string;
  sweeperBtn: string;
  editProfileTitle: string;
  editProfileDesc: string;
  editProfileBtn: string;
  editProfileUnavailableDesc: string;
  saveCloseBtn: string;
  roleLabels: Record<'SUPPORTER' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'CELEBRITY' | 'AUDITOR' | 'ADMIN', string>;
}

const AR_LABELS: Omit<AppSettingsLabels, 'isAr' | 'isRtl'> = {
  modalTitle: 'قمرة الإعدادات والتفضيلات السيادية',
  modalSubtitle: 'بنية هجينة: جذر عام لكل المستخدمين + أجنحة معزولة حسب الدور',
  closeAria: 'إغلاق الإعدادات',
  tabGeneral: 'عام والنظام',
  tabSupporter: 'الداعم',
  tabPublisher: 'الناشر',
  tabSponsor: 'الكفيل ودلال',
  tabAuditor: 'المدقق',
  tabDev: 'الحوكمة والتطوير',
  langTitle: 'لغة واجهة المنصة',
  langDesc: 'تبديل فوري للغة كافة القوائم والشاشات دون إعادة تحميل.',
  langAria: 'اختيار لغة المنصة',
  readingTitle: 'وضع القراءة المريح للعين',
  readingDesc: 'تقليل الوهج البصري وتحسين تباين القراءة المطولة.',
  readingActiveBadge: 'مُفعّل',
  dataSaverTitle: 'وضع توفير البيانات والبطارية',
  dataSaverDesc: 'تعطيل المؤثرات الحركية والضبابية الثقيلة لتوفير طاقة الهاتف.',
  soundTitle: 'أصوات تنبيهات المنصة',
  soundDesc: 'تفعيل أو كتم النغمة الصوتية عند وصول إشعارات جديدة.',
  pwaTitle: 'تثبيت تطبيق PWA المستقل',
  pwaDesc: 'تجربة ملء الشاشة الكاملة دون حواف مهدرة (Edge-to-Edge).',
  pwaOpenBtn: 'فتح التثبيت',
  pwaInstalledBadge: 'مثبّت',
  tempCacheTitle: 'المكنسة البرمجية وتطهير المؤقتات',
  tempCacheDesc: 'تنظيف المفاتيح المؤقتة المنتهية دون المساس بسجل دعمك.',
  tempCacheBtn: 'تشغيل المكنسة',
  tempCacheDone: 'اكتمل فحص وتطهير المفاتيح المؤقتة بنجاح.',
  supporterCacheTitle: 'إعادة ضبط سجل الدعم المحلي',
  supporterCacheDesc: 'يمسح قائمة قنواتك المسندة وإجراءات الدعم المحلية فقط.',
  supporterCacheBtn: 'إعادة ضبط السجل',
  supporterCacheConfirm: 'تأكيد التصفير',
  supporterCacheCancel: 'إلغاء',
  supporterCacheDone: 'تم إعادة ضبط سجل الدعم المحلي ومزامنته بنجاح.',
  supporterHeader: 'تفضيلات الداعم الإنساني',
  supporterIntro: 'إدارة تنبيهات بلوغ عتبة الأمان للقنوات وفحص أمان الروابط الصادرة.',
  supporterNotifyTitle: 'تنبيه وصول القنوات للحد الأدنى من الدعم',
  supporterNotifyDesc: 'يتحكم فعلياً في إشعارات احتساب الإسناد المباشر للقنوات.',
  outboundSecurityTitle: 'فحص الأمان قبل فتح الروابط المحايدة',
  outboundSecurityDesc: 'التحقق الصارم من صحة الرابط قبل المغادرة للمنصة الأصلية.',
  enforcedBadge: 'مُفعّل دائماً',
  openSupporterPortalBtn: 'فتح بوابة الداعم',
  publisherHeader: 'إعدادات قمرة الناشر وصانع المحتوى',
  publisherIntro: 'عرض مباشر لحالة قناتك المسجلة ومؤشر العدالة الفعلي (FairScore).',
  publisherVerifLabel: 'حالة التوثيق الميداني:',
  publisherFairScoreLabel: 'مؤشر خوارزمية العدالة (FairScore):',
  publisherUnverifiedSession: 'لا توجد جلسة ناشر مسجلة حالياً',
  publisherScoreUnavailable: 'سجّل الدخول ببوابة الناشر لعرض المؤشر الحي',
  publisherVerifiedActive: 'موثّق ومحمي سيادياً',
  openPublisherPortalBtn: 'الانتقال إلى بوابة إدارة الناشرين',
  sponsorHeader: 'تفضيلات الكفيل ومسار دلال',
  sponsorIntro: 'تأمين سرية الكفلاء ومزامنة وضع الشبح الصامت لحظياً مع كافة البوابات.',
  ghostModeTitle: 'وضع الشبح الصامت (Silent Ghost Mode)',
  ghostModeDesc: 'إخفاء الهوية في مسرح الكفالة ولوحات الشرف مع بقاء الأثر الموثق.',
  openDalalBtn: 'استعراض قطاع دلال',
  auditorHeader: 'أجنحة التدقيق والنزاهة المستقلة',
  auditorIntro: 'وصول سريع لأدوات المراقبة والامتثال دون الصلاحيات الإدارية العليا.',
  auditorSessionStatusLabel: 'حالة توثيق جلسة الحوكمة:',
  auditorSessionVerified: 'موثّقة خادمياً (HMAC + MFA)',
  auditorSessionPending: 'جلسة غير موثّقة بالمصادقة الثنائية',
  openErrorsBtn: 'فتح قاموس الأخطاء السيادي',
  openAnalyticsBtn: 'فتح مؤشرات النزاهة والتحليلات',
  openAdminPortalBtn: 'فتح غرفة عمليات الحوكمة (Admin)',
  auditorMfaTitle: 'توثيق جلسة المدقق (PIN + MFA)',
  auditorPinPlaceholder: 'أدخل رمز الحماية السيادي (PIN)...',
  auditorShowPinAria: 'إظهار رمز الحماية (PIN)',
  auditorHidePinAria: 'إخفاء رمز الحماية (PIN)',
  auditorMfaCodeLabel: 'أدخل رمز التحقق الثنائي (6 أرقام)',
  auditorMfaSubmitPin: 'طلب رمز التحقق الثنائي',
  auditorMfaSubmitCode: 'تأكيد وتفعيل جلسة المدقق',
  auditorMfaResetBtn: 'تغيير PIN',
  auditorMfaLogoutBtn: 'إنهاء الجلسة الموثقة',
  auditorMfaDevPreviewLabel: 'رمز التطوير الاختباري:',
  exitSandboxBtn: 'إنهاء المحاكاة والعودة',
  sandboxActiveBadge: 'محاكاة نشطة من جلسة موثقة:',
  devHeader: 'قمرة الحوكمة ومحاكاة الأدوار (جلسة موثّقة)',
  devDesc: 'محاكاة الأدوار للفحص التشغيلي (محمية بتحقق الجلسة ومنع تصعيد المدقق للإدارة):',
  sweeperTitle: 'تشغيل المكنسة الخادمية الشاملة',
  sweeperDesc: 'تطهير السجلات العالقة والإشعارات المنتهية على الخادم.',
  sweeperBtn: 'تنفيذ الآن',
  editProfileTitle: 'ملف الحساب والبيانات الشخصية',
  editProfileDesc: 'الانتقال مباشرة إلى نموذج تعديل اسمك، بريدك، وإعدادات قناتك أو كفالتك.',
  editProfileBtn: 'تعديل بياناتي',
  editProfileUnavailableDesc: 'حسابات الحوكمة والتدقيق تُدار عبر جلسة التوثيق السيادية ولا تملك تعديلاً ذاتياً للبيانات.',
  saveCloseBtn: 'حفظ وإغلاق التفضيلات',
  roleLabels: {
    SUPPORTER: 'كفيل ومتبني إنساني',
    CONTENT_SUPPORTER: 'داعم محتوى',
    PUBLISHER: 'صانع محتوى / ناشر',
    CELEBRITY: 'سفير مؤثر',
    AUDITOR: 'مدقق نزاهة وحوكمة',
    ADMIN: 'مدير المنظومة',
  },
};

const EN_LABELS: Omit<AppSettingsLabels, 'isAr' | 'isRtl'> = {
  modalTitle: 'Sovereign Settings Hub',
  modalSubtitle: 'Hybrid architecture: global core + isolated role wings',
  closeAria: 'Close settings',
  tabGeneral: 'General',
  tabSupporter: 'Supporter',
  tabPublisher: 'Publisher',
  tabSponsor: 'Sponsor & Dalal',
  tabAuditor: 'Auditor',
  tabDev: 'Dev Sandbox',
  langTitle: 'Platform Interface Language',
  langDesc: 'Switch UI and help language instantaneously without reloading.',
  langAria: 'Select Platform Language',
  readingTitle: 'Eye-Care Reading Mode',
  readingDesc: 'Reduces glare and improves contrast for long texts.',
  readingActiveBadge: 'Active',
  dataSaverTitle: 'Zero-Data & Battery Saver',
  dataSaverDesc: 'Disables heavy animations and blur effects to conserve battery.',
  soundTitle: 'Notification Chime Sound',
  soundDesc: 'Enable or mute alert chimes when new notices arrive.',
  pwaTitle: 'PWA Standalone Setup',
  pwaDesc: 'Full-screen Edge-to-Edge standalone application mode.',
  pwaOpenBtn: 'Open Setup',
  pwaInstalledBadge: 'Installed',
  tempCacheTitle: 'Sweeper & Temporary Cache Purge',
  tempCacheDesc: 'Cleans expired temporary keys without erasing supporter history.',
  tempCacheBtn: 'Run Sweeper',
  tempCacheDone: 'Temporary cache sterilization completed cleanly.',
  supporterCacheTitle: 'Reset Local Supporter Log',
  supporterCacheDesc: 'Clears local supported channels and action records only.',
  supporterCacheBtn: 'Reset Log',
  supporterCacheConfirm: 'Confirm Reset',
  supporterCacheCancel: 'Cancel',
  supporterCacheDone: 'Local supporter history reset and synchronized.',
  supporterHeader: 'Supporter Operation Preferences',
  supporterIntro: 'Control live channel milestone alerts and outbound link verification.',
  supporterNotifyTitle: 'Milestone Support Alerts',
  supporterNotifyDesc: 'Directly controls real-time channel visit/support notifications.',
  outboundSecurityTitle: 'Pre-flight Outbound Security',
  outboundSecurityDesc: 'Sanitizes and verifies direct links before opening target platforms.',
  enforcedBadge: 'Always Enforced',
  openSupporterPortalBtn: 'Open Supporter Portal',
  publisherHeader: 'Publisher Console Preferences',
  publisherIntro: 'Live status from your active publisher session and FairScore ranking.',
  publisherVerifLabel: 'Verification Status:',
  publisherFairScoreLabel: 'Live FairScore Weight:',
  publisherUnverifiedSession: 'No active publisher session signed in',
  publisherScoreUnavailable: 'Sign in via Publisher Portal to view live score',
  publisherVerifiedActive: 'Verified & Sovereign Protected',
  openPublisherPortalBtn: 'Open Full Publisher Portal',
  sponsorHeader: 'Sponsor & Dalal Preferences',
  sponsorIntro: 'Manage silent sponsorship anonymity synced live across all portals.',
  ghostModeTitle: 'Silent Ghost Mode',
  ghostModeDesc: 'Hide identity in sponsorship theatres while keeping impact verified.',
  openDalalBtn: 'Explore Dalal Sector',
  auditorHeader: 'Independent Auditor & Integrity Wing',
  auditorIntro: 'Quick access to compliance and integrity tools without admin privileges.',
  auditorSessionStatusLabel: 'Governance Session Verification:',
  auditorSessionVerified: 'Server-Verified (HMAC + MFA)',
  auditorSessionPending: 'MFA Session Not Verified Yet',
  openErrorsBtn: 'Open Sovereign Error Dictionary',
  openAnalyticsBtn: 'Open Integrity Analytics',
  openAdminPortalBtn: 'Open Admin Command Center',
  auditorMfaTitle: 'Verify Auditor Session (PIN + MFA)',
  auditorPinPlaceholder: 'Enter governance PIN...',
  auditorShowPinAria: 'Show governance PIN',
  auditorHidePinAria: 'Hide governance PIN',
  auditorMfaCodeLabel: 'Enter 6-digit MFA Code',
  auditorMfaSubmitPin: 'Request MFA Code',
  auditorMfaSubmitCode: 'Verify & Unlock Session',
  auditorMfaResetBtn: 'Change PIN',
  auditorMfaLogoutBtn: 'End Verified Session',
  auditorMfaDevPreviewLabel: 'Dev OTP Preview:',
  exitSandboxBtn: 'Exit Sandbox & Restore',
  sandboxActiveBadge: 'Simulating from verified session:',
  devHeader: 'Verified Governance Sandbox',
  devDesc: 'Simulate roles safely (session-gated; Auditor cannot elevate to Admin):',
  sweeperTitle: 'Run Server Sterilization Sweeper',
  sweeperDesc: 'Purges expired server notifications and anti-fraud entries.',
  sweeperBtn: 'Execute Now',
  editProfileTitle: 'Account & Personal Profile',
  editProfileDesc: 'Jump directly to edit your name, email, and channel or sponsorship profile.',
  editProfileBtn: 'Edit My Profile',
  editProfileUnavailableDesc: 'Governance operator accounts are session-verified and do not support self-service profile editing.',
  saveCloseBtn: 'Save & Close',
  roleLabels: {
    SUPPORTER: 'Sovereign Supporter',
    CONTENT_SUPPORTER: 'Content Supporter',
    PUBLISHER: 'Publisher & Creator',
    CELEBRITY: 'Celebrity Ambassador',
    AUDITOR: 'Integrity Auditor',
    ADMIN: 'System Administrator',
  },
};

export function getAppSettingsLabels(lang: Language): AppSettingsLabels {
  const isAr = lang === 'ar';
  const base = isAr ? AR_LABELS : EN_LABELS;
  const overrides = isAr || lang === 'en' ? undefined : SETTINGS_LOCALE_OVERRIDES[lang];
  const generalOverrides =
    isAr || lang === 'en' ? undefined : SETTINGS_GENERAL_PWA_NOTIF_OVERRIDES[lang];
  return {
    ...base,
    ...(overrides || {}),
    ...(generalOverrides || {}),
    isAr,
    isRtl: isRTL(lang),
  };
}
