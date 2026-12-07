import type { Language } from '../../../../types';
import type { SovereignGuidanceProtocol, SupportedOS } from '../../../pwaGuidance';
import type { Bundle3cCoreSchema } from './coreTypes';
import { resolveUiLang } from '../bundle3a/domainGeoLabels';
import { BUNDLE_3C_CORE_AR } from './core/ar';
import { BUNDLE_3C_CORE_EN } from './core/en';
import { BUNDLE_3C_CORE_FA } from './core/fa';
import { BUNDLE_3C_CORE_UR } from './core/ur';
import { BUNDLE_3C_CORE_FR } from './core/fr';
import { BUNDLE_3C_CORE_ES } from './core/es';
import { BUNDLE_3C_CORE_DE } from './core/de';
import { BUNDLE_3C_CORE_TR } from './core/tr';
import { BUNDLE_3C_CORE_ID } from './core/id';
import { BUNDLE_3C_CORE_RU } from './core/ru';
import { BUNDLE_3C_CORE_JA } from './core/ja';
import { BUNDLE_3C_CORE_ZH } from './core/zh';
import { BUNDLE_3C_CORE_PT } from './core/pt';
import { BUNDLE_3C_CORE_HI } from './core/hi';
import { BUNDLE_3C_CORE_SW } from './core/sw';

export const BUNDLE_3C_CORE_LOCALES: Record<Language, Bundle3cCoreSchema> = {
  ar: BUNDLE_3C_CORE_AR,
  en: BUNDLE_3C_CORE_EN,
  fa: BUNDLE_3C_CORE_FA,
  ur: BUNDLE_3C_CORE_UR,
  fr: BUNDLE_3C_CORE_FR,
  es: BUNDLE_3C_CORE_ES,
  de: BUNDLE_3C_CORE_DE,
  tr: BUNDLE_3C_CORE_TR,
  id: BUNDLE_3C_CORE_ID,
  ru: BUNDLE_3C_CORE_RU,
  ja: BUNDLE_3C_CORE_JA,
  zh: BUNDLE_3C_CORE_ZH,
  pt: BUNDLE_3C_CORE_PT,
  hi: BUNDLE_3C_CORE_HI,
  sw: BUNDLE_3C_CORE_SW,
};

export function getBundle3cCore(lang?: Language, isAr?: boolean): Bundle3cCoreSchema {
  const resolved = resolveUiLang(lang, isAr);
  return BUNDLE_3C_CORE_LOCALES[resolved] || BUNDLE_3C_CORE_EN;
}

export interface LocalizedPwaGuidanceItem {
  id: string;
  title: string;
  desc: string;
  tag: string;
  actionRequired: boolean;
}

export function getLocalizedPwaGuidance(
  os: SupportedOS,
  base: SovereignGuidanceProtocol,
  lang?: Language,
  isAr?: boolean
): LocalizedPwaGuidanceItem[] {
  const c = getBundle3cCore(lang, isAr);
  const localizedMap: Record<string, { title: string; desc: string; tag: string }> = {
    'ios-standalone': { title: c.pwaIos1Title, desc: c.pwaIos1Desc, tag: c.pwaIos1Tag },
    'ios-power': { title: c.pwaIos2Title, desc: c.pwaIos2Desc, tag: c.pwaIos2Tag },
    'ios-docked': { title: c.pwaIos3Title, desc: c.pwaIos3Desc, tag: c.pwaIos3Tag },
    'android-install': { title: c.pwaAnd1Title, desc: c.pwaAnd1Desc, tag: c.pwaAnd1Tag },
    'android-battery': { title: c.pwaAnd2Title, desc: c.pwaAnd2Desc, tag: c.pwaAnd2Tag },
    'android-power': { title: c.pwaAnd3Title, desc: c.pwaAnd3Desc, tag: c.pwaAnd3Tag },
    'desktop-install': { title: c.pwaDesk1Title, desc: c.pwaDesk1Desc, tag: c.pwaDesk1Tag },
    'desktop-cache': { title: c.pwaDesk2Title, desc: c.pwaDesk2Desc, tag: c.pwaDesk2Tag },
  };
  return base.instructions.map((item) => {
    const loc = localizedMap[item.id];
    return {
      id: item.id,
      title: loc?.title || (os === 'iOS' ? c.pwaIos1Title : c.pwaDesk1Title),
      desc: loc?.desc || item.descEn,
      tag: loc?.tag || item.tagEn,
      actionRequired: item.actionRequired,
    };
  });
}

export function getLocalizedReportReasons(lang?: Language, isAr?: boolean) {
  const c = getBundle3cCore(lang, isAr);
  return [
    { id: 'LINK_BROKEN', label: c.rmReasonBroken },
    { id: 'MISLEADING_INFO', label: c.rmReasonMisleading },
    { id: 'UNAUTHORIZED_SOLICITATION', label: c.rmReasonSolicitation },
    { id: 'IMPERSONATION', label: c.rmReasonImpersonation },
    { id: 'GOVERNANCE_VIOLATION', label: c.rmReasonGovernance },
  ];
}
