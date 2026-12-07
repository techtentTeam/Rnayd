import React from 'react';
import { Globe, Layers, Sparkles, X } from 'lucide-react';
import {
  CategoryType,
  IndividualContentDomain,
  Language,
  PlatformType,
  VolunteerWorkDomain,
} from '../../types';
import { translations, getCategoryLabel } from '../../lib/i18n';

export type SearchDiscoveryMode = 'DOMAINS' | 'CATEGORIES' | 'PLATFORMS_ECOSYSTEM';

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
  selectedContentDomain: IndividualContentDomain | 'ALL';
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onResetDomains: () => void;
  selectedCategory: CategoryType | 'ALL';
  onResetCategory: () => void;
  hasPlatformEcosystemFilter: boolean;
  onResetEcosystem: () => void;
}

export const DiscoveryModeTabs: React.FC<DiscoveryModeTabsProps> = React.memo(({
  lang,
  activeChipMode,
  onChangeMode,
  selectedContentDomain,
  selectedVolunteerDomain,
  onResetDomains,
  selectedCategory,
  onResetCategory,
  hasPlatformEcosystemFilter,
  onResetEcosystem,
}) => {
  const t = translations[lang];

  return (
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="flex items-center gap-1.5 p-1 bg-[#F4EFE6] dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 overflow-x-auto max-w-full">
        <button
          type="button"
          onClick={() => onChangeMode('DOMAINS')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
            activeChipMode === 'DOMAINS'
              ? 'bg-[#7030A0] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t.mktModeDomains}</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('CATEGORIES')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
            activeChipMode === 'CATEGORIES'
              ? 'bg-[#7030A0] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t.mktModeCategories}</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeMode('PLATFORMS_ECOSYSTEM')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
            activeChipMode === 'PLATFORMS_ECOSYSTEM'
              ? 'bg-[#7030A0] text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Globe className={`w-3.5 h-3.5 ${activeChipMode === 'PLATFORMS_ECOSYSTEM' ? 'text-white' : 'text-sky-600 dark:text-sky-400'}`} />
          <span>{t.mktModePlatforms}</span>
        </button>
      </div>

      {activeChipMode === 'DOMAINS' && (selectedContentDomain !== 'ALL' || selectedVolunteerDomain !== 'ALL') && (
        <button
          type="button"
          onClick={onResetDomains}
          className="text-[11px] text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 font-semibold flex items-center gap-1 hover:underline"
        >
          <X className="w-3 h-3" />
          <span>{t.mktResetFieldBtn}</span>
        </button>
      )}

      {activeChipMode === 'CATEGORIES' && selectedCategory !== 'ALL' && (
        <button
          type="button"
          onClick={onResetCategory}
          className="text-[11px] text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
        >
          <X className="w-3 h-3" />
          <span>{t.mktAllCategoriesBtn}</span>
        </button>
      )}

      {activeChipMode === 'PLATFORMS_ECOSYSTEM' && hasPlatformEcosystemFilter && (
        <button
          type="button"
          onClick={onResetEcosystem}
          className="text-[11px] text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
        >
          <X className="w-3 h-3" />
          <span>{t.mktResetPlatformsBtn}</span>
        </button>
      )}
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
        className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition border ${
          selectedCategory === 'ALL'
            ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-sm'
            : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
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
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition border ${
              isSelected
                ? 'bg-emerald-50 text-emerald-800 border-emerald-500 dark:bg-slate-800 dark:text-white dark:border-emerald-500 shadow-sm font-bold'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            <span>{getCategoryLabel(cat, lang)}</span>
            {count > 0 && (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-emerald-100 text-emerald-800 dark:bg-slate-700 dark:text-slate-200' : 'bg-white/80 text-slate-950'}`}>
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
