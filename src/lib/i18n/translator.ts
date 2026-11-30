import { Language, CategoryType, LifecycleStage, RescuedStory } from '../../types';
import { rawTranslations } from './locales';
import { TranslationSchema } from './types';

/**
 * All 15 supported platform locales (SSOT)
 */
export const SUPPORTED_LANGUAGES: readonly Language[] = [
  'ar',
  'en',
  'fa',
  'ur',
  'fr',
  'es',
  'de',
  'tr',
  'id',
  'ru',
  'ja',
  'zh',
  'pt',
  'hi',
  'sw',
] as const;

export interface LanguageOption {
  code: Language;
  shortCode: string;
  nativeName: string;
  fullLabel: string;
}

const LANGUAGE_META_MAP: Record<Language, { shortCode: string; nativeName: string }> = {
  ar: { shortCode: 'AR', nativeName: 'العربية' },
  en: { shortCode: 'EN', nativeName: 'English' },
  fa: { shortCode: 'FA', nativeName: 'فارسی' },
  ur: { shortCode: 'UR', nativeName: 'اردو' },
  fr: { shortCode: 'FR', nativeName: 'Français' },
  es: { shortCode: 'ES', nativeName: 'Español' },
  de: { shortCode: 'DE', nativeName: 'Deutsch' },
  tr: { shortCode: 'TR', nativeName: 'Türkçe' },
  id: { shortCode: 'ID', nativeName: 'Bahasa Indonesia' },
  ru: { shortCode: 'RU', nativeName: 'Русский' },
  ja: { shortCode: 'JA', nativeName: '日本語' },
  zh: { shortCode: 'ZH', nativeName: '中文' },
  pt: { shortCode: 'PT', nativeName: 'Português' },
  hi: { shortCode: 'HI', nativeName: 'हिन्दी' },
  sw: { shortCode: 'SW', nativeName: 'Kiswahili' },
};

/**
 * Single Source of Truth language selector options (preserves SUPPORTED_LANGUAGES order).
 */
export const LANGUAGE_OPTIONS: readonly LanguageOption[] = SUPPORTED_LANGUAGES.map((code) => ({
  code,
  shortCode: LANGUAGE_META_MAP[code].shortCode,
  nativeName: LANGUAGE_META_MAP[code].nativeName,
  fullLabel: `${LANGUAGE_META_MAP[code].nativeName} (${LANGUAGE_META_MAP[code].shortCode})`,
}));

/**
 * Sovereign Transparent Proxy for all 15 global locales (Protocol 18 & 55)
 * Intercepts missing locales and keys, logging forensic audit traces in non-production.
 */
export const translations: Record<Language, TranslationSchema> = new Proxy(rawTranslations, {
  get(target: Record<string, TranslationSchema>, requestedLocale: string) {
    if (requestedLocale in target) {
      const activeDict = target[requestedLocale];
      return new Proxy(activeDict, {
        get(dictTarget: TranslationSchema, key: string) {
          if (key in dictTarget) {
            return dictTarget[key as keyof TranslationSchema];
          }
          if (process.env.NODE_ENV !== 'production') {
            console.warn(
              `[SOVEREIGN-I18N-MISSING-KEY] Key "${key}" missing in locale "${requestedLocale}". Fallback triggered.`
            );
          }
          const enDict = target.en;
          const arDict = target.ar;
          return (enDict && (enDict as any)[key]) || (arDict && (arDict as any)[key]) || key;
        },
      });
    }

    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        `[SOVEREIGN-I18N-UNREGISTERED-LOCALE] Requested locale "${requestedLocale}" not found in registered locales. Fallback to English/Arabic.`
      );
    }
    return target.en || target.ar;
  },
}) as Record<Language, TranslationSchema>;

export function isRTL(lang: Language): boolean {
  return lang === 'ar' || lang === 'fa' || lang === 'ur';
}

export function getTranslationDictionary(lang: Language): TranslationSchema {
  return translations[lang] || translations.ar;
}

const CATEGORY_TRANSLATION_MAP: Record<CategoryType, keyof TranslationSchema> = {
  FIELD_REPORTING: 'catFieldReporting',
  RELIEF_AND_MEDICAL: 'catReliefMedical',
  SHELTER_AND_FOOD: 'catShelterFood',
  CIVIL_DEFENSE_RESCUE: 'catCivilRescue',
  YOUTH_AND_RESILIENCE: 'catYouthResilience',
  COMMUNITY_NEWS: 'catCommunityNews',
  CRISIS_ZONE: 'catCrisisZone',
  HUMANITARIAN_AID: 'catHumanitarianAid',
  ECO_INITIATIVE: 'catEcoInitiative',
  INNOVATION_HUB: 'catInnovationHub',
};

export function getCategoryLabel(category: CategoryType, lang: Language): string {
  const key = CATEGORY_TRANSLATION_MAP[category];
  const langDict = getTranslationDictionary(lang);
  return (key && langDict[key]) || category;
}

