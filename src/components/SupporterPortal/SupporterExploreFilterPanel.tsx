import React from 'react';
import {
  CategoryType,
  PlatformType,
  GeopoliticalRegionCode,
  VolunteerWorkDomain,
  IndividualContentDomain,
  CrisisNatureType,
} from '../../types';
import { Language } from '../../types/core.types';
import { translations } from '../../lib/i18n';
import { FilterPanelHeader } from './filters/FilterPanelHeader';
import { FilterNavTabs, FilterSubTab } from './filters/FilterNavTabs';
import { FilterSearchSortTab } from './filters/FilterSearchSortTab';
import { FilterRegionTab } from './filters/FilterRegionTab';
import { FilterDomainsTab } from './filters/FilterDomainsTab';
import { FilterCrisisTab } from './filters/FilterCrisisTab';
import {
  FilterCategoriesSection,
  FilterPlatformsSection,
  FilterDormantSection,
} from './filters/FilterTaxonomyTab';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

export interface SupporterExploreFilterPanelProps {
  isAr: boolean;
  lang: Language;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory?: CategoryType | 'ALL';
  setSelectedCategory?: (c: CategoryType | 'ALL') => void;
  selectedPlatform?: PlatformType | 'ALL';
  setSelectedPlatform?: (p: PlatformType | 'ALL') => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  setSelectedGeopoliticalRegion?: (r: GeopoliticalRegionCode | 'ALL') => void;
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  setSelectedVolunteerDomain?: (v: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  setSelectedContentDomain?: (c: IndividualContentDomain | 'ALL') => void;
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  setSelectedCrisisNature?: (cr: CrisisNatureType | 'ALL') => void;
  isIpc5Only?: boolean;
  setIsIpc5Only?: React.Dispatch<React.SetStateAction<boolean>> | ((b: boolean | ((prev: boolean) => boolean)) => void);
  sortBy: string;
  setSortBy: (s: any) => void;
  showDormantChannels: boolean;
  setShowDormantChannels: React.Dispatch<React.SetStateAction<boolean>>;
  dormantCount: number;
  totalChannelsCount: number;
  onResetFilters: () => void;
}

export const SupporterExploreFilterPanel: React.FC<SupporterExploreFilterPanelProps> = React.memo(({
  isAr,
  lang,
  searchQuery,
  setSearchQuery,
  selectedCategory = 'ALL',
  setSelectedCategory,
  selectedPlatform = 'ALL',
  setSelectedPlatform,
  selectedRegion,
  setSelectedRegion,
  selectedGeopoliticalRegion = 'ALL',
  setSelectedGeopoliticalRegion,
  selectedVolunteerDomain = 'ALL',
  setSelectedVolunteerDomain,
  selectedContentDomain = 'ALL',
  setSelectedContentDomain,
  selectedCrisisNature = 'ALL',
  setSelectedCrisisNature,
  isIpc5Only = false,
  setIsIpc5Only,
  sortBy,
  setSortBy,
  showDormantChannels,
  setShowDormantChannels,
  dormantCount,
  totalChannelsCount,
  onResetFilters,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.en;
  const [isFilterAccordionOpen, setIsFilterAccordionOpen] = React.useState(true);
  const [activeSubTab, setActiveSubTab] = React.useState<FilterSubTab>('SEARCH_SORT');

  const isAnyFilterActive = React.useMemo(() => {
    return Boolean(
      searchQuery.trim() ||
      selectedCategory !== 'ALL' ||
      selectedPlatform !== 'ALL' ||
      selectedRegion !== 'ALL' ||
      (selectedGeopoliticalRegion && selectedGeopoliticalRegion !== 'ALL') ||
      (selectedVolunteerDomain && selectedVolunteerDomain !== 'ALL') ||
      (selectedContentDomain && selectedContentDomain !== 'ALL') ||
      (selectedCrisisNature && selectedCrisisNature !== 'ALL') ||
      isIpc5Only ||
      showDormantChannels ||
      sortBy !== 'FAIR'
    );
  }, [
    searchQuery,
    selectedCategory,
    selectedPlatform,
    selectedRegion,
    selectedGeopoliticalRegion,
    selectedVolunteerDomain,
    selectedContentDomain,
    selectedCrisisNature,
    isIpc5Only,
    showDormantChannels,
    sortBy,
  ]);

  const handleToggleAccordion = React.useCallback(() => {
    setIsFilterAccordionOpen((prev) => !prev);
  }, []);

  return (
    <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/30 rounded-2xl shadow-sm dark:shadow-xl transition-all duration-300 overflow-hidden">
      <FilterPanelHeader
        isAr={resolvedLang === 'ar'}
        lang={resolvedLang}
        totalChannelsCount={totalChannelsCount}
        isFilterAccordionOpen={isFilterAccordionOpen}
        isAnyFilterActive={isAnyFilterActive}
        onToggleAccordion={handleToggleAccordion}
        onResetFilters={onResetFilters}
      />

      <div
        id="supporter-filter-accordion-panel"
        role="region"
        aria-labelledby="supporter-filter-accordion-header"
        className={`grid transition-all duration-300 ease-in-out border-stone-200 dark:border-slate-800/80 bg-[#FAF8F4] dark:bg-slate-950/60 ${
          isFilterAccordionOpen
            ? 'grid-rows-[1fr] opacity-100 p-3.5 sm:p-4 pt-3 border-t'
            : 'grid-rows-[0fr] opacity-0 p-0 overflow-hidden border-t-0'
        }`}
      >
        <div className="overflow-hidden space-y-3.5">
          <FilterNavTabs
            isAr={resolvedLang === 'ar'}
            lang={resolvedLang}
            activeSubTab={activeSubTab}
            setActiveSubTab={setActiveSubTab}
            selectedCategory={selectedCategory}
            selectedPlatform={selectedPlatform}
            selectedRegion={selectedRegion}
            selectedGeopoliticalRegion={selectedGeopoliticalRegion}
            selectedVolunteerDomain={selectedVolunteerDomain}
            selectedContentDomain={selectedContentDomain}
            selectedCrisisNature={selectedCrisisNature}
            isIpc5Only={isIpc5Only}
            dormantCount={dormantCount}
          />

          {activeSubTab === 'SEARCH_SORT' && (
            <FilterSearchSortTab
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              sortBy={sortBy}
              setSortBy={setSortBy}
              searchPlaceholder={t.searchPlaceholder}
              fairEngineSorting={t.fairEngineSorting}
              visitCountSorting={t.visitCountSorting}
              verificationSorting={t.verificationSorting}
            />
          )}

          {activeSubTab === 'REGION' && (
            <FilterRegionTab
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              selectedGeopoliticalRegion={selectedGeopoliticalRegion}
              setSelectedGeopoliticalRegion={setSelectedGeopoliticalRegion}
              selectedRegion={selectedRegion}
              setSelectedRegion={setSelectedRegion}
              allRegionsLabel={t.allRegions}
            />
          )}

          {activeSubTab === 'DOMAINS' && (
            <FilterDomainsTab
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              selectedVolunteerDomain={selectedVolunteerDomain}
              setSelectedVolunteerDomain={setSelectedVolunteerDomain}
              selectedContentDomain={selectedContentDomain}
              setSelectedContentDomain={setSelectedContentDomain}
            />
          )}

          {activeSubTab === 'CRISIS' && (
            <FilterCrisisTab
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              isIpc5Only={isIpc5Only}
              setIsIpc5Only={setIsIpc5Only}
              selectedCrisisNature={selectedCrisisNature}
              setSelectedCrisisNature={setSelectedCrisisNature}
            />
          )}

          {activeSubTab === 'CATEGORIES' && (
            <FilterCategoriesSection
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
          )}

          {activeSubTab === 'PLATFORMS' && (
            <FilterPlatformsSection
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              selectedPlatform={selectedPlatform}
              setSelectedPlatform={setSelectedPlatform}
            />
          )}

          {activeSubTab === 'STATUS' && (
            <FilterDormantSection
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              showDormantChannels={showDormantChannels}
              setShowDormantChannels={setShowDormantChannels}
              dormantCount={dormantCount}
            />
          )}
        </div>
      </div>
    </div>
  );
});

SupporterExploreFilterPanel.displayName = 'SupporterExploreFilterPanel';
