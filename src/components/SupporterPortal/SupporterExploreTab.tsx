import React from 'react';
import {
  Publisher,
  Language,
  CategoryType,
  PlatformType,
  GeopoliticalRegionCode,
  VolunteerWorkDomain,
  IndividualContentDomain,
  CrisisNatureType,
} from '../../types';
import { SupporterProfileData } from './supporterMockData';
import { SupporterExploreFilterPanel } from './SupporterExploreFilterPanel';
import { UnifiedPublisherCard } from '../UnifiedPublisherCard';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, getTimeLocaleForLang, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterExploreTabProps {
  isAr: boolean;
  lang: Language;
  filterState: {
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
    processedPublishers: Publisher[];
    resetFilters?: () => void;
  };
  supporterProfile: SupporterProfileData;
  onToggleSponsorship: (publisherId: string) => void;
  onSelectOutboundPublisher: (publisher: Publisher) => void;
  onReportPublisher: (publisher: Publisher) => void;
}

export const SupporterExploreTab: React.FC<SupporterExploreTabProps> = React.memo(({
  isAr,
  lang,
  filterState,
  supporterProfile,
  onToggleSponsorship,
  onSelectOutboundPublisher,
  onReportPublisher,
}) => {
  const {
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
    processedPublishers,
    resetFilters,
  } = filterState;

  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);
  const numLocale = getTimeLocaleForLang(resolvedLang);

  const handleReset = React.useCallback(() => {
    if (resetFilters) {
      resetFilters();
    } else {
      setSearchQuery('');
      if (setSelectedCategory) setSelectedCategory('ALL');
      if (setSelectedPlatform) setSelectedPlatform('ALL');
      setSelectedRegion('ALL');
      if (setSelectedGeopoliticalRegion) setSelectedGeopoliticalRegion('ALL');
      if (setSelectedVolunteerDomain) setSelectedVolunteerDomain('ALL');
      if (setSelectedContentDomain) setSelectedContentDomain('ALL');
      if (setSelectedCrisisNature) setSelectedCrisisNature('ALL');
      if (setIsIpc5Only) setIsIpc5Only(false);
      setSortBy('FAIR');
      setShowDormantChannels(false);
    }
  }, [
    resetFilters,
    setSearchQuery,
    setSelectedCategory,
    setSelectedPlatform,
    setSelectedRegion,
    setSelectedGeopoliticalRegion,
    setSelectedVolunteerDomain,
    setSelectedContentDomain,
    setSelectedCrisisNature,
    setIsIpc5Only,
    setSortBy,
    setShowDormantChannels,
  ]);

  const sponsoredSet = React.useMemo(() => {
    return new Set(supporterProfile.sponsoredPublisherIds || []);
  }, [supporterProfile.sponsoredPublisherIds]);

  return (
    <div className="space-y-3 sm:space-y-4" id="supporter-explore-tab-container">
      {/* 1. Dedicated Search & Multi-Axis Filtering Cockpit */}
      <SupporterExploreFilterPanel
        isAr={resolvedLang === 'ar'}
        lang={resolvedLang}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedPlatform={selectedPlatform}
        setSelectedPlatform={setSelectedPlatform}
        selectedRegion={selectedRegion}
        setSelectedRegion={setSelectedRegion}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        setSelectedGeopoliticalRegion={setSelectedGeopoliticalRegion}
        selectedVolunteerDomain={selectedVolunteerDomain}
        setSelectedVolunteerDomain={setSelectedVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        setSelectedContentDomain={setSelectedContentDomain}
        selectedCrisisNature={selectedCrisisNature}
        setSelectedCrisisNature={setSelectedCrisisNature}
        isIpc5Only={isIpc5Only}
        setIsIpc5Only={setIsIpc5Only}
        sortBy={sortBy}
        setSortBy={setSortBy}
        showDormantChannels={showDormantChannels}
        setShowDormantChannels={setShowDormantChannels}
        dormantCount={dormantCount}
        totalChannelsCount={processedPublishers.length}
        onResetFilters={handleReset}
      />

      {/* 2. Section Heading Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 px-0.5 pt-0.5">
        <div>
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
            {s.exTitle}
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
            {s.exDesc}
          </p>
        </div>
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums shrink-0">
          {formatI18nTemplate(s.exMatchingTpl, {
            count: processedPublishers.length.toLocaleString(numLocale),
          })}
        </span>
      </div>

      {/* 3. Publisher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4 animate-fade-in transition-all duration-300">
        {processedPublishers.map((publisher) => {
          const isAdopted = sponsoredSet.has(publisher.id);

          return (
            <UnifiedPublisherCard
              key={publisher.id}
              publisher={publisher}
              variant="supporter-explore"
              isAr={resolvedLang === 'ar'}
              lang={resolvedLang}
              isAdopted={isAdopted}
              onToggleSponsorship={onToggleSponsorship}
              onSelectOutboundPublisher={onSelectOutboundPublisher}
              onReportPublisher={onReportPublisher}
            />
          );
        })}
      </div>
    </div>
  );
});

SupporterExploreTab.displayName = 'SupporterExploreTab';