const LIFECYCLE_TRANSLATION_MAP: Record<LifecycleStage, keyof TranslationSchema> = {
  REGISTRATION: 'stage1',
  VERIFICATION_PENDING: 'stage2',
  ACTIVE_SUPPORT: 'stage3',
  GROWTH: 'stage4',
  DALAL_TRANSITION: 'stage5',
  STABILIZATION: 'stage6',
  RAEDA_SUCCESS: 'stage7',
  GRADUATED: 'stage8',
};

export function getLifecycleLabel(stage: LifecycleStage, lang: Language): string {
  const key = LIFECYCLE_TRANSLATION_MAP[stage];
  const langDict = getTranslationDictionary(lang);
  return (key && langDict[key]) || stage;
}

/**
 * Normalizes and translates dynamic audience counts (e.g., '128K مشترك', '95K متابع', '340K followers')
 * via the central dictionary for seamless multi-lingual rendering across all 15 locales.
 */
export function formatAudienceCount(rawText: string | undefined, lang: Language): string {
  if (!rawText) return '';
  const langDict = getTranslationDictionary(lang);

  const numberMatch = rawText.match(/(\d+(?:\.\d+)?\s*[KkMmBبأ]?)/);
  const numberPart = numberMatch ? numberMatch[1].trim() : '';

  const isFollower = /متابع|follower|seguidor|abonn[eé]|takipçi|دنبال|پیرو/i.test(rawText);
  const isMember = /عضو|member|membre|miembro|mitglieder|üye/i.test(rawText);
  const isViewer = /مشاهد|viewer|spectateur|espectador|zuschauer|izleyici/i.test(rawText);
  const isBeneficiary = /مستفيد|beneficiar|beneficiario/i.test(rawText);
  const isVolunteer = /متطوع|volunteer|bénévole|voluntario|freiwillige/i.test(rawText);

  let suffix = langDict.audienceSubscriberSuffix;
  if (isFollower) {
    suffix = langDict.audienceFollowerSuffix;
  } else if (isMember) {
    suffix = langDict.audienceMemberSuffix;
  } else if (isViewer) {
    suffix = langDict.audienceViewerSuffix;
  } else if (isBeneficiary) {
    suffix = langDict.audienceBeneficiarySuffix;
  } else if (isVolunteer) {
    suffix = langDict.audienceVolunteerSuffix;
  }

  if (!numberPart) {
    return rawText;
  }

  return `${numberPart} ${suffix}`;
}

/**
 * HelpTooltip / Cognitive Question Mark (CQM) i18n Registry & Resolvers
 */
export interface HelpTooltipLabels {
  openTooltip: string;
  closeLabel: string;
  purposeLabel: string;
  controlsLabel: string;
  instructionsLabel: string;
}

export interface HelpTooltipSchemaKeys {
  titleKey: keyof TranslationSchema;
  purposeKey: keyof TranslationSchema;
  controlsKey: keyof TranslationSchema;
  instructionsKey: keyof TranslationSchema;
}

export interface HelpTooltipContent {
  title: string;
  purpose: string;
  controls: string;
  instructions: string;
  labels: HelpTooltipLabels;
  isRtl: boolean;
}

export type HelpTooltipKey =
  | 'geoFilter'
  | 'aiUn'
  | 'hotspots'
  | 'homeHero'
  | 'homeStatChannels'
  | 'homeStatVisits'
  | 'homeStatDalal'
  | 'homeStatRaeda'
  | 'homeSectors'
  | 'homeJasmine'
  | 'homeDalal'
  | 'homeRaeda'
  | 'homeBlogs'
  | 'homeBlog1'
  | 'homeBlog2'
  | 'homeBlog3'
  | 'homeBlog4'
  | 'homeStories'
  | 'homeStoryCard'
  | 'jasmineBanner'
  | 'jasmineFilter'
  | 'jasmineCard'
  | 'jasmineEmpty'
  | 'dalalBanner'
  | 'dalalCard'
  | 'raedaBanner'
  | 'raedaCard'
  | 'analyticsGrowthChart'
  | 'analyticsGrowthHeader'
  | 'mktSearchHub'
  | 'mktResultsBar'
  | 'mktOpportunityCard'
  | 'mktEmptyState'
  | 'analyticsHeader'
  | 'analyticsKpiPublishers'
  | 'analyticsKpiVisits'
  | 'analyticsKpiDalal'
  | 'analyticsKpiRaeda'
  | 'analyticsCatChart'
  | 'analyticsPlatformChart'
  | 'analyticsPredictive'
  | 'analyticsHeatmap'
  | 'impactEmpty'
  | 'impactHeader'
  | 'impactDirect'
  | 'impactPulse'
  | 'pubEntryHeader'
  | 'pubLogin'
  | 'pubSession'
  | 'pubRegister'
  | 'pubLifecycle'
  | 'pubPreview'
  | 'supEntryAuth'
  | 'supHeaderCard'
  | 'supOverviewDeck'
  | 'supJasmineBar'
  | 'supSponsoredGrid'
  | 'supTimeline'
  | 'supGuidance'
  | 'supMediaSchema'
  | 'supExploreFilters'
  | 'supVault'
  | 'supCalculator'
  | 'supRadar'
  | 'supLockedTab'
  | 'covenantHeader'
  | 'covenantArticles'
  | 'covenantForm'
  | 'csRegCard'
  | 'csCockpit'
  | 'csEmptyState'
  | 'errExplorer'
  | 'adminGatekeeper'
  | 'adminControlRoom'
  | 'adminWeights'
  | 'adminAudit'
  | 'adminEncryption'
  | 'adminVerification'
  | 'adminPublishersDir'
  | 'adminSupervisorLinks'
  | 'adminReports'
  | 'adminSweeper'
  | 'adminExtensions'
  | 'adminTaxCreator'
  | 'adminTaxHumanitarian'
  | 'unRadarHeader'
  | 'unRadarSearch'
  | 'unRadarAgencies'
  | 'unRadarClusters'
  | 'unRadarCountry'
  | 'unRadarAlertsList'
  | 'unRadarAlertCard'
  | 'unRadarEmpty';

