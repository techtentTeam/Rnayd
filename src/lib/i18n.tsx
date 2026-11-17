import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { Language } from '../types';
import { TranslationSchema } from './i18n/types';
import {
  getHelpTooltipContent,
  getHelpTooltipLabels,
  getTranslationDictionary,
  HelpTooltipContent,
  HelpTooltipKey,
  HelpTooltipLabels,
  isRTL,
} from './i18n/translator';

export * from './i18n/types';
export { rawTranslations } from './i18n/locales';
export * from './i18n/translator';

export interface LanguageContextValue {
  lang: Language;
  t: TranslationSchema;
  isRtl: boolean;
  helpLabels: HelpTooltipLabels;
  getHelpContent: (helpKey: HelpTooltipKey) => HelpTooltipContent;
}

export interface UseHelpTranslationResult {
  lang: Language;
  t: TranslationSchema;
  isRtl: boolean;
  labels: HelpTooltipLabels;
  title: string;
  purpose: string;
  controls: string;
  instructions: string;
  getHelpContent: (helpKey: HelpTooltipKey) => HelpTooltipContent;
}

const DEFAULT_LANG: Language = 'ar';

const createLanguageContextValue = (lang: Language): LanguageContextValue => ({
  lang,
  t: getTranslationDictionary(lang),
  isRtl: isRTL(lang),
  helpLabels: getHelpTooltipLabels(lang),
  getHelpContent: (helpKey: HelpTooltipKey) => getHelpTooltipContent(helpKey, lang),
});

const LanguageContext = createContext<LanguageContextValue | null>(null);

export interface LanguageProviderProps {
  lang: Language;
  children: React.ReactNode;
}

/**
 * Sovereign LanguageProvider bound to `lang` state in `App.tsx`.
 * Broadcasts dictionary, RTL flag, and reactive HelpTooltip resolvers instantaneously
 * across the component tree on every language change without page reload (Protocol 43 & 88).
 */
export const LanguageProvider: React.FC<LanguageProviderProps> = React.memo(({ lang, children }) => {
  const t = useMemo(() => getTranslationDictionary(lang), [lang]);
  const rtl = useMemo(() => isRTL(lang), [lang]);
  const helpLabels = useMemo(() => getHelpTooltipLabels(lang), [lang]);

  const getHelpContent = useCallback(
    (helpKey: HelpTooltipKey) => getHelpTooltipContent(helpKey, lang),
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      t,
      isRtl: rtl,
      helpLabels,
      getHelpContent,
    }),
    [lang, t, rtl, helpLabels, getHelpContent]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
});

LanguageProvider.displayName = 'LanguageProvider';

export function useLanguage(overrideLang?: Language): LanguageContextValue {
  const context = useContext(LanguageContext);

  return useMemo(() => {
    if (overrideLang) {
      if (context && context.lang === overrideLang) {
        return context;
      }
      return createLanguageContextValue(overrideLang);
    }

    if (context) {
      return context;
    }

    return createLanguageContextValue(DEFAULT_LANG);
  }, [context, overrideLang]);
}

export const useI18n = useLanguage;

/**
 * Stable, reactive hook exposing translated help text and labels derived from
 * the active `lang` state inside `LanguageProvider`.
 */
export function useHelpTranslation(
  helpKey?: HelpTooltipKey,
  overrideLang?: Language
): UseHelpTranslationResult {
  const { lang, t, isRtl, helpLabels, getHelpContent } = useLanguage(overrideLang);

  return useMemo(() => {
    const resolvedContent = helpKey ? getHelpContent(helpKey) : undefined;

    return {
      lang,
      t,
      isRtl,
      labels: helpLabels,
      title: resolvedContent?.title ?? '',
      purpose: resolvedContent?.purpose ?? '',
      controls: resolvedContent?.controls ?? '',
      instructions: resolvedContent?.instructions ?? '',
      getHelpContent,
    };
  }, [lang, t, isRtl, helpLabels, getHelpContent, helpKey]);
}
