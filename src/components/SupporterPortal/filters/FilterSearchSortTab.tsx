import React from 'react';
import { Search } from 'lucide-react';

interface FilterSearchSortTabProps {
  isAr: boolean;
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
  searchQuery,
  setSearchQuery,
  sortBy,
  setSortBy,
  searchPlaceholder,
  fairEngineSorting,
  visitCountSorting,
  verificationSorting,
}) => {
  return (
    <div className="flex flex-col md:flex-row gap-3 items-center justify-between pt-1 animate-fade-in">
      <div className="relative w-full md:w-96">
        <Search className="absolute top-3.5 start-3.5 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full bg-slate-950 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-amber-500 rounded-xl ps-10 pe-4 rtl:pr-10 rtl:pl-4 ltr:pl-10 ltr:pr-4 py-2 text-base md:text-xs text-white placeholder-slate-500 focus:outline-none transition min-h-[42px] touch-manipulation shadow-inner"
        />
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        <label className="text-xs text-slate-400 font-bold hidden sm:inline">
          {isAr ? 'نظام الترتيب:' : 'Sorting Mode:'}
        </label>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="bg-slate-950 text-base md:text-xs text-emerald-300 rounded-xl border border-emerald-500/20 hover:border-emerald-500/40 px-3 py-2 focus:outline-none font-medium min-h-[42px] touch-manipulation cursor-pointer shadow-inner"
        >
          <option value="FAIR">{fairEngineSorting}</option>
          <option value="VISITS_ASC">{visitCountSorting}</option>
          <option value="VERIFICATION">{verificationSorting}</option>
        </select>
      </div>
    </div>
  );
});

FilterSearchSortTab.displayName = 'FilterSearchSortTab';