export const HELP_TOOLTIP_KEY_MAP: Record<HelpTooltipKey, HelpTooltipSchemaKeys> = {
  geoFilter: {
    titleKey: 'cqmGeoFilterTitle',
    purposeKey: 'cqmGeoFilterPurpose',
    controlsKey: 'cqmGeoFilterControls',
    instructionsKey: 'cqmGeoFilterInstructions',
  },
  aiUn: {
    titleKey: 'cqmAiUnTitle',
    purposeKey: 'cqmAiUnPurpose',
    controlsKey: 'cqmAiUnControls',
    instructionsKey: 'cqmAiUnInstructions',
  },
  hotspots: {
    titleKey: 'cqmHotspotsTitle',
    purposeKey: 'cqmHotspotsPurpose',
    controlsKey: 'cqmHotspotsControls',
    instructionsKey: 'cqmHotspotsInstructions',
  },
  homeHero: {
    titleKey: 'cqmHomeHeroTitle',
    purposeKey: 'cqmHomeHeroPurpose',
    controlsKey: 'cqmHomeHeroControls',
    instructionsKey: 'cqmHomeHeroInstructions',
  },
  homeStatChannels: {
    titleKey: 'cqmHomeStatChannelsTitle',
    purposeKey: 'cqmHomeStatChannelsPurpose',
    controlsKey: 'cqmHomeStatChannelsControls',
    instructionsKey: 'cqmHomeStatChannelsInstructions',
  },
  homeStatVisits: {
    titleKey: 'cqmHomeStatVisitsTitle',
    purposeKey: 'cqmHomeStatVisitsPurpose',
    controlsKey: 'cqmHomeStatVisitsControls',
    instructionsKey: 'cqmHomeStatVisitsInstructions',
  },
  homeStatDalal: {
    titleKey: 'cqmHomeStatDalalTitle',
    purposeKey: 'cqmHomeStatDalalPurpose',
    controlsKey: 'cqmHomeStatDalalControls',
    instructionsKey: 'cqmHomeStatDalalInstructions',
  },
  homeStatRaeda: {
    titleKey: 'cqmHomeStatRaedaTitle',
    purposeKey: 'cqmHomeStatRaedaPurpose',
    controlsKey: 'cqmHomeStatRaedaControls',
    instructionsKey: 'cqmHomeStatRaedaInstructions',
  },
  homeSectors: {
    titleKey: 'cqmHomeSectorsTitle',
    purposeKey: 'cqmHomeSectorsPurpose',
    controlsKey: 'cqmHomeSectorsControls',
    instructionsKey: 'cqmHomeSectorsInstructions',
  },
  homeJasmine: {
    titleKey: 'cqmHomeJasmineTitle',
    purposeKey: 'cqmHomeJasminePurpose',
    controlsKey: 'cqmHomeJasmineControls',
    instructionsKey: 'cqmHomeJasmineInstructions',
  },
  homeDalal: {
    titleKey: 'cqmHomeDalalTitle',
    purposeKey: 'cqmHomeDalalPurpose',
    controlsKey: 'cqmHomeDalalControls',
    instructionsKey: 'cqmHomeDalalInstructions',
  },
  homeRaeda: {
    titleKey: 'cqmHomeRaedaTitle',
    purposeKey: 'cqmHomeRaedaPurpose',
    controlsKey: 'cqmHomeRaedaControls',
    instructionsKey: 'cqmHomeRaedaInstructions',
  },
  homeBlogs: {
    titleKey: 'cqmHomeBlogsTitle',
    purposeKey: 'cqmHomeBlogsPurpose',
    controlsKey: 'cqmHomeBlogsControls',
    instructionsKey: 'cqmHomeBlogsInstructions',
  },
  homeBlog1: {
    titleKey: 'cqmHomeBlog1Title',
    purposeKey: 'cqmHomeBlog1Purpose',
    controlsKey: 'cqmHomeBlog1Controls',
    instructionsKey: 'cqmHomeBlog1Instructions',
  },
  homeBlog2: {
    titleKey: 'cqmHomeBlog2Title',
    purposeKey: 'cqmHomeBlog2Purpose',
    controlsKey: 'cqmHomeBlog2Controls',
    instructionsKey: 'cqmHomeBlog2Instructions',
  },
  homeBlog3: {
    titleKey: 'cqmHomeBlog3Title',
    purposeKey: 'cqmHomeBlog3Purpose',
    controlsKey: 'cqmHomeBlog3Controls',
    instructionsKey: 'cqmHomeBlog3Instructions',
  },
  homeBlog4: {
    titleKey: 'cqmHomeBlog4Title',
    purposeKey: 'cqmHomeBlog4Purpose',
    controlsKey: 'cqmHomeBlog4Controls',
    instructionsKey: 'cqmHomeBlog4Instructions',
  },
  homeStories: {
    titleKey: 'cqmHomeStoriesTitle',
    purposeKey: 'cqmHomeStoriesPurpose',
    controlsKey: 'cqmHomeStoriesControls',
    instructionsKey: 'cqmHomeStoriesInstructions',
  },
  homeStoryCard: {
    titleKey: 'cqmHomeStoryCardTitle',
    purposeKey: 'cqmHomeStoryCardPurpose',
    controlsKey: 'cqmHomeStoryCardControls',
    instructionsKey: 'cqmHomeStoryCardInstructions',
  },
  jasmineBanner: {
    titleKey: 'cqmJasmineBannerTitle',
    purposeKey: 'cqmJasmineBannerPurpose',
    controlsKey: 'cqmJasmineBannerControls',
    instructionsKey: 'cqmJasmineBannerInstructions',
  },
  jasmineFilter: {
    titleKey: 'cqmJasmineFilterTitle',
    purposeKey: 'cqmJasmineFilterPurpose',
    controlsKey: 'cqmJasmineFilterControls',
    instructionsKey: 'cqmJasmineFilterInstructions',
  },
  jasmineCard: {
    titleKey: 'cqmJasmineCardTitle',
    purposeKey: 'cqmJasmineCardPurpose',
    controlsKey: 'cqmJasmineCardControls',
    instructionsKey: 'cqmJasmineCardInstructions',
  },
  jasmineEmpty: {
    titleKey: 'cqmJasmineEmptyTitle',
    purposeKey: 'cqmJasmineEmptyPurpose',
    controlsKey: 'cqmJasmineEmptyControls',
    instructionsKey: 'cqmJasmineEmptyInstructions',
  },
  dalalBanner: {
    titleKey: 'cqmDalalBannerTitle',
    purposeKey: 'cqmDalalBannerPurpose',
    controlsKey: 'cqmDalalBannerControls',
    instructionsKey: 'cqmDalalBannerInstructions',
  },
  dalalCard: {
    titleKey: 'cqmDalalCardTitle',
    purposeKey: 'cqmDalalCardPurpose',
    controlsKey: 'cqmDalalCardControls',
    instructionsKey: 'cqmDalalCardInstructions',
  },
  raedaBanner: {
    titleKey: 'cqmRaedaBannerTitle',
    purposeKey: 'cqmRaedaBannerPurpose',
    controlsKey: 'cqmRaedaBannerControls',
    instructionsKey: 'cqmRaedaBannerInstructions',
  },
  raedaCard: {
    titleKey: 'cqmRaedaCardTitle',
    purposeKey: 'cqmRaedaCardPurpose',
    controlsKey: 'cqmRaedaCardControls',
    instructionsKey: 'cqmRaedaCardInstructions',
  },
  analyticsGrowthChart: {
    titleKey: 'cqmAnalyticsGrowthChartTitle',
    purposeKey: 'cqmAnalyticsGrowthChartPurpose',
    controlsKey: 'cqmAnalyticsGrowthChartControls',
    instructionsKey: 'cqmAnalyticsGrowthChartInstructions',
  },
  analyticsGrowthHeader: {
    titleKey: 'cqmAnalyticsGrowthHeaderTitle',
    purposeKey: 'cqmAnalyticsGrowthHeaderPurpose',
    controlsKey: 'cqmAnalyticsGrowthHeaderControls',
    instructionsKey: 'cqmAnalyticsGrowthHeaderInstructions',
  },
  mktSearchHub: {
    titleKey: 'cqmMktSearchHubTitle',
    purposeKey: 'cqmMktSearchHubPurpose',
    controlsKey: 'cqmMktSearchHubControls',
    instructionsKey: 'cqmMktSearchHubInstructions',
  },
  mktResultsBar: {
    titleKey: 'cqmMktResultsBarTitle',
    purposeKey: 'cqmMktResultsBarPurpose',
    controlsKey: 'cqmMktResultsBarControls',
    instructionsKey: 'cqmMktResultsBarInstructions',
  },
  mktOpportunityCard: {
    titleKey: 'cqmMktOpportunityCardTitle',
    purposeKey: 'cqmMktOpportunityCardPurpose',
    controlsKey: 'cqmMktOpportunityCardControls',
    instructionsKey: 'cqmMktOpportunityCardInstructions',
  },
  mktEmptyState: {
    titleKey: 'cqmMktEmptyStateTitle',
    purposeKey: 'cqmMktEmptyStatePurpose',
    controlsKey: 'cqmMktEmptyStateControls',
    instructionsKey: 'cqmMktEmptyStateInstructions',
  },
  analyticsHeader: {
    titleKey: 'cqmAnalyticsHeaderTitle',
    purposeKey: 'cqmAnalyticsHeaderPurpose',
    controlsKey: 'cqmAnalyticsHeaderControls',
    instructionsKey: 'cqmAnalyticsHeaderInstructions',
  },
  analyticsKpiPublishers: {
    titleKey: 'cqmAnalyticsKpiPublishersTitle',
    purposeKey: 'cqmAnalyticsKpiPublishersPurpose',
    controlsKey: 'cqmAnalyticsKpiPublishersControls',
    instructionsKey: 'cqmAnalyticsKpiPublishersInstructions',
  },
  analyticsKpiVisits: {
    titleKey: 'cqmAnalyticsKpiVisitsTitle',
    purposeKey: 'cqmAnalyticsKpiVisitsPurpose',
    controlsKey: 'cqmAnalyticsKpiVisitsControls',
    instructionsKey: 'cqmAnalyticsKpiVisitsInstructions',
  },
  analyticsKpiDalal: {
    titleKey: 'cqmAnalyticsKpiDalalTitle',
    purposeKey: 'cqmAnalyticsKpiDalalPurpose',
    controlsKey: 'cqmAnalyticsKpiDalalControls',
    instructionsKey: 'cqmAnalyticsKpiDalalInstructions',
  },
  analyticsKpiRaeda: {
    titleKey: 'cqmAnalyticsKpiRaedaTitle',
    purposeKey: 'cqmAnalyticsKpiRaedaPurpose',
    controlsKey: 'cqmAnalyticsKpiRaedaControls',
    instructionsKey: 'cqmAnalyticsKpiRaedaInstructions',
  },
  analyticsCatChart: {
    titleKey: 'cqmAnalyticsCatChartTitle',
    purposeKey: 'cqmAnalyticsCatChartPurpose',
    controlsKey: 'cqmAnalyticsCatChartControls',
    instructionsKey: 'cqmAnalyticsCatChartInstructions',
  },
  analyticsPlatformChart: {
    titleKey: 'cqmAnalyticsPlatformChartTitle',
    purposeKey: 'cqmAnalyticsPlatformChartPurpose',
    controlsKey: 'cqmAnalyticsPlatformChartControls',
    instructionsKey: 'cqmAnalyticsPlatformChartInstructions',
  },
  analyticsPredictive: {
    titleKey: 'cqmAnalyticsPredictiveTitle',
    purposeKey: 'cqmAnalyticsPredictivePurpose',
    controlsKey: 'cqmAnalyticsPredictiveControls',
    instructionsKey: 'cqmAnalyticsPredictiveInstructions',
  },
  analyticsHeatmap: {
    titleKey: 'cqmAnalyticsHeatmapTitle',
    purposeKey: 'cqmAnalyticsHeatmapPurpose',
    controlsKey: 'cqmAnalyticsHeatmapControls',
    instructionsKey: 'cqmAnalyticsHeatmapInstructions',
  },
  impactEmpty: {
    titleKey: 'cqmImpactEmptyTitle',
    purposeKey: 'cqmImpactEmptyPurpose',
    controlsKey: 'cqmImpactEmptyControls',
    instructionsKey: 'cqmImpactEmptyInstructions',
  },
  impactHeader: {
    titleKey: 'cqmImpactHeaderTitle',
    purposeKey: 'cqmImpactHeaderPurpose',
    controlsKey: 'cqmImpactHeaderControls',
    instructionsKey: 'cqmImpactHeaderInstructions',
  },
  impactDirect: {
    titleKey: 'cqmImpactDirectTitle',
    purposeKey: 'cqmImpactDirectPurpose',
    controlsKey: 'cqmImpactDirectControls',
    instructionsKey: 'cqmImpactDirectInstructions',
  },
  impactPulse: {
    titleKey: 'cqmImpactPulseTitle',
    purposeKey: 'cqmImpactPulsePurpose',
    controlsKey: 'cqmImpactPulseControls',
    instructionsKey: 'cqmImpactPulseInstructions',
  },
  pubEntryHeader: {
    titleKey: 'cqmPubEntryHeaderTitle',
    purposeKey: 'cqmPubEntryHeaderPurpose',
    controlsKey: 'cqmPubEntryHeaderControls',
    instructionsKey: 'cqmPubEntryHeaderInstructions',
  },
  pubLogin: {
    titleKey: 'cqmPubLoginTitle',
    purposeKey: 'cqmPubLoginPurpose',
    controlsKey: 'cqmPubLoginControls',
    instructionsKey: 'cqmPubLoginInstructions',
  },
  pubSession: {
    titleKey: 'cqmPubSessionTitle',
    purposeKey: 'cqmPubSessionPurpose',
    controlsKey: 'cqmPubSessionControls',
    instructionsKey: 'cqmPubSessionInstructions',
  },
  pubRegister: {
    titleKey: 'cqmPubRegisterTitle',
    purposeKey: 'cqmPubRegisterPurpose',
    controlsKey: 'cqmPubRegisterControls',
    instructionsKey: 'cqmPubRegisterInstructions',
  },
  pubLifecycle: {
    titleKey: 'cqmPubLifecycleTitle',
    purposeKey: 'cqmPubLifecyclePurpose',
    controlsKey: 'cqmPubLifecycleControls',
    instructionsKey: 'cqmPubLifecycleInstructions',
  },
  pubPreview: {
    titleKey: 'cqmPubPreviewTitle',
    purposeKey: 'cqmPubPreviewPurpose',
    controlsKey: 'cqmPubPreviewControls',
    instructionsKey: 'cqmPubPreviewInstructions',
  },
  supEntryAuth: {
    titleKey: 'cqmSupEntryAuthTitle',
    purposeKey: 'cqmSupEntryAuthPurpose',
    controlsKey: 'cqmSupEntryAuthControls',
    instructionsKey: 'cqmSupEntryAuthInstructions',
  },
  supHeaderCard: {
    titleKey: 'cqmSupHeaderCardTitle',
    purposeKey: 'cqmSupHeaderCardPurpose',
    controlsKey: 'cqmSupHeaderCardControls',
    instructionsKey: 'cqmSupHeaderCardInstructions',
  },
  supOverviewDeck: {
    titleKey: 'cqmSupOverviewDeckTitle',
    purposeKey: 'cqmSupOverviewDeckPurpose',
    controlsKey: 'cqmSupOverviewDeckControls',
    instructionsKey: 'cqmSupOverviewDeckInstructions',
  },
  supJasmineBar: {
    titleKey: 'cqmSupJasmineBarTitle',
    purposeKey: 'cqmSupJasmineBarPurpose',
    controlsKey: 'cqmSupJasmineBarControls',
    instructionsKey: 'cqmSupJasmineBarInstructions',
  },
  supSponsoredGrid: {
    titleKey: 'cqmSupSponsoredGridTitle',
    purposeKey: 'cqmSupSponsoredGridPurpose',
    controlsKey: 'cqmSupSponsoredGridControls',
    instructionsKey: 'cqmSupSponsoredGridInstructions',
  },
  supTimeline: {
    titleKey: 'cqmSupTimelineTitle',
    purposeKey: 'cqmSupTimelinePurpose',
    controlsKey: 'cqmSupTimelineControls',
    instructionsKey: 'cqmSupTimelineInstructions',
  },
  supGuidance: {
    titleKey: 'cqmSupGuidanceTitle',
    purposeKey: 'cqmSupGuidancePurpose',
    controlsKey: 'cqmSupGuidanceControls',
    instructionsKey: 'cqmSupGuidanceInstructions',
  },
  supMediaSchema: {
    titleKey: 'cqmSupMediaSchemaTitle',
    purposeKey: 'cqmSupMediaSchemaPurpose',
    controlsKey: 'cqmSupMediaSchemaControls',
    instructionsKey: 'cqmSupMediaSchemaInstructions',
  },
  supExploreFilters: {
    titleKey: 'cqmSupExploreFiltersTitle',
    purposeKey: 'cqmSupExploreFiltersPurpose',
    controlsKey: 'cqmSupExploreFiltersControls',
    instructionsKey: 'cqmSupExploreFiltersInstructions',
  },
  supVault: {
    titleKey: 'cqmSupVaultTitle',
    purposeKey: 'cqmSupVaultPurpose',
    controlsKey: 'cqmSupVaultControls',
    instructionsKey: 'cqmSupVaultInstructions',
  },
  supCalculator: {
    titleKey: 'cqmSupCalculatorTitle',
    purposeKey: 'cqmSupCalculatorPurpose',
    controlsKey: 'cqmSupCalculatorControls',
    instructionsKey: 'cqmSupCalculatorInstructions',
  },
  supRadar: {
    titleKey: 'cqmSupRadarTitle',
    purposeKey: 'cqmSupRadarPurpose',
    controlsKey: 'cqmSupRadarControls',
    instructionsKey: 'cqmSupRadarInstructions',
  },
  supLockedTab: {
    titleKey: 'cqmSupLockedTabTitle',
    purposeKey: 'cqmSupLockedTabPurpose',
    controlsKey: 'cqmSupLockedTabControls',
    instructionsKey: 'cqmSupLockedTabInstructions',
  },
  covenantHeader: {
    titleKey: 'cqmCovenantHeaderTitle',
    purposeKey: 'cqmCovenantHeaderPurpose',
    controlsKey: 'cqmCovenantHeaderControls',
    instructionsKey: 'cqmCovenantHeaderInstructions',
  },
  covenantArticles: {
    titleKey: 'cqmCovenantArticlesTitle',
    purposeKey: 'cqmCovenantArticlesPurpose',
    controlsKey: 'cqmCovenantArticlesControls',
    instructionsKey: 'cqmCovenantArticlesInstructions',
  },
  covenantForm: {
    titleKey: 'cqmCovenantFormTitle',
    purposeKey: 'cqmCovenantFormPurpose',
    controlsKey: 'cqmCovenantFormControls',
    instructionsKey: 'cqmCovenantFormInstructions',
  },
  csRegCard: {
    titleKey: 'cqmCsRegCardTitle',
    purposeKey: 'cqmCsRegCardPurpose',
    controlsKey: 'cqmCsRegCardControls',
    instructionsKey: 'cqmCsRegCardInstructions',
  },
  csCockpit: {
    titleKey: 'cqmCsCockpitTitle',
    purposeKey: 'cqmCsCockpitPurpose',
    controlsKey: 'cqmCsCockpitControls',
    instructionsKey: 'cqmCsCockpitInstructions',
  },
  csEmptyState: {
    titleKey: 'cqmCsEmptyStateTitle',
    purposeKey: 'cqmCsEmptyStatePurpose',
    controlsKey: 'cqmCsEmptyStateControls',
    instructionsKey: 'cqmCsEmptyStateInstructions',
  },
  errExplorer: {
    titleKey: 'cqmErrExplorerTitle',
    purposeKey: 'cqmErrExplorerPurpose',
    controlsKey: 'cqmErrExplorerControls',
    instructionsKey: 'cqmErrExplorerInstructions',
  },
  adminGatekeeper: {
    titleKey: 'cqmAdminGatekeeperTitle',
    purposeKey: 'cqmAdminGatekeeperPurpose',
    controlsKey: 'cqmAdminGatekeeperControls',
    instructionsKey: 'cqmAdminGatekeeperInstructions',
  },
  adminControlRoom: {
    titleKey: 'cqmAdminControlRoomTitle',
    purposeKey: 'cqmAdminControlRoomPurpose',
    controlsKey: 'cqmAdminControlRoomControls',
    instructionsKey: 'cqmAdminControlRoomInstructions',
  },
  adminWeights: {
    titleKey: 'cqmAdminWeightsTitle',
    purposeKey: 'cqmAdminWeightsPurpose',
    controlsKey: 'cqmAdminWeightsControls',
    instructionsKey: 'cqmAdminWeightsInstructions',
  },
  adminAudit: {
    titleKey: 'cqmAdminAuditTitle',
    purposeKey: 'cqmAdminAuditPurpose',
    controlsKey: 'cqmAdminAuditControls',
    instructionsKey: 'cqmAdminAuditInstructions',
  },
  adminEncryption: {
    titleKey: 'cqmAdminEncryptionTitle',
    purposeKey: 'cqmAdminEncryptionPurpose',
    controlsKey: 'cqmAdminEncryptionControls',
    instructionsKey: 'cqmAdminEncryptionInstructions',
  },
  adminVerification: {
    titleKey: 'cqmAdminVerificationTitle',
    purposeKey: 'cqmAdminVerificationPurpose',
    controlsKey: 'cqmAdminVerificationControls',
    instructionsKey: 'cqmAdminVerificationInstructions',
  },
  adminPublishersDir: {
    titleKey: 'cqmAdminPublishersDirTitle',
    purposeKey: 'cqmAdminPublishersDirPurpose',
    controlsKey: 'cqmAdminPublishersDirControls',
    instructionsKey: 'cqmAdminPublishersDirInstructions',
  },
  adminSupervisorLinks: {
    titleKey: 'cqmAdminSupervisorLinksTitle',
    purposeKey: 'cqmAdminSupervisorLinksPurpose',
    controlsKey: 'cqmAdminSupervisorLinksControls',
    instructionsKey: 'cqmAdminSupervisorLinksInstructions',
  },
  adminReports: {
    titleKey: 'cqmAdminReportsTitle',
    purposeKey: 'cqmAdminReportsPurpose',
    controlsKey: 'cqmAdminReportsControls',
    instructionsKey: 'cqmAdminReportsInstructions',
  },
  adminSweeper: {
    titleKey: 'cqmAdminSweeperTitle',
    purposeKey: 'cqmAdminSweeperPurpose',
    controlsKey: 'cqmAdminSweeperControls',
    instructionsKey: 'cqmAdminSweeperInstructions',
  },
  adminExtensions: {
    titleKey: 'cqmAdminExtensionsTitle',
    purposeKey: 'cqmAdminExtensionsPurpose',
    controlsKey: 'cqmAdminExtensionsControls',
    instructionsKey: 'cqmAdminExtensionsInstructions',
  },
  adminTaxCreator: {
    titleKey: 'cqmAdminTaxCreatorTitle',
    purposeKey: 'cqmAdminTaxCreatorPurpose',
    controlsKey: 'cqmAdminTaxCreatorControls',
    instructionsKey: 'cqmAdminTaxCreatorInstructions',
  },
  adminTaxHumanitarian: {
    titleKey: 'cqmAdminTaxHumanitarianTitle',
    purposeKey: 'cqmAdminTaxHumanitarianPurpose',
    controlsKey: 'cqmAdminTaxHumanitarianControls',
    instructionsKey: 'cqmAdminTaxHumanitarianInstructions',
  },
  unRadarHeader: {
    titleKey: 'cqmUnRadarHeaderTitle',
    purposeKey: 'cqmUnRadarHeaderPurpose',
    controlsKey: 'cqmUnRadarHeaderControls',
    instructionsKey: 'cqmUnRadarHeaderInstructions',
  },
  unRadarSearch: {
    titleKey: 'cqmUnRadarSearchTitle',
    purposeKey: 'cqmUnRadarSearchPurpose',
    controlsKey: 'cqmUnRadarSearchControls',
    instructionsKey: 'cqmUnRadarSearchInstructions',
  },
  unRadarAgencies: {
    titleKey: 'cqmUnRadarAgenciesTitle',
    purposeKey: 'cqmUnRadarAgenciesPurpose',
    controlsKey: 'cqmUnRadarAgenciesControls',
    instructionsKey: 'cqmUnRadarAgenciesInstructions',
  },
  unRadarClusters: {
    titleKey: 'cqmUnRadarClustersTitle',
    purposeKey: 'cqmUnRadarClustersPurpose',
    controlsKey: 'cqmUnRadarClustersControls',
    instructionsKey: 'cqmUnRadarClustersInstructions',
  },
  unRadarCountry: {
    titleKey: 'cqmUnRadarCountryTitle',
    purposeKey: 'cqmUnRadarCountryPurpose',
    controlsKey: 'cqmUnRadarCountryControls',
    instructionsKey: 'cqmUnRadarCountryInstructions',
  },
  unRadarAlertsList: {
    titleKey: 'cqmUnRadarAlertsListTitle',
    purposeKey: 'cqmUnRadarAlertsListPurpose',
    controlsKey: 'cqmUnRadarAlertsListControls',
    instructionsKey: 'cqmUnRadarAlertsListInstructions',
  },
  unRadarAlertCard: {
    titleKey: 'cqmUnRadarAlertCardTitle',
    purposeKey: 'cqmUnRadarAlertCardPurpose',
    controlsKey: 'cqmUnRadarAlertCardControls',
    instructionsKey: 'cqmUnRadarAlertCardInstructions',
  },
  unRadarEmpty: {
    titleKey: 'cqmUnRadarEmptyTitle',
    purposeKey: 'cqmUnRadarEmptyPurpose',
    controlsKey: 'cqmUnRadarEmptyControls',
    instructionsKey: 'cqmUnRadarEmptyInstructions',
  },
};

