import React, { useCallback, useMemo, useState } from 'react';
import { ArrowUpDown, FilterX, Search, SlidersHorizontal, X, Zap } from 'lucide-react';
import {
  CategoryType,
  ContinentCode,
  CrisisNatureType,
  GeopoliticalRegionCode,
  IndividualContentDomain,
  Language,
  PlatformType,
  Publisher,
  PublisherEntityType,
  SortByType,
  VolunteerWorkDomain,
} from '../types';
import { GEOPOLITICAL_REGIONS, getRegionsForContinent } from '../lib/geoData';
import { getCategoryLabel, translations } from '../lib/i18n';
import { getLocalizedCountryLabel, getLocalizedPlatformLabel } from '../lib/i18n/publisher';
import { getMarketplaceSortOptions } from '../lib/i18n/bundles/bundle3a/emptyStateResolver';
import { getUnifiedFilterToggleLabels } from '../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { CorePlatformFilterSheet } from './filters/CorePlatformFilterSheet';

interface GlobalGeographicFilterBarProps {
  lang: Language;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  selectedCategory?: CategoryType | 'ALL';
  onSelectCategory?: (category: CategoryType | 'ALL') => void;
  selectedPlatform?: PlatformType | 'ALL';
  onSelectPlatform?: (platform: PlatformType | 'ALL') => void;
  categoryCounts?: Record<string, number>;
  selectedEntityType: PublisherEntityType | 'ALL';
  onSelectEntityType: (type: PublisherEntityType | 'ALL') => void;
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  selectedContinent: ContinentCode | 'ALL';
  onSelectContinent: (continent: ContinentCode | 'ALL') => void;
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  onSelectGeopoliticalRegion: (region: GeopoliticalRegionCode | 'ALL') => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  availableCountries: string[];
  selectedCrisisNature: CrisisNatureType | 'ALL';
  onSelectCrisisNature: (crisis: CrisisNatureType | 'ALL') => void;
  onSelectHotspot: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
  isAiUnRankingEnabled: boolean;
  onToggleAiUnRanking: () => void;
  onOpenUnBriefModal: () => void;
  publisherCount: number;
  totalPublishersCount: number;
  creatorDomainCounts?: Record<string, number>;
  volunteerDomainCounts?: Record<string, number>;
  countryPublisherCounts?: Record<string, number>;
  crisisNatureCounts?: Record<string, number>;
  continentPublisherCounts?: Record<string, number>;
  regionPublisherCounts?: Record<string, number>;
  hasActiveFilters?: boolean;
  onReset?: () => void;
  sortBy?: SortByType;
  onSortChange?: (newSort: SortByType) => void;
  processedPublishers?: Publisher[];
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
}

interface ActiveChip {
  key: string;
  label: string;
  onRemove: () => void;
}

