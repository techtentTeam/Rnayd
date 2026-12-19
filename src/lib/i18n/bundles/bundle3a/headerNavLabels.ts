import type { Language, UserRole } from '../../../../types';
import { isRTL } from '../../translator';
import type { NotificationCenterLabels, ScopedNotification } from '../../../notificationRoleUtils';
import { NOTIF_CORE_LOCALES, type NotifStrings } from './notifCenterCoreLocales';
import { NOTIF_INTL_LOCALES } from './notifCenterIntlLocales';
import { resolveNotificationActionByKey } from './notifEventsResolver';

type LangMap = Record<Language, string>;

const TIME_LOCALE_BY_LANG: Record<Language, string> = {
  ar: 'ar-EG',
  en: 'en-US',
  fa: 'fa-IR',
  ur: 'ur-PK',
  fr: 'fr-FR',
  es: 'es-ES',
  de: 'de-DE',
  tr: 'tr-TR',
  id: 'id-ID',
  ru: 'ru-RU',
  ja: 'ja-JP',
  zh: 'zh-CN',
  pt: 'pt-BR',
  hi: 'hi-IN',
  sw: 'sw-KE',
};

const NOTIF_UI_STRINGS: Record<Language, NotifStrings> = {
  ...NOTIF_CORE_LOCALES,
  ...NOTIF_INTL_LOCALES,
};

const ROLE_BADGE_MAP: Record<UserRole | 'GUEST', LangMap> = {
  GUEST: {
    ar: 'بوابة الزائر (إشعارات الإدارة)',
    en: 'Guest Visitor (Public)',
    fa: 'بازدیدکننده مهمان (عمومی)',
    ur: 'مہمان صارف (عوامی)',
    fr: 'Visiteur invité (Public)',
    es: 'Visitante invitado (Público)',
    de: 'Gastbesucher (Öffentlich)',
    tr: 'Misafir Ziyaretçi (Genel)',
    id: 'Pengunjung Tamu (Publik)',
    ru: 'Гость (Общий доступ)',
    ja: 'ゲスト訪問（公開）',
    zh: '访客浏览（公共）',
    pt: 'Visitante Convidado (Público)',
    hi: 'अतिथि आगंतुक (सार्वजनिक)',
    sw: 'Mgeni (Umma)',
  },
  PUBLISHER: {
    ar: 'حساب الناشر وصانع المحتوى',
    en: 'Publisher Account Portal',
    fa: 'پورتال ناشر و سازنده محتوا',
    ur: 'ناشر و تخلیق کار پورٹل',
    fr: 'Portail Compte Éditeur',
    es: 'Portal de Creador / Editor',
    de: 'Publisher-Kontoportal',
    tr: 'Yayıncı ve Üretici Portalı',
    id: 'Portal Akun Penerbit',
    ru: 'Кабинет издателя',
    ja: '発信者アカウントポータル',
    zh: '发布者与创作者账户',
    pt: 'Portal do Publicador',
    hi: 'प्रकाशक व क्रिएटर पोर्टल',
    sw: 'Lango la Mchapishaji',
  },
  CELEBRITY: {
    ar: 'حساب الكفيل ومسار دلال',
    en: 'Sponsor & Dalal Account',
    fa: 'حساب حامی و مسیر دلال',
    ur: 'کفیل اور دلال مسار اکاؤنٹ',
    fr: 'Compte Parrain & Dalal',
    es: 'Cuenta Patrocinador y Dalal',
    de: 'Paten- & Dalal-Konto',
    tr: 'Sponsor ve Dalal Hesabı',
    id: 'Akun Sponsor & Dalal',
    ru: 'Аккаунт спонсора и Далал',
    ja: '支援者・ダラール口座',
    zh: '赞助方与达拉尔通道账户',
    pt: 'Conta Patrocinador e Dalal',
    hi: 'प्रायोजक व दलाल खाता',
    sw: 'Akaunti ya Mfadhili na Dalal',
  },
  AUDITOR: {
    ar: 'حساب مدقق النزاهة والحوكمة',
    en: 'Integrity Auditor Portal',
    fa: 'پورتال بازرس سلامت و حاکمیت',
    ur: 'دیانت داری و گورننس آڈیٹر پورٹل',
    fr: 'Portail Auditeur d’intégrité',
    es: 'Portal Auditor de Integridad',
    de: 'Integritäts-Auditor-Portal',
    tr: 'Dürüstlük Denetçisi Portalı',
    id: 'Portal Auditor Integritas',
    ru: 'Портал аудитора честности',
    ja: '高潔性監査ポータル',
    zh: '诚信与治理审计员门户',
    pt: 'Portal Auditor de Integridade',
    hi: 'सत्यनिष्ठा लेखा परीक्षक पोर्टल',
    sw: 'Lango la Mkaguzi wa Uadilifu',
  },
  ADMIN: {
    ar: 'حساب الإشراف والمتابعة',
    en: 'Governance Admin Account',
    fa: 'حساب مدیریت و نظارت',
    ur: 'گورننس ایڈمن اکاؤنٹ',
    fr: 'Compte Admin Gouvernance',
    es: 'Cuenta Admin de Gobernanza',
    de: 'Governance-Admin-Konto',
    tr: 'Yönetişim Yönetici Hesabı',
    id: 'Akun Admin Tata Kelola',
    ru: 'Аккаунт администратора',
    ja: 'ガバナンス管理者アカウント',
    zh: '系统治理管理员账户',
    pt: 'Conta Admin de Governança',
    hi: 'शासन व्यवस्थापक खाता',
    sw: 'Akaunti ya Msimamizi wa Utawala',
  },
  CONTENT_SUPPORTER: {
    ar: 'حساب مسند المحتوى',
    en: 'Content Supporter Account',
    fa: 'حساب پشتیبان محتوا',
    ur: 'مواد معاون اکاؤنٹ',
    fr: 'Compte Soutien de contenu',
    es: 'Cuenta Apoyo de Contenido',
    de: 'Inhalts-Unterstützer-Konto',
    tr: 'İçerik Destekçisi Hesabı',
    id: 'Akun Pendukung Konten',
    ru: 'Аккаунт сторонника контента',
    ja: 'コンテンツ支援者アカウント',
    zh: '内容助力者账户',
    pt: 'Conta Apoiador de Conteúdo',
    hi: 'सामग्री समर्थक खाता',
    sw: 'Akaunti ya Msaada wa Maudhui',
  },
  SUPPORTER: {
    ar: 'حساب الداعم الإنساني',
    en: 'Humanitarian Supporter Account',
    fa: 'حساب حامی بشردوستانه',
    ur: 'انسانی ہمدردی حامی اکاؤنٹ',
    fr: 'Compte Soutien humanitaire',
    es: 'Cuenta Apoyo Humanitario',
    de: 'Humanitäres Unterstützerkonto',
    tr: 'İnsani Destekçi Hesabı',
    id: 'Akun Pendukung Kemanusiaan',
    ru: 'Аккаунт гуманитарного сторонника',
    ja: '人道支援者アカウント',
    zh: '人道支持者账户',
    pt: 'Conta Apoiador Humanitário',
    hi: 'मानवीय समर्थक खाता',
    sw: 'Akaunti ya Mfadhili wa Kibinadamu',
  },
};

