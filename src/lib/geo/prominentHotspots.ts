import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../../types';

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
