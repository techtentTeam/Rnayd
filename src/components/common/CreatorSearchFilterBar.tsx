/**
 * Creator Taxonomy Search & Filter Bar
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { Filter, Search, Sparkles, User, X } from 'lucide-react';
import type { Language } from '../../types';
import {
  formatTaxonomyText,
  getTaxonomyUi,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';

export interface CreatorSearchFilterBarProps {
  lang?: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  currentParentNameAr?: string;
  currentParentName?: string;
  affinityFilter: 'ALL' | 'INDIVIDUAL_ONLY' | 'HYBRID_COMMON';
  onAffinityFilterChange: (val: 'ALL' | 'INDIVIDUAL_ONLY' | 'HYBRID_COMMON') => void;
  totalRootsCount: number;
  filteredRootsCount: number;
}

export const CreatorSearchFilterBar: React.FC<CreatorSearchFilterBarProps> = React.memo(({
  lang,
  searchQuery,
  onSearchChange,
  currentParentNameAr,
  currentParentName,
  affinityFilter,
  onAffinityFilterChange,
  totalRootsCount,
  filteredRootsCount,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const parentDisplay = currentParentName || currentParentNameAr;

  return (
    <div className="space-y-2">
      <div className="relative">
        <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-slate-500 dark:text-slate-400">
          <Search className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
        </div>
        <input
          type="text"
          id="input-creator-taxonomy-search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={
            parentDisplay
              ? formatTaxonomyText(ui.searchWithinPlaceholder, { name: parentDisplay })
              : ui.searchGlobalPlaceholder
          }
          className="w-full bg-white dark:bg-slate-950 border border-stone-300 dark:border-slate-700 focus:border-emerald-500 rounded-xl ps-10 pe-9 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none transition-all text-start"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 end-0 pe-3 flex items-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs flex-wrap">
          <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Filter className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>{ui.filterRootsLabel}</span>
          </span>
          <button
            type="button"
            onClick={() => onAffinityFilterChange('ALL')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
              affinityFilter === 'ALL'
                ? 'bg-[#7030A0] text-white shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {formatTaxonomyText(ui.filterAllCount, { count: totalRootsCount })}
          </button>
          <button
            type="button"
            onClick={() => onAffinityFilterChange('INDIVIDUAL_ONLY')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer ${
              affinityFilter === 'INDIVIDUAL_ONLY'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            <User className="w-3 h-3" />
            <span>{ui.filterIndividualOnly}</span>
          </button>
          <button
            type="button"
            onClick={() => onAffinityFilterChange('HYBRID_COMMON')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer ${
              affinityFilter === 'HYBRID_COMMON'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            <Sparkles className="w-3 h-3" />
            <span>{ui.filterHybridCommon}</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">
          {formatTaxonomyText(ui.activeRootsCount, { count: filteredRootsCount })}
        </span>
      </div>
    </div>
  );
});