export function getLocalizedNotificationCenterLabels(lang: Language): NotificationCenterLabels {
  const strings = NOTIF_UI_STRINGS[lang] || NOTIF_UI_STRINGS.en;
  return {
    isAr: lang === 'ar',
    isRtl: isRTL(lang),
    ...strings,
  };
}

export function resolveLocalizedRoleBadge(
  role: UserRole = 'SUPPORTER',
  lang: Language = 'en',
  isGuestMode: boolean = false
): string {
  const key = isGuestMode ? 'GUEST' : role;
  return ROLE_BADGE_MAP[key]?.[lang] || ROLE_BADGE_MAP[key]?.en || role;
}

export function resolveNotificationBadgeTitle(
  role: UserRole = 'SUPPORTER',
  lang: Language = 'en',
  isGuestMode: boolean = false
): string {
  const badge = resolveLocalizedRoleBadge(role, lang, isGuestMode);
  const title = (NOTIF_UI_STRINGS[lang] || NOTIF_UI_STRINGS.en).title;
  return `${title} (${badge})`;
}

export function getTimeLocaleForLang(lang: Language): string {
  return TIME_LOCALE_BY_LANG[lang] || 'en-US';
}

export function resolveNotificationActionLabel(
  msg: ScopedNotification,
  lang: Language,
  defaultLabel: string
): string {
  if (msg.actionLabelKey) return resolveNotificationActionByKey(msg.actionLabelKey, lang);
  if (lang === 'ar') return msg.actionLabelAr || defaultLabel;
  if (lang === 'en') return msg.actionLabelEn || defaultLabel;
  return defaultLabel;
}

export interface ThemeToggleLabels {
  switchToDark: string;
  switchToLight: string;
  lightName: string;
  darkName: string;
}

