import type {
  AdopterStageId,
  Language,
  SovereignCertificate,
  SovereignVaultRecord,
} from '../../../../types';
import type { SupporterProfileData } from '../../../../components/SupporterPortal/supporterMockData';
import type { Bundle3bSupporterSchema } from './supporterTypes';
import { formatI18nTemplate, resolveUiLang } from '../bundle3a/domainGeoLabels';
import { getTimeLocaleForLang } from '../bundle3a/headerNavLabels';
import { getLocalizedPlatformLabel } from '../../publisher';
import { BUNDLE_3B_SUPPORTER_AR } from './supporter/ar';
import { BUNDLE_3B_SUPPORTER_EN } from './supporter/en';
import { BUNDLE_3B_SUPPORTER_FA } from './supporter/fa';
import { BUNDLE_3B_SUPPORTER_UR } from './supporter/ur';
import { BUNDLE_3B_SUPPORTER_FR } from './supporter/fr';
import { BUNDLE_3B_SUPPORTER_ES } from './supporter/es';
import { BUNDLE_3B_SUPPORTER_DE } from './supporter/de';
import { BUNDLE_3B_SUPPORTER_TR } from './supporter/tr';
import { BUNDLE_3B_SUPPORTER_ID } from './supporter/id';
import { BUNDLE_3B_SUPPORTER_RU } from './supporter/ru';
import { BUNDLE_3B_SUPPORTER_JA } from './supporter/ja';
import { BUNDLE_3B_SUPPORTER_ZH } from './supporter/zh';
import { BUNDLE_3B_SUPPORTER_PT } from './supporter/pt';
import { BUNDLE_3B_SUPPORTER_HI } from './supporter/hi';
import { BUNDLE_3B_SUPPORTER_SW } from './supporter/sw';

export const BUNDLE_3B_SUPPORTER_LOCALES: Record<Language, Bundle3bSupporterSchema> = {
  ar: BUNDLE_3B_SUPPORTER_AR,
  en: BUNDLE_3B_SUPPORTER_EN,
  fa: BUNDLE_3B_SUPPORTER_FA,
  ur: BUNDLE_3B_SUPPORTER_UR,
  fr: BUNDLE_3B_SUPPORTER_FR,
  es: BUNDLE_3B_SUPPORTER_ES,
  de: BUNDLE_3B_SUPPORTER_DE,
  tr: BUNDLE_3B_SUPPORTER_TR,
  id: BUNDLE_3B_SUPPORTER_ID,
  ru: BUNDLE_3B_SUPPORTER_RU,
  ja: BUNDLE_3B_SUPPORTER_JA,
  zh: BUNDLE_3B_SUPPORTER_ZH,
  pt: BUNDLE_3B_SUPPORTER_PT,
  hi: BUNDLE_3B_SUPPORTER_HI,
  sw: BUNDLE_3B_SUPPORTER_SW,
};

export function resolveLangArg(langOrIsAr?: Language | boolean): Language {
  if (typeof langOrIsAr === 'string') return resolveUiLang(langOrIsAr);
  if (typeof langOrIsAr === 'boolean') return resolveUiLang(undefined, langOrIsAr);
  return 'ar';
}

export function getBundle3bSupporter(lang?: Language, isAr?: boolean): Bundle3bSupporterSchema {
  const resolved = resolveUiLang(lang, isAr);
  return BUNDLE_3B_SUPPORTER_LOCALES[resolved] || BUNDLE_3B_SUPPORTER_EN;
}

export function getLocalizedInitialSupporterProfile(
  langOrIsAr: Language | boolean = 'ar'
): SupporterProfileData {
  const s = getBundle3bSupporter(resolveLangArg(langOrIsAr));
  return {
    id: 'sp-001',
    name: s.mkName,
    email: 'salman.alkuwari@sovereign-humanitarian.org',
    titleRole: s.mkRole,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400',
    verifiedTier: s.mkTier,
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    statement: s.mkStatement,
    referenceLink: 'https://t.me/humanitarian_support_official',
    sponsoredPublisherIds: ['pub-001', 'pub-002', 'pub-004'],
    mainRegion: s.mkMainRegion,
    targetTerritory: s.mkTargetTerritory,
    country: s.mkCountry,
    supporterCategory: s.mkSupporterCategory,
    publicChannelName: s.mkPublicChannel,
    platform: 'YouTube',
    contentCategory: s.mkContentCategory,
    introVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  };
}

