/**
 * Creator Search Results List with Fallback Guidance
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { Check, ChevronLeft } from 'lucide-react';
import {
  ContentCreatorCategoryItem,
  TaxonomySearchResult,
  CategoryPathItem,
} from '../../types';
import {
  getCreatorCategoryAffinity,
  getAffinityBadgeData,
} from '../../lib/taxonomyAffinity';

export interface CreatorSearchResultsListProps {
  searchQuery: string;
  searchResults: TaxonomySearchResult[];
  primaryCategory: ContentCreatorCategoryItem | null;
  secondaryCategories: {
    item: ContentCreatorCategoryItem;
    path: CategoryPathItem[];
    pathAr: string;
  }[];
  onSelectSearchResult: (result: TaxonomySearchResult) => void;
  onClearSearch: () => void;
}

export const CreatorSearchResultsList: React.FC<CreatorSearchResultsListProps> = React.memo(({
  searchQuery,
  searchResults,
  primaryCategory,
  secondaryCategories,
  onSelectSearchResult,
  onClearSearch,
}) => {
  return (
    <div id="creator-taxonomy-search-results" className="space-y-2 max-h-72 overflow-y-auto pr-1">
      <div className="flex items-center justify-between text-xs text-slate-400 px-1">
        <span>
          نتائج البحث عن: <strong className="text-emerald-300">"{searchQuery}"</strong>
        </span>
        <span>{searchResults.length} نتيجة مقترحة متوافقة</span>
      </div>

      {searchResults.length === 0 ? (
        <div className="text-center py-6 px-4 bg-slate-900/90 border border-slate-800 rounded-xl text-slate-300 space-y-3">
          <div className="flex items-center justify-center gap-1.5 text-amber-400 font-bold text-xs">
            <span>💡 توصية المستشار الذكي للتصنيف التقريبي</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            لم نجد تصنيفاً يطابق عبارة <strong className="text-white">"{searchQuery}"</strong> حرفياً، ولكن نظام الفهرسة الشاملة يوصيك باختيار <span className="text-emerald-400 font-semibold">الأم الأقرب لطبيعة نشاطك</span> (مثل أم "اليوميات وتوثيق الحياة" أو "المجتمع والنشاط الإنساني")، مع إمكانية إضافة حتى 3 تصنيفات ثانوية لاحقاً.
          </p>
          <div className="text-[11px] text-emerald-300/90 bg-emerald-950/50 border border-emerald-500/30 rounded-lg p-2 font-medium">
            🛡️ مبدأ انعدام الجزاء: اختيار تصنيف تقريبي لا يقلل إطلاقاً من نقاط العدالة (FairScore)، ويساعد فريق التدقيق على اقتراح التصنيف الأدق بالتشاور معك.
          </div>
          <button
            type="button"
            onClick={onClearSearch}
            className="text-xs text-emerald-400 hover:text-emerald-300 underline inline-block cursor-pointer font-bold pt-1"
          >
            ← العودة للتصفح الهرمي لاختيار التصنيف الأقرب
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2">
          {searchResults.map((res) => {
            const isSelectedPrimary = primaryCategory?.id === res.item.id;
            const isSelectedSecondary = secondaryCategories.some(
              (s) => s.item.id === res.item.id
            );
            const rootId = res.path && res.path.length > 0 ? res.path[0].id : res.item.id;
            const affinity = getCreatorCategoryAffinity(res.item.id, rootId);
            const badge = getAffinityBadgeData(affinity);

            return (
              <div
                key={res.item.id}
                onClick={() => onSelectSearchResult(res)}
                className={`group p-3 rounded-xl border transition-all cursor-pointer text-right flex items-center justify-between gap-3 ${
                  isSelectedPrimary
                    ? 'bg-emerald-950/50 border-emerald-500 text-white'
                    : isSelectedSecondary
                    ? 'bg-slate-800/80 border-cyan-500/40 text-slate-200'
                    : 'bg-slate-950/60 hover:bg-slate-800/90 border-slate-800 hover:border-emerald-500/50 text-slate-200'
                }`}
              >
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                      {res.item.nameAr}
                    </span>
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                      المستوى {res.item.level}
                    </span>
                    <span className={`inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.5 rounded border ${badge.badgeClass}`}>
                      <span>{badge.labelAr}</span>
                    </span>
                    {isSelectedPrimary && (
                      <span className="text-[10px] bg-emerald-900 text-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                        الأساسي
                      </span>
                    )}
                    {isSelectedSecondary && (
                      <span className="text-[10px] bg-cyan-950 text-cyan-200 px-1.5 py-0.5 rounded font-semibold">
                        إضافي
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-emerald-400/90 font-mono truncate">
                    {res.pathAr}
                  </p>
                  {res.item.descriptionAr && (
                    <p className="text-[11px] text-slate-400 line-clamp-1">
                      {res.item.descriptionAr}
                    </p>
                  )}
                </div>

                <div className="flex-shrink-0 text-slate-400 group-hover:text-emerald-400 transition-colors">
                  {isSelectedPrimary || isSelectedSecondary ? (
                    <Check className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <ChevronLeft className="w-5 h-5" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});
