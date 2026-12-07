import { describe, it, expect, vi } from 'vitest';
import {
  translations,
  isRTL,
  getCategoryLabel,
  getLifecycleLabel,
  rawTranslations,
  SUPPORTED_LANGUAGES,
  HELP_TOOLTIP_KEY_MAP,
  HelpTooltipKey,
  getHelpTooltipLabels,
  getHelpTooltipContent,
  getLocalizedRescuedStory,
} from '../i18n';
import { initialRescuedStories } from '../../data/seed/rescuedStoriesData';
import { Language, CategoryType, LifecycleStage } from '../../types';

describe('i18n Sovereign Internationalization Suite', () => {
  describe('Locale Consistency & Completeness', () => {
    it('should have identical key counts and exact key parity across all 15 locales and all CQM HelpTooltip keys', () => {
      const arKeys = Object.keys(rawTranslations.ar).sort();

      expect(SUPPORTED_LANGUAGES.length).toBe(15);
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const dict = rawTranslations[lang];
        const keys = Object.keys(dict).sort();
        expect(keys.length).toBe(arKeys.length);
        expect(keys).toEqual(arKeys);
      });

      const cqmLabelKeys = [
        'cqmOpenHelpTooltip',
        'cqmCloseHelp',
        'cqmPurposeLabel',
        'cqmControlsLabel',
        'cqmInstructionsLabel',
      ] as const;

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const dict = rawTranslations[lang];
        expect(dict).toBeDefined();
        cqmLabelKeys.forEach((labelKey) => {
          expect(dict[labelKey]).toBeTruthy();
        });
        Object.values(HELP_TOOLTIP_KEY_MAP).forEach((schemaKeys) => {
          expect(dict[schemaKeys.titleKey]).toBeTruthy();
          expect(dict[schemaKeys.purposeKey]).toBeTruthy();
          expect(dict[schemaKeys.controlsKey]).toBeTruthy();
          expect(dict[schemaKeys.instructionsKey]).toBeTruthy();
        });
      });
    });

    it('should have non-empty string values for all required keys across all 15 locales', () => {
      SUPPORTED_LANGUAGES.forEach((lang) => {
        const dict = rawTranslations[lang];
        Object.entries(dict).forEach(([, value]) => {
          if (value !== undefined) {
            expect(typeof value).toBe('string');
            expect((value as string).trim().length).toBeGreaterThan(0);
          }
        });
      });
    });

    it('should prevent English or Arabic fallback leakage across all 13 non-ar/en locales', () => {
      const arDict = rawTranslations.ar;
      const enDict = rawTranslations.en;
      const arKeys = Object.keys(arDict).sort() as Array<keyof typeof arDict>;
      const universalPlaceholders = new Set<string>([
        'loginIdentifierPlaceholder',
        'loginAccessCodePlaceholder',
        'authVerifyCodePlaceholder',
      ]);

      SUPPORTED_LANGUAGES.filter((l) => l !== 'ar' && l !== 'en').forEach((lang) => {
        const dict = rawTranslations[lang];
        const leakedEn = arKeys.filter(
          (k) => !universalPlaceholders.has(k) && dict[k] === enDict[k]
        );
        const leakedAr = arKeys.filter((k) => {
          if (universalPlaceholders.has(k)) return false;
          if (lang === 'fa' && k === 'audienceMemberSuffix') return false;
          return dict[k] === arDict[k];
        });
        expect(leakedEn, `English leakage in ${lang}`).toEqual([]);
        expect(leakedAr, `Arabic leakage in ${lang}`).toEqual([]);
      });
    });

    it('should resolve all HelpTooltip keys and labels cleanly across all 15 locales', () => {
      const topicKeys = Object.keys(HELP_TOOLTIP_KEY_MAP) as HelpTooltipKey[];
      expect(topicKeys.length).toBeGreaterThan(0);

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const labels = getHelpTooltipLabels(lang);
        expect(labels.openTooltip.trim().length).toBeGreaterThan(0);
        expect(labels.closeLabel.trim().length).toBeGreaterThan(0);
        expect(labels.purposeLabel.trim().length).toBeGreaterThan(0);
        expect(labels.controlsLabel.trim().length).toBeGreaterThan(0);
        expect(labels.instructionsLabel.trim().length).toBeGreaterThan(0);

        topicKeys.forEach((topicKey) => {
          const content = getHelpTooltipContent(topicKey, lang);
          expect(content.title.trim().length).toBeGreaterThan(0);
          expect(content.purpose.trim().length).toBeGreaterThan(0);
          expect(content.controls.trim().length).toBeGreaterThan(0);
          expect(content.instructions.trim().length).toBeGreaterThan(0);
          expect(content.isRtl).toBe(isRTL(lang));
        });
      });
    });
  });

  describe('isRTL', () => {
    it('should return true for RTL languages (ar, fa, ur)', () => {
      expect(isRTL('ar')).toBe(true);
      expect(isRTL('fa')).toBe(true);
      expect(isRTL('ur')).toBe(true);
    });

    it('should return false for all LTR languages', () => {
      SUPPORTED_LANGUAGES.filter((l) => l !== 'ar' && l !== 'fa' && l !== 'ur').forEach((lang) => {
        expect(isRTL(lang)).toBe(false);
      });
    });
  });

  describe('translations Proxy Fallback', () => {
    it('should return correct translations for supported languages', () => {
      expect(translations.ar.platformName).toBe('منصة نور الأماني');
      expect(translations.en.platformName).toBe('Noor Al-Amani Platform');
      expect(translations.fa.platformName).toBe('پلتفرم نور الامانی');
      expect(translations.ur.platformName).toBe('نور الامانی پلیٹ فارم');
    });

    it('should safely fall back to English for unconfigured languages', () => {
      const fallback = (translations as any).xx;
      expect(fallback).toBeDefined();
      expect(fallback.platformName).toBe('Noor Al-Amani Platform');
    });
  });

  describe('getCategoryLabel', () => {
    it('should translate all CategoryType enum values properly in Arabic', () => {
      const categories: CategoryType[] = [
        'FIELD_REPORTING',
        'RELIEF_AND_MEDICAL',
        'SHELTER_AND_FOOD',
        'CIVIL_DEFENSE_RESCUE',
        'YOUTH_AND_RESILIENCE',
        'COMMUNITY_NEWS',
        'CRISIS_ZONE',
        'HUMANITARIAN_AID',
        'ECO_INITIATIVE',
        'INNOVATION_HUB',
      ];

      categories.forEach((cat) => {
        const label = getCategoryLabel(cat, 'ar');
        expect(label).toBeDefined();
        expect(label).not.toBe(cat);
      });
    });

    it('should translate category values in English', () => {
      expect(getCategoryLabel('FIELD_REPORTING', 'en')).toBe('Field Coverage & Media');
      expect(getCategoryLabel('RELIEF_AND_MEDICAL', 'en')).toBe('Relief & Medical Care');
    });

    it('should return raw category string if category is unmapped', () => {
      const unknownCat = 'UNKNOWN_SECTOR' as CategoryType;
      expect(getCategoryLabel(unknownCat, 'en')).toBe('UNKNOWN_SECTOR');
    });
  });

  describe('getLifecycleLabel', () => {
    it('should translate all LifecycleStage values across languages', () => {
      const stages: LifecycleStage[] = [
        'REGISTRATION',
        'VERIFICATION_PENDING',
        'ACTIVE_SUPPORT',
        'GROWTH',
        'DALAL_TRANSITION',
        'STABILIZATION',
        'RAEDA_SUCCESS',
        'GRADUATED',
      ];

      stages.forEach((stage) => {
        const arLabel = getLifecycleLabel(stage, 'ar');
        const enLabel = getLifecycleLabel(stage, 'en');
        expect(arLabel).toBeDefined();
        expect(enLabel).toBeDefined();
        expect(arLabel).not.toBe(stage);
        expect(enLabel).not.toBe(stage);
      });
    });

    it('should return raw stage string if stage is unmapped', () => {
      const unknownStage = 'ARCHIVED_STAGE' as LifecycleStage;
      expect(getLifecycleLabel(unknownStage, 'ar')).toBe('ARCHIVED_STAGE');
    });
  });

  describe('Rescued Livelihoods 15-Locale Localization', () => {
    it('should define all 17 rescued* keys with non-empty values across all 15 locales', () => {
      const rescuedKeys = [
        'rescuedSectionBadge',
        'rescuedSectionTitle',
        'rescuedExpandBtn',
        'rescuedCollapseBtn',
        'rescuedExpandTooltip',
        'rescuedCollapseTooltip',
        'rescuedVisitChannelTooltip',
        'rescuedStory1PublisherName',
        'rescuedStory1Location',
        'rescuedStory1Title',
        'rescuedStory1Content',
        'rescuedStory1ImpactMetric',
        'rescuedStory2PublisherName',
        'rescuedStory2Location',
        'rescuedStory2Title',
        'rescuedStory2Content',
        'rescuedStory2ImpactMetric',
      ] as const;

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const dict = rawTranslations[lang];
        rescuedKeys.forEach((key) => {
          expect(dict[key]).toBeTruthy();
          expect(dict[key].trim().length).toBeGreaterThan(0);
        });
      });
    });

    it('should localize seeded story-001 and story-002 natively across all 15 locales and preserve fallback for custom stories', () => {
      const [story1, story2] = initialRescuedStories;

      SUPPORTED_LANGUAGES.forEach((lang) => {
        const localized1 = getLocalizedRescuedStory(story1, lang);
        const localized2 = getLocalizedRescuedStory(story2, lang);

        expect(localized1.publisherName).toBe(rawTranslations[lang].rescuedStory1PublisherName);
        expect(localized2.publisherName).toBe(rawTranslations[lang].rescuedStory2PublisherName);
        if (lang !== 'ar' && lang !== 'en') {
          expect(localized1.storyTitle).not.toBe(story1.storyTitle);
          expect(localized1.storyTitle).not.toBe(story1.storyTitleEn);
        }
      });

      const customStory = {
        ...story1,
        id: 'story-custom-999',
        publisherName: 'ناشر ميداني مخصص',
        publisherNameEn: 'Custom Field Creator',
      };
      expect(getLocalizedRescuedStory(customStory, 'ar').publisherName).toBe('ناشر ميداني مخصص');
      expect(getLocalizedRescuedStory(customStory, 'fr').publisherName).toBe('Custom Field Creator');
    });
  });

  describe('translationService 14-Locale High-Frequency Dictionary', () => {
    it('resolves high-frequency Arabic field terms across all 14 non-Arabic locales without network fetch', async () => {
      const { translateDynamicText } = await import('../../services/translationService');
      const fetchSpy = vi.spyOn(globalThis, 'fetch');
      const nonArLocales = SUPPORTED_LANGUAGES.filter((l) => l !== 'ar');

      expect(nonArLocales.length).toBe(14);

      for (const lang of nonArLocales) {
        const collective = await translateDynamicText('مبادرة تطوعية جماعية', lang);
        const ipc5 = await translateDynamicText('أولوية قصوى IPC-5', lang);
        const need = await translateDynamicText('الاحتياج الرقمي المتبقي:', lang);

        expect(collective.trim().length).toBeGreaterThan(0);
        expect(collective).not.toBe('مبادرة تطوعية جماعية');
        expect(ipc5.trim().length).toBeGreaterThan(0);
        expect(ipc5).not.toBe('أولوية قصوى IPC-5');
        expect(need.trim().length).toBeGreaterThan(0);
        expect(need).not.toBe('الاحتياج الرقمي المتبقي:');
      }

      expect(fetchSpy).not.toHaveBeenCalled();
      fetchSpy.mockRestore();
    });
  });
});