export function getLocalizedSupporterCertificates(
  langOrIsAr: Language | boolean = 'ar'
): SovereignCertificate[] {
  const s = getBundle3bSupporter(resolveLangArg(langOrIsAr));
  return [
    {
      id: 'cert-01',
      certificateNo: 'NA-CERT-2026-9901',
      title: s.mkCert1Title,
      issueDate: '2026-08-01',
      issuer: s.mkCert1Issuer,
      status: 'verified',
      category: s.mkCert1Category,
      hashSignature: '0x88f4a92b99c83',
    },
    {
      id: 'cert-02',
      certificateNo: 'NA-CERT-2026-8842',
      title: s.mkCert2Title,
      issueDate: '2026-08-03',
      issuer: s.mkCert2Issuer,
      status: 'active',
      category: s.mkCert2Category,
      hashSignature: '0x77e1c43d12b01',
    },
  ];
}

export function getLocalizedSupporterVaultRecords(
  langOrIsAr: Language | boolean,
  isGhostMode: boolean
): SovereignVaultRecord[] {
  const s = getBundle3bSupporter(resolveLangArg(langOrIsAr));
  return [
    {
      id: 'vrec-01',
      recordNo: 'REC-8801',
      type: s.mkRec1Type,
      targetChannel: s.mkRec1Channel,
      impactMetrics: s.mkRec1Impact,
      timestamp: '2026-08-04 18:30',
      ghostShielded: isGhostMode,
      watermarkSeal: 'SEAL-0x9911A',
    },
    {
      id: 'vrec-02',
      recordNo: 'REC-8802',
      type: s.mkRec2Type,
      targetChannel: s.mkRec2Channel,
      impactMetrics: s.mkRec2Impact,
      timestamp: '2026-08-03 14:15',
      ghostShielded: isGhostMode,
      watermarkSeal: 'SEAL-0x7722B',
    },
  ];
}

