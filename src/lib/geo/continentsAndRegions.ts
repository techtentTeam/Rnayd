import {
  ContinentCode,
  GeopoliticalRegionCode,
  Language,
} from '../../types';
import { PROMINENT_HOTSPOTS } from './prominentHotspots';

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

export interface SovereignCountryOption {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
}

/**
 * JASMINE_REGIONAL_COUNTRIES
 * Sovereign Single Source of Truth for Arab and regional territories in honor/celebrity boards.
 * Compliant with Protocol 18 (SSOT & Decoupling).
 */
export const JASMINE_REGIONAL_COUNTRIES: SovereignCountryOption[] = [
  { code: 'فلسطين', nameAr: 'فلسطين', nameEn: 'Palestine', flag: '🇵🇸' },
  { code: 'الأردن', nameAr: 'الأردن', nameEn: 'Jordan', flag: '🇯🇴' },
  { code: 'مصر', nameAr: 'مصر', nameEn: 'Egypt', flag: '🇪🇬' },
  { code: 'الإمارات', nameAr: 'الإمارات', nameEn: 'UAE', flag: '🇦🇪' },
  { code: 'قطر', nameAr: 'قطر', nameEn: 'Qatar', flag: '🇶🇦' },
  { code: 'السعودية', nameAr: 'السعودية', nameEn: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'الكويت', nameAr: 'الكويت', nameEn: 'Kuwait', flag: '🇰🇼' },
  { code: 'العراق', nameAr: 'العراق', nameEn: 'Iraq', flag: '🇮🇶' },
  { code: 'لبنان', nameAr: 'لبنان', nameEn: 'Lebanon', flag: '🇱🇧' },
  { code: 'السودان', nameAr: 'السودان', nameEn: 'Sudan', flag: '🇸🇩' },
  { code: 'اليمن', nameAr: 'اليمن', nameEn: 'Yemen', flag: '🇾🇪' },
  { code: 'دولية', nameAr: 'دولة أخرى / إقليم دولي', nameEn: 'International', flag: '🌐' },
];

export interface JasmineCountryFormattedOption {
  code: string;
  nameAr: string;
  nameEn: string;
  label: string;
  flag: string;
}

const JASMINE_COUNTRY_ISO_MAP: Record<string, string> = {
  'فلسطين': 'PS',
  'الأردن': 'JO',
  'مصر': 'EG',
  'الإمارات': 'AE',
  'قطر': 'QA',
  'السعودية': 'SA',
  'الكويت': 'KW',
  'العراق': 'IQ',
  'لبنان': 'LB',
  'السودان': 'SD',
  'اليمن': 'YE',
};

const INTERNATIONAL_LABELS: Record<Language, string> = {
  ar: 'دولة أخرى / إقليم دولي',
  en: 'International',
  fa: 'بین‌المللی',
  ur: 'بین الاقوامی',
  fr: 'International',
  es: 'Internacional',
  de: 'International',
  tr: 'Uluslararası',
  id: 'Internasional',
  ru: 'Международный',
  ja: '国際',
  zh: '国际',
  pt: 'Internacional',
  hi: 'अंतरराष्ट्रीय',
  sw: 'Kimataifa',
};

/**
 * getJasmineSupportedCountries
 * Returns unified and localized country list for Jasmine Sector selectors across all 15 languages.
 * Complies with Protocol 18 (SSOT & Decoupling).
 */
export function getJasmineSupportedCountries(
  lang: Language = 'en',
  includeInternational: boolean = true
): JasmineCountryFormattedOption[] {
  const list = includeInternational
    ? JASMINE_REGIONAL_COUNTRIES
    : JASMINE_REGIONAL_COUNTRIES.filter((c) => c.code !== 'دولية');

  let regionNames: Intl.DisplayNames | null = null;
  try {
    if (typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function') {
      regionNames = new Intl.DisplayNames([lang], { type: 'region' });
    }
  } catch {
    regionNames = null;
  }

  return list.map((c) => {
    let localizedName: string;
    if (c.code === 'دولية') {
      localizedName = INTERNATIONAL_LABELS[lang] || INTERNATIONAL_LABELS.en;
    } else if (lang === 'ar') {
      localizedName = c.nameAr;
    } else {
      const iso = JASMINE_COUNTRY_ISO_MAP[c.code];
      const intlName = iso && regionNames ? regionNames.of(iso) : undefined;
      localizedName = intlName || c.nameEn;
    }

    return {
      code: c.code,
      nameAr: c.nameAr,
      nameEn: c.nameEn,
      flag: c.flag,
      label: `${c.flag} ${localizedName}`,
    };
  });
}

export interface UnifiedHotspotOption {
  id: string;
  nameAr: string;
  nameEn: string;
  label: string;
  icon?: string;
  unTag?: string;
  country: string;
  crisis?: string;
}

/**
 * getUnifiedHotspotFilterList
 * Exports unified hotspots list for supporter and field filters.
 * Complies with Protocol 18 (SSOT & Decoupling).
 */
export function getUnifiedHotspotFilterList(
  lang: Language = 'ar'
): UnifiedHotspotOption[] {
  const isAr = lang === 'ar';
  return PROMINENT_HOTSPOTS.map((h) => ({
    id: h.country,
    nameAr: h.titleAr,
    nameEn: h.titleEn,
    label: isAr ? h.titleAr : h.titleEn,
    icon: h.icon,
    unTag: h.unTag,
    country: h.country,
    crisis: h.crisis,
  }));
}
