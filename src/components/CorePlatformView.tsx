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
import { eventBus } from '../services/eventBus';

import { MarketplaceConceptBanner } from './marketplace/MarketplaceConceptBanner';
import { MarketplaceSearchBar } from './marketplace/MarketplaceSearchBar';
import { MarketplaceResultsHeader } from './marketplace/MarketplaceResultsHeader';
import { PublisherOpportunityCard } from './marketplace/PublisherOpportunityCard';
import { FocusedModeCalloutBanner } from './marketplace/FocusedModeCalloutBanner';
import { MarketplaceEmptyState } from './marketplace/MarketplaceEmptyState';

interface CorePlatformViewProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  lang: Language;
  onRecordAction: (action: SupporterAction) => void;
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
}

export const CorePlatformView: React.FC<CorePlatformViewProps> = React.memo(({
  publishers,
  setPublishers,
  weights,
  lang,
  onRecordAction,
  onOpenFocusMode,
}) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedEntityType,
    setSelectedEntityType,
    selectedVolunteerDomain,
    setSelectedVolunteerDomain,
    selectedContentDomain,
    setSelectedContentDomain,
    selectedCategory,
    setSelectedCategory,
    selectedPlatform,
    setSelectedPlatform,
    selectedContinent,
    setSelectedContinent,
    selectedGeopoliticalRegion,
    setSelectedGeopoliticalRegion,
    selectedCountry,
    setSelectedCountry,
    availableCountries,
    selectedCrisisNature,
    setSelectedCrisisNature,
    handleSelectHotspot,
    isAiUnRankingEnabled,
    setIsAiUnRankingEnabled,
    isUnBriefModalOpen,
    setIsUnBriefModalOpen,
    sortBy,
    setSortBy,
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
  } = useCorePlatformLogic({
    publishers,
    setPublishers,
    weights,
    onRecordAction,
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
  }, [selectedCountry, selectedGeopoliticalRegion, selectedCrisisNature]);

  const countryProfile = useMemo(() => {
    return unCrisisIntelligenceService.getCountryProfile(selectedCountry);
  }, [selectedCountry]);

  const supportedChannelIds = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem('noor_supported_channels') || '[]');
    } catch {
      return [];
    }
  }, []);

  const handleSupportChannel = useCallback((id: string) => {
    try {
      const saved = JSON.parse(localStorage.getItem('noor_supported_channels') || '[]');
      if (!saved.includes(id)) {
        localStorage.setItem('noor_supported_channels', JSON.stringify([...saved, id]));
      }
      eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporter' });
    } catch (err) {
      console.error(err);
    }
  }, []);

  const handleToggleAiUnRanking = useCallback(() => {
    setIsAiUnRankingEnabled((prev) => !prev);
  }, [setIsAiUnRankingEnabled]);

  const handleOpenUnBriefModal = useCallback(() => {
    setIsUnBriefModalOpen(true);
  }, [setIsUnBriefModalOpen]);

  const handleCloseUnBriefModal = useCallback(() => {
    setIsUnBriefModalOpen(false);
  }, [setIsUnBriefModalOpen]);

  const isContentSupporter = useMemo(
    () => localStorage.getItem('noor_role') === 'CONTENT_SUPPORTER',
    []
  );

  return (
    <div className="space-y-8">
      {/* Platform Concept & FairEngine Banner */}
      <MarketplaceConceptBanner lang={lang} />

      {/* Global Geopolitical & Dual-Pillar Filter Bar */}
      <GlobalGeographicFilterBar
        lang={lang}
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
        publisherCount={processedPublishers.length}
        totalPublishersCount={publishers.length}
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        countryPublisherCounts={countryPublisherCounts}
        crisisNatureCounts={crisisNatureCounts}
        continentPublisherCounts={continentPublisherCounts}
        regionPublisherCounts={regionPublisherCounts}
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
        onApplyHotspotFilter={handleSelectHotspot}
      />

      {/* Search & Category / Platform Controls Bar */}
      <MarketplaceSearchBar
        lang={lang}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedPlatform={selectedPlatform}
        onSelectPlatform={setSelectedPlatform}
        selectedEntityType={selectedEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        onSelectVolunteerDomain={setSelectedVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        onSelectContentDomain={setSelectedContentDomain}
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        categoryCounts={categoryCounts}
      />

      {/* Directory Count Header */}
      <MarketplaceResultsHeader
        lang={lang}
        resultsCount={processedPublishers.length}
        selectedEntityType={selectedEntityType}
        processedPublishers={processedPublishers}
        onOpenFocusMode={onOpenFocusMode}
        selectedCountry={selectedCountry}
        selectedGeopoliticalRegion={selectedGeopoliticalRegion}
        selectedCrisisNature={selectedCrisisNature}
        isAiUnRankingEnabled={isAiUnRankingEnabled}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      {/* Publishers Opportunities Marketplace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {processedPublishers.map((publisher, idx) => (
          <PublisherOpportunityCard
            key={publisher.id}
            publisher={publisher}
            lang={lang}
            isAiUnRankingEnabled={isAiUnRankingEnabled}
            isContentSupporter={isContentSupporter}
            isSupported={supportedChannelIds.includes(publisher.id)}
            rankIndex={idx + 1}
            onOpenPublisher={handleOpenPublisher}
            onSupportChannel={handleSupportChannel}
          />
        ))}
      </div>

      {/* Focused Mode / Quiet Browsing Outro Bar */}
      <FocusedModeCalloutBanner
        lang={lang}
        processedPublishers={processedPublishers}
        onOpenFocusMode={onOpenFocusMode}
      />

      {/* Empty State when no results found */}
      {processedPublishers.length === 0 && (
        <MarketplaceEmptyState
          lang={lang}
          hasActiveFilters={hasActiveFilters}
          onResetFilters={resetAllFilters}
        />
      )}
    </div>
  );
});

CorePlatformView.displayName = 'CorePlatformView';
