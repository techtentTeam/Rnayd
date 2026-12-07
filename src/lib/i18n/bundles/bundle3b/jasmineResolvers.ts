import type { Language } from '../../../../types';
import type { Bundle3bJasmineSchema } from './jasmineTypes';
import { resolveUiLang } from '../bundle3a/domainGeoLabels';
import { getLocalizedPlatformLabel } from '../../publisher';
import { BUNDLE_3B_JASMINE_AR } from './jasmine/ar';
import { BUNDLE_3B_JASMINE_EN } from './jasmine/en';
import { BUNDLE_3B_JASMINE_FA } from './jasmine/fa';
import { BUNDLE_3B_JASMINE_UR } from './jasmine/ur';
import { BUNDLE_3B_JASMINE_FR } from './jasmine/fr';
import { BUNDLE_3B_JASMINE_ES } from './jasmine/es';
import { BUNDLE_3B_JASMINE_DE } from './jasmine/de';
import { BUNDLE_3B_JASMINE_TR } from './jasmine/tr';
import { BUNDLE_3B_JASMINE_ID } from './jasmine/id';
import { BUNDLE_3B_JASMINE_RU } from './jasmine/ru';
import { BUNDLE_3B_JASMINE_JA } from './jasmine/ja';
import { BUNDLE_3B_JASMINE_ZH } from './jasmine/zh';
import { BUNDLE_3B_JASMINE_PT } from './jasmine/pt';
import { BUNDLE_3B_JASMINE_HI } from './jasmine/hi';
import { BUNDLE_3B_JASMINE_SW } from './jasmine/sw';

export const BUNDLE_3B_JASMINE_LOCALES: Record<Language, Bundle3bJasmineSchema> = {
  ar: BUNDLE_3B_JASMINE_AR,
  en: BUNDLE_3B_JASMINE_EN,
  fa: BUNDLE_3B_JASMINE_FA,
  ur: BUNDLE_3B_JASMINE_UR,
  fr: BUNDLE_3B_JASMINE_FR,
  es: BUNDLE_3B_JASMINE_ES,
  de: BUNDLE_3B_JASMINE_DE,
  tr: BUNDLE_3B_JASMINE_TR,
  id: BUNDLE_3B_JASMINE_ID,
  ru: BUNDLE_3B_JASMINE_RU,
  ja: BUNDLE_3B_JASMINE_JA,
  zh: BUNDLE_3B_JASMINE_ZH,
  pt: BUNDLE_3B_JASMINE_PT,
  hi: BUNDLE_3B_JASMINE_HI,
  sw: BUNDLE_3B_JASMINE_SW,
};

export function getBundle3bJasmine(lang?: Language, isAr?: boolean): Bundle3bJasmineSchema {
  const resolved = resolveUiLang(lang, isAr);
  return BUNDLE_3B_JASMINE_LOCALES[resolved] || BUNDLE_3B_JASMINE_EN;
}

export function getJasmineCategoryOptions(j: Bundle3bJasmineSchema): { value: string; label: string }[] {
  return [
    { value: 'إنساني وإغاثي', label: j.svCatHumanitarian },
    { value: 'إعلام وصحافة', label: j.svCatMedia },
    { value: 'معرفي وتعليمي', label: j.svCatEducational },
    { value: 'فني وثقافي', label: j.svCatArts },
  ];
}

export function getJasmineSupporterTypeOptions(j: Bundle3bJasmineSchema): { value: string; label: string }[] {
  return [
    { value: 'شخصية عامة', label: j.svTypePublicFigure },
    { value: 'سفير إنساني', label: j.svTypeAmbassador },
    { value: 'كفيل مؤسسي', label: j.svTypeInstitutional },
  ];
}

export function getJasminePlatformOptions(
  lang: Language,
  includeVimeo: boolean = false
): { value: string; label: string }[] {
  const base: { value: 'YouTube' | 'TikTok' | 'X' | 'Telegram' | 'Instagram' | 'Facebook'; emoji: string }[] = [
    { value: 'YouTube', emoji: '▶️' },
    { value: 'TikTok', emoji: '🎵' },
    { value: 'X', emoji: '𝕏' },
    { value: 'Telegram', emoji: '✈️' },
    { value: 'Instagram', emoji: '📸' },
    { value: 'Facebook', emoji: '📘' },
  ];
  const opts: { value: string; label: string }[] = base.map((item) => ({
    value: item.value,
    label: `${item.emoji} ${getLocalizedPlatformLabel(item.value, lang)}`,
  }));
  if (includeVimeo) {
    opts.push({ value: 'Vimeo', label: '🎬 Vimeo' });
  }
  return opts;
}

export function getJasmineGuidanceCategories(j: Bundle3bJasmineSchema): {
  id: 'PROMOTION_SCHEDULE' | 'TECHNICAL_FEEDBACK' | 'GENERAL_RECOMMENDATION' | 'EXTERNAL_LINK_REQUEST';
  fullLabel: string;
  shortLabel: string;
}[] {
  return [
    { id: 'PROMOTION_SCHEDULE', fullLabel: j.gmCatPromoFull, shortLabel: j.gmCatPromoShort },
    { id: 'TECHNICAL_FEEDBACK', fullLabel: j.gmCatTechFull, shortLabel: j.gmCatTechShort },
    { id: 'GENERAL_RECOMMENDATION', fullLabel: j.gmCatGeneralFull, shortLabel: j.gmCatGeneralShort },
    { id: 'EXTERNAL_LINK_REQUEST', fullLabel: j.gmCatExternalFull, shortLabel: j.gmCatExternalShort },
  ];
}

export function getJasmineStepsInfo(
  j: Bundle3bJasmineSchema,
  isStep1Complete: boolean,
  isStep2Complete: boolean,
  isStep3Complete: boolean
) {
  return [
    {
      id: 1 as const,
      title: j.hkStep1Title,
      subtitle: j.hkStep1Subtitle,
      desc: j.hkStep1Desc,
      isComplete: isStep1Complete,
    },
    {
      id: 2 as const,
      title: j.hkStep2Title,
      subtitle: j.hkStep2Subtitle,
      desc: j.hkStep2Desc,
      isComplete: isStep2Complete,
    },
    {
      id: 3 as const,
      title: j.hkStep3Title,
      subtitle: j.hkStep3Subtitle,
      desc: j.hkStep3Desc,
      isComplete: isStep3Complete,
    },
  ];
}
