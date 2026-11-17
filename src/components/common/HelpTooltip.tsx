import React, { useMemo } from 'react';
import { Language } from '../../types';
import {
  HelpTooltipKey,
  HelpTooltipLabels,
  TranslationSchema,
  useHelpTranslation,
} from '../../lib/i18n';
import { CognitiveHelpButton } from './CognitiveHelpButton';

export interface HelpTooltipLocaleOverride {
  title?: string;
  purpose?: string;
  controls?: string;
  instructions?: string;
}

export interface HelpTooltipProps {
  id?: string;
  helpKey?: HelpTooltipKey;
  titleKey?: keyof TranslationSchema;
  purposeKey?: keyof TranslationSchema;
  controlsKey?: keyof TranslationSchema;
  instructionsKey?: keyof TranslationSchema;
  localizedContent?: Partial<Record<Language, HelpTooltipLocaleOverride>>;
  title?: string;
  purpose?: string;
  controls?: string;
  instructions?: string;
  labels?: Partial<HelpTooltipLabels>;
  lang?: Language;
  isRtl?: boolean;
  accent?: 'emerald' | 'amber' | 'blue' | 'teal' | 'indigo' | 'sky';
}

/**
 * Dynamic i18n-aware HelpTooltip built over CognitiveHelpButton.
 * Subscribes directly to App.tsx's `lang` state via `useHelpTranslation()` so help content,
 * modal labels, and RTL/LTR direction update instantaneously on language switch without reload.
 */
export const HelpTooltip: React.FC<HelpTooltipProps> = React.memo(({
  id,
  helpKey,
  titleKey,
  purposeKey,
  controlsKey,
  instructionsKey,
  localizedContent,
  title,
  purpose,
  controls,
  instructions,
  labels,
  lang,
  isRtl,
  accent = 'emerald',
}) => {
  const {
    lang: activeLang,
    t,
    isRtl: contextRtl,
    labels: helpLabels,
    title: keyTitle,
    purpose: keyPurpose,
    controls: keyControls,
    instructions: keyInstructions,
  } = useHelpTranslation(helpKey, lang);

  const resolved = useMemo(() => {
    const inlineLocalized =
      localizedContent?.[activeLang] ??
      localizedContent?.en ??
      localizedContent?.ar;

    const resolveSchemaKey = (schemaKey?: keyof TranslationSchema): string | undefined =>
      schemaKey ? String(t[schemaKey] ?? '') : undefined;

    return {
      title:
        title ??
        inlineLocalized?.title ??
        resolveSchemaKey(titleKey) ??
        keyTitle,
      purpose:
        purpose ??
        inlineLocalized?.purpose ??
        resolveSchemaKey(purposeKey) ??
        keyPurpose,
      controls:
        controls ??
        inlineLocalized?.controls ??
        resolveSchemaKey(controlsKey) ??
        keyControls,
      instructions:
        instructions ??
        inlineLocalized?.instructions ??
        resolveSchemaKey(instructionsKey) ??
        keyInstructions,
      labels: labels ? { ...helpLabels, ...labels } : helpLabels,
      isRtl: isRtl ?? contextRtl,
    };
  }, [
    localizedContent,
    activeLang,
    t,
    title,
    purpose,
    controls,
    instructions,
    titleKey,
    purposeKey,
    controlsKey,
    instructionsKey,
    keyTitle,
    keyPurpose,
    keyControls,
    keyInstructions,
    labels,
    helpLabels,
    isRtl,
    contextRtl,
  ]);

  return (
    <CognitiveHelpButton
      id={id}
      title={resolved.title}
      purpose={resolved.purpose}
      controls={resolved.controls}
      instructions={resolved.instructions}
      labels={resolved.labels}
      isRtl={resolved.isRtl}
      accent={accent}
    />
  );
});

HelpTooltip.displayName = 'HelpTooltip';