export function getHelpTooltipLabels(lang: Language): HelpTooltipLabels {
  const dict = getTranslationDictionary(lang);
  return {
    openTooltip: dict.cqmOpenHelpTooltip,
    closeLabel: dict.cqmCloseHelp,
    purposeLabel: dict.cqmPurposeLabel,
    controlsLabel: dict.cqmControlsLabel,
    instructionsLabel: dict.cqmInstructionsLabel,
  };
}

export function getHelpTooltipContent(
  helpKey: HelpTooltipKey,
  lang: Language
): HelpTooltipContent {
  const dict = getTranslationDictionary(lang);
  const schemaKeys = HELP_TOOLTIP_KEY_MAP[helpKey];
  const labels = getHelpTooltipLabels(lang);
  const rtl = isRTL(lang);

  if (!schemaKeys) {
    return {
      title: String(helpKey),
      purpose: '',
      controls: '',
      instructions: '',
      labels,
      isRtl: rtl,
    };
  }

  return {
    title: String(dict[schemaKeys.titleKey] ?? ''),
    purpose: String(dict[schemaKeys.purposeKey] ?? ''),
    controls: String(dict[schemaKeys.controlsKey] ?? ''),
    instructions: String(dict[schemaKeys.instructionsKey] ?? ''),
    labels,
    isRtl: rtl,
  };
}

