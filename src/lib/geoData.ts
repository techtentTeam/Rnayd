import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  CrisisCategoryGroup,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  Language,
} from '../types';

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

export interface ContinentDefinition {
  code: ContinentCode;
  nameAr: string;
  nameEn: string;
  icon: string;
  descriptionAr: string;
  descriptionEn: string;
  regions: GeopoliticalRegionCode[];
}

export interface GeopoliticalRegionDefinition {
  code: GeopoliticalRegionCode;
  continentCode: ContinentCode;
  nameAr: string;
  nameEn: string;
  prominentCrisesAr: string;
  prominentCrisesEn: string;
  countries: string[];
}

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

export const CONTINENTS: ContinentDefinition[] = [
  {
    code: 'ASIA',
    nameAr: 'آسيا',
    nameEn: 'Asia',
    icon: '🌏',
    descriptionAr: 'تشمل بؤر النزاعات في الشرق الأوسط وبلاد الشام، جنوب وجنوب شرق آسيا، والفيضانات والأزمات الإنسانية.',
    descriptionEn: 'Covers Middle East, South Asia, Southeast Asia, conflict and flood crisis zones.',
    regions: [
      'MIDDLE_EAST_LEVANT',
      'ARABIAN_PENINSULA',
      'SOUTH_ASIA',
      'SOUTHEAST_ASIA',
      'CENTRAL_ASIA',
      'EAST_ASIA',
    ],
  },
  {
    code: 'AFRICA',
    nameAr: 'أفريقيا',
    nameEn: 'Africa',
    icon: '🌍',
    descriptionAr: 'تشمل أزمات الجفاف والقرن الأفريقي، حرب السودان، بحيرات وسط أفريقيا، والساحل الغربي.',
    descriptionEn: 'Includes Horn of Africa drought, Sudan conflict, Central Africa, and the Sahel corridor.',
    regions: [
      'HORN_OF_AFRICA',
      'NORTH_AFRICA_NILE',
      'CENTRAL_AFRICA',
      'WEST_AFRICA_SAHEL',
      'EAST_SOUTHERN_AFRICA',
    ],
  },
  {
    code: 'EUROPE',
    nameAr: 'أوروبا',
    nameEn: 'Europe',
    icon: '🌐',
    descriptionAr: 'مناطق النزاع في شرق أوروبا والبلقان، وأزمات النازحين واللجوء الإنساني.',
    descriptionEn: 'Eastern European war zones, Balkans, and humanitarian refugee relief.',
    regions: [
      'EASTERN_EUROPE_BALKANS',
      'SOUTHERN_EUROPE_MED',
      'WESTERN_NORTHERN_EUROPE',
    ],
  },
  {
    code: 'NORTH_AMERICA',
    nameAr: 'أمريكا الشمالية والوسطى والكاريبي',
    nameEn: 'North & Central America & Caribbean',
    icon: '🌎',
    descriptionAr: 'أزمات جزر الكاريبي (هايتي)، الكوارث الطبيعية والمناخية، وأمريكا الوسطى.',
    descriptionEn: 'Caribbean crises (Haiti), natural disasters, and Central America resilience.',
    regions: [
      'CARIBBEAN',
      'CENTRAL_AMERICA',
      'NORTHERN_AMERICA',
    ],
  },
  {
    code: 'SOUTH_AMERICA',
    nameAr: 'أمريكا الجنوبية',
    nameEn: 'South America',
    icon: '🌎',
    descriptionAr: 'الأزمات المعيشية في المنطقة الأنديزية، كوارث الفيضانات، وحماية الغابات والمجتمعات.',
    descriptionEn: 'Andean humanitarian challenges, flood emergencies, and indigenous support.',
    regions: [
      'ANDEAN_REGION',
      'SOUTHERN_CONE_BRAZIL',
    ],
  },
  {
    code: 'OCEANIA',
    nameAr: 'أوقيانوسيا ومناطق أخرى',
    nameEn: 'Oceania & Other',
    icon: '🌊',
    descriptionAr: 'جزر المحيط الهادئ المهددة بالمناخ والأزمات الطارئة المنعزلة.',
    descriptionEn: 'Pacific islands climate impact and isolated emergencies.',
    regions: [],
  },
];

