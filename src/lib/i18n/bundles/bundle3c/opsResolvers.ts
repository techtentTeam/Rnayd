import type { HumanitarianClusterType, Language, UNAgencyCode } from '../../../../types';
import type { Bundle3cOpsSchema } from './opsTypes';
import { resolveUiLang } from '../bundle3a/domainGeoLabels';
import { BUNDLE_3C_OPS_AR } from './ops/ar';
import { BUNDLE_3C_OPS_EN } from './ops/en';
import { BUNDLE_3C_OPS_FA } from './ops/fa';
import { BUNDLE_3C_OPS_UR } from './ops/ur';
import { BUNDLE_3C_OPS_FR } from './ops/fr';
import { BUNDLE_3C_OPS_ES } from './ops/es';
import { BUNDLE_3C_OPS_DE } from './ops/de';
import { BUNDLE_3C_OPS_TR } from './ops/tr';
import { BUNDLE_3C_OPS_ID } from './ops/id';
import { BUNDLE_3C_OPS_RU } from './ops/ru';
import { BUNDLE_3C_OPS_JA } from './ops/ja';
import { BUNDLE_3C_OPS_ZH } from './ops/zh';
import { BUNDLE_3C_OPS_PT } from './ops/pt';
import { BUNDLE_3C_OPS_HI } from './ops/hi';
import { BUNDLE_3C_OPS_SW } from './ops/sw';

export const BUNDLE_3C_OPS_LOCALES: Record<Language, Bundle3cOpsSchema> = {
  ar: BUNDLE_3C_OPS_AR,
  en: BUNDLE_3C_OPS_EN,
  fa: BUNDLE_3C_OPS_FA,
  ur: BUNDLE_3C_OPS_UR,
  fr: BUNDLE_3C_OPS_FR,
  es: BUNDLE_3C_OPS_ES,
  de: BUNDLE_3C_OPS_DE,
  tr: BUNDLE_3C_OPS_TR,
  id: BUNDLE_3C_OPS_ID,
  ru: BUNDLE_3C_OPS_RU,
  ja: BUNDLE_3C_OPS_JA,
  zh: BUNDLE_3C_OPS_ZH,
  pt: BUNDLE_3C_OPS_PT,
  hi: BUNDLE_3C_OPS_HI,
  sw: BUNDLE_3C_OPS_SW,
};

export function getBundle3cOps(lang?: Language, isAr?: boolean): Bundle3cOpsSchema {
  const resolved = resolveUiLang(lang, isAr);
  return BUNDLE_3C_OPS_LOCALES[resolved] || BUNDLE_3C_OPS_EN;
}

export function getLocalizedCovenantArticles(lang?: Language, isAr?: boolean) {
  const o = getBundle3cOps(lang, isAr);
  return [
    { id: 'art-1', num: o.covArt1Num, title: o.covArt1Title, badge: o.covArt1Badge, body: o.covArt1Body, coreRule: o.covArt1Rule },
    { id: 'art-2', num: o.covArt2Num, title: o.covArt2Title, badge: o.covArt2Badge, body: o.covArt2Body, coreRule: o.covArt2Rule },
    { id: 'art-3', num: o.covArt3Num, title: o.covArt3Title, badge: o.covArt3Badge, body: o.covArt3Body, coreRule: o.covArt3Rule },
    { id: 'art-4', num: o.covArt4Num, title: o.covArt4Title, badge: o.covArt4Badge, body: o.covArt4Body, coreRule: o.covArt4Rule },
    { id: 'art-5', num: o.covArt5Num, title: o.covArt5Title, badge: o.covArt5Badge, body: o.covArt5Body, coreRule: o.covArt5Rule },
    { id: 'art-6', num: o.covArt6Num, title: o.covArt6Title, badge: o.covArt6Badge, body: o.covArt6Body, coreRule: o.covArt6Rule },
  ];
}

export function getLocalizedCovenantSpecialties(lang?: Language, isAr?: boolean) {
  const o = getBundle3cOps(lang, isAr);
  return [
    { id: 'relief', valueKey: 'إغاثة وأزمات حادة', label: o.covSpecRelief },
    { id: 'food', valueKey: 'إطعام ومطابخ ميدانية', label: o.covSpecFood },
    { id: 'medical', valueKey: 'رعاية صحية وإسعاف', label: o.covSpecMedical },
    { id: 'orphan', valueKey: 'رعاية الأيتام والأسر', label: o.covSpecOrphan },
    { id: 'rights', valueKey: 'توثيق انتهاكات وشهادات', label: o.covSpecRights },
    { id: 'education', valueKey: 'تعليم ونور الأمل', label: o.covSpecEducation },
  ];
}

export function getLocalizedUnAgencyMeta(code: UNAgencyCode, lang?: Language, isAr?: boolean) {
  const o = getBundle3cOps(lang, isAr);
  const map: Record<UNAgencyCode, { name: string; desc: string }> = {
    UN_OCHA: { name: o.unAgOchaName, desc: o.unAgOchaDesc },
    FAO_IPC: { name: o.unAgFaoName, desc: o.unAgFaoDesc },
    WHO: { name: o.unAgWhoName, desc: o.unAgWhoDesc },
    UNHCR: { name: o.unAgUnhcrName, desc: o.unAgUnhcrDesc },
    UNICEF: { name: o.unAgUnicefName, desc: o.unAgUnicefDesc },
    WFP: { name: o.unAgWfpName, desc: o.unAgWfpDesc },
    CIVIL_SOCIETY: { name: o.unAgCivilName, desc: o.unAgCivilDesc },
  };
  return map[code] || map.UN_OCHA;
}

export function getLocalizedHumanitarianClusterMeta(
  code: HumanitarianClusterType,
  lang?: Language,
  isAr?: boolean
) {
  const o = getBundle3cOps(lang, isAr);
  const map: Record<HumanitarianClusterType, { name: string; lead: string }> = {
    FOOD_SECURITY_NUTRITION: { name: o.unClFoodName, lead: o.unClFoodLead },
    HEALTH_EPIDEMIC: { name: o.unClHealthName, lead: o.unClHealthLead },
    WASH_WATER_SANITATION: { name: o.unClWashName, lead: o.unClWashLead },
    SHELTER_NFI: { name: o.unClShelterName, lead: o.unClShelterLead },
    CHILD_PROTECTION_EDUCATION: { name: o.unClChildName, lead: o.unClChildLead },
    EARLY_RECOVERY_LIVELIHOODS: { name: o.unClRecoveryName, lead: o.unClRecoveryLead },
  };
  return map[code];
}
