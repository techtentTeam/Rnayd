/**
 * Humanitarian Matrix Axis 1: Root Humanitarian Issues (18 Clusters)
 * Dumb UI Presentational Component — Protocol 18, 19, 88 & Article (100) Compliant.
 */

import React from 'react';
import { Filter, Search, Sparkles, Users } from 'lucide-react';
import type { Language } from '../../types';
import type { HumanitarianCategory } from '../../modules/humanitarian-taxonomy/types';
import { getAffinityBadgeData, getHumanitarianCategoryAffinity } from '../../lib/taxonomyAffinity';
import {
  formatTaxonomyText,
  getLocalizedHumanitarianCat,
  getTaxonomyUi,
} from '../../lib/i18n/taxonomy';
import { renderHumanitarianCategoryIcon } from './HumanitarianCategoryIcon';

export interface HumanitarianMatrixCategoryAxisProps {
  lang: Language;
  primaryCategoryId: string;
  onSelectPrimaryCategory: (catId: string) => void;
  secondaryCategoryIds: string[];
  onToggleSecondaryCategory: (catId: string) => void;
  categories: HumanitarianCategory[];
  filteredCategories: HumanitarianCategory[];
  categorySearchQuery: string;
  onCategorySearchChange: (q: string) => void;
  affinityFilter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON';
  onAffinityFilterChange: (filter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON') => void;
}

export const HumanitarianMatrixCategoryAxis: React.FC<HumanitarianMatrixCategoryAxisProps> = React.memo(({
  lang,
  primaryCategoryId,
  onSelectPrimaryCategory,
  secondaryCategoryIds,
  onToggleSecondaryCategory,
  categories,
  filteredCategories,
  categorySearchQuery,
  onCategorySearchChange,
  affinityFilter,
  onAffinityFilterChange,
}) => {
  const ui = getTaxonomyUi(lang);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            {ui.humAxis1Heading}
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {ui.humAxis1SubPrefix}{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">{ui.humAxis1SubStrong}</strong>{' '}
            {ui.humAxis1SubSuffix}
          </p>
        </div>

        <div className="relative w-64">
          <input
            type="text"
            value={categorySearchQuery}
            onChange={(e) => onCategorySearchChange(e.target.value)}
            placeholder={ui.humSearch18Placeholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 pe-8 text-start"
          />
          <Search className="w-3.5 h-3.5 text-slate-500 absolute end-2.5 top-2.5" />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1 flex-wrap border-t border-stone-200 dark:border-slate-800/60">
        <div className="flex items-center gap-1.5 text-xs flex-wrap">
          <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Filter className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            <span>{ui.humFilterLabel}</span>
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
            {formatTaxonomyText(ui.filterAllCount, { count: categories.length })}
          </button>
          <button
            type="button"
            onClick={() => onAffinityFilterChange('COLLECTIVE_ONLY')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer ${
              affinityFilter === 'COLLECTIVE_ONLY'
                ? 'bg-[#7030A0] text-white shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            <Users className="w-3 h-3" />
            <span>{ui.humFilterCollective}</span>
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
            <span>{ui.humFilterHybrid}</span>
          </button>
        </div>
        <span className="text-[10px] text-slate-500 font-mono">
          {formatTaxonomyText(ui.humCompatibleRoots, { count: filteredCategories.length })}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredCategories.map((cat) => {
          const isPrimary = cat.id === primaryCategoryId;
          const isSecondary = secondaryCategoryIds.includes(cat.id);
          const affinity = getHumanitarianCategoryAffinity(cat.id);
          const badge = getAffinityBadgeData(affinity, lang);
          const localizedCat = getLocalizedHumanitarianCat(cat, lang);
          const orderNum = cat.order < 10 ? `0${cat.order}` : String(cat.order);

          return (
            <div
              key={cat.id}
              className={`p-3.5 rounded-xl border transition-all text-start space-y-2 relative flex flex-col justify-between ${
                isPrimary
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/80 shadow-md dark:shadow-lg dark:shadow-emerald-950/50 ring-1 ring-emerald-500/40'
                  : isSecondary
                  ? 'bg-amber-50/70 dark:bg-slate-950/90 border-amber-400 dark:border-amber-500/60'
                  : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div
                    className="p-2 rounded-lg border shrink-0"
                    style={{
                      backgroundColor: `${cat.accentColor}25`,
                      borderColor: `${cat.accentColor}50`,
                      color: cat.accentColor,
                    }}
                  >
                    {renderHumanitarianCategoryIcon(cat.iconName, 'w-4 h-4')}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-slate-500 font-mono block">
                        {formatTaxonomyText(ui.humRootNum, { num: orderNum })}
                      </span>
                      <span className={`inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.2 rounded border ${badge.badgeClass}`}>
                        {affinity === 'COLLECTIVE_ONLY' && <Users className="w-2.5 h-2.5" />}
                        {affinity === 'HYBRID_COMMON' && <Sparkles className="w-2.5 h-2.5" />}
                        <span>{badge.label}</span>
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {localizedCat.name}
                    </span>
                  </div>
                </div>

                {isPrimary && (
                  <span className="px-2 py-0.5 bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 rounded-md text-[10px] font-extrabold shrink-0">
                    {ui.humTagPrimary}
                  </span>
                )}
                {isSecondary && (
                  <span className="px-2 py-0.5 bg-amber-500 text-white dark:text-slate-950 rounded-md text-[10px] font-extrabold shrink-0">
                    {ui.humTagSecondary}
                  </span>
                )}
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                {localizedCat.desc}
              </p>

              <div className="pt-2 border-t border-stone-200 dark:border-slate-800/80 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectPrimaryCategory(cat.id)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    isPrimary
                      ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                >
                  {isPrimary ? ui.humAssignedPrimary : ui.humAssignPrimary}
                </button>

                {!isPrimary && (
                  <button
                    type="button"
                    onClick={() => onToggleSecondaryCategory(cat.id)}
                    className={`text-[11px] px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                      isSecondary
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {isSecondary ? ui.humRemoveSecondary : ui.humAddSecondary}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
