import React from 'react';
import { Globe, Layers } from 'lucide-react';
import { CategoryType, Language } from '../../types';
import { translations, getCategoryLabel } from '../../lib/i18n';

export type SearchDiscoveryMode = 'CATEGORIES' | 'PLATFORMS_ECOSYSTEM';

const CATEGORIES: CategoryType[] = [
  'FIELD_REPORTING',
  'RELIEF_AND_MEDICAL',
  'SHELTER_AND_FOOD',
  'CIVIL_DEFENSE_RESCUE',
  'YOUTH_AND_RESILIENCE',
  'COMMUNITY_NEWS',
];

export interface DiscoveryModeTabsProps {
  lang: Language;
  activeChipMode: SearchDiscoveryMode;
  onChangeMode: (mode: SearchDiscoveryMode) => void;
}

export const DiscoveryModeTabs: React.FC<DiscoveryModeTabsProps> = React.memo(({
  lang,
  activeChipMode,
  onChangeMode,
}) => {
  const t = translations[lang];

  return (
    <div className="flex items-center gap-1.5 p-1 bg-stone-100 dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 overflow-x-auto max-w-full w-fit">
      <button
        type="button"
        onClick={() => onChangeMode('CATEGORIES')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
          activeChipMode === 'CATEGORIES'
            ? 'bg-[#7030A0] text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        <Layers className="w-3.5 h-3.5" />
        <span>{t.mktModeCategories}</span>
      </button>
      <button
        type="button"
        onClick={() => onChangeMode('PLATFORMS_ECOSYSTEM')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
          activeChipMode === 'PLATFORMS_ECOSYSTEM'
            ? 'bg-[#7030A0] text-white shadow-xs'
            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
        }`}
      >
        <Globe className="w-3.5 h-3.5" />
        <span>{t.mktModePlatforms}</span>
      </button>
    </div>
  );
});

DiscoveryModeTabs.displayName = 'DiscoveryModeTabs';

export interface CategoryChipsRowProps {
  lang: Language;
  selectedCategory: CategoryType | 'ALL';
  categoryCounts: Record<string, number>;
  onSelectCategory: (category: CategoryType | 'ALL') => void;
}

export const CategoryChipsRow: React.FC<CategoryChipsRowProps> = React.memo(({
  lang,
  selectedCategory,
  categoryCounts,
  onSelectCategory,
}) => {
  const t = translations[lang];

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
        {t.filterCategory}:
      </span>
      <button
        type="button"
        onClick={() => onSelectCategory('ALL')}
        className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border cursor-pointer ${
          selectedCategory === 'ALL'
            ? 'bg-[#7030A0] text-white border-[#7030A0] shadow-xs'
            : 'bg-white hover:bg-stone-50 text-slate-700 border-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
        }`}
      >
        {t.mktAllCategoriesBtn}
      </button>
      {CATEGORIES.map((cat) => {
        const isSelected = selectedCategory === cat;
        const count = categoryCounts[cat] || 0;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(isSelected ? 'ALL' : cat)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border cursor-pointer ${
              isSelected
                ? 'bg-[#7030A0] text-white border-[#7030A0] shadow-xs'
                : 'bg-white hover:bg-stone-50 text-slate-700 border-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
            }`}
          >
            <span>{getCategoryLabel(cat, lang)}</span>
            {count > 0 && (
              <span
                className={`text-[10px] px-1.5 rounded-full ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-stone-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
});

CategoryChipsRow.displayName = 'CategoryChipsRow';
