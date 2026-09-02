import { useState, useMemo, useCallback, useEffect } from 'react';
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
  SortByType,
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
  const [sortBy, setSortBy] = useState<SortByType>(() => {
    try {
      const saved = sessionStorage.getItem('noor_platform_sort_by');
      if (
        saved === 'FAIR' ||
        saved === 'AI_UN_URGENCY' ||
        saved === 'LOGISTICS_VERINAQL' ||
        saved === 'DALAL_SPONSORSHIP' ||
        saved === 'VISITS_ASC' ||
        saved === 'VISITS_DESC' ||
        saved === 'NEWEST' ||
        saved === 'VERIFICATION'
      ) {
        return saved;
      }
    } catch {
      // Fallback
    }
    return 'FAIR';
  });

  // Keep sessionStorage in sync with sortBy selection
  useEffect(() => {
    try {
      sessionStorage.setItem('noor_platform_sort_by', sortBy);
    } catch {
      // Ignore storage errors
    }
  }, [sortBy]);

  const { calculateScore } = useFairEngine(publishers, weights);

  // Filter pool matching entity and domain constraints (Base Pool for cascading options)
  const entityDomainFilteredPublishers = useMemo(() => {
    return publishers.filter((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return false;
      if (selectedVolunteerDomain !== 'ALL' && selectedEntityType !== 'INDIVIDUAL_CREATOR') {
        if (p.volunteerDomain !== selectedVolunteerDomain) return false;
      }
      if (selectedContentDomain !== 'ALL' && selectedEntityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
        if (p.contentDomain !== selectedContentDomain) return false;
      }
      return true;
    });
  }, [publishers, selectedEntityType, selectedVolunteerDomain, selectedContentDomain]);

  // Synchronized Entity Type Selection
  const handleSelectEntityType = useCallback((type: PublisherEntityType | 'ALL') => {
    setSelectedEntityType(type);
    if (type === 'INDIVIDUAL_CREATOR') {
      setSelectedVolunteerDomain('ALL');
    } else if (type === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      setSelectedContentDomain('ALL');
    }
  }, []);

  // Synchronized Volunteer Work Domain Selection (auto-aligns with Collective Initiatives & auto-sanitizes geographic filters)
  const handleSelectVolunteerDomain = useCallback((domain: VolunteerWorkDomain | 'ALL') => {
    setSelectedVolunteerDomain(domain);
    if (domain !== 'ALL') {
      setSelectedEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
      setSelectedContentDomain('ALL');

      const matchingPubs = publishers.filter(
        (p) =>
          (p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' || !p.entityType) &&
          p.volunteerDomain === domain
      );

      const validRegions = new Set(matchingPubs.map((p) => p.geopoliticalRegion).filter(Boolean));
      const validCountries = new Set<string>();
      matchingPubs.forEach((p) => {
        if (p.countryName) validCountries.add(p.countryName.toLowerCase());
        if (p.operationsScopeCountries) {
          p.operationsScopeCountries.forEach((c) => validCountries.add(c.toLowerCase()));
        }
      });
      const validCrises = new Set(matchingPubs.map((p) => p.crisisNature).filter(Boolean));

      setSelectedGeopoliticalRegion((prevReg) => (prevReg !== 'ALL' && !validRegions.has(prevReg) ? 'ALL' : prevReg));
      setSelectedCountry((prevCountry) => {
        if (prevCountry === 'ALL') return 'ALL';
        const cLower = prevCountry.toLowerCase();
        return Array.from(validCountries).some((vc) => vc.includes(cLower) || cLower.includes(vc)) ? prevCountry : 'ALL';
      });
      setSelectedCrisisNature((prevCrisis) => (prevCrisis !== 'ALL' && !validCrises.has(prevCrisis) ? 'ALL' : prevCrisis));
    }
  }, [publishers]);

  // Synchronized Individual Content Domain Selection (auto-aligns with Individual Creators & auto-sanitizes geographic filters)
  const handleSelectContentDomain = useCallback((domain: IndividualContentDomain | 'ALL') => {
    setSelectedContentDomain(domain);
    if (domain !== 'ALL') {
      setSelectedEntityType('INDIVIDUAL_CREATOR');
      setSelectedVolunteerDomain('ALL');

      const matchingPubs = publishers.filter(
        (p) =>
          (p.entityType === 'INDIVIDUAL_CREATOR' || !p.entityType) &&
          p.contentDomain === domain
      );

      const validRegions = new Set(matchingPubs.map((p) => p.geopoliticalRegion).filter(Boolean));
      const validCountries = new Set<string>();
      matchingPubs.forEach((p) => {
        if (p.countryName) validCountries.add(p.countryName.toLowerCase());
        if (p.operationsScopeCountries) {
          p.operationsScopeCountries.forEach((c) => validCountries.add(c.toLowerCase()));
        }
      });
      const validCrises = new Set(matchingPubs.map((p) => p.crisisNature).filter(Boolean));

      setSelectedGeopoliticalRegion((prevReg) => (prevReg !== 'ALL' && !validRegions.has(prevReg) ? 'ALL' : prevReg));
      setSelectedCountry((prevCountry) => {
        if (prevCountry === 'ALL') return 'ALL';
        const cLower = prevCountry.toLowerCase();
        return Array.from(validCountries).some((vc) => vc.includes(cLower) || cLower.includes(vc)) ? prevCountry : 'ALL';
      });
      setSelectedCrisisNature((prevCrisis) => (prevCrisis !== 'ALL' && !validCrises.has(prevCrisis) ? 'ALL' : prevCrisis));
    }
  }, [publishers]);

  // Smart Cascading Available Geopolitical Regions
  const availableRegions = useMemo(() => {
    const regionCodesWithPublishers = new Set(
      entityDomainFilteredPublishers.map((p) => p.geopoliticalRegion).filter(Boolean)
    );

    if (regionCodesWithPublishers.size === 0) {
      return Object.values(GEOPOLITICAL_REGIONS);
    }

    const list = Object.values(GEOPOLITICAL_REGIONS).filter((r) =>
      regionCodesWithPublishers.has(r.code)
    );

    if (selectedContinent !== 'ALL') {
      return list.filter((r) => r.continentCode === selectedContinent);
    }

    return list;
  }, [entityDomainFilteredPublishers, selectedContinent]);

  // Smart Cascading Available Countries based on active domain/entity/region/crisis
  const availableCountries = useMemo(() => {
    const countriesSet专 = new Set<string>();

    entityDomainFilteredPublishers.forEach((p) => {
      if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return;
      if (selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== selectedGeopoliticalRegion) return;
      if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return;

      if (p.countryName) {
        countriesSet专.add(p.countryName);
      }
      if (p.operationsScopeCountries) {
        p.operationsScopeCountries.forEach((c) => countriesSet专.add(c));
      }
    });

    if (countriesSet专.size === 0) {
      if (selectedGeopoliticalRegion !== 'ALL') {
        return getCountriesForRegion(selectedGeopoliticalRegion);
      }
      if (selectedContinent !== 'ALL') {
        return getCountriesForContinent(selectedContinent);
      }
      return getAllConfiguredCountries();
    }

    return Array.from(countriesSet专).sort((a, b) => a.localeCompare(b, 'ar'));
  }, [
    entityDomainFilteredPublishers,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCrisisNature,
  ]);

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

  // Publishers filtered by all geographic, crisis, category, platform, search, and entity filters EXCEPT domain filters
  const geoCrisisFilteredPublishers = useMemo(() => {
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
        const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
        return entityType === selectedEntityType;
      });
    }

    // 2. Search Query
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

    return list;
  }, [
    publishers,
    selectedEntityType,
    searchQuery,
    selectedCategory,
    selectedPlatform,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedCrisisNature,
    isAiUnRankingEnabled,
    calculateScore,
  ]);

  // Protocol 55: [CMD-2026-0829-CATEGORY-COUNTS-022] Dynamic count of publishers per media category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishers.forEach((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return;
      if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return;
      if (selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== selectedGeopoliticalRegion) return;
      if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return;
      if (selectedVolunteerDomain !== 'ALL' && p.volunteerDomain !== selectedVolunteerDomain) return;
      if (selectedContentDomain !== 'ALL' && p.contentDomain !== selectedContentDomain) return;

      if (p.category) {
        counts[p.category] = (counts[p.category] || 0) + 1;
      }
    });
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

  // Dynamic count of publishers per individual creator content domain
  const creatorDomainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    geoCrisisFilteredPublishers.forEach((p) => {
      const type = p.entityType || 'INDIVIDUAL_CREATOR';
      if (type === 'INDIVIDUAL_CREATOR' && p.contentDomain) {
        counts[p.contentDomain] = (counts[p.contentDomain] || 0) + 1;
      }
    });
    return counts;
  }, [geoCrisisFilteredPublishers]);

  // Dynamic count of publishers per volunteer work domain
  const volunteerDomainCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    geoCrisisFilteredPublishers.forEach((p) => {
      if (p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' && p.volunteerDomain) {
        counts[p.volunteerDomain] = (counts[p.volunteerDomain] || 0) + 1;
      }
    });
    return counts;
  }, [geoCrisisFilteredPublishers]);

  // Dynamic count of publishers per country within the current region/continent
  const countryPublisherCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishers.forEach((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return;
      if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return;
      if (selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== selectedGeopoliticalRegion) return;
      if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return;
      if (selectedVolunteerDomain !== 'ALL' && p.volunteerDomain !== selectedVolunteerDomain) return;
      if (selectedContentDomain !== 'ALL' && p.contentDomain !== selectedContentDomain) return;

      if (p.countryName) {
        counts[p.countryName] = (counts[p.countryName] || 0) + 1;
      }
      if (p.operationsScopeCountries) {
        p.operationsScopeCountries.forEach((c) => {
          if (c !== p.countryName) {
            counts[c] = (counts[c] || 0) + 1;
          }
        });
      }
    });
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

  // Dynamic count of publishers per crisis nature
  const crisisNatureCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishers.forEach((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return;
      if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return;
      if (selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== selectedGeopoliticalRegion) return;
      if (selectedCountry !== 'ALL') {
        const c = selectedCountry.toLowerCase();
        const pubCountry = (p.countryName || '').toLowerCase();
        const pubLoc = (p.location || '').toLowerCase();
        const inOps = p.operationsScopeCountries?.some((sc) => sc.toLowerCase().includes(c) || c.includes(sc.toLowerCase()));
        if (!pubCountry.includes(c) && !c.includes(pubCountry) && !pubLoc.includes(c) && !inOps) return;
      }
      if (selectedVolunteerDomain !== 'ALL' && p.volunteerDomain !== selectedVolunteerDomain) return;
      if (selectedContentDomain !== 'ALL' && p.contentDomain !== selectedContentDomain) return;

      if (p.crisisNature) {
        counts[p.crisisNature] = (counts[p.crisisNature] || 0) + 1;
      }
    });
    return counts;
  }, [
    publishers,
    selectedEntityType,
    selectedContinent,
    selectedGeopoliticalRegion,
    selectedCountry,
    selectedVolunteerDomain,
    selectedContentDomain,
  ]);

  // Dynamic count of publishers per continent
  const continentPublisherCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishers.forEach((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return;
      if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return;
      if (selectedVolunteerDomain !== 'ALL' && p.volunteerDomain !== selectedVolunteerDomain) return;
      if (selectedContentDomain !== 'ALL' && p.contentDomain !== selectedContentDomain) return;
      if (p.continent) {
        counts[p.continent] = (counts[p.continent] || 0) + 1;
      }
    });
    return counts;
  }, [publishers, selectedEntityType, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  // Dynamic count of publishers per geopolitical region
  const regionPublisherCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    publishers.forEach((p) => {
      const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
      if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return;
      if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return;
      if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return;
      if (selectedVolunteerDomain !== 'ALL' && p.volunteerDomain !== selectedVolunteerDomain) return;
      if (selectedContentDomain !== 'ALL' && p.contentDomain !== selectedContentDomain) return;
      if (p.geopoliticalRegion) {
        counts[p.geopoliticalRegion] = (counts[p.geopoliticalRegion] || 0) + 1;
      }
    });
    return counts;
  }, [publishers, selectedEntityType, selectedContinent, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  const processedPublishers = useMemo(() => {
    let list = [...geoCrisisFilteredPublishers];

    // 2. Volunteer Work Domain Filter (مجالات العمليات والخدمات التطوعية الإنسانية غير الربحية)
    if (selectedVolunteerDomain !== 'ALL' && selectedEntityType !== 'INDIVIDUAL_CREATOR') {
      list = list.filter((p) => p.volunteerDomain === selectedVolunteerDomain);
    }

    // 2.5 Individual Content Domain Filter (مجالات وتصنيفات محتوى صناع المحتوى والأفراد)
    if (selectedContentDomain !== 'ALL' && selectedEntityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      list = list.filter((p) => p.contentDomain === selectedContentDomain);
    }

    // Deterministic & Stable Sorting Pipeline
    if (sortBy === 'FAIR') {
      list.sort(
        (a, b) =>
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
      );
    } else if (sortBy === 'LOGISTICS_VERINAQL') {
      // Priority for initiatives with relief, medical, shelter, civil defense logistics & emergency ground supply
      const logisticsCategories: Record<string, number> = {
        RELIEF_AND_MEDICAL: 5,
        SHELTER_AND_FOOD: 5,
        CIVIL_DEFENSE_RESCUE: 4,
        HUMANITARIAN_AID: 4,
        CRISIS_ZONE: 3,
        FIELD_REPORTING: 2,
      };
      list.sort((a, b) => {
        const isACollective = a.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const isBCollective = b.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const catScoreA = (logisticsCategories[a.category] || 1) * isACollective;
        const catScoreB = (logisticsCategories[b.category] || 1) * isBCollective;
        return (
          catScoreB - catScoreA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      });
    } else if (sortBy === 'DALAL_SPONSORSHIP') {
      // Priority for high-potential, platinum/gold verified creators and initiatives ready for celebrity & corporate adoption
      list.sort((a, b) => {
        const tierRank: Record<string, number> = { PLATINUM: 3, GOLD: 2, BASIC: 1 };
        const scoreA = (tierRank[a.verificationLevel] || 1) * 20 + (a.fairScore || 0);
        const scoreB = (tierRank[b.verificationLevel] || 1) * 20 + (b.fairScore || 0);
        return (
          scoreB - scoreA ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
        );
      });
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
    geoCrisisFilteredPublishers,
    selectedEntityType,
    selectedVolunteerDomain,
    selectedContentDomain,
    sortBy,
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

  // Protocol 16 & 88: [CMD-2026-0829-SMART-RESET-023] Smart Reset & Active Filter Detection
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
    geoCrisisFilteredPublishers,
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
  };
}


