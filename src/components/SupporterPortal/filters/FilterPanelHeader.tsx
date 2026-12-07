import React from 'react';
import { Sliders, RotateCcw, ChevronDown } from 'lucide-react';
import { Language } from '../../../types';
import { HelpTooltip } from '../../common/HelpTooltip';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { getTimeLocaleForLang, resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface FilterPanelHeaderProps {
  isAr: boolean;
  lang?: Language;
  totalChannelsCount: number;
  isFilterAccordionOpen: boolean;
  isAnyFilterActive: boolean;
  onToggleAccordion: () => void;
  onResetFilters: () => void;
}

export const FilterPanelHeader: React.FC<FilterPanelHeaderProps> = React.memo(({
  isAr,
  lang,
  totalChannelsCount,
  isFilterAccordionOpen,
  isAnyFilterActive,
  onToggleAccordion,
  onResetFilters,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);
  const numLocale = getTimeLocaleForLang(resolvedLang);

  return (
    <div
      id="supporter-filter-accordion-header"
      role="button"
      tabIndex={0}
      aria-expanded={isFilterAccordionOpen}
      aria-controls="supporter-filter-accordion-panel"
      onClick={onToggleAccordion}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleAccordion();
        }
      }}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-[#FAF8F4] hover:bg-stone-100/80 dark:bg-slate-900/90 dark:hover:bg-slate-800/80 cursor-pointer select-none transition min-h-[52px]"
    >
      <div className="flex items-center gap-3 flex-wrap">
        <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 shrink-0">
          <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-2">
            <span>{s.flPanelTitle}</span>
            <span
              aria-live="polite"
              aria-atomic="true"
              className="text-[10px] bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 font-mono px-2 py-0.5 rounded-full font-bold"
            >
              {totalChannelsCount.toLocaleString(numLocale)} {s.flChannelUnit}
            </span>
          </h3>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
        {isAnyFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
            title={s.flResetTitle}
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
            <span>{s.flResetBtn}</span>
          </button>
        )}

        <button
          type="button"
          aria-expanded={isFilterAccordionOpen}
          aria-controls="supporter-filter-accordion-panel"
          onClick={onToggleAccordion}
          className="p-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition flex items-center justify-center min-h-[38px] min-w-[38px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
          title={isFilterAccordionOpen ? s.flCollapseTitle : s.flExpandTitle}
        >
          <ChevronDown className={`w-4 h-4 text-slate-950 transition-transform duration-300 ${isFilterAccordionOpen ? 'rotate-180' : ''}`} />
        </button>
        <HelpTooltip id="cqm-sup-explore-filters-btn" helpKey="supExploreFilters" lang={resolvedLang} accent="amber" />
      </div>
    </div>
  );
});

FilterPanelHeader.displayName = 'FilterPanelHeader';
