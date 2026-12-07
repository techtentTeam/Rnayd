import {
  IndividualContentDomain,
  PublisherEntityType,
  Language,
} from '../../types';

export interface IndividualDomainDefinition {
  code: IndividualContentDomain;
  nameAr: string;
  nameEn: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  descriptionAr: string;
  descriptionEn: string;
}

export const INDIVIDUAL_CONTENT_DOMAINS: IndividualDomainDefinition[] = [
  {
    code: 'DAILY_VLOG_FIELD_DIARY',
    nameAr: 'محتوى السيرة واليوميات والتوثيق الميداني',
    nameEn: 'Daily Life, Vlogs & Field Diaries',
    icon: '📹',
    badgeBg: 'bg-sky-50 dark:bg-blue-950/80',
    badgeText: 'text-sky-800 dark:text-blue-300',
    badgeBorder: 'border-sky-300 dark:border-blue-500/40',
    descriptionAr: 'توثيق اليوميات الحية وقصص الصمود والتفاصيل الواقعية لحياة الأفراد والعائلات.',
    descriptionEn: 'Daily live vlogs, resilience stories, and real-life documentary from the ground.',
  },
  {
    code: 'ENTERTAINMENT_COMEDY',
    nameAr: 'محتوى ترفيهي هادف ومرح وبسمة الأمل',
    nameEn: 'Entertainment, Uplifting Comedy & Joy',
    icon: '🎭',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/80',
    badgeText: 'text-amber-800 dark:text-amber-300',
    badgeBorder: 'border-amber-300 dark:border-amber-500/40',
    descriptionAr: 'صناعة البسمة والمحتوى الترفيهي الإيجابي لإدخال الفرح في قلوب المتابعين والأطفال.',
    descriptionEn: 'Positive entertainment, comedy, and uplifting moments creating smiles and hope.',
  },
  {
    code: 'EDUCATION_CULTURE',
    nameAr: 'محتوى التثقيف والتعليم والوعي المجتمعي',
    nameEn: 'Education, Culture & Community Awareness',
    icon: '📚',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/80',
    badgeText: 'text-emerald-800 dark:text-emerald-300',
    badgeBorder: 'border-emerald-300 dark:border-emerald-500/40',
    descriptionAr: 'دروس تعليمية وتثقيفية، شروحات علمية وثقافية، ونشر المعرفة المجتمعية الهادفة.',
    descriptionEn: 'Educational tutorials, scientific insights, and empowering cultural knowledge.',
  },
  {
    code: 'GAMING_INTERACTIVE',
    nameAr: 'محتوى الألعاب والجيمنج والبث المباشر',
    nameEn: 'Gaming, Esports & Interactive Streams',
    icon: '🎮',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/80',
    badgeText: 'text-purple-800 dark:text-purple-300',
    badgeBorder: 'border-purple-300 dark:border-purple-500/40',
    descriptionAr: 'بثوث ألعاب إلكترونية تفاعلية وتحديات رقمية لجمع المشاهدات وبناء مجتمع داعم.',
    descriptionEn: 'Gaming playthroughs, competitive esports, and interactive livestreams.',
  },
  {
    code: 'ARTS_MUSIC_DRAWING',
    nameAr: 'محتوى الفنون والرسم والموسيقى والأناشيد',
    nameEn: 'Fine Arts, Drawing, Music & Chants',
    icon: '🎨',
    badgeBg: 'bg-pink-50 dark:bg-pink-950/80',
    badgeText: 'text-pink-800 dark:text-pink-300',
    badgeBorder: 'border-pink-300 dark:border-pink-500/40',
    descriptionAr: 'لوحات فنية ورسومات حية، إبداع صوتي وأناشيد معبرة تجسد الهوية والإنسانية.',
    descriptionEn: 'Live painting, sketching, vocal arts, music, and cultural creative expressions.',
  },
  {
    code: 'TECH_DIGITAL_INNOVATION',
    nameAr: 'محتوى التقنية والبرمجة والابتكار الرقمي',
    nameEn: 'Technology, Coding & Digital Innovation',
    icon: '💻',
    badgeBg: 'bg-cyan-50 dark:bg-cyan-950/80',
    badgeText: 'text-cyan-800 dark:text-cyan-300',
    badgeBorder: 'border-cyan-300 dark:border-cyan-500/40',
    descriptionAr: 'شروحات برمجية وتقنية وحلول ذكاء اصطناعي وأدوات رقمية تسهم في تمكين الأفراد.',
    descriptionEn: 'Programming tutorials, AI tools, hardware reviews, and digital skill building.',
  },
  {
    code: 'COOKING_LIFESTYLE_SKILLS',
    nameAr: 'محتوى الطبخ والمهارات الحياتية والتراث',
    nameEn: 'Culinary, Lifestyle & Traditional Crafts',
    icon: '🍳',
    badgeBg: 'bg-orange-50 dark:bg-orange-950/80',
    badgeText: 'text-orange-800 dark:text-orange-300',
    badgeBorder: 'border-orange-300 dark:border-orange-500/40',
    descriptionAr: 'وصفات طعام منزلية وتراثية، مهارات يدوية وحرفية وتجارب معيشية ملهمة.',
    descriptionEn: 'Traditional culinary recipes, artisanal crafting, and inspiring lifestyle skills.',
  },
  {
    code: 'SPORTS_FITNESS_HEALTH',
    nameAr: 'محتوى الرياضة واللياقة البدنية والتحفيز',
    nameEn: 'Sports, Fitness & Physical Wellbeing',
    icon: '🏃',
    badgeBg: 'bg-lime-50 dark:bg-lime-950/80',
    badgeText: 'text-lime-800 dark:text-lime-300',
    badgeBorder: 'border-lime-300 dark:border-lime-500/40',
    descriptionAr: 'تمارين رياضية وإرشادات لياقة بدنية وتحفيز على الصحة الجسدية والنفسية.',
    descriptionEn: 'Fitness workouts, athletic training, and motivational healthy living guides.',
  },
  {
    code: 'INDEPENDENT_JOURNALISM_PODCAST',
    nameAr: 'الصحافة المستقلة والبودكاست والتحقيقات',
    nameEn: 'Independent Journalism & Podcasts',
    icon: '🎙️',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/80',
    badgeText: 'text-indigo-800 dark:text-indigo-300',
    badgeBorder: 'border-indigo-300 dark:border-indigo-500/40',
    descriptionAr: 'حوارات بودكاست معمقة، تحقيقات استقصائية وتغطيات صحفية حرة ومستقلة.',
    descriptionEn: 'In-depth podcast interviews, investigative journalism, and independent press.',
  },
];

