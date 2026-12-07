import React from 'react';
import { Check, Zap } from 'lucide-react';

import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';

interface AiUnPrioritizationBannerProps {
  lang: Language;
  isAiUnRankingEnabled: boolean;
  onToggleAiUnRanking: () => void;
}

export const AiUnPrioritizationBanner: React.FC<AiUnPrioritizationBannerProps> = React.memo(({
  lang,
  isAiUnRankingEnabled,
  onToggleAiUnRanking,
}) => {
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);

  return (
    <div className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition ${
            isAiUnRankingEnabled
              ? 'bg-amber-100 text-amber-700 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
              : 'bg-stone-200/80 text-slate-600 border border-stone-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
          }`}
        >
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              id="ai-un-ranking-title"
              className="text-xs font-extrabold text-slate-900 dark:text-slate-100 tracking-wide flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse" />
              <span>{t.aiUnBannerTitle}</span>
            </span>
            <CognitiveHelpButton
              id="cqm-ai-un-ranking-btn"
              accent="amber"
              isRtl={rtl}
              title={t.cqmAiUnTitle}
              purpose={t.cqmAiUnPurpose}
              controls={t.cqmAiUnControls}
              instructions={t.cqmAiUnInstructions}
              labels={{
                openTooltip: t.cqmOpenHelpTooltip,
                closeLabel: t.cqmCloseHelp,
                purposeLabel: t.cqmPurposeLabel,
                controlsLabel: t.cqmControlsLabel,
                instructionsLabel: t.cqmInstructionsLabel,
              }}
            />
          </div>
        </div>
      </div>

      <button
        id="ai-un-ranking-toggle-btn"
        type="button"
        role="switch"
        aria-checked={isAiUnRankingEnabled}
        aria-label={t.aiUnToggleAria}
        onClick={onToggleAiUnRanking}
        className={`group relative shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-purple-500/50 select-none ${
          isAiUnRankingEnabled
            ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 text-white border-purple-500 dark:text-purple-100 dark:border-purple-400/80 shadow-md'
            : 'bg-purple-50 text-purple-800 border-purple-200 hover:border-purple-400 dark:bg-slate-900/90 dark:text-purple-400 dark:border-purple-900/50 dark:hover:border-purple-600/70 dark:hover:text-purple-300 shadow-xs'
        }`}
      >
        <div
          className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 flex items-center ${
            isAiUnRankingEnabled ? 'bg-purple-900/50 justify-end' : 'bg-purple-200 dark:bg-slate-800 justify-start'
          }`}
        >
          <div
            className={`w-3.5 h-3.5 rounded-full shadow-sm transform transition-all duration-300 flex items-center justify-center ${
              isAiUnRankingEnabled
                ? 'bg-white text-purple-800 dark:bg-purple-200 dark:text-purple-900 scale-100'
                : 'bg-white dark:bg-slate-500 text-transparent scale-90'
            }`}
          >
            {isAiUnRankingEnabled && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              isAiUnRankingEnabled
                ? 'bg-purple-200 shadow-[0_0_8px_rgba(216,180,254,0.9)] animate-pulse'
                : 'bg-purple-500/60 dark:bg-purple-700/60'
            }`}
          />
          <span className={`font-extrabold tracking-wide ${isAiUnRankingEnabled ? 'text-white dark:text-purple-100' : 'text-purple-800 dark:text-purple-300'}`}>
            {isAiUnRankingEnabled ? t.aiUnActiveBadge : t.aiUnOffBadge}
          </span>
        </div>
      </button>
    </div>
  );
});

AiUnPrioritizationBanner.displayName = 'AiUnPrioritizationBanner';
