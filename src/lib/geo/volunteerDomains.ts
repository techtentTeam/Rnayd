import {
  VolunteerWorkDomain,
  Language,
} from '../../types';

export interface VolunteerDomainDefinition {
  code: VolunteerWorkDomain;
  nameAr: string;
  nameEn: string;
  icon: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  descriptionAr: string;
  descriptionEn: string;
}

export const VOLUNTEER_WORK_DOMAINS: VolunteerDomainDefinition[] = [
  {
    code: 'FOOD_COMMUNITY_KITCHENS',
    nameAr: 'مطابخ تكافلية ومخابز شعبية وإغاثة غذائية',
    nameEn: 'Community Kitchens, Bakeries & Food Relief',
    icon: '🍲',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/80',
    badgeText: 'text-amber-800 dark:text-amber-300',
    badgeBorder: 'border-amber-300 dark:border-amber-500/40',
    descriptionAr: 'تشغيل المطابخ الشعبية اليومية لطهي وتوزيع الوجبات الساخنة والخبز في بؤر الحصار والمجاعة.',
    descriptionEn: 'Daily community kitchens distributing hot meals and bread in besieged & famine zones.',
  },
  {
    code: 'WATER_WELLS_INFRASTRUCTURE',
    nameAr: 'سقيا الماء وحفر الآبار والبنية التحتية البديلة',
    nameEn: 'Potable Water, Solar Wells & Emergency WASH',
    icon: '💧',
    badgeBg: 'bg-cyan-50 dark:bg-cyan-950/80',
    badgeText: 'text-cyan-800 dark:text-cyan-300',
    badgeBorder: 'border-cyan-300 dark:border-cyan-500/40',
    descriptionAr: 'حفر وتجهيز آبار المياه بالطاقة الشمسية، تشغيل محطات التحلية وتوفير صهاريج السقيا لمخيمات النازحين.',
    descriptionEn: 'Solar-powered well drilling, desalination stations, and clean water trucking to camps.',
  },
  {
    code: 'EMERGENCY_RESCUE_MEDICAL',
    nameAr: 'فرق الإسعاف الميداني والإخلاء والعيادات التطوعية',
    nameEn: 'Field Rescue, Emergency Evacuation & Mobile Clinics',
    icon: '🚑',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/80',
    badgeText: 'text-rose-800 dark:text-rose-300',
    badgeBorder: 'border-rose-300 dark:border-rose-500/40',
    descriptionAr: 'إنقاذ العالقين تحت الأنقاض، إخلاء الجرحى، وتشغيل النقاط الطبية الميدانية التطوعية المستقلة.',
    descriptionEn: 'Under-rubble rescue, casualty evacuation, and volunteer frontline medical clinic operations.',
  },
  {
    code: 'ORPHAN_EDUCATION_CHILDREN',
    nameAr: 'كفالة الأيتام والتعليم البديل ودعم أطفال الأزمات',
    nameEn: 'Orphan Sponsorship, Tent Schools & Child Care',
    icon: '📚',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/80',
    badgeText: 'text-indigo-800 dark:text-indigo-300',
    badgeBorder: 'border-indigo-300 dark:border-indigo-500/40',
    descriptionAr: 'إقامة خيام التعليم البديل، تأمين القرطاسية، وتوفير الرعاية الشاملة للأيتام وأطفال الحروب.',
    descriptionEn: 'Tent-based alternative schooling, stationery supplies, and orphan care for war-affected children.',
  },
  {
    code: 'SHELTER_WARMTH_DISPLACED',
    nameAr: 'إيواء ومخيمات وتأهيل مآوي النازحين والدفء',
    nameEn: 'Displaced Shelters, Winter Warmth & Tent Reinforcement',
    icon: '⛺',
    badgeBg: 'bg-orange-50 dark:bg-orange-950/80',
    badgeText: 'text-orange-800 dark:text-orange-300',
    badgeBorder: 'border-orange-300 dark:border-orange-500/40',
    descriptionAr: 'نصب الخيام المقاومة للأمطار والرياح، تأمين شوادر العزل والبطانيات وكسوة الشتاء للعائلات المشردة.',
    descriptionEn: 'Weatherproof tent installation, insulation tarps, winter clothing and blankets.',
  },
  {
    code: 'HOUSING_COMMUNITY_RIGHTS',
    nameAr: 'الدفاع عن حقوق السكن والأراضي والمهجرين قسرياً',
    nameEn: 'Housing Rights, Land Defense & Anti-Eviction Aid',
    icon: '🏛️',
    badgeBg: 'bg-purple-50 dark:bg-purple-950/80',
    badgeText: 'text-purple-800 dark:text-purple-300',
    badgeBorder: 'border-purple-300 dark:border-purple-500/40',
    descriptionAr: 'مساندة الأسر المتضررة من نزع الملكية والإخلاء القسري وتأمين البدائل السكنية الكريمة والدعم القانوني.',
    descriptionEn: 'Support for evicted families facing state land expropriation, ensuring humane shelter and legal aid.',
  },
  {
    code: 'PSYCHOSOCIAL_COMMUNITY_CARE',
    nameAr: 'الدعم النفسي والاجتماعي وتمكين المرأة في الأزمات',
    nameEn: 'Psychosocial Support & Women Empowerment',
    icon: '🕊️',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/80',
    badgeText: 'text-emerald-800 dark:text-emerald-300',
    badgeBorder: 'border-emerald-300 dark:border-emerald-500/40',
    descriptionAr: 'برامج تفريغ الصدمات النفسية للأطفال، ورش التمكين المعيشي للأرامل والمعيلات، والتكافل الأسري.',
    descriptionEn: 'Trauma relief workshops for children, livelihood enablement for widowed mothers and resilience.',
  },
  {
    code: 'GENERAL_HUMANITARIAN_AID',
    nameAr: 'عمليات الإغاثة والتكافل الإنساني العام',
    nameEn: 'General Humanitarian & Relief Operations',
    icon: '🌐',
    badgeBg: 'bg-stone-100 dark:bg-slate-900',
    badgeText: 'text-slate-700 dark:text-slate-200',
    badgeBorder: 'border-stone-300 dark:border-slate-700',
    descriptionAr: 'مبادرات أهلية وتطوعية متعددة الأنشطة للاستجابة السريعة وتوزيع المساعدات في المناطق المنكوبة.',
    descriptionEn: 'Multi-disciplinary community volunteer initiatives providing fast emergency relief.',
  },
];

export function getVolunteerDomainDefinition(domain?: VolunteerWorkDomain): VolunteerDomainDefinition | null {
  if (!domain) return null;
  return VOLUNTEER_WORK_DOMAINS.find((d) => d.code === domain) || null;
}

export function getVolunteerDomainLabel(domain: VolunteerWorkDomain, lang: Language = 'ar'): string {
  const d = VOLUNTEER_WORK_DOMAINS.find((item) => item.code === domain);
  if (!d) return domain;
  return lang === 'ar' ? d.nameAr : d.nameEn;
}
