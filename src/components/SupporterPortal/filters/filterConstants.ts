import { CategoryType, PlatformType } from '../../../types';
import { PLATFORMS_REGISTRY } from '../../../lib/geoData';

export const CATEGORIES_LIST: { id: CategoryType | 'ALL'; labelAr: string; labelEn: string }[] = [
  { id: 'ALL', labelAr: 'كافة التصنيفات', labelEn: 'All Categories' },
  { id: 'FIELD_REPORTING', labelAr: 'توثيق وتغطية ميدانية', labelEn: 'Field Reporting' },
  { id: 'RELIEF_AND_MEDICAL', labelAr: 'إغاثة وطوارئ طبية', labelEn: 'Relief & Medical' },
  { id: 'SHELTER_AND_FOOD', labelAr: 'إيواء ومطابخ طعام', labelEn: 'Shelter & Food' },
  { id: 'CIVIL_DEFENSE_RESCUE', labelAr: 'دفاع مدني وإنقاذ', labelEn: 'Civil Defense' },
  { id: 'YOUTH_AND_RESILIENCE', labelAr: 'شباب وصمود مجتمعي', labelEn: 'Youth & Resilience' },
  { id: 'HUMANITARIAN_AID', labelAr: 'مساعدات إنسانية عامة', labelEn: 'Humanitarian Aid' },
];

export const PLATFORMS_LIST: { id: PlatformType | 'ALL'; labelAr: string; labelEn: string }[] = [
  { id: 'ALL', labelAr: 'كافة المنصات', labelEn: 'All Platforms' },
  ...PLATFORMS_REGISTRY.map((p) => ({
    id: p.type,
    labelAr: p.nameAr,
    labelEn: p.nameEn,
  })),
];

export interface RegionHotspotOption {
  id: string;
  nameAr: string;
  nameEn: string;
  icon?: string;
  unTag?: string;
}

export const HOTSPOTS_LIST: RegionHotspotOption[] = [
  { id: 'غزة', nameAr: 'غزة', nameEn: 'Gaza', icon: '🇵🇸', unTag: 'IPC-5' },
  { id: 'شمال القطاع', nameAr: 'شمال غزة', nameEn: 'North Gaza', icon: '🇵🇸', unTag: 'IPC-5' },
  { id: 'خان يونس', nameAr: 'خان يونس', nameEn: 'Khan Younis', icon: '🇵🇸', unTag: 'IPC-5' },
  { id: 'دير البلح', nameAr: 'دير البلح', nameEn: 'Deir al-Balah', icon: '🇵🇸' },
  { id: 'رفح', nameAr: 'رفح', nameEn: 'Rafah', icon: '🇵🇸', unTag: 'IPC-5' },
  { id: 'القدس', nameAr: 'القدس', nameEn: 'Jerusalem', icon: '🇵🇸' },
  { id: 'الضفة الغربية', nameAr: 'الضفة الغربية', nameEn: 'West Bank', icon: '🇵🇸' },
  { id: 'السودان', nameAr: 'السودان (دارفور/الخرطوم)', nameEn: 'Sudan (Darfur)', icon: '🇸🇩', unTag: 'IPC-5' },
  { id: 'اليمن', nameAr: 'اليمن', nameEn: 'Yemen', icon: '🇾🇪', unTag: 'OCHA' },
  { id: 'الصومال', nameAr: 'الصومال (القرن الأفريقي)', nameEn: 'Somalia', icon: '🇸🇴', unTag: 'FAO' },
  { id: 'الروهينغا', nameAr: 'الروهينغا (كوكس بازار)', nameEn: 'Rohingya', icon: '🇲🇲', unTag: 'UNHCR' },
  { id: 'الكونغو', nameAr: 'شرق الكونغو (غوما)', nameEn: 'DR Congo (Goma)', icon: '🇨🇩', unTag: 'UNHCR' },
];
