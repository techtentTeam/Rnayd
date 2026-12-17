import { useMemo } from 'react';
import {
  ContinentCode,
  GeopoliticalRegionCode,
} from '../types';
import {
  CONTINENTS,
  GEOPOLITICAL_REGIONS,
  getRegionsForContinent,
  getCrisisGroups,
  getCrisisNaturesByGroup,
} from '../lib/geoData';

export interface UseGeoHierarchyProps {
  continent?: ContinentCode | '';
  geopoliticalRegion?: GeopoliticalRegionCode | '';
}

/**
 * useGeoHierarchy
 * Sovereign Hook - Centralizes Cascading State Resilience for Geopolitical classification
 * Protocols: Protocol 18 (SSOT & Decoupling), Protocol 88 (Zero-Waste Memoization).
 * [CMD-2026-0919-CASCADING-GEO-HIERARCHY-RESILIENCE-025]
 */
export function useGeoHierarchy({
  continent = '',
  geopoliticalRegion = '',
}: UseGeoHierarchyProps) {
  // Memoized regions for currently selected continent
  const availableRegions = useMemo(
    () => (continent ? getRegionsForContinent(continent) : []),
    [continent]
  );

  // Memoized countries for currently selected geopolitical region
  const availableCountries = useMemo(
    () => (geopoliticalRegion ? GEOPOLITICAL_REGIONS[geopoliticalRegion]?.countries || [] : []),
    [geopoliticalRegion]
  );

  // Memoized crisis classification groups
  const crisisGroups = useMemo(() => {
    return getCrisisGroups().map((grp) => ({
      ...grp,
      items: getCrisisNaturesByGroup(grp.group),
    }));
  }, []);

  return {
    continents: CONTINENTS,
    availableRegions,
    availableCountries,
    crisisGroups,
    getRegionsForContinent,
  };
}