/* Unified One-Bar Command Strip + Slide-Over Tabbed Filter Sheet (CorePlatformView) */
export const GlobalGeographicFilterBar: React.FC<GlobalGeographicFilterBarProps> = React.memo(({
  lang,
  searchQuery = '',
  onSearchChange,
  selectedCategory = 'ALL',
  onSelectCategory,
  selectedPlatform = 'ALL',
  onSelectPlatform,
  categoryCounts = {},
  selectedEntityType,
  onSelectEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
  selectedContinent,
  onSelectContinent,
  selectedGeopoliticalRegion,
  onSelectGeopoliticalRegion,
  selectedCountry,
  onSelectCountry,
  availableCountries,
  selectedCrisisNature,
  onSelectCrisisNature,
  onSelectHotspot,
  isAiUnRankingEnabled,
  onToggleAiUnRanking,
  onOpenUnBriefModal,
  publisherCount,
  totalPublishersCount,
  creatorDomainCounts = {},
  volunteerDomainCounts = {},
  countryPublisherCounts = {},
  crisisNatureCounts = {},
  continentPublisherCounts = {},
  regionPublisherCounts = {},
  hasActiveFilters,
  onReset,
  sortBy = 'FAIR',
  onSortChange,
  processedPublishers = [],
  onOpenFocusMode,
}) => {
  const t = translations[lang] || translations.ar;
  const toggleLabels = useMemo(() => getUnifiedFilterToggleLabels(lang), [lang]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const availableRegions = useMemo(() => {
    if (selectedContinent === 'ALL') return Object.values(GEOPOLITICAL_REGIONS);
    return getRegionsForContinent(selectedContinent);
  }, [selectedContinent]);

  const sortOptions = useMemo(() => getMarketplaceSortOptions(t), [t]);
  const activeSortLabel = useMemo(
    () => sortOptions.find((opt) => opt.value === sortBy)?.label || t.mktBadgeFair,
    [sortOptions, sortBy, t.mktBadgeFair]
  );

  const activeChips = useMemo<ActiveChip[]>(() => {
    const chips: ActiveChip[] = [];
    if (selectedEntityType !== 'ALL') {
      chips.push({
        key: 'entity',
        label: selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? t.pillarColShort : t.pillarIndShort,
        onRemove: () => onSelectEntityType('ALL'),
      });
    }
    if (selectedPlatform !== 'ALL') {
      chips.push({
        key: 'platform',
        label: getLocalizedPlatformLabel(selectedPlatform, lang),
        onRemove: () => onSelectPlatform?.('ALL'),
      });
    }
    if (selectedCountry !== 'ALL') {
      chips.push({
        key: 'country',
        label: getLocalizedCountryLabel(selectedCountry, lang),
        onRemove: () => onSelectCountry('ALL'),
      });
    }
    if (selectedCategory !== 'ALL') {
      chips.push({
        key: 'category',
        label: getCategoryLabel(selectedCategory, lang),
        onRemove: () => onSelectCategory?.('ALL'),
      });
    }
    if (selectedContinent !== 'ALL') {
      chips.push({
        key: 'continent',
        label: selectedContinent,
        onRemove: () => onSelectContinent('ALL'),
      });
    }
    if (selectedGeopoliticalRegion !== 'ALL') {
      chips.push({
        key: 'region',
        label: selectedGeopoliticalRegion,
        onRemove: () => onSelectGeopoliticalRegion('ALL'),
      });
    }
    if (selectedCrisisNature !== 'ALL') {
      chips.push({
        key: 'crisis',
        label: selectedCrisisNature,
        onRemove: () => onSelectCrisisNature('ALL'),
      });
    }
    if (selectedVolunteerDomain !== 'ALL') {
      chips.push({
        key: 'volunteerDomain',
        label: selectedVolunteerDomain,
        onRemove: () => onSelectVolunteerDomain('ALL'),
      });
    }
    if (selectedContentDomain !== 'ALL') {
      chips.push({
        key: 'contentDomain',
        label: selectedContentDomain,
        onRemove: () => onSelectContentDomain?.('ALL'),
      });
    }
    if (isAiUnRankingEnabled) {
      chips.push({
        key: 'unRanking',
        label: t.mktBadgeUnUrgency,
        onRemove: onToggleAiUnRanking,
      });
    }
    return chips;
  }, [
    selectedEntityType,
    selectedPlatform,
    selectedCountry,
    selectedCategory,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCrisisNature,
    selectedVolunteerDomain,
    selectedContentDomain,
    isAiUnRankingEnabled,
    lang,
    t,
    onSelectEntityType,
    onSelectPlatform,
    onSelectCountry,
    onSelectCategory,
    onSelectContinent,
    onSelectGeopoliticalRegion,
    onSelectCrisisNature,
    onSelectVolunteerDomain,
    onSelectContentDomain,
    onToggleAiUnRanking,
  ]);

  const filterBadgeCount = activeChips.length;
  const showClearBtn = hasActiveFilters ?? (filterBadgeCount > 0 || Boolean(searchQuery.trim()));

  const handleReset = useCallback(() => {
    if (onReset) {
      onReset();
      return;
    }
    onSearchChange?.('');
    onSelectEntityType('ALL');
    onSelectVolunteerDomain('ALL');
    onSelectContentDomain?.('ALL');
    onSelectCategory?.('ALL');
    onSelectPlatform?.('ALL');
    onSelectContinent('ALL');
    onSelectGeopoliticalRegion('ALL');
    onSelectCountry('ALL');
    onSelectCrisisNature('ALL');
  }, [
    onReset,
    onSearchChange,
    onSelectEntityType,
    onSelectVolunteerDomain,
    onSelectContentDomain,
    onSelectCategory,
    onSelectPlatform,
    onSelectContinent,
    onSelectGeopoliticalRegion,
    onSelectCountry,
    onSelectCrisisNature,
  ]);

  const handleOpenSheet = useCallback(() => setIsSheetOpen(true), []);
  const handleCloseSheet = useCallback(() => setIsSheetOpen(false), []);

  return (
    <div id="global-geographic-filter-container" className="space-y-2 w-full">
      {/* Single Sleek Command Bar */}
      <div className="bg-white dark:bg-slate-900/95 border border-stone-200 dark:border-slate-800 rounded-2xl p-2 flex flex-col sm:flex-row sm:items-center gap-2 shadow-2xs">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute top-2.5 start-3 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder={t.mktSearchPlaceholder}
            aria-label={t.mktSearchHubTitle}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200/80 dark:border-slate-800 rounded-xl ps-9 pe-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[#7030A0] transition"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onSortChange && (
            <div className="relative flex-1 sm:flex-initial min-w-0">
              <label htmlFor="dynamic-sort-select" className="sr-only">
                {t.mktDynamicSortAria}
              </label>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute top-2.5 start-2.5 pointer-events-none" />
              <select
                id="dynamic-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortByType)}
                className="w-full sm:w-auto sm:max-w-[190px] appearance-none bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200/80 dark:border-slate-800 rounded-xl ps-8 pe-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:border-[#7030A0] cursor-pointer truncate"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            id="unified-advanced-filters-toggle-btn"
            type="button"
            onClick={handleOpenSheet}
            aria-haspopup="dialog"
            aria-expanded={isSheetOpen}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer shrink-0 min-h-[36px] ${
              filterBadgeCount > 0
                ? 'bg-[#7030A0] text-white border-[#7030A0]'
                : 'bg-stone-50 hover:bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">{toggleLabels.openAdvanced}</span>
            {filterBadgeCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 rounded-full bg-white/20 text-white">
                {filterBadgeCount}
              </span>
            )}
          </button>

          {onOpenFocusMode && processedPublishers.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenFocusMode(processedPublishers)}
              title={t.mktFocusFilteredTitle}
              aria-label={t.mktFocusFilteredTitle}
              className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-stone-50 hover:bg-amber-50 text-amber-600 border border-stone-200 hover:border-amber-300 dark:bg-slate-800/80 dark:hover:bg-amber-500/15 dark:text-amber-400 dark:border-slate-700 transition cursor-pointer shrink-0"
            >
              <Zap className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Active Filter Chips (Hidden by default when no filter is active) */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 hover:bg-stone-200/80 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-medium border border-stone-200 dark:border-slate-700 transition cursor-pointer"
            >
              <span className="truncate max-w-[160px]">{chip.label}</span>
              <X className="w-3 h-3 text-slate-500 shrink-0" />
            </button>
          ))}
          {showClearBtn && (
            <button
              id="global-filter-header-reset-btn"
              type="button"
              onClick={handleReset}
              title={t.geoFilterResetTitle}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40 text-[11px] font-semibold transition cursor-pointer"
            >
              <FilterX className="w-3 h-3 shrink-0" />
              <span>{t.mktClearFiltersBtn}</span>
            </button>
          )}
        </div>
      )}

      {/* Single Quiet Summary Line */}
      <div className="flex items-center justify-between px-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <span>
          <strong className="font-semibold text-slate-700 dark:text-slate-200">{publisherCount}</strong>{' '}
          {t.publisherCount}
          <span className="mx-1.5 text-stone-300 dark:text-slate-700">·</span>
          <span className="truncate">{activeSortLabel}</span>
        </span>
      </div>

      {/* Slide-Over Tabbed Filter Sheet */}
      <CorePlatformFilterSheet
        isOpen={isSheetOpen}
        onClose={handleCloseSheet}
        lang={lang}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
        selectedPlatform={selectedPlatform}
        onSelectPlatform={onSelectPlatform}
        categoryCounts={categoryCounts}
        selectedEntityType={selectedEntityType}
        onSelectEntityType={onSelectEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        onSelectVolunteerDomain={onSelectVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        onSelectContentDomain={onSelectContentDomain}
        selectedContinent={selectedContinent}
        onSelectContinent={onSelectContinent}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        onSelectGeopoliticalRegion={onSelectGeopoliticalRegion}
        selectedCountry={selectedCountry}
        onSelectCountry={onSelectCountry}
        availableCountries={availableCountries}
        availableRegions={availableRegions}
        selectedCrisisNature={selectedCrisisNature}
        onSelectCrisisNature={onSelectCrisisNature}
        onSelectHotspot={onSelectHotspot}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        onToggleAiUnRanking={onToggleAiUnRanking}
        onOpenUnBriefModal={onOpenUnBriefModal}
        publisherCount={publisherCount}
        totalPublishersCount={totalPublishersCount}
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        countryPublisherCounts={countryPublisherCounts}
        crisisNatureCounts={crisisNatureCounts}
        continentPublisherCounts={continentPublisherCounts}
        regionPublisherCounts={regionPublisherCounts}
        hasActiveFilters={showClearBtn}
        onReset={handleReset}
      />
    </div>
  );
});

GlobalGeographicFilterBar.displayName = 'GlobalGeographicFilterBar';
