import React from 'react';
import { FilterX, Globe, RotateCcw } from 'lucide-react';

import { Language } from '../../types';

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
  const isAr = lang === 'ar';

  return (
    <div className="text-center py-14 px-4 bg-slate-900/60 rounded-2xl border border-slate-800 space-y-4 max-w-2xl mx-auto my-6 shadow-lg">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-slate-400">
        {hasActiveFilters ? <FilterX className="w-7 h-7 text-amber-400" /> : <Globe className="w-7 h-7 text-slate-400" />}
      </div>

      <div className="space-y-1.5">
        <h4 className="text-base font-bold text-white">
          {isAr
            ? hasActiveFilters
              ? 'لا توجد قنوات أو مبادرات تطابق تقاطع الفلاتر المحددة'
              : 'لا توجد مبادرات إنسانية مدرجة حالياً'
            : hasActiveFilters
            ? 'No publishers match the combined filter criteria'
            : 'No humanitarian initiatives listed'}
        </h4>
        <p className="text-xs text-slate-400 max-w-lg mx-auto leading-relaxed">
          {isAr
            ? 'قد يكون سبب عدم وجود نتائج هو تعارض تقاطع الفئة الإعلامية مع تخصص المبادرة أو النطاق الجغرافي المحدد. يمكنك تصفير الفلاتر لاستعادة القائمة الكاملة.'
            : 'The absence of results may be caused by conflicting filter intersections (e.g. category vs domain or geographical region). You can reset all filters to restore full visibility.'}
        </p>
      </div>

      {hasActiveFilters && onResetFilters && (
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-[0_0_15px_rgba(16,185,129,0.25)] hover:shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isAr ? 'تصفير الفلاتر واستعادة كافة المبادرات' : 'Reset Filters & Restore All'}</span>
          </button>
        </div>
      )}
    </div>
  );
});

