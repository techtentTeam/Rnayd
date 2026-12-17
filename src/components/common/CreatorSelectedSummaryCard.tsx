/**
 * Creator Selected Taxonomy Summary Card
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { Plus, RotateCcw, Tag, X } from 'lucide-react';
import { ContentCreatorCategoryItem, CategoryPathItem, Language } from '../../types';
import {
  formatTaxonomyText,
  getLocalizedCreatorName,
  getLocalizedCreatorPath,
  getTaxonomyUi,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';

export interface CreatorSelectedSummaryCardProps {
  lang?: Language;
  primaryCategory: ContentCreatorCategoryItem | null;
  primaryPathArabic: string;
  primaryPath?: CategoryPathItem[];
  secondaryCategories: {
    item: ContentCreatorCategoryItem;
    path: CategoryPathItem[];
    pathAr: string;
  }[];
  maxSecondaryAllowed: number;
  isAddingSecondary: boolean;
  onResetNavigation: () => void;
  onRemoveSecondary: (id: string) => void;
  onStartAddSecondary: () => void;
}

export const CreatorSelectedSummaryCard: React.FC<CreatorSelectedSummaryCardProps> = React.memo(({
  lang,
  primaryCategory,
  primaryPathArabic,
  primaryPath,
  secondaryCategories,
  maxSecondaryAllowed,
  isAddingSecondary,
  onResetNavigation,
  onRemoveSecondary,
  onStartAddSecondary,
}) => {
  if (!primaryCategory && secondaryCategories.length === 0) {
    return null;
  }

  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const localizedPrimaryPath =
    primaryPath && primaryPath.length > 0
      ? getLocalizedCreatorPath(primaryPath, effectiveLang)
      : primaryPathArabic;

  return (
    <div
      id="creator-selected-taxonomy-summary"
      className="bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-2.5"
    >
      {primaryCategory && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 rounded">
              {ui.primaryBadge}
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {getLocalizedCreatorName(primaryCategory, effectiveLang)}
            </span>
            {localizedPrimaryPath && (
              <span className="text-xs text-slate-600 dark:text-slate-400 font-mono">
                ({localizedPrimaryPath})
              </span>
            )}
          </div>
          <button
            type="button"
            id="btn-edit-primary-taxonomy"
            onClick={onResetNavigation}
            className="text-xs text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>{ui.changePrimaryBtn}</span>
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-200 dark:border-slate-800/60 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Tag className="w-3 h-3 text-slate-500 dark:text-slate-400" />
            <span>
              {formatTaxonomyText(ui.additionalCatsLabel, {
                count: secondaryCategories.length,
                max: maxSecondaryAllowed,
              })}
            </span>
          </span>
          {secondaryCategories.map((sec) => (
            <span
              key={sec.item.id}
              className="inline-flex items-center gap-1 bg-white dark:bg-slate-800/90 border border-stone-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs px-2 py-1 rounded-md"
            >
              <span>{getLocalizedCreatorName(sec.item, effectiveLang)}</span>
              <button
                type="button"
                onClick={() => onRemoveSecondary(sec.item.id)}
                className="text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-0.5 cursor-pointer"
                title={ui.removeSecondaryTitle}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        {secondaryCategories.length < maxSecondaryAllowed && !isAddingSecondary && (
          <button
            type="button"
            id="btn-add-secondary-taxonomy"
            onClick={onStartAddSecondary}
            className="text-xs bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{ui.addSecondaryBtn}</span>
          </button>
        )}
      </div>
    </div>
  );
});
