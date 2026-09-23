import React from 'react';
import { Publisher, Language, CategoryType, PlatformType } from '../../types';
import { SupporterProfileData } from './supporterMockData';
import { SupporterExploreFilterPanel } from './SupporterExploreFilterPanel';
import { SupporterExploreChannelCard } from './SupporterExploreChannelCard';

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
    sortBy,
    setSortBy,
    showDormantChannels,
    setShowDormantChannels,
    dormantCount,
    processedPublishers,
    resetFilters,
  } = filterState;

  const handleReset = React.useCallback(() => {
    if (resetFilters) {
      resetFilters();
    } else {
      setSearchQuery('');
      if (setSelectedCategory) setSelectedCategory('ALL');
      if (setSelectedPlatform) setSelectedPlatform('ALL');
      setSelectedRegion('ALL');
      setSortBy('FAIR');
      setShowDormantChannels(false);
    }
  }, [resetFilters, setSearchQuery, setSelectedCategory, setSelectedPlatform, setSelectedRegion, setSortBy, setShowDormantChannels]);

  const sponsoredSet = React.useMemo(() => {
    return new Set(supporterProfile.sponsoredPublisherIds || []);
  }, [supporterProfile.sponsoredPublisherIds]);

  return (
    <div className="space-y-4 sm:space-y-5" id="supporter-explore-tab-container">
      {/* 1. Dedicated Search & Multi-Axis Filtering Cockpit */}
      <SupporterExploreFilterPanel
        isAr={isAr}
        lang={lang}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedPlatform={selectedPlatform}
        setSelectedPlatform={setSelectedPlatform}
        selectedRegion={selectedRegion}
        setSelectedRegion={setSelectedRegion}
        sortBy={sortBy}
        setSortBy={setSortBy}
        showDormantChannels={showDormantChannels}
        setShowDormantChannels={setShowDormantChannels}
        dormantCount={dormantCount}
        totalChannelsCount={processedPublishers.length}
        onResetFilters={handleReset}
      />

      {/* 2. Publisher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5 animate-fade-in transition-all duration-300">
        {processedPublishers.map((publisher) => {
          const isAdopted = sponsoredSet.has(publisher.id);

          return (
            <SupporterExploreChannelCard
              key={publisher.id}
              publisher={publisher}
              isAr={isAr}
              lang={lang}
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
