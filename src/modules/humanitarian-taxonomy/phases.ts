import {
  OperationalPhase,
  DigitalDocumentationChannel,
  ContentGoal,
  FundingModel,
  OrganizationalNature,
} from './types';

/**
 * Standard Humanitarian Operational Phases (مراحل دورة العمل الإنساني)
 * Alignment with Preparedness -> Response -> Stability -> Recovery -> Resilience
 */
export const HUMANITARIAN_OPERATIONAL_PHASES: OperationalPhase[] = [
  {
    id: 'phase-preparedness',
    code: 'PREPAREDNESS',
    nameArabic: 'الاستعداد والإنذار المبكر والجاهزية',
    nameEnglish: 'Preparedness & Early Warning',
    description: 'التدريب الاستباقي، تخزين المؤن الطارئة، والتوعية قبل وقوع الأزمة.',
    standardCycleStep: 1,
  },
  {
    id: 'phase-response',
    code: 'RESPONSE',
    nameArabic: 'الاستجابة الإغاثية الطارئة والإنقاذ العاجل',
    nameEnglish: 'Emergency Response & Life-Saving Relief',
    description: 'التدخل السريع المنقذ للحياة أثناء اللحظات الأولى للصدمة أو الحرب أو الكارثة.',
    standardCycleStep: 2,
  },
  {
    id: 'phase-stabilization',
    code: 'STABILIZATION',
    nameArabic: 'تحقيق الاستقرار وتأمين الاحتياجات اليومية',
    nameEnglish: 'Stabilization & Basic Needs Provision',
    description: 'استقرار أوضاع المتضررين وانتظام الوجبات ومصادر المياه والخدمات الأساسية.',
    standardCycleStep: 3,
  },
  {
    id: 'phase-recovery',
    code: 'RECOVERY',
    nameArabic: 'التعافي المبكر واستعادة سبل العيش',
    nameEnglish: 'Early Recovery & Livelihood Restoration',
    description: 'العودة التدريجية للنشاط الاقتصادي وتأهيل الورش والمزارع وإعادة فتح المدارس.',
    standardCycleStep: 4,
  },
  {
    id: 'phase-reconstruction',
    code: 'RECONSTRUCTION',
    nameArabic: 'إعادة البناء والترميم الهيكلي',
    nameEnglish: 'Reconstruction & Structural Rehabilitation',
    description: 'بناء المنازل المهدمة، إعادة تأهيل المشافي والشبكات العامة الحيوية.',
    standardCycleStep: 5,
  },
  {
    id: 'phase-resilience',
    code: 'RESILIENCE',
    nameArabic: 'بناء القدرة على الصمود والاستدامة طويلة الأجل',
    nameEnglish: 'Long-term Resilience & Disaster Risk Reduction',
    description: 'تأهيل المجتمع لامتلاك اكتفاء ذاتي وقدرة على صد أي أزمات مستقبلية.',
    standardCycleStep: 6,
  },
];

/**
 * Digital Documentation & Dissemination Channels (قنوات النشر وتوثيق المحتوى الرقمي)
 */
export const DIGITAL_DOCUMENTATION_CHANNELS: DigitalDocumentationChannel[] = [
  { id: 'ch-youtube', platform: 'YouTube', nameArabic: 'يوتيوب (YouTube)', iconName: 'Youtube' },
  { id: 'ch-tiktok', platform: 'TikTok', nameArabic: 'تيك توك (TikTok)', iconName: 'Video' },
  { id: 'ch-instagram', platform: 'Instagram', nameArabic: 'إنستغرام (Instagram)', iconName: 'Instagram' },
  { id: 'ch-facebook', platform: 'Facebook', nameArabic: 'فيسبوك (Facebook)', iconName: 'Facebook' },
  { id: 'ch-x', platform: 'X', nameArabic: 'إكس / تويتر (X)', iconName: 'Twitter' },
  { id: 'ch-telegram', platform: 'Telegram', nameArabic: 'تيليجرام (Telegram)', iconName: 'Send' },
  { id: 'ch-whatsapp', platform: 'WhatsApp', nameArabic: 'قنوات واتساب (WhatsApp Channels)', iconName: 'MessageCircle' },
  { id: 'ch-website', platform: 'Website', nameArabic: 'موقع إلكتروني أو مدونة مستقلة', iconName: 'Globe' },
  { id: 'ch-podcast', platform: 'Podcast', nameArabic: 'بودكاست وبرامج صوتية', iconName: 'Mic' },
  { id: 'ch-live', platform: 'Live Streaming', nameArabic: 'بثوث حية وتغطيات تفاعلية مباشرة', iconName: 'Radio' },
];

/**
 * Objectives of the Digital Content (الهدف الوظيفي من المحتوى الرقمي)
 */
