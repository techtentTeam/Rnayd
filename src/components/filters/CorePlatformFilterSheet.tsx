import React, { useEffect, useState } from 'react';
import { Globe, Layers, ShieldAlert, SlidersHorizontal, X } from 'lucide-react';
import {
  CategoryType,
  ContinentCode,
  CrisisNatureType,
  GeopoliticalRegionCode,
  IndividualContentDomain,
  Language,
  PlatformType,
  PublisherEntityType,
  VolunteerWorkDomain,
} from '../../types';
import { GeopoliticalRegionDefinition } from '../../lib/geoData';
import { isRTL, translations } from '../../lib/i18n';
import { getLocalizedPlatformLabel } from '../../lib/i18n/publisher';
import {
  formatI18nTemplate,
  getUnifiedFilterToggleLabels,
} from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { PRIMARY_PLATFORMS } from '../marketplace/MarketplaceSearchBar';
import { CategoryChipsRow } from '../marketplace/DiscoveryModeBar';
import { PillarSegmentedSelector } from './PillarSegmentedSelector';
import { GeographicDropdownsGrid } from './GeographicDropdownsGrid';
import { AiUnPrioritizationBanner } from './AiUnPrioritizationBanner';
import { ProminentHotspotsBar } from './ProminentHotspotsBar';
import { QuickResponseUnRecommendationsCard } from './QuickResponseUnRecommendationsCard';

type FilterSheetTab = 'BASIC' | 'GEO' | 'UN';

export interface CorePlatformFilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  selectedCategory: CategoryType | 'ALL';
  onSelectCategory?: (category: CategoryType | 'ALL') => void;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform?: (platform: PlatformType | 'ALL') => void;
  categoryCounts: Record<string, number>;
  selectedEntityType: PublisherEntityType | 'ALL';
  onSelectEntityType: (type: PublisherEntityType | 'ALL') => void;
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  selectedContinent: ContinentCode | 'ALL';
  onSelectContinent: (continent: ContinentCode | 'ALL') => void;
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  onSelectGeopoliticalRegion: (region: GeopoliticalRegionCode | 'ALL') => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  availableCountries: string[];
  availableRegions: GeopoliticalRegionDefinition[];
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
  creatorDomainCounts: Record<string, number>;
  volunteerDomainCounts: Record<string, number>;
  countryPublisherCounts: Record<string, number>;
  crisisNatureCounts: Record<string, number>;
  continentPublisherCounts: Record<string, number>;
  regionPublisherCounts: Record<string, number>;
  hasActiveFilters: boolean;
  onReset: () => void;
}

/**
 * Tabbed Slide-Over Filter Sheet (CorePlatformView)
 * Replaces the stacked 5-panel expanded drawer with zero layout shift.
 */
