import React from 'react';
import { Radio, Video, History } from 'lucide-react';
import { CategoryType, Language, PlatformType } from '../../../types';
import { CATEGORIES_LIST, PLATFORMS_LIST } from './filterConstants';
import { getCategoryLabel } from '../../../lib/i18n';
import { getLocalizedPlatformLabel } from '../../../lib/i18n/publisher';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface FilterCategoriesSectionProps {
  isAr: boolean;
  lang?: Language;
  selectedCategory?: CategoryType | 'ALL';
  setSelectedCategory?: (c: CategoryType | 'ALL') => void;
}

export const FilterCategoriesSection: React.FC<FilterCategoriesSectionProps> = React.memo(({
  isAr,
  lang,
  selectedCategory = 'ALL',
  setSelectedCategory,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="space-y-2 pt-1 animate-fade-in">
      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>{s.flCategoriesTitle}</span>
        </span>
        {selectedCategory !== 'ALL' && setSelectedCategory && (
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className="text-[10px] text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            {s.flShowAllBtn}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
        {CATEGORIES_LIST.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          const label = cat.id === 'ALL' ? s.flAllCategoriesBtn : getCategoryLabel(cat.id, resolvedLang);
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory && setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                isSelected
                  ? 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-md'
                  : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              {label}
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
  lang?: Language;
  selectedPlatform?: PlatformType | 'ALL';
  setSelectedPlatform?: (p: PlatformType | 'ALL') => void;
}

export const FilterPlatformsSection: React.FC<FilterPlatformsSectionProps> = React.memo(({
  isAr,
  lang,
  selectedPlatform = 'ALL',
  setSelectedPlatform,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="space-y-2 pt-1 animate-fade-in">
      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-sky-600 dark:text-blue-400" />
          <span>{s.flPlatformsTitle}</span>
        </span>
        {selectedPlatform !== 'ALL' && setSelectedPlatform && (
          <button
            type="button"
            onClick={() => setSelectedPlatform('ALL')}
            className="text-[10px] text-sky-700 dark:text-blue-400 hover:underline cursor-pointer"
          >
            {s.flShowAllBtn}
          </button>
        )}
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
        {PLATFORMS_LIST.map((plat) => {
          const isSelected = selectedPlatform === plat.id;
          const label = plat.id === 'ALL' ? s.flAllPlatformsBtn : getLocalizedPlatformLabel(plat.id, resolvedLang);
          return (
            <button
              key={plat.id}
              type="button"
              onClick={() => setSelectedPlatform && setSelectedPlatform(plat.id)}
              className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                isSelected
                  ? 'bg-sky-600 dark:bg-blue-500 text-white dark:text-slate-950 shadow-md'
                  : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              {label}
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
  lang?: Language;
  showDormantChannels: boolean;
  setShowDormantChannels: React.Dispatch<React.SetStateAction<boolean>>;
  dormantCount: number;
}

export const FilterDormantSection: React.FC<FilterDormantSectionProps> = React.memo(({
  isAr,
  lang,
  showDormantChannels,
  setShowDormantChannels,
  dormantCount,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 animate-fade-in bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
      <div className="flex items-center gap-2">
        <History className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <div>
          <span className="text-xs font-bold text-slate-900 dark:text-slate-200 block">
            {s.flDormantTitle}
          </span>
          <span className="text-[10px] text-slate-600 dark:text-slate-400">
            {s.flDormantDesc}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowDormantChannels((prev) => !prev)}
        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 min-h-[40px] touch-manipulation active:scale-95 shrink-0 ${
          showDormantChannels
            ? 'bg-amber-500 text-white dark:text-slate-950 border-amber-500 dark:border-amber-400 shadow-md'
            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:text-amber-700 dark:hover:text-amber-300'
        }`}
      >
        <History className="w-3.5 h-3.5" />
        <span>{showDormantChannels ? s.flHideDormantBtn : s.flShowDormantBtn}</span>
        <span className="px-2 py-0.5 bg-amber-50 dark:bg-slate-950/80 text-amber-800 dark:text-amber-300 rounded-full text-[10px] border border-amber-200 dark:border-amber-500/30 font-mono">
          {dormantCount}
        </span>
      </button>
    </div>
  );
});

FilterDormantSection.displayName = 'FilterDormantSection';
