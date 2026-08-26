import React from 'react';
import { Globe } from 'lucide-react';
import { Language } from '../../types';

interface MarketplaceEmptyStateProps {
  lang: Language;
}

export const MarketplaceEmptyState: React.FC<MarketplaceEmptyStateProps> = ({ lang }) => {
  return (
    <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800 space-y-3">
      <Globe className="w-10 h-10 text-slate-600 mx-auto" />
      <h4 className="text-sm font-semibold text-slate-300">
        {lang === 'ar'
          ? 'لا توجد قنوات أو مبادرات مطابقة للفرز المحدد'
          : 'No publishers or initiatives match the selected filter criteria'}
      </h4>
      <p className="text-xs text-slate-500 max-w-md mx-auto">
        {lang === 'ar'
          ? 'جرّب توسيع نطاق البحث باختيار "كافة القطاعات" أو "كافة مجالات المبادرات" لعرض كافة المبادرات الإنسانية المتاحة.'
          : 'Try broadening your search by selecting "All Sectors" or "All Volunteer Domains".'}
      </p>
    </div>
  );
};