export function formatTimelineShortDate(ts: number, lang: Language): string {
  return new Date(ts).toLocaleDateString(getTimeLocaleForLang(lang), {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimelineGroupDate(ts: number | undefined, lang: Language, fallback: string): string {
  if (!ts) return fallback;
  return new Date(ts).toLocaleDateString(getTimeLocaleForLang(lang), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatTimelineRelativeTime(
  ts: number,
  lang: Language,
  s: Bundle3bSupporterSchema
): string {
  const diffMins = Math.floor((Date.now() - ts) / 60000);
  if (diffMins < 1) return s.tlJustNow;
  if (diffMins < 60) return formatI18nTemplate(s.tlMinsAgoTpl, { mins: diffMins });
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return formatI18nTemplate(s.tlHoursAgoTpl, { hours: diffHours });
  return formatTimelineShortDate(ts, lang);
}

export function formatTimelineDateTime(ts: number, lang: Language): string {
  return new Date(ts).toLocaleString(getTimeLocaleForLang(lang), {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export interface AdopterStageMetaItem {
  id: AdopterStageId;
  label: string;
  shortLabel: string;
  activeColorClass: string;
  badgeColorClass: string;
}

export function getAdopterStageMeta(s: Bundle3bSupporterSchema): AdopterStageMetaItem[] {
  return [
    {
      id: 'overview',
      label: s.railOverviewLabel,
      shortLabel: s.railOverviewShort,
      activeColorClass: 'border-emerald-300 dark:border-emerald-500/60 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shadow-emerald-500/10',
      badgeColorClass: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40',
    },
    {
      id: 'guidance',
      label: s.railGuidanceLabel,
      shortLabel: s.railGuidanceShort,
      activeColorClass: 'border-amber-300 dark:border-amber-500/60 bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 shadow-amber-500/10',
      badgeColorClass: 'bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40',
    },
    {
      id: 'my_media',
      label: s.railMediaLabel,
      shortLabel: s.railMediaShort,
      activeColorClass: 'border-purple-300 dark:border-purple-500/60 bg-purple-50 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 shadow-purple-500/10',
      badgeColorClass: 'bg-purple-50 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-500/40',
    },
    {
      id: 'explore',
      label: s.railExploreLabel,
      shortLabel: s.railExploreShort,
      activeColorClass: 'border-teal-300 dark:border-teal-500/60 bg-teal-50 dark:bg-teal-500/20 text-teal-800 dark:text-teal-300 shadow-teal-500/10',
      badgeColorClass: 'bg-teal-50 dark:bg-teal-500/20 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-500/40',
    },
    {
      id: 'calculator',
      label: s.railCalcLabel,
      shortLabel: s.railCalcShort,
      activeColorClass: 'border-emerald-300 dark:border-emerald-500/60 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shadow-emerald-500/10',
      badgeColorClass: 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/40',
    },
    {
      id: 'radar',
      label: s.railRadarLabel,
      shortLabel: s.railRadarShort,
      activeColorClass: 'border-cyan-300 dark:border-cyan-500/60 bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 shadow-cyan-500/10',
      badgeColorClass: 'bg-cyan-50 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-500/40',
    },
    {
      id: 'vault',
      label: s.railVaultLabel,
      shortLabel: s.railVaultShort,
      activeColorClass: 'border-amber-300 dark:border-amber-500/60 bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 shadow-amber-500/10',
      badgeColorClass: 'bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40',
    },
  ];
}

export function getSupporterMediaSelectOptions(lang: Language, s: Bundle3bSupporterSchema) {
  const platformIds = ['YouTube', 'TikTok', 'X', 'Telegram', 'Instagram', 'Facebook'] as const;
  return {
    platforms: platformIds.map((p) => ({
      value: p,
      label: p === 'X' ? `𝕏 ${getLocalizedPlatformLabel(p, lang)}` : getLocalizedPlatformLabel(p, lang),
    })),
    contentCategories: [
      { value: 'محتوى إنساني وإغاثي', label: s.mdCatHumanitarian },
      { value: 'صحفي ميداني', label: s.mdCatFieldReporting },
      { value: 'تفاعلي وتوعوي', label: s.mdCatInteractive },
      { value: 'ثقافي ومجتمعي', label: s.mdCatCultural },
    ],
    regions: [
      { value: 'الشرق الأوسط', label: s.mdRegMiddleEast },
      { value: 'شمال إفريقيا', label: s.mdRegNorthAfrica },
      { value: 'جنوب شرق آسيا', label: s.mdRegSouthEastAsia },
      { value: 'أوروبا', label: s.mdRegEurope },
      { value: 'أمريكا الشمالية', label: s.mdRegNorthAmerica },
      { value: 'إقليم مفتوح', label: s.mdRegGlobalOpen },
    ],
    territories: [
      { value: 'قطاع غزة والقدس الشريف', label: s.mdTerrGaza },
      { value: 'الضفة الغربية', label: s.mdTerrWestBank },
      { value: 'السودان', label: s.mdTerrSudan },
      { value: 'اليمن', label: s.mdTerrYemen },
      { value: 'نطاق ميداني مفتوح', label: s.mdTerrOpen },
    ],
  };
}

export function getClassifierOptions(lang: Language, s: Bundle3bSupporterSchema) {
  const platformIds = ['YouTube', 'TikTok', 'X', 'Telegram', 'Instagram', 'Facebook'] as const;
  const emojis: Record<string, string> = {
    YouTube: '▶️',
    TikTok: '🎵',
    X: '𝕏',
    Telegram: '✈️',
    Instagram: '📸',
    Facebook: '📘',
  };
  return {
    supporterCategories: [
      { value: 'شخصية عامة', label: s.clCatPublicFigure },
      { value: 'سفير إنساني', label: s.clCatAmbassador },
      { value: 'كفيل مؤسسي', label: s.clCatInstitutional },
      { value: 'إعلامي وصحفي', label: s.clCatMediaPro },
      { value: 'داعم محتوى', label: s.clCatContentSupporter },
      { value: 'داعم فردي', label: s.clCatIndividual },
    ],
    contentCategories: [
      { value: 'إنساني وإغاثي', label: s.clDomHumanitarian },
      { value: 'إعلام وصحافة', label: s.clDomMedia },
      { value: 'معرفي وتعليمي', label: s.clDomEducational },
      { value: 'فني وثقافي', label: s.clDomArts },
      { value: 'تقني وميداني', label: s.clDomTech },
    ],
    platforms: platformIds.map((p) => ({
      value: p,
      label: `${emojis[p]} ${getLocalizedPlatformLabel(p, lang)}`,
    })),
  };
}