export function getIndividualDomainDefinition(domain?: IndividualContentDomain): IndividualDomainDefinition | null {
  if (!domain) return null;
  return INDIVIDUAL_CONTENT_DOMAINS.find((d) => d.code === domain) || null;
}

export function getIndividualDomainLabel(domain: IndividualContentDomain, lang: Language = 'ar'): string {
  const d = INDIVIDUAL_CONTENT_DOMAINS.find((item) => item.code === domain);
  if (!d) return domain;
  return lang === 'ar' ? d.nameAr : d.nameEn;
}

export function getEntityTypeLabel(type: PublisherEntityType, lang: Language = 'ar'): string {
  if (type === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
    return lang === 'ar' ? 'مبادرة / فريق تطوعي جماعي (غير ربحي)' : 'Non-Profit Collective Initiative';
  }
  return lang === 'ar' ? 'صانع محتوى / صحفي ميداني مستقل' : 'Independent Content Creator';
}

export interface UnifiedContentDomainOption {
  code: IndividualContentDomain;
  nameAr: string;
  nameEn: string;
  label: string;
  icon: string;
  descriptionAr: string;
  descriptionEn: string;
}

/**
 * getUnifiedContentDomainsList
 * Returns unified and localized content domains for creator filters.
 * Complies with Protocol 18 (SSOT & Decoupling).
 */
export function getUnifiedContentDomainsList(
  lang: Language = 'ar'
): UnifiedContentDomainOption[] {
  const isAr = lang === 'ar';
  return INDIVIDUAL_CONTENT_DOMAINS.map((d) => ({
    code: d.code,
    nameAr: d.nameAr,
    nameEn: d.nameEn,
    label: isAr ? d.nameAr : d.nameEn,
    icon: d.icon,
    descriptionAr: d.descriptionAr,
    descriptionEn: d.descriptionEn,
  }));
}
