import { describe, it, expect } from 'vitest';
import {
  translations,
  isRTL,
  getCategoryLabel,
  getLifecycleLabel,
  rawTranslations,
} from '../i18n';
import { Language, CategoryType, LifecycleStage } from '../../types';

describe('i18n Sovereign Internationalization Suite', () => {
  describe('Locale Consistency & Completeness', () => {
    it('should have identical key counts across all supported locales', () => {
      const arKeys = Object.keys(rawTranslations.ar);
      const enKeys = Object.keys(rawTranslations.en);
      const faKeys = Object.keys(rawTranslations.fa);
      const urKeys = Object.keys(rawTranslations.ur);

      expect(enKeys.length).toBe(arKeys.length);
      expect(faKeys.length).toBe(arKeys.length);
      expect(urKeys.length).toBe(arKeys.length);

      // Verify exact key match
      expect(enKeys.sort()).toEqual(arKeys.sort());
      expect(faKeys.sort()).toEqual(arKeys.sort());
      expect(urKeys.sort()).toEqual(arKeys.sort());
    });

    it('should have non-empty string values for all keys in all locales', () => {
      (['ar', 'en', 'fa', 'ur'] as const).forEach((lang) => {
        const dict = rawTranslations[lang];
        Object.entries(dict).forEach(([key, value]) => {
          expect(typeof value).toBe('string');
          expect((value as string).trim().length).toBeGreaterThan(0);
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

    it('should return false for LTR languages (en, fr, etc.)', () => {
      expect(isRTL('en')).toBe(false);
      expect(isRTL('fr' as Language)).toBe(false);
      expect(isRTL('es' as Language)).toBe(false);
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
      const fallback = (translations as any).de;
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
});
