import React, { useMemo, useCallback } from 'react';
import { Publisher, FairEngineWeights, SupporterAction } from '../types';
import { useFairEngine } from './useFairEngine';
import { unCrisisIntelligenceService } from '../services/unCrisisIntelligenceService';
import { eventBus } from '../services/eventBus';
import { matchesUnifiedPublisherSearch } from '../lib/publisherSearchUtils';
import { matchesCountry, getPublisherComparator } from '../lib/corePlatformFilters';
import { useCoreFilterState } from './useCoreFilterState';
import { useCorePlatformEvents } from './useCorePlatformEvents';
import { useCoreFacetCounts } from './useCoreFacetCounts';

interface UseCorePlatformLogicProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  onRecordAction: (action: SupporterAction) => void;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
}

/**
 * Sovereign Core Platform Orchestrator (Protocol 18, 43, 88, Law 99)
 * Composed of specialized sub-hooks under 200 lines each:
 * - useCoreFilterState: Filter selection & domain cascade rules
 * - useCorePlatformEvents: EventBus routing, focus handling & session sync
 * - useCoreFacetCounts: Dynamic aggregation counts across categories & regions
 * - corePlatformFilters: Pure stateless comparators and predicates
 */
export function useCorePlatformLogic({
  publishers,
  setPublishers,
  weights,
  onRecordAction,
  navigationContext,
  onClearNavigationContext,
}: UseCorePlatformLogicProps) {
  // 1. Filter selection & cascading controls
  const filterState = useCoreFilterState(publishers);

  // 2. Event routing, sorting & card focus sync
  const eventsState = useCorePlatformEvents({
    publishers,
    setPublishers,
    filterControls: {
      searchQuery: filterState.searchQuery,
      setSearchQuery: filterState.setSearchQuery,
      selectedCategory: filterState.selectedCategory,
      setSelectedCategory: filterState.setSelectedCategory,
      selectedPlatform: filterState.selectedPlatform,
      setSelectedPlatform: filterState.setSelectedPlatform,
      selectedEntityType: filterState.selectedEntityType,
      setSelectedEntityType: filterState.setSelectedEntityType,
      selectedContinent: filterState.selectedContinent,
      setSelectedContinent: filterState.setSelectedContinent,
      selectedCountry: filterState.selectedCountry,
      setSelectedCountry: filterState.setSelectedCountry,
    },
    navigationContext,
    onClearNavigationContext,
  });

  // 3. Fair Engine & Urgent Crisis Scoring
  const { calculateScore } = useFairEngine(publishers, weights);

  const geoCrisisFilteredPublishers = useMemo(() => {
    return publishers
      .map((p) => {
        const baseFairScore = calculateScore(p);
        const aiUrgencyMultiplier = filterState.isAiUnRankingEnabled
          ? unCrisisIntelligenceService.calculateAIUrgencyBoost(p)
          : 1.0;
        return {
          ...p,
          fairScore: Math.round(baseFairScore * aiUrgencyMultiplier),
          baseFairScore,
          aiUrgencyMultiplier,
        };
      })
      .filter((p) => {
        const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
        if (filterState.selectedEntityType !== 'ALL' && entityType !== filterState.selectedEntityType) return false;
        if (!matchesUnifiedPublisherSearch(p, filterState.searchQuery)) return false;
        if (filterState.selectedCategory !== 'ALL' && p.category !== filterState.selectedCategory) return false;
        if (filterState.selectedPlatform !== 'ALL' && p.platform !== filterState.selectedPlatform) return false;
        if (filterState.selectedContinent !== 'ALL' && p.continent !== filterState.selectedContinent) return false;
        if (filterState.selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== filterState.selectedGeopoliticalRegion) return false;
        if (!matchesCountry(p, filterState.selectedCountry)) return false;
        if (filterState.selectedCrisisNature !== 'ALL' && p.crisisNature !== filterState.selectedCrisisNature) return false;
        return true;
      });
  }, [
    publishers,
    filterState.selectedEntityType,
    filterState.searchQuery,
    filterState.selectedCategory,
    filterState.selectedPlatform,
    filterState.selectedContinent,
    filterState.selectedGeopoliticalRegion,
    filterState.selectedCountry,
    filterState.selectedCrisisNature,
    filterState.isAiUnRankingEnabled,
    calculateScore,
  ]);

  // 4. Final sorting and creator/volunteer domain filtering
  const processedPublishers = useMemo(() => {
    return geoCrisisFilteredPublishers
      .filter((p) => {
        if (filterState.selectedVolunteerDomain !== 'ALL' && filterState.selectedEntityType !== 'INDIVIDUAL_CREATOR') {
          if (p.volunteerDomain !== filterState.selectedVolunteerDomain) return false;
        }
        if (filterState.selectedContentDomain !== 'ALL' && filterState.selectedEntityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
          if (p.contentDomain !== filterState.selectedContentDomain) return false;
        }
        return true;
      })
      .sort(getPublisherComparator(eventsState.sortBy));
  }, [
    geoCrisisFilteredPublishers,
    filterState.selectedEntityType,
    filterState.selectedVolunteerDomain,
    filterState.selectedContentDomain,
    eventsState.sortBy,
  ]);

  // 5. Facet Counts Aggregation
  const facetCounts = useCoreFacetCounts({
    publishers,
    geoCrisisFilteredPublishers,
    selectedEntityType: filterState.selectedEntityType,
    selectedContinent: filterState.selectedContinent,
    selectedGeopoliticalRegion: filterState.selectedGeopoliticalRegion,
    selectedCountry: filterState.selectedCountry,
    selectedCrisisNature: filterState.selectedCrisisNature,
    selectedVolunteerDomain: filterState.selectedVolunteerDomain,
    selectedContentDomain: filterState.selectedContentDomain,
  });

  // 6. External link dispatcher with anti-spoofing URL guard
  const handleOpenPublisher = useCallback(
    (targetPublisher: Publisher) => {
      const updatedPublisher = {
        ...targetPublisher,
        totalVisitsFromPlatform: (targetPublisher.totalVisitsFromPlatform || 0) + 1,
      };
      setPublishers((prev) =>
        prev.map((p) => (p.id === targetPublisher.id ? updatedPublisher : p))
      );
      onRecordAction({
        id: `act-${Date.now()}`,
        publisherId: targetPublisher.id,
        publisherName: targetPublisher.name,
        platform: targetPublisher.platform,
        timestamp: new Date().toISOString(),
      });

      eventBus.publish('PUBLISHER_VISITED', {
        source: 'core',
        publisherId: targetPublisher.id,
        publisher: updatedPublisher,
      });

      const url = targetPublisher.externalUrl?.trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [setPublishers, onRecordAction]
  );

  return {
    ...filterState,
    ...eventsState,
    ...facetCounts,
    processedPublishers,
    geoCrisisFilteredPublishers,
    handleOpenPublisher,
  };
}