const THEME_TOGGLE_LABELS: Record<Language, ThemeToggleLabels> = {
  ar: { switchToDark: 'التبديل إلى الوضع الليلي', switchToLight: 'التبديل إلى الوضع المشرق', lightName: 'الوضع المشرق', darkName: 'الوضع الليلي' },
  en: { switchToDark: 'Switch to Night Mode', switchToLight: 'Switch to Sunlit Hope Mode', lightName: 'Sunlit Hope', darkName: 'Night Mode' },
  fa: { switchToDark: 'تغییر به حالت شب', switchToLight: 'تغییر به حالت روشن امید', lightName: 'حالت روشن', darkName: 'حالت شب' },
  ur: { switchToDark: 'نائٹ موڈ پر جائیں', switchToLight: 'روشن امید موڈ پر جائیں', lightName: 'روشن موڈ', darkName: 'نائٹ موڈ' },
  fr: { switchToDark: 'Passer en mode nuit', switchToLight: 'Passer en mode clair', lightName: 'Mode clair', darkName: 'Mode nuit' },
  es: { switchToDark: 'Cambiar a modo nocturno', switchToLight: 'Cambiar a modo luminoso', lightName: 'Modo luminoso', darkName: 'Modo nocturno' },
  de: { switchToDark: 'Zum Nachtmodus wechseln', switchToLight: 'Zum hellen Modus wechseln', lightName: 'Heller Modus', darkName: 'Nachtmodus' },
  tr: { switchToDark: 'Gece moduna geç', switchToLight: 'Aydınlık umut moduna geç', lightName: 'Aydınlık Mod', darkName: 'Gece Modu' },
  id: { switchToDark: 'Beralih ke Mode Malam', switchToLight: 'Beralih ke Mode Cerah', lightName: 'Mode Cerah', darkName: 'Mode Malam' },
  ru: { switchToDark: 'Включить ночной режим', switchToLight: 'Включить светлый режим', lightName: 'Светлый режим', darkName: 'Ночной режим' },
  ja: { switchToDark: 'ナイトモードに切替', switchToLight: 'ライトモードに切替', lightName: 'ライトモード', darkName: 'ナイトモード' },
  zh: { switchToDark: '切换至夜间模式', switchToLight: '切换至明亮希望模式', lightName: '明亮模式', darkName: '夜间模式' },
  pt: { switchToDark: 'Mudar para modo noturno', switchToLight: 'Mudar para modo luminoso', lightName: 'Modo luminoso', darkName: 'Modo noturno' },
  hi: { switchToDark: 'रात्रि मोड पर जाएं', switchToLight: 'उज्ज्वल आशा मोड पर जाएं', lightName: 'उज्ज्वल मोड', darkName: 'रात्रि मोड' },
  sw: { switchToDark: 'Badili kwenda Hali ya Usiku', switchToLight: 'Badili kwenda Hali Angavu', lightName: 'Hali Angavu', darkName: 'Hali ya Usiku' },
};

export function getThemeToggleLabels(lang: Language): ThemeToggleLabels {
  return THEME_TOGGLE_LABELS[lang] || THEME_TOGGLE_LABELS.en;
}

export interface HeaderCurtainLabels {
  openAria: string;
  closeAria: string;
  hintTitle: string;
  hintSubtitle: string;
}

