import type { Language } from '../../types';

export interface BlogUiLabels {
  sectionsShortcutGroup: string;
  otherArticlesGroup: string;
  prevBlogLabel: string;
  nextBlogLabel: string;
  adminLoginLabel: string;
  developedByLabel: string;
}

const BLOG_UI_LABELS: Record<Language, BlogUiLabels> = {
  ar: {
    sectionsShortcutGroup: 'اختصارات أقسام: البعد الحضاري',
    otherArticlesGroup: 'المدونات والأوراق المستقلة (4)',
    prevBlogLabel: 'المدونة السابقة',
    nextBlogLabel: 'المدونة التالية',
    adminLoginLabel: 'دخول الإدارة والمشرفين',
    developedByLabel: 'التطوير والتصميم بواسطة Technotent Solutions',
  },
  en: {
    sectionsShortcutGroup: 'Section shortcuts: Civilizational Dimension',
    otherArticlesGroup: 'Independent Articles & Papers (4)',
    prevBlogLabel: 'Previous Article',
    nextBlogLabel: 'Next Article',
    adminLoginLabel: 'Admin & Supervisors',
    developedByLabel: 'Developed & designed by Technotent Solutions',
  },
  fa: {
    sectionsShortcutGroup: 'میان‌بر بخش‌ها: بُعد تمدنی',
    otherArticlesGroup: 'مقالات و یادداشت‌های مستقل (4)',
    prevBlogLabel: 'مقاله قبلی',
    nextBlogLabel: 'مقاله بعدی',
    adminLoginLabel: 'ورود مدیریت و ناظران',
    developedByLabel: 'توسعه و طراحی توسط Technotent Solutions',
  },
  ur: {
    sectionsShortcutGroup: 'ابواب کے شارٹ کٹس: تہذیبی جہت',
    otherArticlesGroup: 'آزاد بلاگز اور مقالات (4)',
    prevBlogLabel: 'پچھلا مقالہ',
    nextBlogLabel: 'اگلا مقالہ',
    adminLoginLabel: 'انتظامیہ اور نگران لاگ اِن',
    developedByLabel: 'تیاری و ڈیزائن: Technotent Solutions',
  },
  fr: {
    sectionsShortcutGroup: 'Raccourcis : Dimension civilisationnelle',
    otherArticlesGroup: 'Articles et notes indépendants (4)',
    prevBlogLabel: 'Article précédent',
    nextBlogLabel: 'Article suivant',
    adminLoginLabel: 'Administration & Superviseurs',
    developedByLabel: 'Développé et conçu par Technotent Solutions',
  },
  es: {
    sectionsShortcutGroup: 'Accesos rápidos: Dimensión civilizatoria',
    otherArticlesGroup: 'Artículos y documentos independientes (4)',
    prevBlogLabel: 'Artículo anterior',
    nextBlogLabel: 'Artículo siguiente',
    adminLoginLabel: 'Administración y Supervisores',
    developedByLabel: 'Desarrollado y diseñado por Technotent Solutions',
  },
  de: {
    sectionsShortcutGroup: 'Abschnittssprünge: Zivilisatorische Dimension',
    otherArticlesGroup: 'Eigenständige Artikel & Papiere (4)',
    prevBlogLabel: 'Vorheriger Artikel',
    nextBlogLabel: 'Nächster Artikel',
    adminLoginLabel: 'Verwaltung & Aufsicht',
    developedByLabel: 'Entwickelt & gestaltet von Technotent Solutions',
  },
  tr: {
    sectionsShortcutGroup: 'Bölüm kısayolları: Medeniyet Boyutu',
    otherArticlesGroup: 'Bağımsız Makale ve Bildiriler (4)',
    prevBlogLabel: 'Önceki Makale',
    nextBlogLabel: 'Sonraki Makale',
    adminLoginLabel: 'Yönetim ve Denetçiler',
    developedByLabel: 'Technotent Solutions tarafından geliştirildi',
  },
  id: {
    sectionsShortcutGroup: 'Pintasan bagian: Dimensi Peradaban',
    otherArticlesGroup: 'Artikel & Makalah Independen (4)',
    prevBlogLabel: 'Artikel Sebelumnya',
    nextBlogLabel: 'Artikel Berikutnya',
    adminLoginLabel: 'Admin & Pengawas',
    developedByLabel: 'Dikembangkan & dirancang oleh Technotent Solutions',
  },
  ru: {
    sectionsShortcutGroup: 'Быстрые разделы: Цивилизационное измерение',
    otherArticlesGroup: 'Независимые статьи и работы (4)',
    prevBlogLabel: 'Предыдущая статья',
    nextBlogLabel: 'Следующая статья',
    adminLoginLabel: 'Администрация и кураторы',
    developedByLabel: 'Разработано и спроектировано Technotent Solutions',
  },
  ja: {
    sectionsShortcutGroup: 'セクションショートカット：文明的次元',
    otherArticlesGroup: '独立記事・概念論文（4）',
    prevBlogLabel: '前の記事',
    nextBlogLabel: '次の記事',
    adminLoginLabel: '管理者・監督者ログイン',
    developedByLabel: '開発・設計：Technotent Solutions',
  },
  zh: {
    sectionsShortcutGroup: '章节快捷入口：文明维度',
    otherArticlesGroup: '独立文章与论文（4）',
    prevBlogLabel: '上一篇',
    nextBlogLabel: '下一篇',
    adminLoginLabel: '管理与监督入口',
    developedByLabel: '开发与设计：Technotent Solutions',
  },
  pt: {
    sectionsShortcutGroup: 'Atalhos de seção: Dimensão Civilizatória',
    otherArticlesGroup: 'Artigos e documentos independentes (4)',
    prevBlogLabel: 'Artigo anterior',
    nextBlogLabel: 'Próximo artigo',
    adminLoginLabel: 'Administração e Supervisores',
    developedByLabel: 'Desenvolvido e projetado por Technotent Solutions',
  },
  hi: {
    sectionsShortcutGroup: 'अनुभाग शॉर्टकट: सभ्यतागत आयाम',
    otherArticlesGroup: 'स्वतंत्र लेख और पत्र (4)',
    prevBlogLabel: 'पिछला लेख',
    nextBlogLabel: 'अगला लेख',
    adminLoginLabel: 'प्रशासन और पर्यवेक्षक',
    developedByLabel: 'Technotent Solutions द्वारा विकसित और डिज़ाइन',
  },
  sw: {
    sectionsShortcutGroup: 'Njia za mkato: Mwelekeo wa Kistaarabu',
    otherArticlesGroup: 'Makala Huru na Dhana (4)',
    prevBlogLabel: 'Makala Iliyopita',
    nextBlogLabel: 'Makala Inayofuata',
    adminLoginLabel: 'Utawala na Wasimamizi',
    developedByLabel: 'Imetengenezwa na Technotent Solutions',
  },
};

export function getBlogUiLabels(lang?: Language): BlogUiLabels {
  if (!lang) return BLOG_UI_LABELS.ar;
  return BLOG_UI_LABELS[lang] || BLOG_UI_LABELS.en;
}
