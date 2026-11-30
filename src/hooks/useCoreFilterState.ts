import { useState, useEffect, useMemo, useCallback } from 'react';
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
import { getInitialUrlParams, syncFiltersToUrl } from '../lib/corePlatformFilters';

export function useCoreFilterState(publishers: Publisher[]) {
  const initialParams = useMemo(() => getInitialUrlParams(), []);

  const [searchQuery, setSearchQuery] = useState(() => initialParams.get('q') || '');
  const [selectedEntityType, setSelectedEntityType] = useState<PublisherEntityType | 'ALL'>(
    () => (initialParams.get('type') as PublisherEntityType) || 'ALL'
  );
  const [selectedVolunteerDomain, setSelectedVolunteerDomain] = useState<VolunteerWorkDomain | 'ALL'>(
    () => (initialParams.get('vdom') as VolunteerWorkDomain) || 'ALL'
  );
  const [selectedContentDomain, setSelectedContentDomain] = useState<IndividualContentDomain | 'ALL'>(
    () => (initialParams.get('cdom') as IndividualContentDomain) || 'ALL'
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'ALL'>(
    () => (initialParams.get('cat') as CategoryType) || 'ALL'
  );
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'ALL'>(
    () => (initialParams.get('plat') as PlatformType) || 'ALL'
  );
  const [selectedContinent, setSelectedContinent] = useState<ContinentCode | 'ALL'>(
    () => (initialParams.get('cont') as ContinentCode) || 'ALL'
  );
  const [selectedGeopoliticalRegion, setSelectedGeopoliticalRegion] = useState<GeopoliticalRegionCode | 'ALL'>(
    () => (initialParams.get('reg') as GeopoliticalRegionCode) || 'ALL'
  );
  const [selectedCountry, setSelectedCountry] = useState<string>(
    () => initialParams.get('c') || 'ALL'
  );
  const [selectedCrisisNature, setSelectedCrisisNature] = useState<CrisisNatureType | 'ALL'>(
    () => (initialParams.get('crisis') as CrisisNatureType) || 'ALL'
  );
  const [isAiUnRankingEnabled, setIsAiUnRankingEnabled] = useState<boolean>(() => {
    const aiParam = initialParams.get('ai');
    return aiParam === null ? true : aiParam === '1' || aiParam === 'true';
  });

  // Re-hydrate filter states on browser Back/Forward (popstate)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = () => {
      const params = getInitialUrlParams();
      setSearchQuery(params.get('q') || '');
      setSelectedEntityType((params.get('type') as PublisherEntityType) || 'ALL');
      setSelectedVolunteerDomain((params.get('vdom') as VolunteerWorkDomain) || 'ALL');
      setSelectedContentDomain((params.get('cdom') as IndividualContentDomain) || 'ALL');
      setSelectedCategory((params.get('cat') as CategoryType) || 'ALL');
      setSelectedPlatform((params.get('plat') as PlatformType) || 'ALL');
      setSelectedContinent((params.get('cont') as ContinentCode) || 'ALL');
      setSelectedGeopoliticalRegion((params.get('reg') as GeopoliticalRegionCode) || 'ALL');
      setSelectedCountry(params.get('c') || 'ALL');
      setSelectedCrisisNature((params.get('crisis') as CrisisNatureType) || 'ALL');
      const aiParam = params.get('ai');
      setIsAiUnRankingEnabled(aiParam === null ? true : aiParam === '1' || aiParam === 'true');
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // URL Sync Effect (Article 3: Context Integrity & Protocol 88: Resource Protection)
  useEffect(() => {
    syncFiltersToUrl({
      q: searchQuery.trim(),
      type: selectedEntityType,
      vdom: selectedVolunteerDomain,
      cdom: selectedContentDomain,
      cat: selectedCategory,
      plat: selectedPlatform,
      cont: selectedContinent,
      reg: selectedGeopoliticalRegion,
      c: selectedCountry,
      crisis: selectedCrisisNature,
      ai: isAiUnRankingEnabled ? null : '0',
    });
  }, [
    searchQuery,
    selectedEntityType,
    selectedVolunteerDomain,
    selectedContentDomain,
    selectedCategory,
    selectedPlatform,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedCrisisNature,
    isAiUnRankingEnabled,
  ]);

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
    return Boolean(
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
  }, [searchQuery, selectedEntityType, selectedCategory, selectedPlatform, selectedContinent, selectedGeopoliticalRegion, selectedCountry, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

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
