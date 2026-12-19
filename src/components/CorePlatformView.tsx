import React, { useMemo, useCallback } from 'react';
import {
  Publisher,
  Language,
  FairEngineWeights,
  SupporterAction,
} from '../types';
import { useCorePlatformLogic } from '../hooks/useCorePlatformLogic';
import { GlobalGeographicFilterBar } from './GlobalGeographicFilterBar';
import { UnIntelligenceBriefModal } from './UnIntelligenceBriefModal';
import { unCrisisIntelligenceService } from '../services/unCrisisIntelligenceService';

import { PublisherOpportunityCard } from './marketplace/PublisherOpportunityCard';
import { PublisherDetailsModal } from './marketplace/PublisherDetailsModal';
import { CoreGeoFrozenGate } from './marketplace/CoreGeoFrozenGate';
import { MarketplaceEmptyState } from './marketplace/MarketplaceEmptyState';

interface CorePlatformViewProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  lang: Language;
  onRecordAction: (action: SupporterAction) => void;
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (id: string) => void;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
}

export const CorePlatformView: React.FC<CorePlatformViewProps> = React.memo(({
  publishers,
  setPublishers,
  weights,
  lang,
  onRecordAction,
  onOpenFocusMode,
  supportedChannelIds: externalSupportedChannelIds,
  onToggleSupport,
  navigationContext,
  onClearNavigationContext,
}) => {
  const {
    searchQuery, setSearchQuery,
    selectedEntityType, setSelectedEntityType,
    selectedVolunteerDomain, setSelectedVolunteerDomain,
    selectedContentDomain, setSelectedContentDomain,
    selectedCategory, setSelectedCategory,
    selectedPlatform, setSelectedPlatform,
    selectedContinent, setSelectedContinent,
    selectedGeopoliticalRegion, setSelectedGeopoliticalRegion,
    selectedCountry, setSelectedCountry,
    availableCountries,
    selectedCrisisNature, setSelectedCrisisNature,
    handleSelectHotspot,
    isAiUnRankingEnabled, setIsAiUnRankingEnabled,
    isUnBriefModalOpen, setIsUnBriefModalOpen,
    sortBy, setSortBy,
    focusedPublisherId,
    processedPublishers,
    creatorDomainCounts,
    volunteerDomainCounts,
    categoryCounts,
    countryPublisherCounts,
    crisisNatureCounts,
    continentPublisherCounts,
    regionPublisherCounts,
    handleOpenPublisher,
    hasActiveFilters,
    resetAllFilters,
    unRadarMeta,
  } = useCorePlatformLogic({
    publishers,
    setPublishers,
    weights,
    onRecordAction,
    navigationContext,
    onClearNavigationContext,
  });

  const activeAlerts = useMemo(() => {
    if (selectedCountry !== 'ALL') {
      return unCrisisIntelligenceService.getAlertsForCountry(selectedCountry);
    }
    if (selectedGeopoliticalRegion !== 'ALL') {
      return unCrisisIntelligenceService.getAlertsForRegion(selectedGeopoliticalRegion);
    }
    if (selectedCrisisNature !== 'ALL') {
      return unCrisisIntelligenceService.getAlertsForCrisis(selectedCrisisNature);
    }
    return unCrisisIntelligenceService.getAllAlerts();
  }, [selectedCountry, selectedGeopoliticalRegion, selectedCrisisNature, unRadarMeta]);

  const countryProfile = useMemo(() => {
    return unCrisisIntelligenceService.getCountryProfile(selectedCountry);
  }, [selectedCountry, unRadarMeta]);

  const activeSupportedIds = useMemo(() => {
    return Array.isArray(externalSupportedChannelIds) ? externalSupportedChannelIds : [];
  }, [externalSupportedChannelIds]);

  const isChannelSupported = useCallback((publisherId: string) => {
    const formattedId = publisherId.replace(/^pub-(\d)$/, 'pub-00$1');
    const legacyId = publisherId.replace(/^pub-00/, 'pub-');
    return activeSupportedIds.includes(publisherId) || activeSupportedIds.includes(formattedId) || activeSupportedIds.includes(legacyId);
  }, [activeSupportedIds]);

  const handleSupportChannel = useCallback((id: string) => {
    onToggleSupport?.(id);
  }, [onToggleSupport]);

  const handleToggleAiUnRanking = useCallback(() => {
    setIsAiUnRankingEnabled((prev) => !prev);
  }, [setIsAiUnRankingEnabled]);

  const handleOpenUnBriefModal = useCallback(() => {
    setIsUnBriefModalOpen(true);
  }, [setIsUnBriefModalOpen]);

  const handleCloseUnBriefModal = useCallback(() => {
    setIsUnBriefModalOpen(false);
  }, [setIsUnBriefModalOpen]);

  const [selectedDetailsPublisher, setSelectedDetailsPublisher] = React.useState<Publisher | null>(null);
  const handleSelectDetails = useCallback((publisher: Publisher) => {
    setSelectedDetailsPublisher(publisher);
  }, []);
  const handleCloseDetails = useCallback(() => {
    setSelectedDetailsPublisher(null);
  }, []);

  const isGeoUnlocked = selectedGeopoliticalRegion !== 'ALL' || selectedCountry !== 'ALL';

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Unified Compact Search & Discovery Filter Bar */}
      <GlobalGeographicFilterBar
        lang={lang}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedPlatform={selectedPlatform}
        onSelectPlatform={setSelectedPlatform}
        categoryCounts={categoryCounts}
        selectedEntityType={selectedEntityType}
        onSelectEntityType={setSelectedEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        onSelectVolunteerDomain={setSelectedVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        onSelectContentDomain={setSelectedContentDomain}
        selectedContinent={selectedContinent}
        onSelectContinent={setSelectedContinent}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        onSelectGeopoliticalRegion={setSelectedGeopoliticalRegion}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
        availableCountries={availableCountries}
        selectedCrisisNature={selectedCrisisNature}
        onSelectCrisisNature={setSelectedCrisisNature}
        onSelectHotspot={handleSelectHotspot}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        onToggleAiUnRanking={handleToggleAiUnRanking}
        onOpenUnBriefModal={handleOpenUnBriefModal}
        publisherCount={isGeoUnlocked ? processedPublishers.length : 0}
        totalPublishersCount={publishers.length}
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        countryPublisherCounts={countryPublisherCounts}
        crisisNatureCounts={crisisNatureCounts}
        continentPublisherCounts={continentPublisherCounts}
        regionPublisherCounts={regionPublisherCounts}
        hasActiveFilters={hasActiveFilters}
        onReset={resetAllFilters}
        sortBy={sortBy}
        onSortChange={setSortBy}
        processedPublishers={isGeoUnlocked ? processedPublishers : []}
        onOpenFocusMode={isGeoUnlocked ? onOpenFocusMode : undefined}
      />

      {/* UN Humanitarian Intelligence Brief Modal */}
      <UnIntelligenceBriefModal
        isOpen={isUnBriefModalOpen}
        onClose={handleCloseUnBriefModal}
        lang={lang}
        alerts={activeAlerts}
        countryProfile={countryProfile}
        selectedCountry={selectedCountry}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        selectedContinent={selectedContinent}
        sourceMode={unRadarMeta.sourceMode}
        lastSyncedAt={unRadarMeta.lastSyncedAt}
        onApplyHotspotFilter={handleSelectHotspot}
      />

      {/* Geographic Gate: Cards stay hidden until user selects a region or country */}
      {!isGeoUnlocked ? (
        <CoreGeoFrozenGate
          lang={lang}
          selectedRegion={selectedGeopoliticalRegion}
          onSelectRegion={setSelectedGeopoliticalRegion}
          selectedCountry={selectedCountry}
          onSelectCountry={setSelectedCountry}
          availableCountries={availableCountries}
          regionPublisherCounts={regionPublisherCounts}
          countryPublisherCounts={countryPublisherCounts}
        />
      ) : (
        <>
          {/* Calm Publishers Opportunities Marketplace Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
            {processedPublishers.map((publisher) => (
              <PublisherOpportunityCard
                key={publisher.id}
                publisher={publisher}
                lang={lang}
                isAiUnRankingEnabled={isAiUnRankingEnabled}
                isSupported={isChannelSupported(publisher.id)}
                isFocused={focusedPublisherId === publisher.id}
                onOpenPublisher={handleOpenPublisher}
                onSupportChannel={handleSupportChannel}
                onSelectDetails={handleSelectDetails}
              />
            ))}
          </div>

          {/* Empty State when no results found */}
          {processedPublishers.length === 0 && (
            <MarketplaceEmptyState
              lang={lang}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={resetAllFilters}
            />
          )}
        </>
      )}

      {/* On-Demand Publisher Details Dialog */}
      <PublisherDetailsModal
        publisher={selectedDetailsPublisher}
        lang={lang}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        isSupported={selectedDetailsPublisher ? isChannelSupported(selectedDetailsPublisher.id) : false}
        onClose={handleCloseDetails}
        onOpenPublisher={handleOpenPublisher}
        onSupportChannel={handleSupportChannel}
      />
    </div>
  );
});

CorePlatformView.displayName = 'CorePlatformView';

export default CorePlatformView;
