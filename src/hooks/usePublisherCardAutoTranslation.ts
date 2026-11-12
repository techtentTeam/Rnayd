import { useState, useEffect } from 'react';
import { Publisher, Language } from '../types';
import { translateDynamicText } from '../services/translationService';
import { formatAudienceCount } from '../lib/i18n';

export interface TranslatedPublisherFields {
  name: string;
  location: string;
  description: string;
  adoptionGoalText: string;
  monetizationNeedsNote: string;
  subscribersCount: string;
}

// In-Memory Normalized Cache for Whole Publishers
const PUBLISHER_TRANSLATION_CACHE = new Map<string, TranslatedPublisherFields>();

/**
 * Sovereign Normalized Card Translation Hook
 * [CMD-2026-1001-FULL-CARD-AUTO-TRANSLATION-030]
 * Protocols: Protocol 18 (Dumb UI Decoupling), Protocol 88 (Zero-Waste Performance Shield)
 *
 * Automatically translates all textual fields of a publisher card when language is non-Arabic,
 * rendering cards 100% pure in the target locale with zero hybrid visual clutter.
 */
export function usePublisherCardAutoTranslation(
  publisher: Publisher,
  targetLang: Language
): TranslatedPublisherFields {
  const isArabic = targetLang === 'ar';

  const defaultFields: TranslatedPublisherFields = {
    name: publisher.name || '',
    location: publisher.location || '',
    description: publisher.description || '',
    adoptionGoalText: publisher.adoptionGoalText || '',
    monetizationNeedsNote: publisher.monetizationNeedsNote || '',
    subscribersCount: publisher.subscribersCount || '',
  };

  const cacheKey = `${publisher.id}:${targetLang}`;

  const [translatedFields, setTranslatedFields] = useState<TranslatedPublisherFields>(() => {
    if (isArabic) return defaultFields;
    return PUBLISHER_TRANSLATION_CACHE.get(cacheKey) || defaultFields;
  });

  useEffect(() => {
    if (isArabic) {
      setTranslatedFields(defaultFields);
      return;
    }

    // Check memory cache first
    const cached = PUBLISHER_TRANSLATION_CACHE.get(cacheKey);
    if (cached) {
      setTranslatedFields(cached);
      return;
    }

    let isMounted = true;

    async function executeCardTranslation() {
      try {
        const [
          nameRes,
          locationRes,
          descriptionRes,
          adoptionRes,
          monetizationRes,
        ] = await Promise.all([
          translateDynamicText(publisher.name || '', targetLang),
          translateDynamicText(publisher.location || '', targetLang),
          translateDynamicText(publisher.description || '', targetLang),
          publisher.adoptionGoalText ? translateDynamicText(publisher.adoptionGoalText, targetLang) : Promise.resolve(''),
          publisher.monetizationNeedsNote ? translateDynamicText(publisher.monetizationNeedsNote, targetLang) : Promise.resolve(''),
        ]);

        const nextResult: TranslatedPublisherFields = {
          name: nameRes,
          location: locationRes,
          description: descriptionRes,
          adoptionGoalText: adoptionRes,
          monetizationNeedsNote: monetizationRes,
          subscribersCount: formatAudienceCount(publisher.subscribersCount, targetLang),
        };

        PUBLISHER_TRANSLATION_CACHE.set(cacheKey, nextResult);

        if (isMounted) {
          setTranslatedFields(nextResult);
        }
      } catch {
        // Graceful silent fallback to default
        if (isMounted) {
          setTranslatedFields(defaultFields);
        }
      }
    }

    executeCardTranslation();

    return () => {
      isMounted = false;
    };
  }, [publisher.id, targetLang, isArabic]);

  return isArabic ? defaultFields : translatedFields;
}