export const CorePlatformFilterSheet: React.FC<CorePlatformFilterSheetProps> = React.memo(({
  isOpen,
  onClose,
  lang,
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  categoryCounts,
  selectedEntityType,
  onSelectEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain,
  onSelectContentDomain,
  selectedContinent,
  onSelectContinent,
  selectedGeopoliticalRegion,
  onSelectGeopoliticalRegion,
  selectedCountry,
  onSelectCountry,
  availableCountries,
  availableRegions,
  selectedCrisisNature,
  onSelectCrisisNature,
  onSelectHotspot,
  isAiUnRankingEnabled,
  onToggleAiUnRanking,
  onOpenUnBriefModal,
  publisherCount,
  totalPublishersCount,
  creatorDomainCounts,
  volunteerDomainCounts,
  countryPublisherCounts,
  crisisNatureCounts,
  continentPublisherCounts,
  regionPublisherCounts,
  hasActiveFilters,
  onReset,
}) => {
  const t = translations[lang] || translations.ar;
  const toggleLabels = getUnifiedFilterToggleLabels(lang);
  const rtl = isRTL(lang);
  const [activeTab, setActiveTab] = useState<FilterSheetTab>('BASIC');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: { id: FilterSheetTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'BASIC', label: t.mktModeCategories, icon: Layers },
    { id: 'GEO', label: t.geoDropCountryDefaultLabel, icon: Globe },
    { id: 'UN', label: t.hotspotsRadarBtn, icon: ShieldAlert },
  ];

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={toggleLabels.openAdvanced}
        onClick={(e) => e.stopPropagation()}
        className="w-full md:w-[440px] max-h-[86dvh] md:max-h-full bg-white dark:bg-slate-900 border-t md:border-t-0 md:border-s border-stone-200 dark:border-slate-800 rounded-t-3xl md:rounded-none shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Sheet Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#7030A0] dark:text-purple-400 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {toggleLabels.openAdvanced}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.mobileNavCloseAria || t.cancel}
            className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3-Tab Switcher */}
        <div className="px-4 pt-3 pb-2 border-b border-stone-100 dark:border-slate-800/80 shrink-0">
          <div className="grid grid-cols-3 gap-1 bg-stone-100 dark:bg-slate-950 p-1 rounded-xl border border-stone-200/80 dark:border-slate-800">
            {tabs.map(({ id, label, icon: TabIcon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-[11px] font-semibold transition cursor-pointer min-w-0 ${
                    isActive
                      ? 'bg-white dark:bg-slate-800 text-[#7030A0] dark:text-purple-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {activeTab === 'BASIC' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {t.mktModeDomains}
                </span>
                <PillarSegmentedSelector
                  lang={lang}
                  selectedEntityType={selectedEntityType}
                  onSelectEntityType={onSelectEntityType}
                  selectedVolunteerDomain={selectedVolunteerDomain}
                  onSelectVolunteerDomain={onSelectVolunteerDomain}
                  selectedContentDomain={selectedContentDomain}
                  onSelectContentDomain={onSelectContentDomain}
                />
              </div>

              {onSelectPlatform && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="filter-sheet-platform-select"
                    className="block text-[11px] font-bold text-slate-600 dark:text-slate-400"
                  >
                    {t.platformFilterLabel}
                  </label>
                  <select
                    id="filter-sheet-platform-select"
                    value={selectedPlatform}
                    onChange={(e) => onSelectPlatform(e.target.value as PlatformType | 'ALL')}
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:border-[#7030A0] cursor-pointer"
                  >
                    <option value="ALL">{t.filterPlatform}</option>
                    {PRIMARY_PLATFORMS.map((plat) => (
                      <option key={plat} value={plat}>
                        {getLocalizedPlatformLabel(plat, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {onSelectCategory && (
                <div className="space-y-2">
                  <span className="block text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    {t.mktModeCategories}
                  </span>
                  <CategoryChipsRow
                    lang={lang}
                    selectedCategory={selectedCategory}
                    onSelectCategory={onSelectCategory}
                    categoryCounts={categoryCounts}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'GEO' && (
            <GeographicDropdownsGrid
              lang={lang}
              selectedEntityType={selectedEntityType}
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
              creatorDomainCounts={creatorDomainCounts}
              volunteerDomainCounts={volunteerDomainCounts}
              countryPublisherCounts={countryPublisherCounts}
              crisisNatureCounts={crisisNatureCounts}
              continentPublisherCounts={continentPublisherCounts}
              regionPublisherCounts={regionPublisherCounts}
            />
          )}

          {activeTab === 'UN' && (
            <div className="space-y-3">
              <AiUnPrioritizationBanner
                lang={lang}
                isAiUnRankingEnabled={isAiUnRankingEnabled}
                onToggleAiUnRanking={onToggleAiUnRanking}
              />

              <ProminentHotspotsBar
                lang={lang}
                selectedContinent={selectedContinent}
                selectedGeopoliticalRegion={selectedGeopoliticalRegion}
                selectedCountry={selectedCountry}
                onSelectHotspot={onSelectHotspot}
                onReset={onReset}
                onOpenUnBriefModal={() => {
                  onClose();
                  onOpenUnBriefModal();
                }}
                publisherCount={publisherCount}
                totalPublishersCount={totalPublishersCount}
              />

              <QuickResponseUnRecommendationsCard
                lang={lang}
                selectedCountry={selectedCountry}
                selectedGeopoliticalRegion={selectedGeopoliticalRegion}
                selectedContinent={selectedContinent}
                onSelectHotspot={onSelectHotspot}
              />
            </div>
          )}
        </div>

        {/* Sticky Sheet Footer */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-stone-200 dark:border-slate-800 bg-[#FAF8F4]/90 dark:bg-slate-950/90 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {t.mktClearFiltersBtn}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] text-white text-xs font-bold transition cursor-pointer"
          >
            {formatI18nTemplate(t.geoFilterAvailableBadge, { count: publisherCount })}
          </button>
        </div>
      </div>
    </div>
  );
});

CorePlatformFilterSheet.displayName = 'CorePlatformFilterSheet';
