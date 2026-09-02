import React, { useMemo } from 'react';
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
}

export const GlobalGeographicFilterBar: React.FC<GlobalGeographicFilterBarProps> = ({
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
}) => {
  const isAr = lang === 'ar';

  // Available geopolitical regions based on selected continent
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

  const handleReset = () => {
    onSelectEntityType('ALL');
    onSelectVolunteerDomain('ALL');
    if (onSelectContentDomain) onSelectContentDomain('ALL');
    onSelectContinent('ALL');
    onSelectGeopoliticalRegion('ALL');
    onSelectCountry('ALL');
    onSelectCrisisNature('ALL');
  };

  return (
    <div
      id="global-geographic-filter-container"
      className="bg-gradient-to-b from-slate-900 via-slate-900/95 to-slate-950 border border-emerald-500/25 rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 md:p-5 space-y-3.5 sm:space-y-4 shadow-2xl relative overflow-hidden w-full"
    >
      {/* Top Ambient Highlight Gradient */}
      <div className="absolute top-0 right-0 left-0 h-[2.5px] bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-500" />

      {/* Header Row: Title & UN Radar Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
            <Globe className="w-5 h-5" />
          </div>
          <div className="flex flex-col justify-center space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-1.5 tracking-tight">
                <span className="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent font-extrabold">
                  {isAr ? 'فرز موطن الدعم الإنساني والشقين الأساسيين للمنصة' : 'Smart Humanitarian & Dual-Pillar Platform Filter'}
                </span>
              </h3>
              {activeFiltersCount > 0 && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                  {isAr ? `${activeFiltersCount} فلتر نشط` : `${activeFiltersCount} Active`}
                </span>
              )}
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 font-normal leading-relaxed">
              {isAr
                ? 'فلترة مزدوجة معتمدة: (1) الأفراد ودعم محتواهم للتمكين المستقل | (2) المبادرات والفرق الجماعية التطوعية غير الربحية لتبني الداعمين والمشاهير'
                : 'Verified Dual-Pillar Filter: (1) Individual Creators & Content Support | (2) Non-Profit Collective Volunteer Initiatives'}
            </p>
          </div>
        </div>

        {/* Action Controls: Reset Filters */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {activeFiltersCount > 0 && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium transition border border-slate-700/60"
            >
              <FilterX className="w-3.5 h-3.5 text-rose-400" />
              <span>{isAr ? 'إعادة التعيين' : 'Reset'}</span>
            </button>
          )}
        </div>
      </div>

      {/* PRIMARY DUAL-PILLAR SEGMENTED SELECTOR */}
      <PillarSegmentedSelector
        lang={lang}
        selectedEntityType={selectedEntityType}
        onSelectEntityType={onSelectEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        onSelectVolunteerDomain={onSelectVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        onSelectContentDomain={onSelectContentDomain}
      />

      {/* AI UN Intelligence Prioritization Switch Banner */}
      <AiUnPrioritizationBanner
        lang={lang}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        onToggleAiUnRanking={onToggleAiUnRanking}
      />

      {/* Cascading Dropdowns & Selectors Grid (5-Column Layout) */}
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

      {/* Prominent Global Hotspots Bar */}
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

      {/* UN Rapid Response & Creator Prioritization Dedicated Matrix Card */}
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
};
