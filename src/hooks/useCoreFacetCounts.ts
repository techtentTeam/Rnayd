import { useMemo } from 'react';
import {
  Publisher,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../types';
import {
  getCountriesForRegion,
  getCountriesForContinent,
  getAllConfiguredCountries,
} from '../lib/geoData';
import {
  FacetCriteria,
  matchesFacet,
  countByFacet,
} from '../lib/corePlatformFilters';

interface UseCoreFacetCountsProps {
  publishers: Publisher[];
  geoCrisisFilteredPublishers: Publisher[];
  selectedEntityType: PublisherEntityType | 'ALL';
  selectedContinent: ContinentCode | 'ALL';
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  selectedCountry: string;
  selectedCrisisNature: CrisisNatureType | 'ALL';
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  selectedContentDomain: IndividualContentDomain | 'ALL';
}

export function useCoreFacetCounts({
  publishers,
  geoCrisisFilteredPublishers,
  selectedEntityType,
  selectedContinent,
  selectedGeopoliticalRegion,
  selectedCountry,
  selectedCrisisNature,
  selectedVolunteerDomain,
  selectedContentDomain,
}: UseCoreFacetCountsProps) {
  const categoryCounts = useMemo(() => {
    return countByFacet(
      publishers,
      {
        entityType: selectedEntityType,
        continent: selectedContinent,
        region: selectedGeopoliticalRegion,
        crisis: selectedCrisisNature,
        volunteerDomain: selectedVolunteerDomain,
        contentDomain: selectedContentDomain,
      },
      (p) => p.category
    );
  }, [
    publishers,
    selectedEntityType,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCrisisNature,
    selectedVolunteerDomain,
    selectedContentDomain,
  ]);

  const creatorDomainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of geoCrisisFilteredPublishers) {
      if ((p.entityType || 'INDIVIDUAL_CREATOR') === 'INDIVIDUAL_CREATOR' && p.contentDomain) {
        counts[p.contentDomain] = (counts[p.contentDomain] || 0) + 1;
      }
    }
    return counts;
  }, [geoCrisisFilteredPublishers]);

  const volunteerDomainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of geoCrisisFilteredPublishers) {
      if (p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' && p.volunteerDomain) {
        counts[p.volunteerDomain] = (counts[p.volunteerDomain] || 0) + 1;
      }
    }
    return counts;
  }, [geoCrisisFilteredPublishers]);

  const countryPublisherCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      continent: selectedContinent,
      region: selectedGeopoliticalRegion,
      crisis: selectedCrisisNature,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    for (const p of publishers) {
      if (!matchesFacet(p, criteria)) continue;
      if (p.countryName) counts[p.countryName] = (counts[p.countryName] || 0) + 1;
      if (p.operationsScopeCountries) {
        for (const c of p.operationsScopeCountries) {
          if (c !== p.countryName) counts[c] = (counts[c] || 0) + 1;
        }
      }
    }
    return counts;
  }, [
    publishers,
    selectedEntityType,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCrisisNature,
    selectedVolunteerDomain,
    selectedContentDomain,
  ]);

  const availableCountries = useMemo(() => {
    const keys = Object.keys(countryPublisherCounts);
    if (keys.length > 0) return keys.sort((a, b) => a.localeCompare(b, 'ar'));
    if (selectedGeopoliticalRegion !== 'ALL') return getCountriesForRegion(selectedGeopoliticalRegion);
    if (selectedContinent !== 'ALL') return getCountriesForContinent(selectedContinent);
    return getAllConfiguredCountries();
  }, [countryPublisherCounts, selectedGeopoliticalRegion, selectedContinent]);

  const crisisNatureCounts = useMemo(() => {
    return countByFacet(
      publishers,
      {
        entityType: selectedEntityType,
        continent: selectedContinent,
        region: selectedGeopoliticalRegion,
        country: selectedCountry,
        volunteerDomain: selectedVolunteerDomain,
        contentDomain: selectedContentDomain,
      },
      (p) => p.crisisNature
    );
  }, [
    publishers,
    selectedEntityType,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedVolunteerDomain,
    selectedContentDomain,
  ]);

  const continentPublisherCounts = useMemo(() => {
    return countByFacet(
      publishers,
      {
        entityType: selectedEntityType,
        crisis: selectedCrisisNature,
        volunteerDomain: selectedVolunteerDomain,
        contentDomain: selectedContentDomain,
      },
      (p) => p.continent
    );
  }, [publishers, selectedEntityType, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  const regionPublisherCounts = useMemo(() => {
    return countByFacet(
      publishers,
      {
        entityType: selectedEntityType,
        continent: selectedContinent,
        crisis: selectedCrisisNature,
        volunteerDomain: selectedVolunteerDomain,
        contentDomain: selectedContentDomain,
      },
      (p) => p.geopoliticalRegion
    );
  }, [publishers, selectedEntityType, selectedContinent, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  return {
    categoryCounts,
    creatorDomainCounts,
    volunteerDomainCounts,
    countryPublisherCounts,
    availableCountries,
    crisisNatureCounts,
    continentPublisherCounts,
    regionPublisherCounts,
  };
}
