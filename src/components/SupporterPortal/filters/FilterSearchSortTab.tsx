import React from 'react';
import { Search } from 'lucide-react';
import { Language } from '../../../types';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface FilterSearchSortTabProps {
  isAr: boolean;
  lang?: Language;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: string;
  setSortBy: (s: any) => void;
  searchPlaceholder: string;
  fairEngineSorting: string;
  visitCountSorting: string;
  verificationSorting: string;
}

export const FilterSearchSortTab: React.FC<FilterSearchSortTabProps> = React.memo(({
  isAr,
  lang,
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  searchPlaceholder,
  fairEngineSorting,
  visitCountSorting,
  verificationSorting,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="flex flex-col md:flex-row gap-3 items-center justify-between pt-1 animate-fade-in">
      <div className="relative w-full md:w-96">
        <Search className="absolute top-3.5 start-3.5 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-400 dark:hover:border-emerald-500/40 focus:border-amber-500 rounded-xl ps-10 pe-4 py-2 text-base md:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition min-h-[42px] touch-manipulation shadow-inner"
        />
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        <label className="text-xs text-slate-600 dark:text-slate-400 font-bold hidden sm:inline">
          {s.flSortingMode}
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="bg-white dark:bg-slate-950 text-base md:text-xs text-emerald-800 dark:text-emerald-300 rounded-xl border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-400 dark:hover:border-emerald-500/40 px-3 py-2 focus:outline-none font-medium min-h-[42px] touch-manipulation cursor-pointer shadow-inner"
        >
          <option value="FAIR" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{fairEngineSorting}</option>
          <option value="VISITS_ASC" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{visitCountSorting}</option>
          <option value="VERIFICATION" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{verificationSorting}</option>
        </select>
      </div>
    </div>
  );
});

FilterSearchSortTab.displayName = 'FilterSearchSortTab';