export const GEOPOLITICAL_REGIONS: Record<GeopoliticalRegionCode, GeopoliticalRegionDefinition> = {
  // Asia Regions
  MIDDLE_EAST_LEVANT: {
    code: 'MIDDLE_EAST_LEVANT',
    continentCode: 'ASIA',
    nameAr: 'الشرق الأوسط وبلاد الشام (فلسطين، لبنان، سوريا)',
    nameEn: 'Middle East & Levant (Palestine, Lebanon, Syria)',
    prominentCrisesAr: 'حرب وحصار غزة، أزمات النزوح في لبنان وسوريا ومخيمات اللجوء',
    prominentCrisesEn: 'Gaza siege & war, Lebanon/Syria displacement and refugee camps',
    countries: ['فلسطين (غزة والضفة)', 'لبنان', 'سوريا', 'العراق', 'الأردن'],
  },
  ARABIAN_PENINSULA: {
    code: 'ARABIAN_PENINSULA',
    continentCode: 'ASIA',
    nameAr: 'اليمن وشبه الجزيرة العربية',
    nameEn: 'Yemen & Arabian Peninsula',
    prominentCrisesAr: 'الأزمة الإنسانية في اليمن، سوء التغذية وتدمير البنى التحتية',
    prominentCrisesEn: 'Yemen humanitarian emergency, malnutrition, infrastructure breakdown',
    countries: ['اليمن'],
  },
  SOUTH_ASIA: {
    code: 'SOUTH_ASIA',
    continentCode: 'ASIA',
    nameAr: 'جنوب آسيا (باكستان، أفغانستان، بنغلاديش)',
    nameEn: 'South Asia (Pakistan, Afghanistan, Bangladesh)',
    prominentCrisesAr: 'فيضانات باكستان الكارثية، مجاعة وزلازل أفغانستان، أزمات المناخ',
    prominentCrisesEn: 'Pakistan devastating floods, Afghanistan famine & quakes',
    countries: ['باكستان', 'أفغانستان', 'بنغلاديش', 'الهند', 'نيبال'],
  },
  SOUTHEAST_ASIA: {
    code: 'SOUTHEAST_ASIA',
    continentCode: 'ASIA',
    nameAr: 'جنوب شرق آسيا (ميانمار / الروهينغا، الفلبين)',
    nameEn: 'Southeast Asia (Myanmar / Rohingya, Philippines)',
    prominentCrisesAr: 'أزمة مسلمي الروهينغا، النزوح والفيضانات والأعاصير المدارية',
    prominentCrisesEn: 'Rohingya refugee crisis, displacement, tropical typhoons',
    countries: ['ميانمار (بورما)', 'الفلبين', 'إندونيسيا'],
  },
  CENTRAL_ASIA: {
    code: 'CENTRAL_ASIA',
    continentCode: 'ASIA',
    nameAr: 'آسيا الوسطى والمناطق الجبلية',
    nameEn: 'Central Asia & Mountainous Zones',
    prominentCrisesAr: 'الجفاف وشح المياه، العزلة الجغرافية والفقر الريفي',
    prominentCrisesEn: 'Drought, water scarcity, geographic isolation',
    countries: ['طاجيكستان', 'أوزبكستان', 'قيرغيزستان'],
  },
  EAST_ASIA: {
    code: 'EAST_ASIA',
    continentCode: 'ASIA',
    nameAr: 'شرق آسيا',
    nameEn: 'East Asia',
    prominentCrisesAr: 'طوارئ الكوارث الزلزالية والأعاصير',
    prominentCrisesEn: 'Earthquake and typhoon disaster relief',
    countries: ['اليابان', 'الصين', 'كوريا الجنوبية'],
  },

  // Africa Regions
  HORN_OF_AFRICA: {
    code: 'HORN_OF_AFRICA',
    continentCode: 'AFRICA',
    nameAr: 'دول القرن الأفريقي (الصومال، إثيوبيا، إريتريا)',
    nameEn: 'Horn of Africa (Somalia, Ethiopia, Eritrea, Djibouti)',
    prominentCrisesAr: 'أعتى موجات الجفاف والمجاعة منذ عقود، نفوق المواشي ونزوح الرعاة',
    prominentCrisesEn: 'Severe multi-season drought, famine risk, pastoralist displacement',
    countries: ['الصومال', 'إثيوبيا', 'إريتريا', 'جيبوتي'],
  },
  NORTH_AFRICA_NILE: {
    code: 'NORTH_AFRICA_NILE',
    continentCode: 'AFRICA',
    nameAr: 'شمال أفريقيا وحوض النيل (السودان، ليبيا)',
    nameEn: 'North Africa & Nile Basin (Sudan, Libya)',
    prominentCrisesAr: 'حرب السودان والمجاعة في دارفور والخرطوم، فيضانات درنة الليبية',
    prominentCrisesEn: 'Sudan conflict & famine (Darfur/Khartoum), Derna flood aftermath',
    countries: ['السودان', 'ليبيا', 'مصر', 'تونس', 'الجزائر', 'المغرب'],
  },
  CENTRAL_AFRICA: {
    code: 'CENTRAL_AFRICA',
    continentCode: 'AFRICA',
    nameAr: 'وسط أفريقيا والبحيرات العظمى (الكونغو، تشاد، أفريقيا الوسطى)',
    nameEn: 'Central Africa & Great Lakes (DRC Congo, Chad, CAR)',
    prominentCrisesAr: 'نزاعات شرق الكونغو الديمقراطية والنزوح المليوني، أزمات تشاد وإفريقيا الوسطى',
    prominentCrisesEn: 'Eastern DRC conflict, million-scale displacement, CAR crisis',
    countries: ['جمهورية الكونغو الديمقراطية', 'تشاد', 'جمهورية أفريقيا الوسطى', 'الكاميرون'],
  },
  WEST_AFRICA_SAHEL: {
    code: 'WEST_AFRICA_SAHEL',
    continentCode: 'AFRICA',
    nameAr: 'غرب أفريقيا وشريط الساحل الإفريقي (النيجر، مالي، بوركينا فاسو)',
    nameEn: 'West Africa & Sahel Strip (Niger, Mali, Burkina Faso, Nigeria)',
    prominentCrisesAr: 'موجات التصحر والجفاف، النزاعات المسلحة، والأزمة الإنسانية في حوض بحيرة تشاد',
    prominentCrisesEn: 'Desertification, food insecurity, Sahel insecurity and displacement',
    countries: ['النيجر', 'مالي', 'بوركينا فاسو', 'نيجيريا', 'موريتانيا'],
  },
  EAST_SOUTHERN_AFRICA: {
    code: 'EAST_SOUTHERN_AFRICA',
    continentCode: 'AFRICA',
    nameAr: 'شرق وجنوب أفريقيا (جنوب السودان، موزمبيق، مدغشقر)',
    nameEn: 'East & Southern Africa (South Sudan, Mozambique, Madagascar)',
    prominentCrisesAr: 'فيضانات ومجاعة جنوب السودان، أعاصير موزمبيق ومدغشقر، كوليرا وجفاف',
    prominentCrisesEn: 'South Sudan flood/famine, Mozambique cyclones, Madagascar drought',
    countries: ['جنوب السودان', 'موزمبيق', 'مدغشقر', 'كينيا', 'أوغندا'],
  },

  // Europe Regions
  EASTERN_EUROPE_BALKANS: {
    code: 'EASTERN_EUROPE_BALKANS',
    continentCode: 'EUROPE',
    nameAr: 'شرق أوروبا والبلقان (أوكرانيا، البوسنة)',
    nameEn: 'Eastern Europe & Balkans (Ukraine, Bosnia)',
    prominentCrisesAr: 'حرب أوكرانيا وتدمير الطاقة والإيواء، أزمات شتاء اللاجئين',
    prominentCrisesEn: 'Ukraine war damage, winter heating crisis, refugee shelters',
    countries: ['أوكرانيا', 'البوسنة والهرسك', 'مولدوفا'],
  },
  SOUTHERN_EUROPE_MED: {
    code: 'SOUTHERN_EUROPE_MED',
    continentCode: 'EUROPE',
    nameAr: 'جنوب أوروبا وحوض المتوسط',
    nameEn: 'Southern Europe & Mediterranean',
    prominentCrisesAr: 'مخيمات استقبال المهاجرين والإنقاذ البحري، حرائق الغابات',
    prominentCrisesEn: 'Migrant rescue & reception, Mediterranean wildfires',
    countries: ['اليونان', 'إيطاليا', 'إسبانيا'],
  },
  WESTERN_NORTHERN_EUROPE: {
    code: 'WESTERN_NORTHERN_EUROPE',
    continentCode: 'EUROPE',
    nameAr: 'غرب وشمال أوروبا',
    nameEn: 'Western & Northern Europe',
    prominentCrisesAr: 'شبكات الإغاثة الدولية والدعم اللوجستي الإنساني',
    prominentCrisesEn: 'International humanitarian logistics networks',
    countries: ['المملكة المتحدة', 'ألمانيا', 'فرنسا'],
  },

  // North America & Caribbean
  CARIBBEAN: {
    code: 'CARIBBEAN',
    continentCode: 'NORTH_AMERICA',
    nameAr: 'منطقة الكاريبي (هايتي، كوبا)',
    nameEn: 'Caribbean Islands (Haiti, Cuba)',
    prominentCrisesAr: 'انهيار الأوضاع المعيشية والأمنية في هايتي، الزلازل والأعاصير',
    prominentCrisesEn: 'Haiti humanitarian & civic collapse, earthquake & hurricane impact',
    countries: ['هايتي', 'كوبا', 'جمهورية الدومينيكان'],
  },
  CENTRAL_AMERICA: {
    code: 'CENTRAL_AMERICA',
    continentCode: 'NORTH_AMERICA',
    nameAr: 'أمريكا الوسطى والممر الجاف',
    nameEn: 'Central America & Dry Corridor',
    prominentCrisesAr: 'الجفاف الحاد وانعدام الأمن الغذائي، النزوح المناخي',
    prominentCrisesEn: 'Dry Corridor drought, food insecurity, climate displacement',
    countries: ['غواتيمالا', 'هندوراس', 'السلفادور', 'نيكاراغوا'],
  },
  NORTHERN_AMERICA: {
    code: 'NORTHERN_AMERICA',
    continentCode: 'NORTH_AMERICA',
    nameAr: 'أمريكا الشمالية',
    nameEn: 'Northern America',
    prominentCrisesAr: 'طوارئ الكوارث وحرائق الغابات الإقليمية',
    prominentCrisesEn: 'Wildfire and regional natural disaster relief',
    countries: ['الولايات المتحدة', 'كندا'],
  },

  // South America
  ANDEAN_REGION: {
    code: 'ANDEAN_REGION',
    continentCode: 'SOUTH_AMERICA',
    nameAr: 'المنطقة الأنديزية (فنزويلا، كولومبيا، بيرو)',
    nameEn: 'Andean Region (Venezuela, Colombia, Peru)',
    prominentCrisesAr: 'أزمة اللاجئين الفنزويليين، الفقر المدقع في المرتفعات، والفيضانات',
    prominentCrisesEn: 'Venezuelan migration crisis, highland poverty, flooding',
    countries: ['فنزويلا', 'كولومبيا', 'بيرو', 'بوليفيا', 'الإكوادور'],
  },
  SOUTHERN_CONE_BRAZIL: {
    code: 'SOUTHERN_CONE_BRAZIL',
    continentCode: 'SOUTH_AMERICA',
    nameAr: 'المخروط الجنوبي والبرازيل (حوض الأمازون)',
    nameEn: 'Southern Cone & Amazon Basin (Brazil, Argentina)',
    prominentCrisesAr: 'فيضانات ريو غراندي دو سول التاريخية، جفاف الأمازون، حماية المجتمعات المحلية',
    prominentCrisesEn: 'Historic Rio Grande do Sul floods, Amazon drought, indigenous protection',
    countries: ['البرازيل', 'الأرجنتين', 'تشيلي'],
  },
};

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
    badgeBg: 'bg-rose-950/80',
    badgeText: 'text-rose-300',
    badgeBorder: 'border-rose-500/40',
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
    badgeBg: 'bg-amber-950/80',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/40',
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
    badgeBg: 'bg-orange-950/80',
    badgeText: 'text-orange-300',
    badgeBorder: 'border-orange-500/40',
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
    badgeBg: 'bg-indigo-950/80',
    badgeText: 'text-indigo-300',
    badgeBorder: 'border-indigo-500/40',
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
    badgeBg: 'bg-slate-900',
    badgeText: 'text-slate-300',
    badgeBorder: 'border-slate-700',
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
    badgeBg: 'bg-teal-950/80',
    badgeText: 'text-teal-300',
    badgeBorder: 'border-teal-500/40',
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
    badgeBg: 'bg-yellow-950/80',
    badgeText: 'text-yellow-300',
    badgeBorder: 'border-yellow-500/40',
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
    badgeBg: 'bg-emerald-950/80',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/40',
    iconName: 'Activity',
    descriptionAr: 'تفشي الأوبئة (الكوليرا وشلل الأطفال)، خروج المشافي عن الخدمة، وفقدان الأدوية الضرورية.',
    descriptionEn: 'Epidemic outbreaks (Cholera, Polio), hospital collapse, critical medicine shortages.',
  },
];

