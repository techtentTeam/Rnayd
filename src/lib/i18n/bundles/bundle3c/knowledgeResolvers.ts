import type { Language, SovereignSectorKey } from '../../../../types';
import type { Bundle3cKnowledgeSchema } from './knowledgeTypes';
import { resolveUiLang } from '../bundle3a/domainGeoLabels';
import { BUNDLE_3C_KNOWLEDGE_AR } from './knowledge/ar';
import { BUNDLE_3C_KNOWLEDGE_EN } from './knowledge/en';
import { BUNDLE_3C_KNOWLEDGE_FA } from './knowledge/fa';
import { BUNDLE_3C_KNOWLEDGE_UR } from './knowledge/ur';
import { BUNDLE_3C_KNOWLEDGE_FR } from './knowledge/fr';
import { BUNDLE_3C_KNOWLEDGE_ES } from './knowledge/es';
import { BUNDLE_3C_KNOWLEDGE_DE } from './knowledge/de';
import { BUNDLE_3C_KNOWLEDGE_TR } from './knowledge/tr';
import { BUNDLE_3C_KNOWLEDGE_ID } from './knowledge/id';
import { BUNDLE_3C_KNOWLEDGE_RU } from './knowledge/ru';
import { BUNDLE_3C_KNOWLEDGE_JA } from './knowledge/ja';
import { BUNDLE_3C_KNOWLEDGE_ZH } from './knowledge/zh';
import { BUNDLE_3C_KNOWLEDGE_PT } from './knowledge/pt';
import { BUNDLE_3C_KNOWLEDGE_HI } from './knowledge/hi';
import { BUNDLE_3C_KNOWLEDGE_SW } from './knowledge/sw';

export const BUNDLE_3C_KNOWLEDGE_LOCALES: Record<Language, Bundle3cKnowledgeSchema> = {
  ar: BUNDLE_3C_KNOWLEDGE_AR,
  en: BUNDLE_3C_KNOWLEDGE_EN,
  fa: BUNDLE_3C_KNOWLEDGE_FA,
  ur: BUNDLE_3C_KNOWLEDGE_UR,
  fr: BUNDLE_3C_KNOWLEDGE_FR,
  es: BUNDLE_3C_KNOWLEDGE_ES,
  de: BUNDLE_3C_KNOWLEDGE_DE,
  tr: BUNDLE_3C_KNOWLEDGE_TR,
  id: BUNDLE_3C_KNOWLEDGE_ID,
  ru: BUNDLE_3C_KNOWLEDGE_RU,
  ja: BUNDLE_3C_KNOWLEDGE_JA,
  zh: BUNDLE_3C_KNOWLEDGE_ZH,
  pt: BUNDLE_3C_KNOWLEDGE_PT,
  hi: BUNDLE_3C_KNOWLEDGE_HI,
  sw: BUNDLE_3C_KNOWLEDGE_SW,
};

export function getBundle3cKnowledge(lang?: Language, isAr?: boolean): Bundle3cKnowledgeSchema {
  const resolved = resolveUiLang(lang, isAr);
  return BUNDLE_3C_KNOWLEDGE_LOCALES[resolved] || BUNDLE_3C_KNOWLEDGE_EN;
}

export function getLocalizedBlogSections(lang?: Language, isAr?: boolean) {
  const k = getBundle3cKnowledge(lang, isAr);
  return [
    { id: 'sec-title', label: k.blogSecTitle },
    { id: 'sec-intro', label: k.blogSecIntro },
    { id: 'sec-1', label: k.blogSec1 },
    { id: 'sec-2', label: k.blogSec2 },
    { id: 'sec-3', label: k.blogSec3 },
    { id: 'sec-4', label: k.blogSec4 },
    { id: 'sec-5', label: k.blogSec5 },
    { id: 'sec-6', label: k.blogSec6 },
    { id: 'sec-7', label: k.blogSec7 },
    { id: 'sec-8', label: k.blogSec8 },
  ];
}

export function getLocalizedErrorSeverityLabel(
  severity: 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO',
  lang?: Language,
  isAr?: boolean
): string {
  const k = getBundle3cKnowledge(lang, isAr);
  const map: Record<'ALL' | 'CRITICAL' | 'WARNING' | 'INFO', string> = {
    ALL: k.edSevAll,
    CRITICAL: k.edSevCritical,
    WARNING: k.edSevWarning,
    INFO: k.edSevInfo,
  };
  return map[severity];
}

export function getLocalizedErrorSectorLabel(
  sectorKey: SovereignSectorKey,
  lang?: Language,
  isAr?: boolean
): string {
  const k = getBundle3cKnowledge(lang, isAr);
  const map: Record<SovereignSectorKey, string> = {
    ALL: k.edSecAll,
    SOVEREIGN: k.edSecSovereign,
    FINANCE: k.edSecFinance,
    GEOSPATIAL: k.edSecGeospatial,
    ADVERTISER: k.edSecAdvertiser,
    KERNEL: k.edSecKernel,
    SUPPORTER: k.edSecSupporter,
    PUBLISHER: k.edSecPublisher,
    FAIR_ENGINE: k.edSecFairEngine,
    JASMINE: k.edSecJasmine,
    DALAL: k.edSecDalal,
    RAEDA: k.edSecRaeda,
    GOVERNANCE: k.edSecGovernance,
  };
  return map[sectorKey] || k.edSecAll;
}

export function getLocalizedErrorSectors(lang?: Language, isAr?: boolean) {
  const keys: SovereignSectorKey[] = [
    'ALL',
    'SOVEREIGN',
    'FINANCE',
    'GEOSPATIAL',
    'ADVERTISER',
    'KERNEL',
    'SUPPORTER',
    'PUBLISHER',
    'FAIR_ENGINE',
    'JASMINE',
    'DALAL',
    'RAEDA',
    'GOVERNANCE',
  ];
  return keys.map((key) => ({
    key,
    label: getLocalizedErrorSectorLabel(key, lang, isAr),
  }));
}
