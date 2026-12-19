import { Language } from '../types';
import { SettingsPersona } from './appSettingsConfig';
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
  autoSaveNote: string;
  tabGeneral: string;
  tabSupporter: string;
  tabContentSupporter: string;
  tabPublisher: string;
  tabSponsor: string;
  tabAuditor: string;
  tabAdmin: string;
  tabDev: string;
  langTitle: string;
  langDesc: string;
  langAria: string;
  readingTitle: string;
  readingDesc: string;
  readingActiveBadge: string;
  dataSaverTitle: string;
  dataSaverDesc: string;
  dataSaverBatteryBadge: string;
  soundTitle: string;
  soundDesc: string;
  pwaTitle: string;
  pwaDesc: string;
  pwaOpenBtn: string;
  pwaInstalledBadge: string;
  pwaAccountRequiredNotice: string;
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
  contentSupporterNoAccountNotice: string;
  openContentSupporterRegisterBtn: string;
  contentSupporterCacheTitle: string;
  contentSupporterCacheDesc: string;
  contentSupporterCacheBtn: string;
  contentSupporterCacheDone: string;
  publisherHeader: string;
  publisherIntro: string;
  publisherVerifLabel: string;
  publisherFairScoreLabel: string;
  publisherUnverifiedSession: string;
  publisherScoreUnavailable: string;
  publisherVerifiedActive: string;
  publisherNoSessionNotice: string;
  openPublisherPortalBtn: string;
  openPublisherLoginBtn: string;
  sponsorHeader: string;
  sponsorIntro: string;
  ghostModeTitle: string;
  ghostModeDesc: string;
  openDalalBtn: string;
  openSponsorPortalBtn: string;
  openCovenantBtn: string;
  sponsorCacheTitle: string;
  sponsorCacheDesc: string;
  sponsorCacheBtn: string;
  sponsorCacheDone: string;
  auditorHeader: string;
  auditorIntro: string;
  auditorSessionStatusLabel: string;
  auditorSessionVerified: string;
  auditorSessionPending: string;
  openErrorsBtn: string;
  openAnalyticsBtn: string;
  openAdminPortalBtn: string;
  adminHeader: string;
  adminIntro: string;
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
  editProfileDescByPersona: Partial<Record<SettingsPersona, string>>;
  editProfileBtn: string;
  editProfileUnavailableDesc: string;
  saveCloseBtn: string;
  personaLabels: Record<SettingsPersona, string>;
  roleLabels: Record<'SUPPORTER' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'CELEBRITY' | 'AUDITOR' | 'ADMIN', string>;
}

