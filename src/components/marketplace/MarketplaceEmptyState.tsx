import React from 'react';
import { FilterX, Globe, RotateCcw } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { HelpTooltip } from '../common/HelpTooltip';

interface MarketplaceEmptyStateProps {
  lang: Language;
  hasActiveFilters?: boolean;
  onResetFilters?: () => void;
}

export const MarketplaceEmptyState: React.FC<MarketplaceEmptyStateProps> = React.memo(({
  lang,
  hasActiveFilters = false,
  onResetFilters,
}) => {
  const t = translations[lang];

  return (
    <div className="relative text-center py-14 px-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-stone-200 dark:border-slate-800 space-y-4 max-w-2xl mx-auto my-6 shadow-md dark:shadow-lg">
      <div className="absolute top-3 end-3">
        <HelpTooltip id="cqm-mkt-empty-state-btn" helpKey="mktEmptyState" lang={lang} accent="amber" />
      </div>
      <div className="w-14 h-14 mx-auto rounded-2xl bg-[#F4EFE6] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/80 flex items-center justify-center text-slate-500 dark:text-slate-400">
        {hasActiveFilters ? <FilterX className="w-7 h-7 text-amber-600 dark:text-amber-400" /> : <Globe className="w-7 h-7 text-slate-500 dark:text-slate-400" />}
      </div>

      <div className="space-y-1.5">
        <h4 className="text-base font-bold text-slate-900 dark:text-white">
          {hasActiveFilters ? t.mktEmptyFilteredTitle : t.mktEmptyDefaultTitle}
        </h4>
      </div>

      {hasActiveFilters && onResetFilters && (
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition shadow-md hover:shadow-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.mktEmptyResetBtn}</span>
          </button>
        </div>
      )}
    </div>
  );
});

MarketplaceEmptyState.displayName = 'MarketplaceEmptyState';
