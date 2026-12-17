/**
 * Creator Progressive Taxonomy Navigator (Levels 1, 2, 3)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Layers,
  Sparkles,
  User,
} from 'lucide-react';
import {
  ContentCreatorCategoryItem,
  CategoryPathItem,
  Language,
} from '../../types';
import {
  getCreatorCategoryAffinity,
  getAffinityBadgeData,
} from '../../lib/taxonomyAffinity';
import {
  formatTaxonomyText,
  getLocalizedCreatorDesc,
  getLocalizedCreatorName,
  getTaxonomyUi,
  isRtlTaxonomyLang,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';

export interface CreatorProgressiveNavigatorProps {
  lang?: Language;
  currentLevel: 1 | 2 | 3;
  currentParentItem: ContentCreatorCategoryItem | null;
  currentSubItem: ContentCreatorCategoryItem | null;
  filteredRootCategories: ContentCreatorCategoryItem[];
  subCategories: ContentCreatorCategoryItem[];
  specializations: ContentCreatorCategoryItem[];
  primaryCategory: ContentCreatorCategoryItem | null;
  secondaryCategories: {
    item: ContentCreatorCategoryItem;
    path: CategoryPathItem[];
    pathAr: string;
  }[];
  onResetNavigation: () => void;
  onSelectRoot: (id: string) => void;
  onGoBack: () => void;
  onSelectCategoryItem: (item: ContentCreatorCategoryItem) => void;
}

export const CreatorProgressiveNavigator: React.FC<CreatorProgressiveNavigatorProps> = React.memo(({
  lang,
  currentLevel,
  currentParentItem,
  currentSubItem,
  filteredRootCategories,
  subCategories,
  specializations,
  primaryCategory,
  secondaryCategories,
  onResetNavigation,
  onSelectRoot,
  onGoBack,
  onSelectCategoryItem,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const isRtl = isRtlTaxonomyLang(effectiveLang);
  const crumbArrow = isRtl ? '←' : '→';
  const ForwardChevron = isRtl ? ChevronLeft : ChevronRight;
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  return (
    <div id="creator-taxonomy-progressive-container" className="space-y-3">
      <div className="flex items-center justify-between text-xs bg-[#F4EFE6] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 px-3 py-2 rounded-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-slate-700 dark:text-slate-300 font-mono">
          <span
            onClick={onResetNavigation}
            className="hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer flex items-center gap-1 font-sans"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{ui.roots19Title}</span>
          </span>

          {currentParentItem && (
            <>
              <span className="text-slate-400 dark:text-slate-600 font-sans">{crumbArrow}</span>
              <span
                onClick={() => onSelectRoot(currentParentItem.id)}
                className={`cursor-pointer ${
                  currentLevel === 2
                    ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                    : 'hover:text-emerald-700 dark:hover:text-emerald-400'
                }`}
              >
                {getLocalizedCreatorName(currentParentItem, effectiveLang)}
              </span>
            </>
          )}

          {currentSubItem && (
            <>
              <span className="text-slate-400 dark:text-slate-600 font-sans">{crumbArrow}</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                {getLocalizedCreatorName(currentSubItem, effectiveLang)}
              </span>
            </>
          )}
        </div>

        {currentLevel > 1 && (
          <button
            type="button"
            onClick={onGoBack}
            className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer pe-2 shrink-0"
          >
            <BackArrow className="w-3.5 h-3.5" />
            <span>{ui.goBackBtn}</span>
          </button>
        )}
      </div>

      {currentLevel === 1 && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1 flex items-center justify-between gap-2 flex-wrap">
            <span>{ui.chooseNearestRoot}</span>
            <span className="text-[11px] font-mono text-slate-500">
              {formatTaxonomyText(ui.approvedRootsOf19, { count: filteredRootCategories.length })}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pe-1">
            {filteredRootCategories.map((root) => {
              const isSelected = primaryCategory?.id === root.id;
              const affinity = getCreatorCategoryAffinity(root.id);
              const badge = getAffinityBadgeData(affinity, effectiveLang);
              const localizedDesc = getLocalizedCreatorDesc(root, effectiveLang);

              return (
                <div
                  key={root.id}
                  onClick={() => onSelectRoot(root.id)}
                  className={`group p-3 rounded-xl border transition-all cursor-pointer text-start flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors block">
                        {getLocalizedCreatorName(root, effectiveLang)}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md border font-medium ${badge.badgeClass}`}>
                        {affinity === 'INDIVIDUAL_ONLY' && <User className="w-2.5 h-2.5" />}
                        {affinity === 'HYBRID_COMMON' && <Sparkles className="w-2.5 h-2.5" />}
                        <span>{badge.label}</span>
                      </span>
                    </div>
                    <ForwardChevron className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex-shrink-0 mt-0.5" />
                  </div>

                  {localizedDesc && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                      {localizedDesc}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-stone-200 dark:border-slate-800/60">
                    <span>{effectiveLang === 'en' ? root.slug : root.nameEn}</span>
                    <span className="text-emerald-700 dark:text-emerald-400/80 group-hover:underline">
                      {ui.browseSubcats} {crumbArrow}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentLevel === 2 && currentParentItem && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1">
            {ui.subcatsOf}{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {getLocalizedCreatorName(currentParentItem, effectiveLang)}
            </strong>:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pe-1">
            {subCategories.map((sub) => {
              const isSelected = primaryCategory?.id === sub.id;
              const localizedDesc = getLocalizedCreatorDesc(sub, effectiveLang);

              return (
                <div
                  key={sub.id}
                  onClick={() => onSelectCategoryItem(sub)}
                  className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-start flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      {getLocalizedCreatorName(sub, effectiveLang)}
                    </span>
                    <ForwardChevron className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                  </div>

                  {localizedDesc && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {localizedDesc}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                    <span>{effectiveLang === 'en' ? sub.slug : sub.nameEn}</span>
                    <span className="text-emerald-700 dark:text-emerald-400/80 group-hover:underline">
                      {ui.exactSpecializations} {crumbArrow}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {currentLevel === 3 && currentSubItem && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1">
            {ui.specsOf}{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">
              {getLocalizedCreatorName(currentSubItem, effectiveLang)}
            </strong>:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pe-1">
            {specializations.map((spec) => {
              const isSelectedPrimary = primaryCategory?.id === spec.id;
              const isSelectedSecondary = secondaryCategories.some(
                (s) => s.item.id === spec.id
              );
              const localizedDesc = getLocalizedCreatorDesc(spec, effectiveLang);

              return (
                <div
                  key={spec.id}
                  onClick={() => onSelectCategoryItem(spec)}
                  className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-start flex items-center justify-between gap-3 ${
                    isSelectedPrimary
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : isSelectedSecondary
                      ? 'bg-cyan-50 dark:bg-slate-800 border-cyan-500 text-slate-900 dark:text-slate-200'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                        {getLocalizedCreatorName(spec, effectiveLang)}
                      </span>
                      {isSelectedPrimary && (
                        <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                          {ui.primaryTag}
                        </span>
                      )}
                      {isSelectedSecondary && (
                        <span className="text-[10px] bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-200 px-1.5 py-0.5 rounded font-semibold">
                          {ui.secondaryTag}
                        </span>
                      )}
                    </div>
                    {localizedDesc && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {localizedDesc}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 font-mono">
                      {effectiveLang === 'en' ? spec.slug : spec.nameEn}
                    </p>
                  </div>

                  <div className="flex-shrink-0 text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                    {isSelectedPrimary || isSelectedSecondary ? (
                      <Check className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Check className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
});