export const HUMANITARIAN_CONTENT_GOALS: ContentGoal[] = [
  { id: 'cg-document-impact', code: 'DOCUMENT_IMPACT', nameArabic: 'توثيق الإنجاز وإظهار الأثر الميداني', description: 'عرض شفاف لكيفية وصول المساعدات وخدمة المستفيدين على أرض الواقع.' },
  { id: 'cg-reach-views', code: 'REACH_VIEWS', nameArabic: 'توسيع الوصول وجذب المشاهدات والمتابعين', description: 'الوصول لقاعدة جماهيرية واسعة لتعريف الناس بالقضية الإنسانية.' },
  { id: 'cg-attract-funds', code: 'ATTRACT_FUNDS_DONATIONS', nameArabic: 'استقطاب الدعم المالي والتبرعات لاستمرار العمل', description: 'حشد التمويل الشعبي والتبرعات المباشرة لتغطية التكاليف التشغيلية للمبادرة.' },
  { id: 'cg-ad-revenue', code: 'AD_REVENUE_REINVESTMENT', nameArabic: 'تحقيق دخل من إعلانات المنصات وإعادة تدويره للعمل الإنساني', description: 'استثمار عوائد المشاهدات من يوتيوب/تيك توك لتمويل المطابخ والعيادات.' },
  { id: 'cg-raise-awareness', code: 'RAISE_AWARENESS_ADVOCACY', nameArabic: 'رفع الوعي بالقضية الإنسانية وإثبات حجم الحاجة', description: 'تسليط الضوء على معاناة الفئات المهمشة وكسب التضامن العالمي معهم.' },
  { id: 'cg-attract-volunteers', code: 'ATTRACT_VOLUNTEERS_PARTNERS', nameArabic: 'جذب المتطوعين وبناء شراكات مع جهات داعمة', description: 'استقطاب الكفاءات الطبية والتقنية والميدانية للمشاركة في تنفيذ المبادرة.' },
];

/**
 * Economic & Funding Models for Humanitarian Digital Initiatives (نماذج الاستدامة والتمويل)
 */
export const HUMANITARIAN_FUNDING_MODELS: FundingModel[] = [
  { id: 'fm-content-ad-rev', code: 'CONTENT_AD_REVENUE', nameArabic: 'عوائد إعلانات المحتوى والمشاهدات (YouTube/TikTok)', description: 'تحويل أرباح الإعلانات والمشاهدات الرقمية إلى تمويل مباشر للعمليات الإنسانية.' },
  { id: 'fm-crowd-donations', code: 'CROWDFUNDING_DONATIONS', nameArabic: 'تبرعات الجمهور والتمويل الجماعي التكافلي', description: 'مساهمات نقدية صغيرة ومتوسطة من الجمهور والمتابعين.' },
  { id: 'fm-self-funded', code: 'SELF_FUNDED_PERSONAL', nameArabic: 'تمويل ذاتي ومجهودات شخصية للمؤسسين', description: 'الاعتماد على مدخرات المتطوعين أو أصحاب المبادرة الشخصية.' },
  { id: 'fm-sponsorships', code: 'SPONSORSHIPS_PARTNERS', nameArabic: 'رعايات تجارية وشراكات مؤسسية مسؤولة', description: 'دعم من شركات أو شخصيات اعتبارية ترعى المحتوى مقابل إبراز الأثر.' },
  { id: 'fm-in-kind', code: 'IN_KIND_SUPPLIES', nameArabic: 'دعم عيني ومستلزمات ومواد من الأهالي والتجار', description: 'استقبال مواد غذائية، أدوية، أو معدات مباشرة بدلاً من الأموال.' },
  { id: 'fm-hybrid', code: 'HYBRID_MULTI_SOURCE', nameArabic: 'نموذج هجين متعدد المصادر لضمان الاستدامة', description: 'مزيج يجمع بين أرباح المحتوى، التبرعات، والرعايات العينية.' },
];

/**
 * Organizational Nature (الطبيعة التنظيمية لمن يقف وراء المبادرة)
 */
export const HUMANITARIAN_ORG_STRUCTURES: OrganizationalNature[] = [
  { id: 'org-individual', code: 'INDIVIDUAL_CREATOR', nameArabic: 'مبادرة فردية مستقلة (صانع محتوى إنساني)', description: 'يقودها شخص واحد بمجهوده الميداني وصناعته للمحتوى.' },
  { id: 'org-volunteer-team', code: 'INFORMAL_VOLUNTEER_TEAM', nameArabic: 'فريق تطوعي شبابي وميداني غير رسمي', description: 'مجموعة من المتطوعين المتكاتفين لإنجاز مهام إغاثية محددة.' },
  { id: 'org-community-committee', code: 'COMMUNITY_NEIGHBORHOOD_COMMITTEE', nameArabic: 'لجنة مجتمعية أو رابطة أهالي ومخيمات', description: 'تشكيل أهلي محلي يمثل سكان حي أو مخيم لتنظيم المساعدات.' },
  { id: 'org-registered-ngo', code: 'REGISTERED_NON_PROFIT', nameArabic: 'جمعية أو مؤسسة خيرية غير ربحية مسجلة', description: 'كيان إنساني غير ربحي مرخص وقائم على لوائح تنظيمية.' },
  { id: 'org-grassroots-coalition', code: 'GRASSROOTS_COALITION', nameArabic: 'حراك تكافلي قاعدي أو ائتلاف مبادرات', description: 'شبكة تآلفية تضم عدة مبادرات صغيرة لتوحيد جهود الإغاثة.' },
];