const AR_LABELS: Omit<AppSettingsLabels, 'isAr' | 'isRtl'> = {
  modalTitle: 'إعدادات الحساب والتفضيلات',
  modalSubtitle: 'تخصيص تفضيلات العرض وإعداداتك الخاصة بكل وضوح',
  closeAria: 'إغلاق الإعدادات',
  autoSaveNote: 'تُحفظ التفضيلات تلقائياً فور التغيير',
  tabGeneral: 'التفضيلات العامة',
  tabSupporter: 'داعم المحتوى',
  tabContentSupporter: 'داعم المحتوى',
  tabPublisher: 'إعدادات الناشر',
  tabSponsor: 'الكفيل والمتبني',
  tabAuditor: 'التدقيق والنزاهة',
  tabAdmin: 'غرفة الإدارة',
  tabDev: 'الحوكمة والتطوير',
  langTitle: 'لغة واجهة المنصة',
  langDesc: 'تبديل فوري للغة كافة القوائم والشاشات دون إعادة تحميل.',
  langAria: 'اختيار لغة المنصة',
  readingTitle: 'وضع القراءة المريح للعين',
  readingDesc: 'تقليل الوهج البصري وتحسين تباين القراءة المطولة.',
  readingActiveBadge: 'مُفعّل',
  dataSaverTitle: 'وضع توفير البيانات والبطارية',
  dataSaverDesc: 'تعطيل المؤثرات الحركية والضبابية الثقيلة لتوفير طاقة الهاتف.',
  dataSaverBatteryBadge: 'توفير البطارية',
  soundTitle: 'أصوات تنبيهات المنصة',
  soundDesc: 'تفعيل أو كتم النغمة الصوتية عند وصول إشعارات جديدة.',
  pwaTitle: 'تثبيت التطبيق على جهازك',
  pwaDesc: 'تشغيل المنصة بوضع ملء الشاشة الكامل لتجربة أسرع.',
  pwaOpenBtn: 'فتح التثبيت',
  pwaInstalledBadge: 'مثبّت',
  pwaAccountRequiredNotice: 'افتح حساباً في أحد قطاعات المنصة أولاً لتفعيل إعدادات تثبيت التطبيق الشخصي.',
  tempCacheTitle: 'تنظيف الذاكرة المؤقتة للنظام',
  tempCacheDesc: 'تطهير المفاتيح المؤقتة المنتهية وإبقاء سجل الحوكمة مستقراً.',
  tempCacheBtn: 'تشغيل التنظيف',
  tempCacheDone: 'اكتمل فحص وتطهير المفاتيح المؤقتة بنجاح.',
  supporterCacheTitle: 'إعادة ضبط سجل الدعم المحلي',
  supporterCacheDesc: 'يمسح قائمة قنواتك المسندة وإجراءات الدعم المحلية فقط.',
  supporterCacheBtn: 'إعادة ضبط السجل',
  supporterCacheConfirm: 'تأكيد التصفير',
  supporterCacheCancel: 'إلغاء',
  supporterCacheDone: 'تم إعادة ضبط سجل الدعم المحلي ومزامنته بنجاح.',
  supporterHeader: 'تفضيلات داعم المحتوى',
  supporterIntro: 'إدارة إشعارات حساب داعم المحتوى وإجراءات سجل القنوات المعزول.',
  supporterNotifyTitle: 'تنبيهات الزيارة والدعم المباشر للقنوات',
  supporterNotifyDesc: 'يتحكم في إشعارات احتساب كل زيارة وإسناد مباشر لقناة من حسابك.',
  outboundSecurityTitle: 'فحص الأمان قبل فتح الروابط المحايدة',
  outboundSecurityDesc: 'التحقق الصارم من صحة الرابط قبل المغادرة للمنصة الأصلية.',
  enforcedBadge: 'مُفعّل دائماً',
  openSupporterPortalBtn: 'فتح بوابة داعم المحتوى',
  contentSupporterNoAccountNotice: 'لم تفتح حساب داعم محتوى بعد — أنشئ حساباً مجانياً لحفظ تفضيلاتك ومتابعة أثر دعمك.',
  openContentSupporterRegisterBtn: 'فتح أو دخول حساب داعم محتوى',
  contentSupporterCacheTitle: 'إعادة ضبط سجل قنوات داعم المحتوى',
  contentSupporterCacheDesc: 'يمسح سجل القنوات المدعومة والمجمّدة لحساب داعم المحتوى فقط.',
  contentSupporterCacheBtn: 'تصفير سجل القنوات',
  contentSupporterCacheDone: 'تم تصفير سجل قنوات داعم المحتوى بنجاح.',
  publisherHeader: 'إعدادات قمرة الناشر وصانع المحتوى',
  publisherIntro: 'عرض مباشر لحالة قناتك المسجلة ومؤشر العدالة الفعلي (FairScore).',
  publisherVerifLabel: 'حالة التوثيق الميداني:',
  publisherFairScoreLabel: 'مؤشر خوارزمية العدالة (FairScore):',
  publisherUnverifiedSession: 'لا توجد جلسة ناشر مسجلة حالياً',
  publisherScoreUnavailable: 'سجّل الدخول ببوابة الناشر لعرض المؤشر الحي',
  publisherVerifiedActive: 'موثّق ومحمي سيادياً',
  publisherNoSessionNotice: 'سجّل الدخول إلى بوابة الناشر لإدارة بيانات قناتك ومتابعة مؤشر العدالة.',
  openPublisherPortalBtn: 'الانتقال إلى بوابة إدارة الناشرين',
  openPublisherLoginBtn: 'تسجيل الدخول أو فتح حساب ناشر',
  sponsorHeader: 'إعدادات الكفيل والمتبني الإنساني',
  sponsorIntro: 'تأمين سرية الكفلاء ومزامنة وضع الشبح الصامت لحظياً عبر بوابات الكفالة.',
  ghostModeTitle: 'وضع الشبح الصامت (Silent Ghost Mode)',
  ghostModeDesc: 'إخفاء الهوية في لوحات الكفالة والشرف مع بقاء الأثر الموثق.',
  openDalalBtn: 'فتح بوابة الكفيل والمتبني',
  openSponsorPortalBtn: 'فتح بوابة الكفيل والمتبني',
  openCovenantBtn: 'فتح ميثاق السفير المؤثر',
  sponsorCacheTitle: 'إعادة ضبط سجل الكفالة المحلي',
  sponsorCacheDesc: 'يمسح سجل المفضلة والطلبات المحلية الخاصة ببوابة الكفيل فقط.',
  sponsorCacheBtn: 'إعادة ضبط سجل الكفيل',
  sponsorCacheDone: 'تم إعادة ضبط سجل الكفيل المحلي بنجاح.',
  auditorHeader: 'أجنحة التدقيق والنزاهة المستقلة',
  auditorIntro: 'وصول موثق لأدوات التدقيق والمراقبة والامتثال دون اختلاط بتفضيلات الزوار أو صلاحيات الإدارة.',
  auditorSessionStatusLabel: 'حالة توثيق جلسة الحوكمة:',
  auditorSessionVerified: 'موثّقة خادمياً (HMAC + MFA)',
  auditorSessionPending: 'جلسة غير موثّقة بالمصادقة الثنائية',
  openErrorsBtn: 'فتح قاموس الأخطاء السيادي',
  openAnalyticsBtn: 'فتح مؤشرات النزاهة والتحليلات',
  openAdminPortalBtn: 'فتح غرفة عمليات الحوكمة (Admin)',
  adminHeader: 'جناح إدارة المنصة والحوكمة المستقل',
  adminIntro: 'إدارة موثقة لغرفة العمليات المركزية، وتنظيف الجلسات، وقاموس الأخطاء مع عزل تام عن الزوار والمدقق.',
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
  editProfileDesc: 'الانتقال مباشرة إلى صفحة تعديل بياناتك المتاحة لدورك.',
  editProfileDescByPersona: {
    CONTENT_SUPPORTER: 'الانتقال لتعديل اسمك وبريدك وإعدادات حساب داعم المحتوى.',
    SPONSOR: 'الانتقال إلى تبويب الوسائط وبيانات الكفالة داخل بوابة الكفيل.',
    PUBLISHER: 'الانتقال لتحديث بيانات قناتك وإعدادات النشر في بوابة الناشرين.',
  },
  editProfileBtn: 'تعديل بياناتي',
  editProfileUnavailableDesc: 'حسابات الحوكمة والتدقيق تُدار عبر جلسة التوثيق السيادية.',
  saveCloseBtn: 'إغلاق الإعدادات',
  personaLabels: {
    VISITOR: 'زائر',
    CONTENT_SUPPORTER: 'داعم محتوى',
    PUBLISHER: 'ناشر / صانع محتوى',
    SPONSOR: 'كفيل ومتبني إنساني',
    AUDITOR: 'مدقق نزاهة',
    ADMIN: 'إدارة المنصة',
  },
  roleLabels: {
    SUPPORTER: 'زائر / داعم عام',
    CONTENT_SUPPORTER: 'داعم محتوى',
    PUBLISHER: 'صانع محتوى / ناشر',
    CELEBRITY: 'سفير مؤثر',
    AUDITOR: 'مدقق نزاهة وحوكمة',
    ADMIN: 'مدير المنظومة',
  },
};