const HEADER_CURTAIN_LABELS: Record<Language, HeaderCurtainLabels> = {
  ar: {
    openAria: 'إظهار الشريط الثانوي المنزلق أسفل الهيدر الرئيسي',
    closeAria: 'إخفاء الشريط الثانوي المنزلق خلف الهيدر الرئيسي',
    hintTitle: 'الشريط الثانوي المنسدل',
    hintSubtitle: 'شريط سريع مخفي أسفل الهيدر الرئيسي — جاهز لتخصيص الخطوة التالية',
  },
  en: {
    openAria: 'Reveal sliding secondary header below main header',
    closeAria: 'Hide sliding secondary header behind main header',
    hintTitle: 'Expandable Secondary Header',
    hintSubtitle: 'Tucked below the main header — ready for the next step controls',
  },
  fa: {
    openAria: 'نمایش نوار کشویی ثانویه زیر هدر اصلی',
    closeAria: 'پنهان‌کردن نوار کشویی ثانویه پشت هدر اصلی',
    hintTitle: 'هدر کشویی ثانویه',
    hintSubtitle: 'آماده در زیر هدر اصلی برای تنظیمات گام بعدی',
  },
  ur: {
    openAria: 'مرکزی ہیڈر کے نیچے سلائیڈنگ ثانوی ہیڈر کھولیں',
    closeAria: 'مرکزی ہیڈر کے پیچھے سلائیڈنگ ثانوی ہیڈر بند کریں',
    hintTitle: 'منسلک ثانوی ہیڈر',
    hintSubtitle: 'مرکزی ہیڈر کے پیچھے موجود — اگلے مرحلے کے کنٹرولز کے لیے تیار',
  },
  fr: {
    openAria: 'Déployer le bandeau secondaire sous l’en-tête principal',
    closeAria: 'Replier le bandeau secondaire derrière l’en-tête principal',
    hintTitle: 'En-tête secondaire déployable',
    hintSubtitle: 'Dissimulé sous l’en-tête principal — prêt pour l’étape suivante',
  },
  es: {
    openAria: 'Desplegar la cabecera secundaria debajo de la principal',
    closeAria: 'Ocultar la cabecera secundaria detrás de la principal',
    hintTitle: 'Cabecera secundaria desplegable',
    hintSubtitle: 'Oculta bajo la cabecera principal — lista para el siguiente paso',
  },
  de: {
    openAria: 'Sekundären Header unter dem Haupt-Header ausfahren',
    closeAria: 'Sekundären Header hinter den Haupt-Header einfahren',
    hintTitle: 'Ausfahrbarer Sekundär-Header',
    hintSubtitle: 'Hinter dem Haupt-Header verborgen — bereit für den nächsten Schritt',
  },
  tr: {
    openAria: 'Ana başlığın altındaki ikincil başlığı aşağı kaydırarak aç',
    closeAria: 'İkincil başlığı ana başlığın arkasına gizle',
    hintTitle: 'Açılır İkincil Üst Çubuk',
    hintSubtitle: 'Ana başlığın altında gizli — bir sonraki adım için hazır',
  },
  id: {
    openAria: 'Buka bilah header sekunder di bawah header utama',
    closeAria: 'Sembunyikan bilah header sekunder di balik header utama',
    hintTitle: 'Header Sekunder Geser',
    hintSubtitle: 'Tersimpan di bawah header utama — siap untuk langkah berikutnya',
  },
  ru: {
    openAria: 'Раскрыть дополнительную панель под главным заголовком',
    closeAria: 'Скрыть дополнительную панель за главным заголовком',
    hintTitle: 'Выдвижная дополнительная шапка',
    hintSubtitle: 'Скрыта за главной шапкой — готова к настройке на следующем шаге',
  },
  ja: {
    openAria: 'メインヘッダー下のサブヘッダーを展開する',
    closeAria: 'サブヘッダーをメインヘッダーの背後に収納する',
    hintTitle: 'スライド式サブヘッダー',
    hintSubtitle: 'メインヘッダーの背後に格納 — 次のステップの準備完了',
  },
  zh: {
    openAria: '展开主页眉下方的隐藏次级页眉',
    closeAria: '将次级页眉收起至主页眉后方',
    hintTitle: '下拉式次级页眉',
    hintSubtitle: '隐藏于主页眉下方 — 已就绪等待下一步功能配置',
  },
  pt: {
    openAria: 'Expandir cabeçalho secundário abaixo do cabeçalho principal',
    closeAria: 'Recolher cabeçalho secundário atrás do cabeçalho principal',
    hintTitle: 'Cabeçalho Secundário Retrátil',
    hintSubtitle: 'Oculto sob o cabeçalho principal — pronto para a próxima etapa',
  },
  hi: {
    openAria: 'मुख्य हेडर के नीचे स्लाइड होने वाला द्वितीयक हेडर खोलें',
    closeAria: 'द्वितीयक हेडर को मुख्य हेडर के पीछे छुपाएं',
    hintTitle: 'स्लाइडिंग द्वितीयक हेडर',
    hintSubtitle: 'मुख्य हेडर के पीछे स्थित — अगले चरण के लिए तैयार',
  },
  sw: {
    openAria: 'Fungua kijajuu cha pili kinachoshuka chini ya kijajuu kikuu',
    closeAria: 'Funga kijajuu cha pili nyuma ya kijajuu kikuu',
    hintTitle: 'Kijajuu cha Pili Kinachoshuka',
    hintSubtitle: 'Kimefichwa nyuma ya kijajuu kikuu — tayari kwa hatua inayofuata',
  },
};

export function getHeaderCurtainLabels(lang: Language): HeaderCurtainLabels {
  return HEADER_CURTAIN_LABELS[lang] || HEADER_CURTAIN_LABELS.en;
}

