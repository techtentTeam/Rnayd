import React, { useCallback, useMemo } from 'react';
import { FilterX, Globe } from 'lucide-react';

import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  Language,
} from '../types';
import {
  GEOPOLITICAL_REGIONS,
  getRegionsForContinent,
} from '../lib/geoData';
import { isRTL, translations } from '../lib/i18n';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { PillarSegmentedSelector } from './filters/PillarSegmentedSelector';
import { AiUnPrioritizationBanner } from './filters/AiUnPrioritizationBanner';
import { GeographicDropdownsGrid } from './filters/GeographicDropdownsGrid';
import { ProminentHotspotsBar } from './filters/ProminentHotspotsBar';
import { QuickResponseUnRecommendationsCard } from './filters/QuickResponseUnRecommendationsCard';

interface GlobalGeographicFilterBarProps {
  lang: Language;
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
  onReset?: () => void;
}

export const GlobalGeographicFilterBar: React.FC<GlobalGeographicFilterBarProps> = React.memo(({
  lang,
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
  onReset,
}) => {
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);

  const availableRegions = useMemo(() => {
    if (selectedContinent === 'ALL') {
      return Object.values(GEOPOLITICAL_REGIONS);
    }
    return getRegionsForContinent(selectedContinent);
  }, [selectedContinent]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedEntityType !== 'ALL') count++;
    if (selectedVolunteerDomain !== 'ALL') count++;
    if (selectedContentDomain !== 'ALL') count++;
    if (selectedContinent !== 'ALL') count++;
    if (selectedGeopoliticalRegion !== 'ALL') count++;
    if (selectedCountry !== 'ALL') count++;
    if (selectedCrisisNature !== 'ALL') count++;
    return count;
  }, [
    selectedEntityType,
    selectedVolunteerDomain,
    selectedContentDomain,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedCrisisNature,
  ]);

  const handleReset = useCallback(() => {
    if (onReset) {
      onReset();
      return;
    }
    onSelectEntityType('ALL');
    onSelectVolunteerDomain('ALL');
    if (onSelectContentDomain) onSelectContentDomain('ALL');
    onSelectContinent('ALL');
    onSelectGeopoliticalRegion('ALL');
    onSelectCountry('ALL');
    onSelectCrisisNature('ALL');
  }, [
    onReset,
    onSelectEntityType,
    onSelectVolunteerDomain,
    onSelectContentDomain,
    onSelectContinent,
    onSelectGeopoliticalRegion,
    onSelectCountry,
    onSelectCrisisNature,
  ]);

  return (
    <div
      id="global-geographic-filter-container"
      className="bg-white dark:bg-gradient-to-b dark:from-slate-900/95 dark:via-slate-950/90 dark:to-slate-950 border border-stone-200 hover:border-emerald-400/60 dark:border-emerald-500/30 dark:hover:border-emerald-500/40 transition-colors rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 md:p-4 space-y-3 sm:space-y-3.5 shadow-md dark:shadow-2xl relative overflow-hidden w-full backdrop-blur-md"
    >
      <div className="absolute top-0 right-0 left-0 h-[2.5px] bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-500" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-stone-200 dark:border-slate-800/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 flex items-center justify-center dark:text-emerald-400 text-base shadow-xs shrink-0">
            <Globe className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col justify-center space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 tracking-tight">
                <span className="text-slate-900 dark:bg-gradient-to-r dark:from-white dark:via-slate-100 dark:to-slate-300 dark:bg-clip-text dark:text-transparent font-extrabold">
                  {t.geoFilterHubTitle}
                </span>
              </h3>
              <span className="bg-stone-100 text-slate-700 border-stone-200 dark:bg-slate-800/90 dark:text-slate-300 text-[11px] font-semibold px-2 py-0.5 rounded-full border dark:border-slate-700/60 shadow-xs">
                {formatI18nTemplate(t.geoFilterAvailableBadge, { count: publisherCount })}
              </span>
              {activeFiltersCount > 0 && (
                <span className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 text-[11px] font-bold px-2 py-0.5 rounded-full border dark:border-emerald-500/30">
                  {formatI18nTemplate(t.geoFilterActiveBadge, { count: activeFiltersCount })}
                </span>
              )}
              <CognitiveHelpButton
                id="cqm-geo-filter-btn"
                accent="emerald"
                isRtl={rtl}
                title={t.cqmGeoFilterTitle}
                purpose={t.cqmGeoFilterPurpose}
                controls={t.cqmGeoFilterControls}
                instructions={t.cqmGeoFilterInstructions}
                labels={{
                  openTooltip: t.cqmOpenHelpTooltip,
                  closeLabel: t.cqmCloseHelp,
                  purposeLabel: t.cqmPurposeLabel,
                  controlsLabel: t.cqmControlsLabel,
                  instructionsLabel: t.cqmInstructionsLabel,
                }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {activeFiltersCount > 0 && (
            <button
              id="global-filter-header-reset-btn"
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 dark:bg-slate-800/90 dark:hover:bg-rose-950/50 dark:text-slate-300 dark:hover:text-rose-200 text-xs font-semibold transition-all border dark:border-slate-700/60 dark:hover:border-rose-500/40 shadow-xs cursor-pointer active:scale-95"
              title={t.geoFilterResetTitle}
            >
              <FilterX className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>{t.geoFilterResetBtn}</span>
            </button>
          )}
        </div>
      </div>

      <PillarSegmentedSelector
        lang={lang}
        selectedEntityType={selectedEntityType}
        onSelectEntityType={onSelectEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        onSelectVolunteerDomain={onSelectVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        onSelectContentDomain={onSelectContentDomain}
      />

      <AiUnPrioritizationBanner
        lang={lang}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        onToggleAiUnRanking={onToggleAiUnRanking}
      />

      <GeographicDropdownsGrid
        lang={lang}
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
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        countryPublisherCounts={countryPublisherCounts}
        crisisNatureCounts={crisisNatureCounts}
        continentPublisherCounts={continentPublisherCounts}
        regionPublisherCounts={regionPublisherCounts}
      />

      <ProminentHotspotsBar
        lang={lang}
        selectedContinent={selectedContinent}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        selectedCountry={selectedCountry}
        onSelectHotspot={onSelectHotspot}
        onReset={handleReset}
        onOpenUnBriefModal={onOpenUnBriefModal}
        publisherCount={publisherCount}
        totalPublishersCount={totalPublishersCount}
      />

      <QuickResponseUnRecommendationsCard
        lang={lang}
        selectedCountry={selectedCountry}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        selectedContinent={selectedContinent}
        onSelectHotspot={onSelectHotspot}
        onOpenUnBriefModal={onOpenUnBriefModal}
      />
    </div>
  );
});

GlobalGeographicFilterBar.displayName = 'GlobalGeographicFilterBar';
