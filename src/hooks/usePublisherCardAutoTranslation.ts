import { useState, useEffect, useRef } from 'react';
import { Publisher, Language } from '../types';
import { detectTextSourceLanguage, translateDynamicText } from '../services/translationService';
import { formatAudienceCount } from '../lib/i18n';

export interface TranslatedPublisherFields {
  name: string;
  location: string;
  description: string;
  adoptionGoalText: string;
  monetizationNeedsNote: string;
  subscribersCount: string;
}

const MAX_PUBLISHER_CACHE_ENTRIES = 500;
const PUBLISHER_TRANSLATION_CACHE = new Map<string, TranslatedPublisherFields>();

function isCardAlreadyInTargetLanguage(fields: TranslatedPublisherFields, targetLang: Language): boolean {
  const sample = `${fields.name} ${fields.location} ${fields.description}`.trim();
  if (!sample) return true;
  const detected = detectTextSourceLanguage(sample);
  return detected !== 'auto' && detected === targetLang;
}

export function usePublisherCardAutoTranslation(
  publisher: Publisher,
  targetLang: Language
): TranslatedPublisherFields {
  const defaultFields: TranslatedPublisherFields = {
    name: publisher.name || '',
    location: publisher.location || '',
    description: publisher.description || '',
    adoptionGoalText: publisher.adoptionGoalText || '',
    monetizationNeedsNote: publisher.monetizationNeedsNote || '',
    subscribersCount: publisher.subscribersCount || '',
  };

  const skipNetworkTranslation = isCardAlreadyInTargetLanguage(defaultFields, targetLang);
  const textSignature = `${publisher.name || ''}|${publisher.location || ''}|${publisher.description || ''}|${publisher.adoptionGoalText || ''}|${publisher.monetizationNeedsNote || ''}|${publisher.subscribersCount || ''}`;
  const cacheKey = `${publisher.id}:${targetLang}:${textSignature}`;

  const [state, setState] = useState<{ key: string; fields: TranslatedPublisherFields }>(() => ({
    key: cacheKey,
    fields: skipNetworkTranslation
      ? defaultFields
      : PUBLISHER_TRANSLATION_CACHE.get(cacheKey) || defaultFields,
  }));
  const prevKeyRef = useRef(cacheKey);
  prevKeyRef.current = cacheKey;

  useEffect(() => {
    if (skipNetworkTranslation) {
      setState({ key: cacheKey, fields: defaultFields });
      return;
    }

    const cached = PUBLISHER_TRANSLATION_CACHE.get(cacheKey);
    if (cached) {
      setState({ key: cacheKey, fields: cached });
      return;
    }

    let isMounted = true;
    async function executeCardTranslation() {
      try {
        const [nameRes, locationRes, descriptionRes, adoptionRes, monetizationRes] = await Promise.all([
          translateDynamicText(publisher.name || '', targetLang, 'auto'),
          translateDynamicText(publisher.location || '', targetLang, 'auto'),
          translateDynamicText(publisher.description || '', targetLang, 'auto'),
          publisher.adoptionGoalText
            ? translateDynamicText(publisher.adoptionGoalText, targetLang, 'auto')
            : Promise.resolve(''),
          publisher.monetizationNeedsNote
            ? translateDynamicText(publisher.monetizationNeedsNote, targetLang, 'auto')
            : Promise.resolve(''),
        ]);

        const nextResult: TranslatedPublisherFields = {
          name: nameRes,
          location: locationRes,
          description: descriptionRes,
          adoptionGoalText: adoptionRes,
          monetizationNeedsNote: monetizationRes,
          subscribersCount: formatAudienceCount(publisher.subscribersCount, targetLang),
        };

        if (PUBLISHER_TRANSLATION_CACHE.size >= MAX_PUBLISHER_CACHE_ENTRIES) {
          const oldestKey = PUBLISHER_TRANSLATION_CACHE.keys().next().value;
          if (oldestKey !== undefined) {
            PUBLISHER_TRANSLATION_CACHE.delete(oldestKey);
          }
        }
        PUBLISHER_TRANSLATION_CACHE.set(cacheKey, nextResult);

        if (isMounted) {
          setState({ key: cacheKey, fields: nextResult });
        }
      } catch {
        if (isMounted) {
          setState({ key: cacheKey, fields: defaultFields });
        }
      }
    }

    void executeCardTranslation();
    return () => {
      isMounted = false;
    };
  }, [publisher.id, targetLang, skipNetworkTranslation, cacheKey]);

  if (skipNetworkTranslation) return defaultFields;
  if (state.key !== cacheKey) {
    return PUBLISHER_TRANSLATION_CACHE.get(cacheKey) || defaultFields;
  }
  return state.fields;
}

