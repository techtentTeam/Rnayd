/**
 * Humanitarian Natural Statement Parser Tab (NLP & Suggestion Card)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { Language } from '../../types';
import { HumanitarianClassificationSuggestion } from '../../modules/humanitarian-taxonomy/types';
import {
  formatTaxonomyText,
  getLocalizedBeneficiary,
  getLocalizedChannel,
  getLocalizedContentGoal,
  getLocalizedContext,
  getLocalizedFundingModel,
  getLocalizedHumanitarianCat,
  getLocalizedHumanitarianExplanation,
  getLocalizedIntervention,
  getLocalizedNlpPresets,
  getTaxonomyUi,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';
import { DIGITAL_DOCUMENTATION_CHANNELS } from '../../modules/humanitarian-taxonomy/phases';

export interface HumanitarianNaturalParserTabProps {
  lang?: Language;
  naturalStatement: string;
  onNaturalStatementChange: (val: string) => void;
  isAnalyzing: boolean;
  suggestion: HumanitarianClassificationSuggestion | null;
  onRunAnalysis: (text?: string) => void;
  onApplySuggestion: (sug: HumanitarianClassificationSuggestion) => void;
}

export const HumanitarianNaturalParserTab: React.FC<HumanitarianNaturalParserTabProps> = React.memo(({
  lang,
  naturalStatement,
  onNaturalStatementChange,
  isAnalyzing,
  suggestion,
  onRunAnalysis,
  onApplySuggestion,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const presets = getLocalizedNlpPresets(effectiveLang);

  return (
    <div className="bg-gradient-to-b from-white to-[#FAF8F4] dark:from-slate-900/90 dark:to-slate-950/90 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-md dark:shadow-xl">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              {ui.nlpHeading}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {ui.nlpSubheading}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <textarea
            value={naturalStatement}
            onChange={(e) => onNaturalStatementChange(e.target.value)}
            placeholder={ui.nlpPlaceholder}
            rows={3}
            className="w-full bg-white dark:bg-slate-950/90 border border-stone-300 dark:border-slate-800 rounded-xl p-4 text-xs sm:text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all resize-none shadow-inner text-start"
          />
          <button
            type="button"
            onClick={() => onRunAnalysis()}
            disabled={isAnalyzing || !naturalStatement.trim()}
            className="absolute bottom-3 end-3 flex items-center gap-2 px-4 py-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>{ui.nlpAnalyzing}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-200 dark:text-amber-300" />
                <span>{ui.nlpRunBtn}</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
            {ui.nlpPresetLabel}
          </span>
          <div className="flex flex-wrap gap-2">
            {presets.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onNaturalStatementChange(ex);
                  onRunAnalysis(ex);
                }}
                className="text-[11px] font-bold text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 px-3 py-1.5 rounded-lg text-start transition-all cursor-pointer"
              >
                «{ex.slice(0, 48)}...»
              </button>
            ))}
          </div>
        </div>
      </div>

      {suggestion && (
        <div className="bg-white dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/30 rounded-xl p-5 space-y-4 shadow-lg dark:shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 rounded-lg text-xs font-bold">
                {formatTaxonomyText(ui.nlpSuggestedConfidence, { score: suggestion.confidenceScore })}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                {ui.nlpBasedOnStandards}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onApplySuggestion(suggestion)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{ui.nlpApplyBtn}</span>
            </button>
          </div>

          <p className="text-xs text-slate-700 dark:text-slate-300 bg-[#F4EFE6] dark:bg-slate-900/80 p-3 rounded-lg border border-stone-200 dark:border-slate-800">
            {getLocalizedHumanitarianExplanation(suggestion, effectiveLang)}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 block">
                {ui.nlpCard1Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {getLocalizedHumanitarianCat(suggestion.suggestedPrimaryCategory, effectiveLang).name}
              </span>
              {suggestion.suggestedSecondaryCategories.length > 0 && (
                <div className="text-[10px] text-slate-600 dark:text-slate-400 pt-1">
                  {ui.nlpCard1Secondary}{' '}
                  {suggestion.suggestedSecondaryCategories
                    .map((c) => getLocalizedHumanitarianCat(c, effectiveLang).name)
                    .join(', ')}
                </div>
              )}
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 block">
                {ui.nlpCard2Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedInterventions
                  .map((i) => getLocalizedIntervention(i, effectiveLang).name)
                  .join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 block">
                {ui.nlpCard3Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedBeneficiaries
                  .map((b) => getLocalizedBeneficiary(b, effectiveLang).name)
                  .join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 block">
                {ui.nlpCard4Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedContexts
                  .map((c) => getLocalizedContext(c, effectiveLang).name)
                  .join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 block">
                {ui.nlpCard5Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedChannels
                  .map((plat) => {
                    const matched = DIGITAL_DOCUMENTATION_CHANNELS.find((ch) => ch.platform === plat);
                    return matched ? getLocalizedChannel(matched, effectiveLang) : plat;
                  })
                  .join(' • ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 block">
                {ui.nlpCard6Title}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedContentGoals
                  .map((g) => getLocalizedContentGoal(g, effectiveLang).name)
                  .slice(0, 1)
                  .join(', ')}{' '}
                /{' '}
                {suggestion.suggestedFundingModels
                  .map((m) => getLocalizedFundingModel(m, effectiveLang).name)
                  .slice(0, 1)
                  .join(', ')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
