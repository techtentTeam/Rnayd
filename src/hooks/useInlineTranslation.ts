import { useState, useCallback } from 'react';
import { Language } from '../types';
import { translateDynamicText } from '../services/translationService';

/**
 * Sovereign Contextual Translation Hook
 * [CMD-2026-0930-SOVEREIGN-AUTO-TRANSLATE-027]
 * Protocols: Protocol 18 (Dumb UI / Smart Hook), Protocol 88 (Performance Shield)
 * 
 * Provides inline on-demand translation for dynamic text (like Facebook / Google post translation).
 */
export function useInlineTranslation(originalText: string, targetLang: Language) {
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isShowingTranslation, setIsShowingTranslation] = useState(false);

  const toggleTranslation = useCallback(async () => {
    if (isShowingTranslation) {
      setIsShowingTranslation(false);
      return;
    }

    if (translatedText) {
      setIsShowingTranslation(true);
      return;
    }

    setIsTranslating(true);
    try {
      const res = await translateDynamicText(originalText, targetLang);
      setTranslatedText(res);
      setIsShowingTranslation(true);
    } catch (_err) {
      // Graceful fallback to original text
      setIsShowingTranslation(false);
    } finally {
      setIsTranslating(false);
    }
  }, [isShowingTranslation, originalText, targetLang, translatedText]);

  return {
    displayText: isShowingTranslation && translatedText ? translatedText : originalText,
    isShowingTranslation,
    isTranslating,
    toggleTranslation,
  };
}
