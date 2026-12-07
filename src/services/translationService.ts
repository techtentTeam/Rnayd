import { Language } from '../types';

/**
 * Sovereign Translation Engine (Service Layer)
 * [CMD-2026-0930-SOVEREIGN-AUTO-TRANSLATE-027]
 * Protocols: Protocol 18 (Decoupled Logic), Protocol 43 (Loose Coupling), Protocol 88 (Memoization)
 * 
 * High-performance, non-blocking translation service with resilient caching.
 * Supports:
 * 1. Global Page Dynamic Translation (Google Translate Element loader without breaking React tree).
 * 2. Instant Contextual Translation for dynamic stories, descriptions, and humanitarian alerts (Facebook-style).
 */

// Memory Cache for translated texts to prevent redundant API/network overhead
const TRANSLATION_CACHE = new Map<string, string>();

/**
 * Common human-curated translations for frequent field terms across target languages
 */
const HIGH_FREQUENCY_LOCALES: Record<string, Record<string, string>> = {
  en: {
    'مبادرة تطوعية جماعية': 'Collective Initiative', 'صانع محتوى مستقل': 'Independent Creator',
    'المنصة الرئيسية': 'Primary Platform', 'تغطية بؤرة طوارئ أممية معتمدة': 'Certified UN Crisis Coverage',
    'جاهز للتبني الميداني': 'Adoption Ready', 'أولوية قصوى IPC-5': 'Top Priority IPC-5',
    'طوارئ أممية': 'UN Emergency', 'متطوع': 'Volunteers', 'مستفيد': 'Beneficiaries',
    'استجابة مجاعة طارئة IPC-5': 'Emergency Famine Response IPC-5', 'تبني إغاثي ميداني': 'Field Relief Adoption',
    'تسريع شروط الربح': 'Monetization Speed', 'دعم المشاهدات والوصول': 'Reach & Views Boost',
    'هدف التبني للمشاهير والداعمين:': 'Adoption Goal (Celebrities & Supporters):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Content Empowerment Goal:',
    'الاحتياج الرقمي المتبقي:': 'Remaining Digital Need:',
    'فريق العمل الميداني': 'Field Team', 'المستفيدون المستهدفون': 'Target Beneficiaries',
    'نطاق العمليات الميدانية': 'Field Operations Scope',
  },
  fa: {
    'مبادرة تطوعية جماعية': 'ابتکار داوطلبانه جمعی', 'صانع محتوى مستقل': 'تولیدکننده محتوای مستقل',
    'المنصة الرئيسية': 'پلتفرم اصلی', 'تغطية بؤرة طوارئ أممية معتمدة': 'پوشش تأییدشده کانون بحران سازمان ملل',
    'جاهز للتبني الميداني': 'آماده سرپرستی میدانی', 'أولوية قصوى IPC-5': 'اولویت نخست IPC-5',
    'طوارئ أممية': 'اضطرار سازمان ملل', 'متطوع': 'داوطلبان', 'مستفيد': 'ذی‌نفعان',
    'استجابة مجاعة طارئة IPC-5': 'پاسخ اضطراری قحطی IPC-5', 'تبني إغاثي ميداني': 'سرپرستی امداد میدانی',
    'تسريع شروط الربح': 'شتاب‌دهی شرایط درآمدزایی', 'دعم المشاهدات والوصول': 'تقویت بازدید و دسترسی',
    'هدف التبني للمشاهير والداعمين:': 'هدف سرپرستی (چهره‌ها و حامیان):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'هدف توانمندسازی محتوا و مهارت دیجیتال:',
    'الاحتياج الرقمي المتبقي:': 'نیاز دیجیتال باقیمانده:',
    'فريق العمل الميداني': 'تیم عملیات میدانی', 'المستفيدون المستهدفون': 'ذی‌نفعان هدف',
    'نطاق العمليات الميدانية': 'گستره عملیات میدانی',
  },
  ur: {
    'مبادرة تطوعية جماعية': 'اجتماعی رضاکارانہ مہم', 'صانع محتوى مستقل': 'آزاد مواد ساز',
    'المنصة الرئيسية': 'بنیادی پلیٹ فارم', 'تغطية بؤرة طوارئ أممية معتمدة': 'مصدقہ اقوامِ متحدہ ہنگامی کوریج',
    'جاهز للتبني الميداني': 'میدانی سرپرستی کے لیے تیار', 'أولوية قصوى IPC-5': 'اولین ترجیح IPC-5',
    'طوارئ أممية': 'اقوامِ متحدہ ایمرجنسی', 'متطوع': 'رضاکار', 'مستفيد': 'مستفیدین',
    'استجابة مجاعة طارئة IPC-5': 'ہنگامی قحط ردعمل IPC-5', 'تبني إغاثي ميداني': 'میدانی امدادی سرپرستی',
    'تسريع شروط الربح': 'آمدنی کی شرائط میں تیزی', 'دعم المشاهدات والوصول': 'ویوز اور رسائی میں معاونت',
    'هدف التبني للمشاهير والداعمين:': 'سرپرستی کا ہدف (شخصیات و معاونین):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'مواد کی خودانحصاری اور ڈیجیٹل اہلیت کا ہدف:',
    'الاحتياج الرقمي المتبقي:': 'باقی ڈیجیٹل ضرورت:',
    'فريق العمل الميداني': 'میدانی عملہ', 'المستفيدون المستهدفون': 'ہدف شدہ مستفیدین',
    'نطاق العمليات الميدانية': 'میدانی کارروائی کا دائرہ',
  },
  fr: {
    'مبادرة تطوعية جماعية': 'Initiative Collective', 'صانع محتوى مستقل': 'Créateur Indépendant',
    'المنصة الرئيسية': 'Plateforme Principale', 'تغطية بؤرة طوارئ أممية معتمدة': 'Couverture certifiée de crise humanitaire de l\'ONU',
    'جاهز للتبني الميداني': 'Prêt pour le parrainage sur le terrain', 'أولوية قصوى IPC-5': 'Priorité absolue IPC-5',
    'طوارئ أممية': 'Urgence ONU', 'متطوع': 'Bénévoles', 'مستفيد': 'Bénéficiaires',
    'استجابة مجاعة طارئة IPC-5': 'Réponse d\'Urgence Famine IPC-5', 'تبني إغاثي ميداني': 'Parrainage Humanitaire de Terrain',
    'تسريع شروط الربح': 'Accélération des Gains', 'دعم المشاهدات والوصول': 'Soutien Visibilité & Portée',
    'هدف التبني للمشاهير والداعمين:': 'Objectif de Parrainage (Personnalités & Soutiens) :',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Objectif d\'Autonomie & Qualification Numérique :',
    'الاحتياج الرقمي المتبقي:': 'Besoin Numérique Restant :',
    'فريق العمل الميداني': 'Équipe de Terrain', 'المستفيدون المستهدفون': 'Bénéficiaires Ciblés',
    'نطاق العمليات الميدانية': 'Périmètre d\'Action',
  },
  es: {
    'مبادرة تطوعية جماعية': 'Iniciativa Colectiva', 'صانع محتوى مستقل': 'Creador Independiente',
    'المنصة الرئيسية': 'Plataforma Principal', 'تغطية بؤرة طوارئ أممية معتمدة': 'Cobertura certificada de crisis humanitaria de la ONU',
    'جاهز للتبني الميداني': 'Listo para apadrinamiento en el terreno', 'أولوية قصوى IPC-5': 'Máxima Prioridad IPC-5',
    'طوارئ أممية': 'Emergencia ONU', 'متطوع': 'Voluntarios', 'مستفيد': 'Beneficiarios',
    'استجابة مجاعة طارئة IPC-5': 'Respuesta de Emergencia por Hambruna IPC-5', 'تبني إغاثي ميداني': 'Adopción de Alivio en el Terreno',
    'تسريع شروط الربح': 'Aceleración de Requisitos de Monetización', 'دعم المشاهدات والوصول': 'Impulso de Alcance y Visualizaciones',
    'هدف التبني للمشاهير والداعمين:': 'Objetivo de Adopción (Figuras Públicas y Apoyos):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Objetivo de Capacitación Digital:',
    'الاحتياج الرقمي المتبقي:': 'Necesidad Digital Restante:',
    'فريق العمل الميداني': 'Equipo de Campo', 'المستفيدون المستهدفون': 'Beneficiarios Previstos',
    'نطاق العمليات الميدانية': 'Alcance Operativo',
  },
  de: {
    'مبادرة تطوعية جماعية': 'Kollektive Initiative', 'صانع محتوى مستقل': 'Unabhängiger Urheber',
    'المنصة الرئيسية': 'Hauptplattform', 'تغطية بؤرة طوارئ أممية معتمدة': 'Zertifizierte UN-Krisenberichterstattung',
    'جاهز للتبني الميداني': 'Bereit für Feld-Patenschaft', 'أولوية قصوى IPC-5': 'Höchste Priorität IPC-5',
    'طوارئ أممية': 'UN-Notfall', 'متطوع': 'Freiwillige', 'مستفيد': 'Begünstigte',
    'استجابة مجاعة طارئة IPC-5': 'IPC-5 Hungernotfall-Reaktion', 'تبني إغاثي ميداني': 'Feld-Hilfspatenschaft',
    'تسريع شروط الربح': 'Monetarisierungs-Beschleunigung', 'دعم المشاهدات والوصول': 'Reichweiten- & Aufruf-Förderung',
    'هدف التبني للمشاهير والداعمين:': 'Patenschaftsziel (Prominente & Unterstützer):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Ziel der digitalen Selbstständigkeit:',
    'الاحتياج الرقمي المتبقي:': 'Verbleibender digitaler Bedarf:',
    'فريق العمل الميداني': 'Feldteam', 'المستفيدون المستهدفون': 'Zielbegünstigte',
    'نطاق العمليات الميدانية': 'Einsatzgebiet',
  },
  tr: {
    'مبادرة تطوعية جماعية': 'Kolektif Gönüllü İnisiyatif', 'صانع محتوى مستقل': 'Bağımsız İçerik Üreticisi',
    'المنصة الرئيسية': 'Ana Platform', 'تغطية بؤرة طوارئ أممية معتمدة': 'Onaylı BM İnsani Kriz Kapsamı',
    'جاهز للتبني الميداني': 'Saha Desteklenmesine Hazır', 'أولوية قصوى IPC-5': 'En Yüksek Öncelik IPC-5',
    'طوارئ أممية': 'BM Acil Durumu', 'متطوع': 'Gönüllü', 'مستفيد': 'Yararlanıcı',
    'استجابة مجاعة طارئة IPC-5': 'Acil Kıtlık Müdahalesi IPC-5', 'تبني إغاثي ميداني': 'Saha Yardım Desteği',
    'تسريع شروط الربح': 'Para Kazanma Şartlarını Hızlandırma', 'دعم المشاهدات والوصول': 'Görünürlük ve İzlenme Desteği',
    'هدف التبني للمشاهير والداعمين:': 'Sahiplenme Hedefi (Tanınmış Kişiler & Destekçiler):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Dijital Güçlendirme Hedefi:',
    'الاحتياج الرقمي المتبقي:': 'Kalan Dijital İhtiyaç:',
    'فريق العمل الميداني': 'Saha Ekibi', 'المستفيدون المستهدفون': 'Hedef Yararlanıcılar',
    'نطاق العمليات الميدانية': 'Operasyon Alanı',
  },
  id: {
    'مبادرة تطوعية جماعية': 'Inisiatif Relawan Kolektif', 'صانع محتوى مستقل': 'Kreator Konten Independen',
    'المنصة الرئيسية': 'Platform Utama', 'تغطية بؤرة طوارئ أممية معتمدة': 'Liputan Krisis PBB Terverifikasi',
    'جاهز للتبني الميداني': 'Siap Diadopsi di Lapangan', 'أولوية قصوى IPC-5': 'Prioritas Tertinggi IPC-5',
    'طوارئ أممية': 'Darurat PBB', 'متطوع': 'Relawan', 'مستفيد': 'Penerima Manfaat',
    'استجابة مجاعة طارئة IPC-5': 'Respons Darurat Kelaparan IPC-5', 'تبني إغاثي ميداني': 'Adopsi Bantuan Lapangan',
    'تسريع شروط الربح': 'Percepatan Syarat Monetisasi', 'دعم المشاهدات والوصول': 'Dukungan Jangkauan & Tayangan',
    'هدف التبني للمشاهير والداعمين:': 'Target Adopsi (Tokoh & Pendukung):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Target Pemberdayaan Konten Digital:',
    'الاحتياج الرقمي المتبقي:': 'Kebutuhan Digital Tersisa:',
    'فريق العمل الميداني': 'Tim Lapangan', 'المستفيدون المستهدفون': 'Target Penerima Manfaat',
    'نطاق العمليات الميدانية': 'Cakupan Operasi Lapangan',
  },
  ru: {
    'مبادرة تطوعية جماعية': 'Коллективная инициатива', 'صانع محتوى مستقل': 'Независимый автор',
    'المنصة الرئيسية': 'Основная платформа', 'تغطية بؤرة طوارئ أممية معتمدة': 'Освещение кризисов по данным ООН',
    'جاهز للتبني الميداني': 'Готово к полевому патронажу', 'أولوية قصوى IPC-5': 'Высший приоритет IPC-5',
    'طوارئ أممية': 'ЧС ООН', 'متطوع': 'Волонтёры', 'مستفيد': 'Получатели помощи',
    'استجابة مجاعة طارئة IPC-5': 'Экстренное реагирование на голод IPC-5', 'تبني إغاثي ميداني': 'Полевое гуманитарное кураторство',
    'تسريع شروط الربح': 'Ускорение порога монетизации', 'دعم المشاهدات والوصول': 'Поддержка охвата и просмотров',
    'هدف التبني للمشاهير والداعمين:': 'Цель кураторства (публичные лица и спонсоры):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Цель цифровой самостоятельности:',
    'الاحتياج الرقمي المتبقي:': 'Оставшаяся цифровая потребность:',
    'فريق العمل الميداني': 'Полевая команда', 'المستفيدون المستهدفون': 'Целевые получатели',
    'نطاق العمليات الميدانية': 'Зона полевых операций',
  },
  ja: {
    'مبادرة تطوعية جماعية': '共同ボランティア活動', 'صانع محتوى مستقل': '独立クリエイター',
    'المنصة الرئيسية': '主要プラットフォーム', 'تغطية بؤرة طوارئ أممية معتمدة': '国連認定の危機現場報道',
    'جاهز للتبني الميداني': '現場支援の受け入れ準備完了', 'أولوية قصوى IPC-5': '最優先 IPC-5',
    'طوارئ أممية': '国連緊急事態', 'متطوع': 'ボランティア', 'مستفيد': '支援対象者',
    'استجابة مجاعة طارئة IPC-5': 'IPC-5 緊急飢饉対応', 'تبني إغاثي ميداني': '現場救援パートナーシップ',
    'تسريع شروط الربح': '収益化条件の達成加速', 'دعم المشاهدات والوصول': '視聴数・リーチ拡大支援',
    'هدف التبني للمشاهير والداعمين:': '支援・後援目標（著名人・支援者向け）:',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'デジタル発信力強化目標:',
    'الاحتياج الرقمي المتبقي:': '残りのデジタル達成要件:',
    'فريق العمل الميداني': '現地活動チーム', 'المستفيدون المستهدفون': '対象受益者',
    'نطاق العمليات الميدانية': '現地活動範囲',
  },
  zh: {
    'مبادرة تطوعية جماعية': '集体志愿倡议', 'صانع محتوى مستقل': '独立内容创作者',
    'المنصة الرئيسية': '主要平台', 'تغطية بؤرة طوارئ أممية معتمدة': '联合国认证危机热点报道',
    'جاهز للتبني الميداني': '已具备实地结对条件', 'أولوية قصوى IPC-5': '最高优先级 IPC-5',
    'طوارئ أممية': '联合国紧急状态', 'متطوع': '志愿者', 'مستفيد': '受助人',
    'استجابة مجاعة طارئة IPC-5': 'IPC-5 紧急饥荒响应', 'تبني إغاثي ميداني': '实地救援结对帮扶',
    'تسريع شروط الربح': '加速达成变现条件', 'دعم المشاهدات والوصول': '观看量与传播覆盖支持',
    'هدف التبني للمشاهير والداعمين:': '帮扶结对目标（公众人物与支持者）：',
    'هدف تمكين المحتوى والتأهيل الرقمي:': '内容赋能与数字独立目标：',
    'الاحتياج الرقمي المتبقي:': '剩余数字门槛需求：',
    'فريق العمل الميداني': '实地工作团队', 'المستفيدون المستهدفون': '目标受助群体',
    'نطاق العمليات الميدانية': '实地行动范围',
  },
  pt: {
    'مبادرة تطوعية جماعية': 'Iniciativa Voluntária Coletiva', 'صانع محتوى مستقل': 'Criador Independente',
    'المنصة الرئيسية': 'Plataforma Principal', 'تغطية بؤرة طوارئ أممية معتمدة': 'Cobertura Certificada de Crise da ONU',
    'جاهز للتبني الميداني': 'Pronto para Apadrinhamento em Campo', 'أولوية قصوى IPC-5': 'Prioridade Máxima IPC-5',
    'طوارئ أممية': 'Emergência ONU', 'متطوع': 'Voluntários', 'مستفيد': 'Beneficiários',
    'استجابة مجاعة طارئة IPC-5': 'Resposta de Emergência à Fome IPC-5', 'تبني إغاثي ميداني': 'Adoção de Socorro em Campo',
    'تسريع شروط الربح': 'Aceleração da Monetização', 'دعم المشاهدات والوصول': 'Impulso de Alcance e Visualizações',
    'هدف التبني للمشاهير والداعمين:': 'Meta de Adoção (Celebridades e Apoiadores):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Meta de Capacitação Digital:',
    'الاحتياج الرقمي المتبقي:': 'Necessidade Digital Restante:',
    'فريق العمل الميداني': 'Equipe de Campo', 'المستفيدون المستهدفون': 'Beneficiários Alvo',
    'نطاق العمليات الميدانية': 'Escopo de Operações em Campo',
  },
  hi: {
    'مبادرة تطوعية جماعية': 'सामूहिक स्वयंसेवी पहल', 'صانع محتوى مستقل': 'स्वतंत्र सामग्री निर्माता',
    'المنصة الرئيسية': 'मुख्य प्लेटफ़ॉर्म', 'تغطية بؤرة طوارئ أممية معتمدة': 'प्रमाणित संयुक्त राष्ट्र संकट कवरेज',
    'جاهز للتبني الميداني': 'फ़ील्ड संरक्षण के लिए तैयार', 'أولوية قصوى IPC-5': 'सर्वोच्च प्राथमिकता IPC-5',
    'طوارئ أممية': 'संयुक्त राष्ट्र आपातकाल', 'متطوع': 'स्वयंसेवक', 'مستفيد': 'लाभार्थी',
    'استجابة مجاعة طارئة IPC-5': 'आपातकालीन अकाल प्रतिक्रिया IPC-5', 'تبني إغاثي ميداني': 'फ़ील्ड राहत संरक्षण',
    'تسريع شروط الربح': 'मुद्रीकरण शर्तों में तेज़ी', 'دعم المشاهدات والوصول': 'व्यूज़ और पहुँच सहायता',
    'هدف التبني للمشاهير والداعمين:': 'संरक्षण लक्ष्य (प्रमुख हस्तियाँ एवं समर्थक):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'डिजिटल सशक्तिकरण लक्ष्य:',
    'الاحتياج الرقمي المتبقي:': 'शेष डिजिटल आवश्यकता:',
    'فريق العمل الميداني': 'फ़ील्ड कार्य दल', 'المستفيدون المستهدفون': 'लक्षित लाभार्थी',
    'نطاق العمليات الميدانية': 'फ़ील्ड संचालन क्षेत्र',
  },
  sw: {
    'مبادرة تطوعية جماعية': 'Mpango wa Pamoja wa Kujitolea', 'صانع محتوى مستقل': 'Muundaji Huru wa Maudhui',
    'المنصة الرئيسية': 'Jukwaa Kuu', 'تغطية بؤرة طوارئ أممية معتمدة': 'Uandishi Ulioidhinishwa wa Dharura ya UN',
    'جاهز للتبني الميداني': 'Tayari kwa Ulezi wa Nyanjani', 'أولوية قصوى IPC-5': 'Kipaumbele cha Juu IPC-5',
    'طوارئ أممية': 'Dharura ya UN', 'متطوع': 'Wajitoleaji', 'مستفيد': 'Wanufaika',
    'استجابة مجاعة طارئة IPC-5': 'Mwitikio wa Dharura ya Njaa IPC-5', 'تبني إغاثي ميداني': 'Ulezi wa Msaada Nyanjani',
    'تسريع شروط الربح': 'Kuongeza Kasi ya Masharti ya Mapato', 'دعم المشاهدات والوصول': 'Kukuza Watazamaji na Ufikiaji',
    'هدف التبني للمشاهير والداعمين:': 'Lengo la Ulezi (Watu Mashuhuri na Wafuasi):',
    'هدف تمكين المحتوى والتأهيل الرقمي:': 'Lengo la Uwezeshaji wa Kidijitali:',
    'الاحتياج الرقمي المتبقي:': 'Mahitaji ya Kidijitali Yaliyosalia:',
    'فريق العمل الميداني': 'Timu ya Nyanjani', 'المستفيدون المستهدفون': 'Wanufaika Walengwa',
    'نطاق العمليات الميدانية': 'Upeo wa Shughuli Nyanjani',
  },
};

