import type { Language } from '../../../types';
import type { PublisherPortalDictionary } from './types';
import { PUBLISHER_AR } from './locales/ar';
import { PUBLISHER_EN } from './locales/en';
import { PUBLISHER_FA } from './locales/fa';
import { PUBLISHER_UR } from './locales/ur';
import { PUBLISHER_FR } from './locales/fr';
import { PUBLISHER_ES } from './locales/es';
import { PUBLISHER_DE } from './locales/de';
import { PUBLISHER_TR } from './locales/tr';
import { PUBLISHER_ID } from './locales/id';
import { PUBLISHER_RU } from './locales/ru';
import { PUBLISHER_JA } from './locales/ja';
import { PUBLISHER_ZH } from './locales/zh';
import { PUBLISHER_PT } from './locales/pt';
import { PUBLISHER_HI } from './locales/hi';
import { PUBLISHER_SW } from './locales/sw';

export type { PublisherPortalDictionary } from './types';
export {
  getLocalizedContinentLabel,
  getLocalizedRegionLabel,
  getLocalizedCrisisGroupLabel,
  getLocalizedCrisisNatureLabel,
  getLocalizedPlatformZoneLabel,
  getLocalizedPlatformLabel,
  getLocalizedPlatformRegionTag,
  getLocalizedPlatformDescription,
} from './geoLabels';
export { getLocalizedCountryLabel } from './countryLabels';
export { getLocalizedPublisherServerError } from './serverErrorMessages';
export * from '../taxonomy';

export const PUBLISHER_TRANSLATIONS: Record<Language, PublisherPortalDictionary> = {
  ar: PUBLISHER_AR,
  en: PUBLISHER_EN,
  fa: PUBLISHER_FA,
  ur: PUBLISHER_UR,
  fr: PUBLISHER_FR,
  es: PUBLISHER_ES,
  de: PUBLISHER_DE,
  tr: PUBLISHER_TR,
  id: PUBLISHER_ID,
  ru: PUBLISHER_RU,
  ja: PUBLISHER_JA,
  zh: PUBLISHER_ZH,
  pt: PUBLISHER_PT,
  hi: PUBLISHER_HI,
  sw: PUBLISHER_SW,
};

export function resolvePublisherLang(lang?: Language, isAr?: boolean): Language {
  if (lang && PUBLISHER_TRANSLATIONS[lang]) return lang;
  return isAr ? 'ar' : 'en';
}

export function getPublisherDictionary(lang?: Language, isAr?: boolean): PublisherPortalDictionary {
  return PUBLISHER_TRANSLATIONS[resolvePublisherLang(lang, isAr)];
}
