import { useState, useMemo, useCallback } from 'react';
import {
  Publisher,
  CategoryType,
  PlatformType,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../types';
import {
  GEOPOLITICAL_REGIONS,
  getCountriesForRegion,
  findRegionAndContinentForCountry,
} from '../lib/geoData';

export function useCoreFilterState(publishers: Publisher[]) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntityType, setSelectedEntityType] = useState<PublisherEntityType | 'ALL'>('ALL');
  const [selectedVolunteerDomain, setSelectedVolunteerDomain] = useState<VolunteerWorkDomain | 'ALL'>('ALL');
  const [selectedContentDomain, setSelectedContentDomain] = useState<IndividualContentDomain | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'ALL'>('ALL');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'ALL'>('ALL');
  const [selectedContinent, setSelectedContinent] = useState<ContinentCode | 'ALL'>('ALL');
  const [selectedGeopoliticalRegion, setSelectedGeopoliticalRegion] = useState<GeopoliticalRegionCode | 'ALL'>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedCrisisNature, setSelectedCrisisNature] = useState<CrisisNatureType | 'ALL'>('ALL');
  const [isAiUnRankingEnabled, setIsAiUnRankingEnabled] = useState<boolean>(true);

  const handleSelectEntityType = useCallback((type: PublisherEntityType | 'ALL') => {
    setSelectedEntityType(type);
    if (type === 'INDIVIDUAL_CREATOR') {
      setSelectedVolunteerDomain('ALL');
    } else if (type === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      setSelectedContentDomain('ALL');
    }
  }, []);

  const sanitizeCascadesForDomain = useCallback((matchingPubs: Publisher[]) => {
    const validRegions = new Set(matchingPubs.map((p) => p.geopoliticalRegion).filter(Boolean));
    const validCountries = new Set<string>();
    matchingPubs.forEach((p) => {
      if (p.countryName) validCountries.add(p.countryName.toLowerCase());
      p.operationsScopeCountries?.forEach((c) => validCountries.add(c.toLowerCase()));
    });
    const validCrises = new Set(matchingPubs.map((p) => p.crisisNature).filter(Boolean));

    setSelectedGeopoliticalRegion((prevReg) => (prevReg !== 'ALL' && !validRegions.has(prevReg) ? 'ALL' : prevReg));
    setSelectedCountry((prevCountry) => {
      if (prevCountry === 'ALL') return 'ALL';
      const cLower = prevCountry.toLowerCase();
      return Array.from(validCountries).some((vc) => vc.includes(cLower) || cLower.includes(vc)) ? prevCountry : 'ALL';
    });
    setSelectedCrisisNature((prevCrisis) => (prevCrisis !== 'ALL' && !validCrises.has(prevCrisis) ? 'ALL' : prevCrisis));
  }, []);

  const handleSelectVolunteerDomain = useCallback(
    (domain: VolunteerWorkDomain | 'ALL') => {
      setSelectedVolunteerDomain(domain);
      if (domain !== 'ALL') {
        setSelectedEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
        setSelectedContentDomain('ALL');
        const matchingPubs = publishers.filter(
          (p) => (p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' || !p.entityType) && p.volunteerDomain === domain
        );
        sanitizeCascadesForDomain(matchingPubs);
      }
    },
    [publishers, sanitizeCascadesForDomain]
  );

  const handleSelectContentDomain = useCallback(
    (domain: IndividualContentDomain | 'ALL') => {
      setSelectedContentDomain(domain);
      if (domain !== 'ALL') {
        setSelectedEntityType('INDIVIDUAL_CREATOR');
        setSelectedVolunteerDomain('ALL');
        const matchingPubs = publishers.filter(
          (p) => (p.entityType === 'INDIVIDUAL_CREATOR' || !p.entityType) && p.contentDomain === domain
        );
        sanitizeCascadesForDomain(matchingPubs);
      }
    },
    [publishers, sanitizeCascadesForDomain]
  );

  const handleSelectContinent = useCallback(
    (continent: ContinentCode | 'ALL') => {
      setSelectedContinent(continent);
      if (continent === 'ALL') {
        setSelectedGeopoliticalRegion('ALL');
        setSelectedCountry('ALL');
      } else if (
        selectedGeopoliticalRegion !== 'ALL' &&
        GEOPOLITICAL_REGIONS[selectedGeopoliticalRegion]?.continentCode !== continent
      ) {
        setSelectedGeopoliticalRegion('ALL');
        setSelectedCountry('ALL');
      }
    },
    [selectedGeopoliticalRegion]
  );

  const handleSelectGeopoliticalRegion = useCallback(
    (region: GeopoliticalRegionCode | 'ALL') => {
      setSelectedGeopoliticalRegion(region);
      if (region === 'ALL') {
        setSelectedCountry('ALL');
      } else {
        const regionMeta = GEOPOLITICAL_REGIONS[region];
        if (regionMeta?.continentCode) {
          setSelectedContinent(regionMeta.continentCode);
        }
        const regionCountries = getCountriesForRegion(region);
        if (selectedCountry !== 'ALL' && !regionCountries.includes(selectedCountry)) {
          setSelectedCountry('ALL');
        }
      }
    },
    [selectedCountry]
  );

  const handleSelectCountry = useCallback((country: string) => {
    setSelectedCountry(country);
    if (country !== 'ALL') {
      const match = findRegionAndContinentForCountry(country);
      if (match) {
        setSelectedGeopoliticalRegion(match.regionCode);
        setSelectedContinent(match.continentCode);
      }
    }
  }, []);

  const handleSelectHotspot = useCallback(
    (params: {
      continent: ContinentCode;
      region: GeopoliticalRegionCode;
      country?: string;
      crisis?: CrisisNatureType;
    }) => {
      setSelectedContinent(params.continent);
      setSelectedGeopoliticalRegion(params.region);
      setSelectedCountry(params.country || 'ALL');
      if (params.crisis) {
        setSelectedCrisisNature(params.crisis);
      }
    },
    []
  );

  const hasActiveFilters = useMemo(() => {
    return (
      searchQuery.trim() !== '' ||
      selectedEntityType !== 'ALL' ||
      selectedCategory !== 'ALL' ||
      selectedPlatform !== 'ALL' ||
      selectedContinent !== 'ALL' ||
      selectedGeopoliticalRegion !== 'ALL' ||
      selectedCountry !== 'ALL' ||
      selectedCrisisNature !== 'ALL' ||
      selectedVolunteerDomain !== 'ALL' ||
      selectedContentDomain !== 'ALL'
    );
  }, [
    searchQuery,
    selectedEntityType,
    selectedCategory,
    selectedPlatform,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedCrisisNature,
    selectedVolunteerDomain,
    selectedContentDomain,
  ]);

  const resetAllFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedEntityType('ALL');
    setSelectedVolunteerDomain('ALL');
    setSelectedContentDomain('ALL');
    setSelectedCategory('ALL');
    setSelectedPlatform('ALL');
    setSelectedContinent('ALL');
    setSelectedGeopoliticalRegion('ALL');
    setSelectedCountry('ALL');
    setSelectedCrisisNature('ALL');
  }, []);

  return {
    searchQuery, setSearchQuery,
    selectedEntityType, setSelectedEntityType: handleSelectEntityType,
    selectedVolunteerDomain, setSelectedVolunteerDomain: handleSelectVolunteerDomain,
    selectedContentDomain, setSelectedContentDomain: handleSelectContentDomain,
    selectedCategory, setSelectedCategory,
    selectedPlatform, setSelectedPlatform,
    selectedContinent, setSelectedContinent: handleSelectContinent,
    selectedGeopoliticalRegion, setSelectedGeopoliticalRegion: handleSelectGeopoliticalRegion,
    selectedCountry, setSelectedCountry: handleSelectCountry,
    selectedCrisisNature, setSelectedCrisisNature,
    handleSelectHotspot,
    isAiUnRankingEnabled, setIsAiUnRankingEnabled,
    hasActiveFilters, resetAllFilters,
  };
}