/**
 * Translates a dynamic string into target language with fallback and cache
 */
export async function translateDynamicText(
  text: string,
  targetLang: Language,
  sourceLang: string = 'ar'
): Promise<string> {
  if (!text || text.trim() === '') return text;
  if (targetLang === sourceLang) return text;

  const cacheKey = `${sourceLang}:${targetLang}:${text}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey)!;
  }

  // Check high frequency dictionary first
  if (HIGH_FREQUENCY_LOCALES[targetLang]?.[text]) {
    const result = HIGH_FREQUENCY_LOCALES[targetLang][text];
    TRANSLATION_CACHE.set(cacheKey, result);
    return result;
  }

  try {
    // Non-blocking Google Cloud / Free Web Translation Endpoint with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const endpoint = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translatedString = data[0].map((chunk: any) => chunk[0]).join('');
        if (translatedString && translatedString.trim() !== '') {
          TRANSLATION_CACHE.set(cacheKey, translatedString);
          return translatedString;
        }
      }
    }
  } catch (_err) {
    // Silent failover to original text - Zero app crash immunity (Protocol 29)
  }

  // Graceful fallback
  return text;
}

/**
 * Initializes Google Website Translator widget dynamically if requested by the user
 */
let googleTranslateScriptLoaded = false;

export function triggerGoogleWebTranslate(targetLang: Language) {
  if (typeof window === 'undefined') return;

  // Language mapping
  const langMap: Record<Language, string> = {
    ar: 'ar',
    en: 'en',
    fa: 'fa',
    ur: 'ur',
    fr: 'fr',
    es: 'es',
    de: 'de',
    tr: 'tr',
    id: 'id',
    ru: 'ru',
    zh: 'zh-CN',
    ja: 'ja',
    pt: 'pt',
    hi: 'hi',
    sw: 'sw',
  };

  const code = langMap[targetLang] || 'en';

  // Apply cookie recognized by Google Translate Element
  const host = window.location.hostname;
  document.cookie = `googtrans=/auto/${code}; path=/; domain=${host}`;
  document.cookie = `googtrans=/auto/${code}; path=/;`;

  // Dynamically load script only on-demand (Protocols: Zero-Waste & Protocol 88)
  if (!googleTranslateScriptLoaded) {
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    
    (window as any).googleTranslateElementInit = function () {
      if ((window as any).google?.translate?.TranslateElement) {
        new (window as any).google.translate.TranslateElement(
          {
            pageLanguage: 'auto',
            includedLanguages: 'ar,en,fr,es,de,tr,fa,ur,id,ru,zh-CN,ja,pt,hi,sw',
            autoDisplay: false,
          },
          'google_translate_element'
        );
      }
    };

    document.head.appendChild(script);
    googleTranslateScriptLoaded = true;
  } else {
    // If already loaded, trigger frame update
    const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (select) {
      select.value = code;
      select.dispatchEvent(new Event('change'));
    }
  }
}