// Helper Functions
export function getContinentLabel(code: ContinentCode, lang: Language = 'ar'): string {
  const c = CONTINENTS.find((item) => item.code === code);
  if (!c) return code;
  return lang === 'ar' ? c.nameAr : c.nameEn;
}

export function getContinentIcon(code: ContinentCode): string {
  const c = CONTINENTS.find((item) => item.code === code);
  return c ? c.icon : '🌍';
}

export function getGeopoliticalRegionLabel(
  code: GeopoliticalRegionCode,
  lang: Language = 'ar'
): string {
  const r = GEOPOLITICAL_REGIONS[code];
  if (!r) return code;
  return lang === 'ar' ? r.nameAr : r.nameEn;
}

export function getCrisisNatureLabel(code: CrisisNatureType, lang: Language = 'ar'): string {
  // Handle alias if any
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

export function getRegionsForContinent(continentCode: ContinentCode): GeopoliticalRegionDefinition[] {
  return Object.values(GEOPOLITICAL_REGIONS).filter(
    (r) => r.continentCode === continentCode
  );
}

export function getCountriesForRegion(regionCode: GeopoliticalRegionCode): string[] {
  const region = GEOPOLITICAL_REGIONS[regionCode];
  return region ? region.countries : [];
}

export function getCountriesForContinent(continentCode: ContinentCode): string[] {
  const regions = getRegionsForContinent(continentCode);
  const countriesSet = new Set<string>();
  regions.forEach((r) => {
    r.countries.forEach((c) => countriesSet.add(c));
  });
  return Array.from(countriesSet);
}

export function getAllConfiguredCountries(): string[] {
  const countriesSet = new Set<string>();
  Object.values(GEOPOLITICAL_REGIONS).forEach((r) => {
    r.countries.forEach((c) => countriesSet.add(c));
  });
  return Array.from(countriesSet);
}

export function findRegionAndContinentForCountry(
  countryName: string
): { regionCode: GeopoliticalRegionCode; continentCode: ContinentCode } | null {
  if (!countryName || countryName === 'ALL') return null;
  for (const region of Object.values(GEOPOLITICAL_REGIONS)) {
    if (
      region.countries.some(
        (c) =>
          c.toLowerCase() === countryName.toLowerCase() ||
          countryName.toLowerCase().includes(c.toLowerCase()) ||
          c.toLowerCase().includes(countryName.toLowerCase())
      )
    ) {
      return { regionCode: region.code, continentCode: region.continentCode };
    }
  }
  return null;
}

// ==========================================
// مجالات وميادين العمل التطوعي الإنساني الميداني (غير الربحي)
// Non-Profit Volunteer Humanitarian Operation Domains
// ==========================================
export const VOLUNTEER_WORK_DOMAINS: VolunteerDomainDefinition[] = [
  {
    code: 'FOOD_COMMUNITY_KITCHENS',
    nameAr: 'مطابخ تكافلية ومخابز شعبية وإغاثة غذائية',
    nameEn: 'Community Kitchens, Bakeries & Food Relief',
    icon: '🍲',
    badgeBg: 'bg-amber-950/80',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/40',
    descriptionAr: 'تشغيل المطابخ الشعبية اليومية لطهي وتوزيع الوجبات الساخنة والخبز في بؤر الحصار والمجاعة.',
    descriptionEn: 'Daily community kitchens distributing hot meals and bread in besieged & famine zones.',
  },
  {
    code: 'WATER_WELLS_INFRASTRUCTURE',
    nameAr: 'سقيا الماء وحفر الآبار والبنية التحتية البديلة',
    nameEn: 'Potable Water, Solar Wells & Emergency WASH',
    icon: '💧',
    badgeBg: 'bg-cyan-950/80',
    badgeText: 'text-cyan-300',
    badgeBorder: 'border-cyan-500/40',
    descriptionAr: 'حفر وتجهيز آبار المياه بالطاقة الشمسية، تشغيل محطات التحلية وتوفير صهاريج السقيا لمخيمات النازحين.',
    descriptionEn: 'Solar-powered well drilling, desalination stations, and clean water trucking to camps.',
  },
  {
    code: 'EMERGENCY_RESCUE_MEDICAL',
    nameAr: 'فرق الإسعاف الميداني والإخلاء والعيادات التطوعية',
    nameEn: 'Field Rescue, Emergency Evacuation & Mobile Clinics',
    icon: '🚑',
    badgeBg: 'bg-rose-950/80',
    badgeText: 'text-rose-300',
    badgeBorder: 'border-rose-500/40',
    descriptionAr: 'إنقاذ العالقين تحت الأنقاض، إخلاء الجرحى، وتشغيل النقاط الطبية الميدانية التطوعية المستقلة.',
    descriptionEn: 'Under-rubble rescue, casualty evacuation, and volunteer frontline medical clinic operations.',
  },
  {
    code: 'ORPHAN_EDUCATION_CHILDREN',
    nameAr: 'كفالة الأيتام والتعليم البديل ودعم أطفال الأزمات',
    nameEn: 'Orphan Sponsorship, Tent Schools & Child Care',
    icon: '📚',
    badgeBg: 'bg-indigo-950/80',
    badgeText: 'text-indigo-300',
    badgeBorder: 'border-indigo-500/40',
    descriptionAr: 'إقامة خيام التعليم البديل، تأمين القرطاسية، وتوفير الرعاية الشاملة للأيتام وأطفال الحروب.',
    descriptionEn: 'Tent-based alternative schooling, stationery supplies, and orphan care for war-affected children.',
  },
  {
    code: 'SHELTER_WARMTH_DISPLACED',
    nameAr: 'إيواء ومخيمات وتأهيل مآوي النازحين والدفء',
    nameEn: 'Displaced Shelters, Winter Warmth & Tent Reinforcement',
    icon: '⛺',
    badgeBg: 'bg-orange-950/80',
    badgeText: 'text-orange-300',
    badgeBorder: 'border-orange-500/40',
    descriptionAr: 'نصب الخيام المقاومة للأمطار والرياح، تأمين شوادر العزل والبطانيات وكسوة الشتاء للعائلات المشردة.',
    descriptionEn: 'Weatherproof tent installation, insulation tarps, winter clothing and blankets.',
  },
  {
    code: 'HOUSING_COMMUNITY_RIGHTS',
    nameAr: 'الدفاع عن حقوق السكن والأراضي والمهجرين قسرياً',
    nameEn: 'Housing Rights, Land Defense & Anti-Eviction Aid',
    icon: '🏛️',
    badgeBg: 'bg-purple-950/80',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-500/40',
    descriptionAr: 'مساندة الأسر المتضررة من نزع الملكية والإخلاء القسري وتأمين البدائل السكنية الكريمة والدعم القانوني.',
    descriptionEn: 'Support for evicted families facing state land expropriation, ensuring humane shelter and legal aid.',
  },
  {
    code: 'PSYCHOSOCIAL_COMMUNITY_CARE',
    nameAr: 'الدعم النفسي والاجتماعي وتمكين المرأة في الأزمات',
    nameEn: 'Psychosocial Support & Women Empowerment',
    icon: '🕊️',
    badgeBg: 'bg-emerald-950/80',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/40',
    descriptionAr: 'برامج تفريغ الصدمات النفسية للأطفال، ورش التمكين المعيشي للأرامل والمعيلات، والتكافل الأسري.',
    descriptionEn: 'Trauma relief workshops for children, livelihood enablement for widowed mothers and resilience.',
  },
  {
    code: 'GENERAL_HUMANITARIAN_AID',
    nameAr: 'عمليات الإغاثة والتكافل الإنساني العام',
    nameEn: 'General Humanitarian & Relief Operations',
    icon: '🌐',
    badgeBg: 'bg-slate-900',
    badgeText: 'text-slate-200',
    badgeBorder: 'border-slate-700',
    descriptionAr: 'مبادرات أهلية وتطوعية متعددة الأنشطة للاستجابة السريعة وتوزيع المساعدات في المناطق المنكوبة.',
    descriptionEn: 'Multi-disciplinary community volunteer initiatives providing fast emergency relief.',
  },
];

// ==========================================
// مجالات وميادين محتوى الأفراد وصناع المحتوى المستقلين
// Independent Content Creator Domain Classifications
// ==========================================
export const INDIVIDUAL_CONTENT_DOMAINS: IndividualDomainDefinition[] = [
  {
    code: 'DAILY_VLOG_FIELD_DIARY',
    nameAr: 'محتوى السيرة واليوميات والتوثيق الميداني',
    nameEn: 'Daily Life, Vlogs & Field Diaries',
    icon: '📹',
    badgeBg: 'bg-blue-950/80',
    badgeText: 'text-blue-300',
    badgeBorder: 'border-blue-500/40',
    descriptionAr: 'توثيق اليوميات الحية وقصص الصمود والتفاصيل الواقعية لحياة الأفراد والعائلات.',
    descriptionEn: 'Daily live vlogs, resilience stories, and real-life documentary from the ground.',
  },
  {
    code: 'ENTERTAINMENT_COMEDY',
    nameAr: 'محتوى ترفيهي هادف ومرح وبسمة الأمل',
    nameEn: 'Entertainment, Uplifting Comedy & Joy',
    icon: '🎭',
    badgeBg: 'bg-amber-950/80',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/40',
    descriptionAr: 'صناعة البسمة والمحتوى الترفيهي الإيجابي لإدخال الفرح في قلوب المتابعين والأطفال.',
    descriptionEn: 'Positive entertainment, comedy, and uplifting moments creating smiles and hope.',
  },
  {
    code: 'EDUCATION_CULTURE',
    nameAr: 'محتوى التثقيف والتعليم والوعي المجتمعي',
    nameEn: 'Education, Culture & Community Awareness',
    icon: '📚',
    badgeBg: 'bg-emerald-950/80',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/40',
    descriptionAr: 'دروس تعليمية وتثقيفية، شروحات علمية وثقافية، ونشر المعرفة المجتمعية الهادفة.',
    descriptionEn: 'Educational tutorials, scientific insights, and empowering cultural knowledge.',
  },
  {
    code: 'GAMING_INTERACTIVE',
    nameAr: 'محتوى الألعاب والجيمنج والبث المباشر',
    nameEn: 'Gaming, Esports & Interactive Streams',
    icon: '🎮',
    badgeBg: 'bg-purple-950/80',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-500/40',
    descriptionAr: 'بثوث ألعاب إلكترونية تفاعلية وتحديات رقمية لجمع المشاهدات وبناء مجتمع داعم.',
    descriptionEn: 'Gaming playthroughs, competitive esports, and interactive livestreams.',
  },
  {
    code: 'ARTS_MUSIC_DRAWING',
    nameAr: 'محتوى الفنون والرسم والموسيقى والأناشيد',
    nameEn: 'Fine Arts, Drawing, Music & Chants',
    icon: '🎨',
    badgeBg: 'bg-pink-950/80',
    badgeText: 'text-pink-300',
    badgeBorder: 'border-pink-500/40',
    descriptionAr: 'لوحات فنية ورسومات حية، إبداع صوتي وأناشيد معبرة تجسد الهوية والإنسانية.',
    descriptionEn: 'Live painting, sketching, vocal arts, music, and cultural creative expressions.',
  },
  {
    code: 'TECH_DIGITAL_INNOVATION',
    nameAr: 'محتوى التقنية والبرمجة والابتكار الرقمي',
    nameEn: 'Technology, Coding & Digital Innovation',
    icon: '💻',
    badgeBg: 'bg-cyan-950/80',
    badgeText: 'text-cyan-300',
    badgeBorder: 'border-cyan-500/40',
    descriptionAr: 'شروحات برمجية وتقنية وحلول ذكاء اصطناعي وأدوات رقمية تسهم في تمكين الأفراد.',
    descriptionEn: 'Programming tutorials, AI tools, hardware reviews, and digital skill building.',
  },
  {
    code: 'COOKING_LIFESTYLE_SKILLS',
    nameAr: 'محتوى الطبخ والمهارات الحياتية والتراث',
    nameEn: 'Culinary, Lifestyle & Traditional Crafts',
    icon: '🍳',
    badgeBg: 'bg-orange-950/80',
    badgeText: 'text-orange-300',
    badgeBorder: 'border-orange-500/40',
    descriptionAr: 'وصفات طعام منزلية وتراثية، مهارات يدوية وحرفية وتجارب معيشية ملهمة.',
    descriptionEn: 'Traditional culinary recipes, artisanal crafting, and inspiring lifestyle skills.',
  },
  {
    code: 'SPORTS_FITNESS_HEALTH',
    nameAr: 'محتوى الرياضة واللياقة البدنية والتحفيز',
    nameEn: 'Sports, Fitness & Physical Wellbeing',
    icon: '🏃',
    badgeBg: 'bg-lime-950/80',
    badgeText: 'text-lime-300',
    badgeBorder: 'border-lime-500/40',
    descriptionAr: 'تمارين رياضية وإرشادات لياقة بدنية وتحفيز على الصحة الجسدية والنفسية.',
    descriptionEn: 'Fitness workouts, athletic training, and motivational healthy living guides.',
  },
  {
    code: 'INDEPENDENT_JOURNALISM_PODCAST',
    nameAr: 'الصحافة المستقلة والبودكاست والتحقيقات',
    nameEn: 'Independent Journalism & Podcasts',
    icon: '🎙️',
    badgeBg: 'bg-indigo-950/80',
    badgeText: 'text-indigo-300',
    badgeBorder: 'border-indigo-500/40',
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

export function getVolunteerDomainDefinition(domain?: VolunteerWorkDomain): VolunteerDomainDefinition | null {
  if (!domain) return null;
  return VOLUNTEER_WORK_DOMAINS.find((d) => d.code === domain) || null;
}

export function getVolunteerDomainLabel(domain: VolunteerWorkDomain, lang: Language = 'ar'): string {
  const d = VOLUNTEER_WORK_DOMAINS.find((item) => item.code === domain);
  if (!d) return domain;
  return lang === 'ar' ? d.nameAr : d.nameEn;
}

export function getEntityTypeLabel(type: PublisherEntityType, lang: Language = 'ar'): string {
  if (type === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
    return lang === 'ar' ? 'مبادرة / فريق تطوعي جماعي (غير ربحي)' : 'Non-Profit Collective Initiative';
  }
  return lang === 'ar' ? 'صانع محتوى / صحفي ميداني مستقل' : 'Independent Content Creator';
}

export interface ProminentHotspotDefinition {
  titleAr: string;
  titleEn: string;
  continent: ContinentCode;
  region: GeopoliticalRegionCode;
  country: string;
  crisis: CrisisNatureType;
  icon: string;
  unTag: string;
}

export const PROMINENT_HOTSPOTS: ProminentHotspotDefinition[] = [
  {
    titleAr: 'حصار وتجويع غزة',
    titleEn: 'Gaza Siege & Starvation',
    continent: 'ASIA',
    region: 'MIDDLE_EAST_LEVANT',
    country: 'فلسطين (غزة)',
    crisis: 'SIEGE_MANUFACTURED_FAMINE',
    icon: '🇵🇸',
    unTag: 'FAO IPC-5 | WHO-3',
  },
  {
    titleAr: 'حرب ونزوح السودان',
    titleEn: 'Sudan War & Displacement',
    continent: 'AFRICA',
    region: 'NORTH_AFRICA_NILE',
    country: 'السودان',
    crisis: 'WAR_CONFLICT',
    icon: '🇸🇩',
    unTag: 'UN OCHA | IPC-5',
  },
  {
    titleAr: 'نزع الملكيات والإخلاء القسري',
    titleEn: 'State Land Seizures',
    continent: 'AFRICA',
    region: 'NORTH_AFRICA_NILE',
    country: 'مصر',
    crisis: 'STATE_EXPROPRIATION_DISPLACEMENT',
    icon: '🏛️',
    unTag: 'حقوق السكن والأراضي',
  },
  {
    titleAr: 'القرن الأفريقي والجفاف',
    titleEn: 'Horn of Africa Drought',
    continent: 'AFRICA',
    region: 'HORN_OF_AFRICA',
    country: 'الصومال',
    crisis: 'CLIMATE_DROUGHT',
    icon: '🇸🇴',
    unTag: 'FAO Drought',
  },
  {
    titleAr: 'اليمن والحصار المعيشي',
    titleEn: 'Yemen Siege & Nutrition',
    continent: 'ASIA',
    region: 'ARABIAN_PENINSULA',
    country: 'اليمن',
    crisis: 'SIEGE_MANUFACTURED_FAMINE',
    icon: '🇾🇪',
    unTag: 'UNICEF WASH',
  },
  {
    titleAr: 'مخيمات الروهينغا واللجوء',
    titleEn: 'Rohingya Camps',
    continent: 'ASIA',
    region: 'SOUTHEAST_ASIA',
    country: 'ميانمار (بورما)',
    crisis: 'REFUGEE_DISPLACEMENT',
    icon: '🇲🇲',
    unTag: 'UNHCR Refugee',
  },
  {
    titleAr: 'شرق الكونغو وغوما',
    titleEn: 'DRC Congo / Goma',
    continent: 'AFRICA',
    region: 'CENTRAL_AFRICA',
    country: 'جمهورية الكونغو الديمقراطية',
    crisis: 'WAR_CONFLICT',
    icon: '🇨🇩',
    unTag: 'WHO & UNHCR',
  },
  {
    titleAr: 'فيضانات باكستان والمناخ',
    titleEn: 'Pakistan Flood Resilience',
    continent: 'ASIA',
    region: 'SOUTH_ASIA',
    country: 'باكستان',
    crisis: 'NATURAL_DISASTER',
    icon: '🇵🇰',
    unTag: 'WHO Post-Flood',
  },
  {
    titleAr: 'أوكرانيا وملاجئ الشتاء',
    titleEn: 'Ukraine Civilian Shelters',
    continent: 'EUROPE',
    region: 'EASTERN_EUROPE_BALKANS',
    country: 'أوكرانيا',
    crisis: 'WAR_CONFLICT',
    icon: '🇺🇦',
    unTag: 'UN OCHA Winter',
  },
];



