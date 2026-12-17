import React, { useState, useEffect } from 'react';
import { Publisher, SortByType } from '../types';
import { VALID_SORT_TYPES } from '../lib/corePlatformFilters';
import { normalizeChannelId } from '../lib/supporterStorageSync';
import { eventBus } from '../services/eventBus';

interface FilterControls {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory: string;
  setSelectedCategory: (c: any) => void;
  selectedPlatform: string;
  setSelectedPlatform: (p: any) => void;
  selectedEntityType: string;
  setSelectedEntityType: (e: any) => void;
  selectedContinent: string;
  setSelectedContinent: (c: any) => void;
  selectedCountry: string;
  setSelectedCountry: (c: any) => void;
}

interface UseCorePlatformEventsProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  filterControls: FilterControls;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
}

export function useCorePlatformEvents({
  publishers,
  setPublishers,
  filterControls,
  navigationContext,
  onClearNavigationContext,
}: UseCorePlatformEventsProps) {
  const [isUnBriefModalOpen, setIsUnBriefModalOpen] = useState<boolean>(false);

  const [sortBy, setSortBy] = useState<SortByType>(() => {
    try {
      const saved = sessionStorage.getItem('noor_platform_sort_by') as SortByType;
      if (saved && VALID_SORT_TYPES.has(saved)) return saved;
    } catch {
      // Fallback
    }
    return 'FAIR';
  });

  const [focusedPublisherId, setFocusedPublisherId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('noor_target_publisher_id') || null;
    } catch {
      return null;
    }
  });

  // Keep sessionStorage in sync with sortBy selection
  useEffect(() => {
    try {
      sessionStorage.setItem('noor_platform_sort_by', sortBy);
    } catch {
      // Ignore storage errors
    }
  }, [sortBy]);

  // Synchronized inbound artery listener from Home Screen & other sectors
  useEffect(() => {
    const unsubscribeSector = eventBus.subscribe('SECTOR_TAB_CHANGED', (event: any) => {
      if (event.payload?.to === 'core') {
        if (event.payload?.filter === 'near_monetization') {
          setSortBy('NEAR_MONETIZATION');
        }
        if (event.payload?.targetPublisherId) {
          setFocusedPublisherId(event.payload.targetPublisherId);
        }
        if (event.payload?.openUnRadar) {
          setIsUnBriefModalOpen(true);
          setTimeout(() => {
            document.getElementById('global-geographic-filter-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 250);
        }
      }
    });

    const unsubscribeVisited = eventBus.subscribe('PUBLISHER_VISITED', (event: any) => {
      if (event.payload?.source !== 'core' && event.payload?.publisherId) {
        const authoritativeCount =
          typeof event.payload?.totalVisitsFromPlatform === 'number'
            ? event.payload.totalVisitsFromPlatform
            : undefined;
        setPublishers((prev) =>
          prev.map((p) =>
            p.id === event.payload.publisherId
              ? {
                  ...p,
                  totalVisitsFromPlatform:
                    authoritativeCount !== undefined
                      ? authoritativeCount
                      : (p.totalVisitsFromPlatform || 0) + 1,
                  lastImpressionTime:
                    typeof event.payload?.lastImpressionTime === 'string'
                      ? event.payload.lastImpressionTime
                      : new Date().toISOString(),
                }
              : p
          )
        );
      }
    });

    // Initial check from sessionStorage on mount
    try {
      if (sessionStorage.getItem('noor_core_initial_filter') === 'near_monetization') {
        setSortBy('NEAR_MONETIZATION');
        sessionStorage.removeItem('noor_core_initial_filter');
      }
      const targetId = sessionStorage.getItem('noor_target_publisher_id');
      if (targetId) {
        setFocusedPublisherId(targetId);
        sessionStorage.removeItem('noor_target_publisher_id');
      }
      if (sessionStorage.getItem('noor_open_un_radar') === 'true') {
        setIsUnBriefModalOpen(true);
        sessionStorage.removeItem('noor_open_un_radar');
        setTimeout(() => {
          document.getElementById('global-geographic-filter-container')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 250);
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      unsubscribeSector();
      unsubscribeVisited();
    };
  }, [setPublishers]);

  // Post-mount arterial consumption of navigationContext (Dalal / Raeda / Header -> Core)
  useEffect(() => {
    if (!navigationContext) return;

    const rawId =
      typeof navigationContext.targetPublisherId === 'string'
        ? navigationContext.targetPublisherId.trim()
        : '';
    const rawFocusName =
      typeof navigationContext.focusPublisher === 'string'
        ? navigationContext.focusPublisher.trim()
        : '';

    if (navigationContext.filter === 'near_monetization') {
      setSortBy('NEAR_MONETIZATION');
    }

    if (navigationContext.openUnRadar === true) {
      setIsUnBriefModalOpen(true);
    }

    if (rawId || rawFocusName) {
      const normalizedId = rawId ? normalizeChannelId(rawId) : '';
      const lowerName = rawFocusName.toLowerCase();

      const matched =
        (normalizedId
          ? publishers.find((p) => p.id === rawId || normalizeChannelId(p.id) === normalizedId)
          : undefined) ||
        (lowerName
          ? publishers.find((p) => p.name.trim().toLowerCase() === lowerName) ||
            publishers.find((p) => p.name.toLowerCase().includes(lowerName))
          : undefined);

      if (matched) {
        setFocusedPublisherId(matched.id);
      } else if (rawFocusName) {
        filterControls.setSearchQuery(rawFocusName);
      }
    }

    onClearNavigationContext?.();
  }, [navigationContext, publishers, filterControls, onClearNavigationContext]);

  // Automatic filter conflict resolution, smooth scroll, and timed dismissal of focus highlight
  useEffect(() => {
    if (!focusedPublisherId) return;

    const targetPub = publishers.find((p) => p.id === focusedPublisherId);
    if (targetPub) {
      const {
        searchQuery, setSearchQuery,
        selectedCategory, setSelectedCategory,
        selectedPlatform, setSelectedPlatform,
        selectedEntityType, setSelectedEntityType,
        selectedContinent, setSelectedContinent,
        selectedCountry, setSelectedCountry,
      } = filterControls;

      if (searchQuery && !targetPub.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        setSearchQuery('');
      }
      if (selectedCategory !== 'ALL' && targetPub.category !== selectedCategory) setSelectedCategory('ALL');
      if (selectedPlatform !== 'ALL' && targetPub.platform !== selectedPlatform) setSelectedPlatform('ALL');
      if (selectedEntityType !== 'ALL' && targetPub.entityType && targetPub.entityType !== selectedEntityType) setSelectedEntityType('ALL');
      if (selectedContinent !== 'ALL' && targetPub.continent && targetPub.continent !== selectedContinent) setSelectedContinent('ALL');
      if (selectedCountry !== 'ALL' && targetPub.countryName && targetPub.countryName !== selectedCountry) setSelectedCountry('ALL');
    }

    let scrollTimer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;
    const maxAttempts = 6;

    const tryScrollToFocusedCard = () => {
      const el = document.getElementById(`publisher-opportunity-card-${focusedPublisherId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      attempts += 1;
      if (attempts < maxAttempts) {
        scrollTimer = setTimeout(tryScrollToFocusedCard, 120);
      }
    };

    scrollTimer = setTimeout(tryScrollToFocusedCard, 150);

    const clearTimer = setTimeout(() => {
      setFocusedPublisherId(null);
    }, 7000);

    return () => {
      if (scrollTimer) {
        clearTimeout(scrollTimer);
      }
      clearTimeout(clearTimer);
    };
  }, [focusedPublisherId, publishers, filterControls]);

  return {
    sortBy,
    setSortBy,
    focusedPublisherId,
    setFocusedPublisherId,
    isUnBriefModalOpen,
    setIsUnBriefModalOpen,
  };
}
