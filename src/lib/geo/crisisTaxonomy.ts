import {
  CrisisNatureType,
  CrisisCategoryGroup,
  Language,
} from '../../types';

export interface CrisisNatureDefinition {
  code: CrisisNatureType;
  group: CrisisCategoryGroup;
  groupNameAr: string;
  groupNameEn: string;
  nameAr: string;
  nameEn: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  iconName: string;
  descriptionAr: string;
  descriptionEn: string;
}

export const CRISIS_NATURES: CrisisNatureDefinition[] = [
  // ==========================================
  // المجموعة الأولى: الأزمات والنزاعات الدولية وما تتسبب به الدول والبشر
  // (International, State & Man-Made Crises)
  // ==========================================
  {
    code: 'WAR_CONFLICT',
    group: 'MAN_MADE_INTERNATIONAL',
    groupNameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر',
    groupNameEn: 'Man-Made, State & International Crises',
    nameAr: 'حروب ونزاعات مسلحة وعدوان',
    nameEn: 'Wars & Armed Conflicts',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/80',
    badgeText: 'text-rose-800 dark:text-rose-300',
    badgeBorder: 'border-rose-300 dark:border-rose-500/40',
    iconName: 'Flame',
    descriptionAr: 'المعارك العسكرية والقصف وتدمير الأحياء السكنية والنزاعات المسلحة.',
    descriptionEn: 'Military bombardment, armed conflict, and residential destruction.',
  },
  {
    code: 'SIEGE_MANUFACTURED_FAMINE',
    group: 'MAN_MADE_INTERNATIONAL',
    groupNameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر',
    groupNameEn: 'Man-Made, State & International Crises',
    nameAr: 'حصار اقتصادي وتجويع مصطنع ومنع إمدادات',
    nameEn: 'Economic Siege & Manufactured Famine',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/80',
    badgeText: 'text-amber-800 dark:text-amber-300',
    badgeBorder: 'border-amber-300 dark:border-amber-500/40',
    iconName: 'AlertTriangle',
    descriptionAr: 'إغلاق المعابر، قطع سلاسل الإمداد، والتجويع المتعمد والممنهج للمدنيين.',
    descriptionEn: 'Border blockades, weaponized starvation, and supply line cuts.',
  },
  {
    code: 'STATE_EXPROPRIATION_DISPLACEMENT',
    group: 'MAN_MADE_INTERNATIONAL',
    groupNameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر',
    groupNameEn: 'Man-Made, State & International Crises',
    nameAr: 'نزع ملكية وإخلاء قسري بدواعي مشاريع وتطوير الدولة',
    nameEn: 'State Land Expropriation & Development Evictions',
    badgeBg: 'bg-orange-50 dark:bg-orange-950/80',
    badgeText: 'text-orange-800 dark:text-orange-300',
    badgeBorder: 'border-orange-300 dark:border-orange-500/40',
    iconName: 'Building2',
    descriptionAr: 'تهجير السكان ووضع السلطات اليد على البيوت والأراضي قسراً لمشاريع واستثمارات دون تعويض عادل.',
    descriptionEn: 'Forced eviction and state land seizures for development/megaprojects without fair remedy.',
  },
  {
    code: 'REFUGEE_DISPLACEMENT',
    group: 'MAN_MADE_INTERNATIONAL',
    groupNameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر',
    groupNameEn: 'Man-Made, State & International Crises',
    nameAr: 'لجوء ونزوح قسري واقتلاع سكاني',
    nameEn: 'Refugee & Forced Displacement',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/80',
    badgeText: 'text-indigo-800 dark:text-indigo-300',
    badgeBorder: 'border-indigo-300 dark:border-indigo-500/40',
    iconName: 'Users',
    descriptionAr: 'الفرار القسري من مناطق الخطر، خيام اللجوء، والنزوح المليوني داخل وخارج الحدود.',
    descriptionEn: 'Forced flight, border refugee camps, and mass demographic displacement.',
  },
  {
    code: 'ECONOMIC_COLLAPSE',
    group: 'MAN_MADE_INTERNATIONAL',
    groupNameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر',
    groupNameEn: 'Man-Made, State & International Crises',
    nameAr: 'عقوبات وانهيار معيشي وفقر مدقع',
    nameEn: 'Sanctions, Economic Breakdown & Poverty',
    badgeBg: 'bg-stone-100 dark:bg-slate-900',
    badgeText: 'text-slate-700 dark:text-slate-300',
    badgeBorder: 'border-stone-300 dark:border-slate-700',
    iconName: 'ShieldAlert',
    descriptionAr: 'العقوبات الاقتصادية الشاملة، تدهور العملة، والفقر المعيشي الممنهج.',
    descriptionEn: 'Comprehensive economic sanctions, currency collapse, and severe poverty.',
  },

  // ==========================================
  // المجموعة الثانية: الكوارث الطبيعية والمناخية والبيئية
  // (Natural & Climate Disasters)
  // ==========================================
  {
    code: 'NATURAL_DISASTER',
    group: 'NATURAL_CLIMATE',
    groupNameAr: 'الكوارث الطبيعية والمناخية والبيئية',
    groupNameEn: 'Natural & Climate Disasters',
    nameAr: 'كوارث طبيعية (زلازل، فيضانات، سيول، حرائق)',
    nameEn: 'Natural Disasters (Earthquakes, Floods, Wildfires)',
    badgeBg: 'bg-teal-50 dark:bg-teal-950/80',
    badgeText: 'text-teal-800 dark:text-teal-300',
    badgeBorder: 'border-teal-300 dark:border-teal-500/40',
    iconName: 'Waves',
    descriptionAr: 'الزلازل والهزات الأرضية، الفيضانات والسيول الجارفة، الأعاصير وحرائق الغابات الطبيعية.',
    descriptionEn: 'Earthquakes, flash floods, tropical cyclones, and natural wildfires.',
  },
  {
    code: 'CLIMATE_DROUGHT',
    group: 'NATURAL_CLIMATE',
    groupNameAr: 'الكوارث الطبيعية والمناخية والبيئية',
    groupNameEn: 'Natural & Climate Disasters',
    nameAr: 'جفاف مناخي وتصحر وفقر مائي',
    nameEn: 'Climate Drought, Desertification & Water Scarcity',
    badgeBg: 'bg-yellow-50 dark:bg-yellow-950/80',
    badgeText: 'text-yellow-800 dark:text-yellow-300',
    badgeBorder: 'border-yellow-300 dark:border-yellow-500/40',
    iconName: 'SunMedium',
    descriptionAr: 'انحباس الأمطار لمواسم متتالية، جفاف الأنهار والآبار، تصحر الأراضي الزراعية ونفوق المواشي.',
    descriptionEn: 'Multi-season drought, drying river basins, agricultural desertification.',
  },

  // ==========================================
  // المجموعة الثالثة: الطوارئ الصحية والطبية
  // (Health & Medical Emergencies)
  // ==========================================
  {
    code: 'HEALTH_EMERGENCY',
    group: 'HEALTH_EMERGENCY',
    groupNameAr: 'الطوارئ الصحية والطبية',
    groupNameEn: 'Health & Medical Emergencies',
    nameAr: 'طوارئ صحية وأوبئة وانهيار المنظومة الطبية',
    nameEn: 'Health Emergencies, Epidemics & Medical Collapse',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/80',
    badgeText: 'text-emerald-800 dark:text-emerald-300',
    badgeBorder: 'border-emerald-300 dark:border-emerald-500/40',
    iconName: 'Activity',
    descriptionAr: 'تفشي الأوبئة (الكوليرا وشلل الأطفال)، خروج المشافي عن الخدمة، وفقدان الأدوية الضرورية.',
    descriptionEn: 'Epidemic outbreaks (Cholera, Polio), hospital collapse, critical medicine shortages.',
  },
];