export interface LocalizedRescuedStoryCopy {
  publisherName: string;
  location: string;
  storyTitle: string;
  storyContent: string;
  impactMetric: string;
}

export function getLocalizedRescuedStory(
  story: RescuedStory,
  lang: Language
): LocalizedRescuedStoryCopy {
  const dict = getTranslationDictionary(lang);
  if (story.id === 'story-001') {
    return {
      publisherName: dict.rescuedStory1PublisherName,
      location: dict.rescuedStory1Location,
      storyTitle: dict.rescuedStory1Title,
      storyContent: dict.rescuedStory1Content,
      impactMetric: dict.rescuedStory1ImpactMetric,
    };
  }
  if (story.id === 'story-002') {
    return {
      publisherName: dict.rescuedStory2PublisherName,
      location: dict.rescuedStory2Location,
      storyTitle: dict.rescuedStory2Title,
      storyContent: dict.rescuedStory2Content,
      impactMetric: dict.rescuedStory2ImpactMetric,
    };
  }
  const isAr = lang === 'ar';
  return {
    publisherName: isAr ? story.publisherName : (story.publisherNameEn || story.publisherName),
    location: isAr ? story.location : (story.locationEn || story.location),
    storyTitle: isAr ? story.storyTitle : (story.storyTitleEn || story.storyTitle),
    storyContent: isAr ? story.storyContent : (story.storyContentEn || story.storyContent),
    impactMetric: isAr ? story.impactMetric : (story.impactMetricEn || story.impactMetric),
  };
}