const EN_LABELS: Omit<AppSettingsLabels, 'isAr' | 'isRtl'> = {
  modalTitle: 'Account & Preferences',
  modalSubtitle: 'Customize your display preferences and personal account settings',
  closeAria: 'Close settings',
  autoSaveNote: 'Preferences are saved automatically',
  tabGeneral: 'General',
  tabSupporter: 'Content Supporter',
  tabContentSupporter: 'Content Supporter',
  tabPublisher: 'Publisher',
  tabSponsor: 'Sponsor',
  tabAuditor: 'Auditor',
  tabAdmin: 'Admin Command',
  tabDev: 'Governance',
  langTitle: 'Platform Interface Language',
  langDesc: 'Switch UI and help language instantaneously without reloading.',
  langAria: 'Select Platform Language',
  readingTitle: 'Eye-Care Reading Mode',
  readingDesc: 'Reduces glare and improves contrast for long texts.',
  readingActiveBadge: 'Active',
  dataSaverTitle: 'Motion & Battery Saver',
  dataSaverDesc: 'Disables heavy animations and blur effects to conserve battery.',
  dataSaverBatteryBadge: 'Battery Saver',
  soundTitle: 'Notification Chime Sound',
  soundDesc: 'Enable or mute alert chimes when new notices arrive.',
  pwaTitle: 'Install App on Device',
  pwaDesc: 'Full-screen standalone application experience.',
  pwaOpenBtn: 'Open Setup',
  pwaInstalledBadge: 'Installed',
  pwaAccountRequiredNotice: 'Sign in or open an account first to unlock personal PWA app installation.',
  tempCacheTitle: 'System Cache Sweeper',
  tempCacheDesc: 'Cleans expired temporary keys cleanly for governance operations.',
  tempCacheBtn: 'Run Sweeper',
  tempCacheDone: 'Temporary cache sterilization completed cleanly.',
  supporterCacheTitle: 'Reset Local Supporter Log',
  supporterCacheDesc: 'Clears local supported channels and action records only.',
  supporterCacheBtn: 'Reset Log',
  supporterCacheConfirm: 'Confirm Reset',
  supporterCacheCancel: 'Cancel',
  supporterCacheDone: 'Local supporter history reset and synchronized.',
  supporterHeader: 'Content Supporter Preferences',
  supporterIntro: 'Control instant channel visit alerts and your isolated Content Supporter channel log.',
  supporterNotifyTitle: 'Direct Channel Visit Alerts',
  supporterNotifyDesc: 'Controls real-time notifications whenever your account records a channel visit.',
  outboundSecurityTitle: 'Pre-flight Outbound Security',
  outboundSecurityDesc: 'Sanitizes and verifies direct links before opening target platforms.',
  enforcedBadge: 'Always Enforced',
  openSupporterPortalBtn: 'Open Content Supporter Portal',
  contentSupporterNoAccountNotice: 'No Content Supporter account opened yet — create one to save preferences and track your support impact.',
  openContentSupporterRegisterBtn: 'Open or Sign In as Content Supporter',
  contentSupporterCacheTitle: 'Reset Content Supporter Channel Log',
  contentSupporterCacheDesc: 'Clears supported and frozen channel lists saved for Content Supporter only.',
  contentSupporterCacheBtn: 'Reset Channel Log',
  contentSupporterCacheDone: 'Content Supporter local channel log cleared.',
  publisherHeader: 'Publisher Console Preferences',
  publisherIntro: 'Live status from your active publisher session and FairScore ranking.',
  publisherVerifLabel: 'Verification Status:',
  publisherFairScoreLabel: 'Live FairScore Weight:',
  publisherUnverifiedSession: 'No active publisher session signed in',
  publisherScoreUnavailable: 'Sign in via Publisher Portal to view live score',
  publisherVerifiedActive: 'Verified & Sovereign Protected',
  publisherNoSessionNotice: 'Sign in to the Publisher Portal to manage your channel details and FairScore standing.',
  openPublisherPortalBtn: 'Open Full Publisher Portal',
  openPublisherLoginBtn: 'Sign In or Register as Publisher',
  sponsorHeader: 'Sponsor & Adoptive Patron Preferences',
  sponsorIntro: 'Manage silent sponsorship anonymity synced live across sponsor portals.',
  ghostModeTitle: 'Silent Ghost Mode',
  ghostModeDesc: 'Hide identity in sponsorship boards while keeping impact verified.',
  openDalalBtn: 'Open Sponsor Portal',
  openSponsorPortalBtn: 'Open Sponsor Portal',
  openCovenantBtn: 'Open Ambassador Covenant',
  sponsorCacheTitle: 'Reset Local Sponsor Log',
  sponsorCacheDesc: 'Clears locally stored sponsor favorites and activity records only.',
  sponsorCacheBtn: 'Reset Sponsor Log',
  sponsorCacheDone: 'Local sponsor history reset and synchronized.',
  auditorHeader: 'Independent Auditor & Integrity Wing',
  auditorIntro: 'Verified access to compliance and integrity tools isolated from visitors and Admin controls.',
  auditorSessionStatusLabel: 'Governance Session Verification:',
  auditorSessionVerified: 'Server-Verified (HMAC + MFA)',
  auditorSessionPending: 'MFA Session Not Verified Yet',
  openErrorsBtn: 'Open Sovereign Error Dictionary',
  openAnalyticsBtn: 'Open Integrity Analytics',
  openAdminPortalBtn: 'Open Admin Command Center',
  adminHeader: 'Platform Admin & Governance Wing',
  adminIntro: 'Verified access to the Admin Command Center, sterilization tools, and error registry.',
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
  editProfileDesc: 'Open the editable profile settings available for your account.',
  editProfileDescByPersona: {
    CONTENT_SUPPORTER: 'Jump to edit your name, email, and preferences inside the Content Supporter Portal.',
    SPONSOR: 'Jump to your media and sponsorship profile inside the Sponsor Portal.',
    PUBLISHER: 'Jump to update your channel details inside the Publisher Portal.',
  },
  editProfileBtn: 'Edit My Profile',
  editProfileUnavailableDesc: 'Governance operator accounts are session-verified and do not support self-service profile editing.',
  saveCloseBtn: 'Close Settings',
  personaLabels: {
    VISITOR: 'Visitor',
    CONTENT_SUPPORTER: 'Content Supporter',
    PUBLISHER: 'Publisher & Creator',
    SPONSOR: 'Sponsor & Patron',
    AUDITOR: 'Integrity Auditor',
    ADMIN: 'Platform Admin',
  },
  roleLabels: {
    SUPPORTER: 'Visitor / General Supporter',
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