export function getCrisisNatureLabel(code: CrisisNatureType, lang: Language = 'ar'): string {
  const normalizedCode = code === 'FAMINE_FOOD_CRISIS' ? 'SIEGE_MANUFACTURED_FAMINE' : code;
  const cn = CRISIS_NATURES.find((item) => item.code === normalizedCode);
  if (!cn) return code;
  return lang === 'ar' ? cn.nameAr : cn.nameEn;
}

export function getCrisisNatureDefinition(code?: CrisisNatureType): CrisisNatureDefinition | null {
  if (!code) return null;
  const normalizedCode = code === 'FAMINE_FOOD_CRISIS' ? 'SIEGE_MANUFACTURED_FAMINE' : code;
  return CRISIS_NATURES.find((item) => item.code === normalizedCode) || null;
}

export function getCrisisNaturesByGroup(group: CrisisCategoryGroup): CrisisNatureDefinition[] {
  return CRISIS_NATURES.filter((item) => item.group === group);
}

export function getCrisisGroups(): { group: CrisisCategoryGroup; nameAr: string; nameEn: string; icon: string }[] {
  return [
    {
      group: 'MAN_MADE_INTERNATIONAL',
      nameAr: 'أزمات دولية وسياسية وما تسببه الدول والبشر (حروب، حصار، نزع ملكية، لجوء)',
      nameEn: 'Man-Made, State & International Crises (Wars, Siege, Land Expropriation)',
      icon: '🏛️',
    },
    {
      group: 'NATURAL_CLIMATE',
      nameAr: 'كوارث طبيعية ومناخية وبيئية (زلازل، فيضانات، جفاف)',
      nameEn: 'Natural & Climate Disasters (Earthquakes, Floods, Drought)',
      icon: '🌊',
    },
    {
      group: 'HEALTH_EMERGENCY',
      nameAr: 'طوارئ صحية وأوبئة وانهيار المنظومة الطبية',
      nameEn: 'Health & Medical Emergencies',
      icon: '🏥',
    },
  ];
}
