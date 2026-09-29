import React from 'react';
import { Radio, Video, History } from 'lucide-react';
import { CategoryType, PlatformType } from '../../../types';
import { CATEGORIES_LIST, PLATFORMS_LIST } from './filterConstants';

interface FilterCategoriesSectionProps {
  isAr: boolean;
  selectedCategory?: CategoryType | 'ALL';
  setSelectedCategory?: (c: CategoryType | 'ALL') => void;
}

export const FilterCategoriesSection: React.FC<FilterCategoriesSectionProps> = React.memo(({
  isAr,
  selectedCategory = 'ALL',
  setSelectedCategory,
}) => {
  return (
    <div className="space-y-2 pt-1 animate-fade-in">
      <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-cyan-400" />
          <span>{isAr ? 'فرز القنوات حسب التصنيف الإنساني العام' : 'Filter by General Category'}</span>
        </span>
        {selectedCategory !== 'ALL' && setSelectedCategory && (
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
          >
            {isAr ? 'عرض الكل' : 'Show All'}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
        {CATEGORIES_LIST.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory && setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                isSelected
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {isAr ? cat.labelAr : cat.labelEn}
            </button>
          );
        })}
      </div>
    </div>
  );
});

FilterCategoriesSection.displayName = 'FilterCategoriesSection';

interface FilterPlatformsSectionProps {
  isAr: boolean;
  selectedPlatform?: PlatformType | 'ALL';
  setSelectedPlatform?: (p: PlatformType | 'ALL') => void;
}

export const FilterPlatformsSection: React.FC<FilterPlatformsSectionProps> = React.memo(({
  isAr,
  selectedPlatform = 'ALL',
  setSelectedPlatform,
}) => {
  return (
    <div className="space-y-2 pt-1 animate-fade-in">
      <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-blue-400" />
          <span>{isAr ? 'فرز القنوات حسب المنصة الأصلية' : 'Filter by Host Platform'}</span>
        </span>
        {selectedPlatform !== 'ALL' && setSelectedPlatform && (
          <button
            type="button"
            onClick={() => setSelectedPlatform('ALL')}
            className="text-[10px] text-blue-400 hover:underline cursor-pointer"
          >
            {isAr ? 'عرض الكل' : 'Show All'}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
        {PLATFORMS_LIST.map((plat) => {
          const isSelected = selectedPlatform === plat.id;
          return (
            <button
              key={plat.id}
              type="button"
              onClick={() => setSelectedPlatform && setSelectedPlatform(plat.id)}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                isSelected
                  ? 'bg-blue-500 text-slate-950 shadow-md'
                  : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {isAr ? plat.labelAr : plat.labelEn}
            </button>
          );
        })}
      </div>
    </div>
  );
});

FilterPlatformsSection.displayName = 'FilterPlatformsSection';

interface FilterDormantSectionProps {
  isAr: boolean;
  showDormantChannels: boolean;
  setShowDormantChannels: React.Dispatch<React.SetStateAction<boolean>>;
  dormantCount: number;
}

export const FilterDormantSection: React.FC<FilterDormantSectionProps> = React.memo(({
  isAr,
  showDormantChannels,
  setShowDormantChannels,
  dormantCount,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 animate-fade-in bg-slate-950 p-3 rounded-xl border border-slate-800">
      <div className="flex items-center gap-2">
        <History className="w-4 h-4 text-amber-400" />
        <div>
          <span className="text-xs font-bold text-slate-200 block">
            {isAr
              ? 'عرض القنوات الميدانية الخاملة (45+ يوماً بدون تحديث)'
              : 'Display Dormant Channels (45+ days silent)'}
          </span>
          <span className="text-[10px] text-slate-400">
            {isAr
              ? 'القنوات الخاملة تتطلب كفالة وتوجيهاً عاجلاً لاستعادة زخم التغطية.'
              : 'Dormant channels require urgent sponsorship.'}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowDormantChannels((prev) => !prev)}
        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 min-h-[40px] touch-manipulation active:scale-95 shrink-0 ${
          showDormantChannels
            ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
            : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-amber-300'
        }`}
      >
        <History className="w-3.5 h-3.5" />
        <span>
          {showDormantChannels
            ? isAr
              ? 'إخفاء الخاملة'
              : 'Hide Dormant'
            : isAr
            ? 'تفعيل الخاملة'
            : 'Show Dormant'}
        </span>
        <span className="px-2 py-0.5 bg-slate-950/80 text-amber-300 rounded-full text-[10px] border border-amber-500/30 font-mono">
          {dormantCount}
        </span>
      </button>
    </div>
  );
});

FilterDormantSection.displayName = 'FilterDormantSection';
