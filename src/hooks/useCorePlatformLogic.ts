import { useState, useMemo, useCallback } from 'react';
import {
  Publisher,
  CategoryType,
  PlatformType,
  FairEngineWeights,
  SupporterAction,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../types';
import { useFairEngine } from './useFairEngine';
import {
  GEOPOLITICAL_REGIONS,
  getCountriesForRegion,
  getCountriesForContinent,
  getAllConfiguredCountries,
  findRegionAndContinentForCountry,
} from '../lib/geoData';
import { unCrisisIntelligenceService } from '../services/unCrisisIntelligenceService';

interface UseCorePlatformLogicProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  onRecordAction: (action: SupporterAction) => void;
}

export function useCorePlatformLogic({
  publishers,
  setPublishers,
  weights,
  onRecordAction,
}: UseCorePlatformLogicProps) {
  const [searchQuery, setSearchQuery] = useState('');
  // الشقان الأساسيان للمنصة: أفراد وصناع محتوى vs مبادرات وفرق تطوعية جماعية
  const [selectedEntityType, setSelectedEntityType] = useState<PublisherEntityType | 'ALL'>('ALL');
  // منسدلة مجالات العمليات التطوعية الإنسانية الميدانية غير الربحية
  const [selectedVolunteerDomain, setSelectedVolunteerDomain] = useState<VolunteerWorkDomain | 'ALL'>('ALL');
  // منسدلة مجالات وتصنيفات محتوى الأفراد وصناع المحتوى المستقلين
  const [selectedContentDomain, setSelectedContentDomain] = useState<IndividualContentDomain | 'ALL'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'ALL'>('ALL');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'ALL'>('ALL');
  const [selectedContinent, setSelectedContinent] = useState<ContinentCode | 'ALL'>('ALL');
  const [selectedGeopoliticalRegion, setSelectedGeopoliticalRegion] = useState<GeopoliticalRegionCode | 'ALL'>('ALL');
  const [selectedCountry, setSelectedCountry] = useState<string>('ALL');
  const [selectedCrisisNature, setSelectedCrisisNature] = useState<CrisisNatureType | 'ALL'>('ALL');
  const [isAiUnRankingEnabled, setIsAiUnRankingEnabled] = useState<boolean>(true);
  const [isUnBriefModalOpen, setIsUnBriefModalOpen] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<
    'FAIR' | 'AI_UN_URGENCY' | 'VISITS_ASC' | 'VISITS_DESC' | 'NEWEST' | 'VERIFICATION'
  >('FAIR');

  const { calculateScore } = useFairEngine(publishers, weights);

  // Synchronized Entity Type Selection
  const handleSelectEntityType = useCallback((type: PublisherEntityType | 'ALL') => {
    setSelectedEntityType(type);
    if (type === 'INDIVIDUAL_CREATOR') {
      setSelectedVolunteerDomain('ALL');
    } else if (type === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      setSelectedContentDomain('ALL');
    }
  }, []);

  // Synchronized Volunteer Work Domain Selection (auto-aligns with Collective Initiatives)
  const handleSelectVolunteerDomain = useCallback((domain: VolunteerWorkDomain | 'ALL') => {
    setSelectedVolunteerDomain(domain);
    if (domain !== 'ALL') {
      setSelectedEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
      setSelectedContentDomain('ALL');
    }
  }, []);

  // Synchronized Individual Content Domain Selection (auto-aligns with Individual Creators)
  const handleSelectContentDomain = useCallback((domain: IndividualContentDomain | 'ALL') => {
    setSelectedContentDomain(domain);
    if (domain !== 'ALL') {
      setSelectedEntityType('INDIVIDUAL_CREATOR');
      setSelectedVolunteerDomain('ALL');
    }
  }, []);

  // Available countries cascading from Region and Continent
  const availableCountries = useMemo(() => {
    if (selectedGeopoliticalRegion !== 'ALL') {
      return getCountriesForRegion(selectedGeopoliticalRegion);
    }
    if (selectedContinent !== 'ALL') {
      return getCountriesForContinent(selectedContinent);
    }
    return getAllConfiguredCountries();
  }, [selectedContinent, selectedGeopoliticalRegion]);

  // When changing continent, cascade reset down to region and country
  const handleSelectContinent = useCallback(
    (continent: ContinentCode | 'ALL') => {
      setSelectedContinent(continent);
      if (continent === 'ALL') {
        setSelectedGeopoliticalRegion('ALL');
        setSelectedCountry('ALL');
      } else {
        // Check if current geopolitical region belongs to the newly selected continent
        if (
          selectedGeopoliticalRegion !== 'ALL' &&
          GEOPOLITICAL_REGIONS[selectedGeopoliticalRegion]?.continentCode !== continent
        ) {
          setSelectedGeopoliticalRegion('ALL');
          setSelectedCountry('ALL');
        }
      }
    },
    [selectedGeopoliticalRegion]
  );

  // When changing geopolitical region, cascade reset down to country and auto-align continent
  const handleSelectGeopoliticalRegion = useCallback(
    (region: GeopoliticalRegionCode | 'ALL') => {
      setSelectedGeopoliticalRegion(region);
      if (region === 'ALL') {
        setSelectedCountry('ALL');
      } else {
        const regionMeta = GEOPOLITICAL_REGIONS[region];
        if (regionMeta && regionMeta.continentCode) {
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

  // When changing country, auto-align region and continent if needed
  const handleSelectCountry = useCallback(
    (country: string) => {
      setSelectedCountry(country);
      if (country !== 'ALL') {
        const match = findRegionAndContinentForCountry(country);
        if (match) {
          if (selectedGeopoliticalRegion === 'ALL') {
            setSelectedGeopoliticalRegion(match.regionCode);
          }
          if (selectedContinent === 'ALL') {
            setSelectedContinent(match.continentCode);
          }
        }
      }
    },
    [selectedGeopoliticalRegion, selectedContinent]
  );

  // Direct 1-Click Hotspot Selector (Cascades Continent + Region + Country + Crisis Nature)
  const handleSelectHotspot = useCallback(
    (params: {
      continent: ContinentCode;
      region: GeopoliticalRegionCode;
      country?: string;
      crisis?: CrisisNatureType;
    }) => {
      setSelectedContinent(params.continent);
      setSelectedGeopoliticalRegion(params.region);
      if (params.country) {
        setSelectedCountry(params.country);
      } else {
        setSelectedCountry('ALL');
      }
      if (params.crisis) {
        setSelectedCrisisNature(params.crisis);
      }
    },
    []
  );

  const processedPublishers = useMemo(() => {
    let list = publishers.map((p) => {
      const baseFairScore = calculateScore(p);
      const aiUrgencyMultiplier = isAiUnRankingEnabled
        ? unCrisisIntelligenceService.calculateAIUrgencyBoost(p)
        : 1.0;
      return {
        ...p,
        fairScore: Math.round(baseFairScore * aiUrgencyMultiplier),
        baseFairScore,
        aiUrgencyMultiplier,
      };
    });

    // 1. Entity Type Filter (الأفراد وصناع المحتوى vs المبادرات والفرق التطوعية الجماعية)
    if (selectedEntityType !== 'ALL') {
      list = list.filter((p) => {
        // Defaults to INDIVIDUAL_CREATOR if not explicitly specified
        const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
        return entityType === selectedEntityType;
      });
    }

    // 2. Volunteer Work Domain Filter (مجالات العمليات والخدمات التطوعية الإنسانية غير الربحية)
    if (selectedVolunteerDomain !== 'ALL' && selectedEntityType !== 'INDIVIDUAL_CREATOR') {
      list = list.filter((p) => p.volunteerDomain === selectedVolunteerDomain);
    }

    // 2.5 Individual Content Domain Filter (مجالات وتصنيفات محتوى صناع المحتوى والأفراد)
    if (selectedContentDomain !== 'ALL' && selectedEntityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      list = list.filter((p) => p.contentDomain === selectedContentDomain);
    }

    // 3. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          (p.countryName && p.countryName.toLowerCase().includes(q)) ||
          (p.adoptionGoalText && p.adoptionGoalText.toLowerCase().includes(q)) ||
          (p.operationsScopeCountries && p.operationsScopeCountries.some((c) => c.toLowerCase().includes(q)))
      );
    }

    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedPlatform !== 'ALL') {
      list = list.filter((p) => p.platform === selectedPlatform);
    }

    if (selectedContinent !== 'ALL') {
      list = list.filter((p) => p.continent === selectedContinent);
    }

    if (selectedGeopoliticalRegion !== 'ALL') {
      list = list.filter((p) => p.geopoliticalRegion === selectedGeopoliticalRegion);
    }

    // Precise Country Cascading Filter (Checks Country and Operations Scope)
    if (selectedCountry !== 'ALL') {
      const c = selectedCountry.toLowerCase();
      list = list.filter((p) => {
        const pubCountry = (p.countryName || '').toLowerCase();
        const pubLoc = (p.location || '').toLowerCase();
        const inOpsScope = p.operationsScopeCountries
          ? p.operationsScopeCountries.some((sc) => sc.toLowerCase().includes(c) || c.includes(sc.toLowerCase()))
          : false;

        return (
          pubCountry.includes(c) ||
          c.includes(pubCountry) ||
          pubLoc.includes(c) ||
          inOpsScope
        );
      });
    }

    if (selectedCrisisNature !== 'ALL') {
      list = list.filter((p) => p.crisisNature === selectedCrisisNature);
    }

    // Deterministic & Stable Sorting Pipeline
    if (sortBy === 'FAIR') {
      list.sort(
        (a, b) =>
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
      );
    } else if (sortBy === 'AI_UN_URGENCY') {
      list.sort(
        (a, b) =>
          ((b as any).aiUrgencyMultiplier || 1) - ((a as any).aiUrgencyMultiplier || 1) ||
          (b.fairScore || 0) - (a.fairScore || 0)
      );
    } else if (sortBy === 'VISITS_ASC') {
      list.sort(
        (a, b) =>
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
          (b.fairScore || 0) - (a.fairScore || 0)
      );
    } else if (sortBy === 'VISITS_DESC') {
      list.sort(
        (a, b) =>
          (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
          (b.fairScore || 0) - (a.fairScore || 0)
      );
    } else if (sortBy === 'NEWEST') {
      list.sort(
        (a, b) =>
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime() ||
          (b.fairScore || 0) - (a.fairScore || 0)
      );
    } else if (sortBy === 'VERIFICATION') {
      const tierRank = { PLATINUM: 3, GOLD: 2, BASIC: 1 };
      list.sort(
        (a, b) =>
          (tierRank[b.verificationLevel] || 0) - (tierRank[a.verificationLevel] || 0) ||
          (b.fairScore || 0) - (a.fairScore || 0)
      );
    }

    return list;
  }, [
    publishers,
    selectedEntityType,
    selectedVolunteerDomain,
    selectedContentDomain,
    searchQuery,
    selectedCategory,
    selectedPlatform,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedCrisisNature,
    isAiUnRankingEnabled,
    sortBy,
    calculateScore,
  ]);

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

      // Strict URL protocol validation to prevent address spoofing and unsafe redirects
      const url = targetPublisher.externalUrl?.trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [setPublishers, onRecordAction]
  );

  return {
    searchQuery,
    setSearchQuery,
    selectedEntityType,
    setSelectedEntityType: handleSelectEntityType,
    selectedVolunteerDomain,
    setSelectedVolunteerDomain: handleSelectVolunteerDomain,
    selectedContentDomain,
    setSelectedContentDomain: handleSelectContentDomain,
    selectedCategory,
    setSelectedCategory,
    selectedPlatform,
    setSelectedPlatform,
    selectedContinent,
    setSelectedContinent: handleSelectContinent,
    selectedGeopoliticalRegion,
    setSelectedGeopoliticalRegion: handleSelectGeopoliticalRegion,
    selectedCountry,
    setSelectedCountry: handleSelectCountry,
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
    handleOpenPublisher,
  };
}


