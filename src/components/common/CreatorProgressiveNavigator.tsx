/**
 * Creator Progressive Taxonomy Navigator (Levels 1, 2, 3)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { ArrowRight, Check, ChevronLeft, Layers, Sparkles, User } from 'lucide-react';
import {
  ContentCreatorCategoryItem,
  CategoryPathItem,
} from '../../types';
import {
  getCreatorCategoryAffinity,
  getAffinityBadgeData,
} from '../../lib/taxonomyAffinity';

export interface CreatorProgressiveNavigatorProps {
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
  return (
    <div id="creator-taxonomy-progressive-container" className="space-y-3">
      {/* شريط المسار والرجوع */}
      <div className="flex items-center justify-between text-xs bg-[#F4EFE6] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 px-3 py-2 rounded-xl">
        <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-slate-700 dark:text-slate-300 font-mono">
          <span
            onClick={onResetNavigation}
            className="hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer flex items-center gap-1 font-sans"
          >
            <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>الأمهات الـ 19</span>
          </span>

          {currentParentItem && (
            <>
              <span className="text-slate-400 dark:text-slate-600 font-sans">←</span>
              <span
                onClick={() => onSelectRoot(currentParentItem.id)}
                className={`cursor-pointer ${
                  currentLevel === 2
                    ? 'text-emerald-700 dark:text-emerald-400 font-bold'
                    : 'hover:text-emerald-700 dark:hover:text-emerald-400'
                }`}
              >
                {currentParentItem.nameAr}
              </span>
            </>
          )}

          {currentSubItem && (
            <>
              <span className="text-slate-400 dark:text-slate-600 font-sans">←</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                {currentSubItem.nameAr}
              </span>
            </>
          )}
        </div>

        {currentLevel > 1 && (
          <button
            type="button"
            onClick={onGoBack}
            className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 cursor-pointer pr-2"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>رجوع للخلف</span>
          </button>
        )}
      </div>

      {/* المستوى 1: الأمهات التصنيفية الـ 19 مع شارات الانتماء الفردي والمشترك */}
      {currentLevel === 1 && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1 flex items-center justify-between">
            <span>اختر الأم التصنيفية الأقرب لهوية محتواك:</span>
            <span className="text-[11px] font-mono text-slate-500">
              {filteredRootCategories.length} من أصل 19 أم معتمدة
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {filteredRootCategories.map((root) => {
              const isSelected = primaryCategory?.id === root.id;
              const affinity = getCreatorCategoryAffinity(root.id);
              const badge = getAffinityBadgeData(affinity);

              return (
                <div
                  key={root.id}
                  onClick={() => onSelectRoot(root.id)}
                  className={`group p-3 rounded-xl border transition-all cursor-pointer text-right flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors block">
                        {root.nameAr}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md border font-medium ${badge.badgeClass}`}>
                        {affinity === 'INDIVIDUAL_ONLY' && <User className="w-2.5 h-2.5" />}
                        {affinity === 'HYBRID_COMMON' && <Sparkles className="w-2.5 h-2.5" />}
                        <span>{badge.labelAr}</span>
                      </span>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors flex-shrink-0 mt-0.5" />
                  </div>

                  {root.descriptionAr && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                      {root.descriptionAr}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-stone-200 dark:border-slate-800/60">
                    <span>{root.nameEn}</span>
                    <span className="text-emerald-700 dark:text-emerald-400/80 group-hover:underline">
                      استعراض الفئات ←
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* المستوى 2: الفئات الفرعية التابعة للأم */}
      {currentLevel === 2 && currentParentItem && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1">
            الفئات الفرعية التابعة لـ{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">{currentParentItem.nameAr}</strong>:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {subCategories.map((sub) => {
              const isSelected = primaryCategory?.id === sub.id;

              return (
                <div
                  key={sub.id}
                  onClick={() => onSelectCategoryItem(sub)}
                  className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-right flex flex-col justify-between space-y-2 ${
                    isSelected
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                      {sub.nameAr}
                    </span>
                    <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" />
                  </div>

                  {sub.descriptionAr && (
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {sub.descriptionAr}
                    </p>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                    <span>{sub.nameEn}</span>
                    <span className="text-emerald-700 dark:text-emerald-400/80 group-hover:underline">
                      التخصصات الدقيقة ←
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* المستوى 3: التخصصات الدقيقة */}
      {currentLevel === 3 && currentSubItem && (
        <div className="space-y-2">
          <div className="text-xs text-slate-600 dark:text-slate-400 px-1">
            التخصصات الدقيقة التابعة لـ{' '}
            <strong className="text-emerald-700 dark:text-emerald-400">{currentSubItem.nameAr}</strong>:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {specializations.map((spec) => {
              const isSelectedPrimary = primaryCategory?.id === spec.id;
              const isSelectedSecondary = secondaryCategories.some(
                (s) => s.item.id === spec.id
              );

              return (
                <div
                  key={spec.id}
                  onClick={() => onSelectCategoryItem(spec)}
                  className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-right flex items-center justify-between gap-3 ${
                    isSelectedPrimary
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-slate-900 dark:text-white'
                      : isSelectedSecondary
                      ? 'bg-cyan-50 dark:bg-slate-800 border-cyan-500 text-slate-900 dark:text-slate-200'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-800/90 border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                        {spec.nameAr}
                      </span>
                      {isSelectedPrimary && (
                        <span className="text-[10px] bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                          الأساسي
                        </span>
                      )}
                      {isSelectedSecondary && (
                        <span className="text-[10px] bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-200 px-1.5 py-0.5 rounded font-semibold">
                          إضافي
                        </span>
                      )}
                    </div>
                    {spec.descriptionAr && (
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {spec.descriptionAr}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-500 font-mono">
                      {spec.nameEn}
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
