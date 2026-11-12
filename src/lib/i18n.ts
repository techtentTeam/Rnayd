import { Language, CategoryType, LifecycleStage } from '../types';
import { rawTranslations } from './i18n/locales';
import { TranslationSchema } from './i18n/types';

export * from './i18n/types';
export { rawTranslations } from './i18n/locales';

/**
 * Sovereign i18n Reference Facade (Protocol 16 & 43)
 * Decomposed into modular locale dictionaries adhering to Single Responsibility Principle.
 * Purged of dead keys and redundant logic.
 */

// Sovereign Transparent Proxy for all 15 global locales (Protocol 18 & 55)
// Intercepts missing locales and keys, logging forensic audit traces in non-production
export const translations: Record<Language, TranslationSchema> = new Proxy(rawTranslations, {
  get(target: Record<string, TranslationSchema>, requestedLocale: string) {
    if (requestedLocale in target) {
      const activeDict = target[requestedLocale];
      // Key-level transparent proxy to intercept missing keys forensically
      return new Proxy(activeDict, {
        get(dictTarget: TranslationSchema, key: string) {
          if (key in dictTarget) {
            return dictTarget[key as keyof TranslationSchema];
          }
          if (process.env.NODE_ENV !== 'production') {
            console.warn(`[SOVEREIGN-I18N-MISSING-KEY] Key "${key}" missing in locale "${requestedLocale}". Fallback triggered.`);
          }
          const enDict = target.en;
          const arDict = target.ar;
          return (enDict && (enDict as any)[key]) || (arDict && (arDict as any)[key]) || key;
        },
      });
    }

    if (process.env.NODE_ENV !== 'production') {
      console.warn(`[SOVEREIGN-I18N-UNREGISTERED-LOCALE] Requested locale "${requestedLocale}" not found in registered locales. Fallback to English/Arabic.`);
    }
    return target.en || target.ar;
  },
}) as Record<Language, TranslationSchema>;

export function isRTL(lang: Language): boolean {
  return lang === 'ar' || lang === 'fa' || lang === 'ur';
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
  const langDict = translations[lang] || translations.ar;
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
  const langDict = translations[lang] || translations.ar;
  return (key && langDict[key]) || stage;
}

/**
 * Normalizes and translates dynamic audience counts (e.g., '128K مشترك', '95K متابع', '340K followers')
 * via the central dictionary for seamless multi-lingual rendering across all 15 locales.
 */
export function formatAudienceCount(rawText: string | undefined, lang: Language): string {
  if (!rawText) return '';
  const langDict = translations[lang] || translations.ar;

  // Extract number and magnitude (e.g. 128K, 340K, 95K)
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
