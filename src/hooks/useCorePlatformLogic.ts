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
import { eventBus } from '../services/eventBus';

// Protocol 16 & SSOT: Weights and rank constants
const LOGISTICS_CATEGORIES: Record<string, number> = {
  RELIEF_AND_MEDICAL: 5,
  SHELTER_AND_FOOD: 5,
  CIVIL_DEFENSE_RESCUE: 4,
  HUMANITARIAN_AID: 4,
  CRISIS_ZONE: 3,
  FIELD_REPORTING: 2,
};

const TIER_RANK: Record<string, number> = { PLATINUM: 3, GOLD: 2, BASIC: 1 };

const VALID_SORT_TYPES = new Set<SortByType>([
  'FAIR',
  'NEAR_MONETIZATION',
  'AI_UN_URGENCY',
  'LOGISTICS_VERINAQL',
  'DALAL_SPONSORSHIP',
  'VISITS_ASC',
  'VISITS_DESC',
  'NEWEST',
  'VERIFICATION',
]);

interface FacetCriteria {
  entityType?: PublisherEntityType | 'ALL';
  continent?: ContinentCode | 'ALL';
  region?: GeopoliticalRegionCode | 'ALL';
  country?: string;
  crisis?: CrisisNatureType | 'ALL';
  volunteerDomain?: VolunteerWorkDomain | 'ALL';
  contentDomain?: IndividualContentDomain | 'ALL';
}

function matchesCountry(p: Publisher, country: string): boolean {
  if (country === 'ALL') return true;
  const c = country.toLowerCase();
  const pubCountry = (p.countryName || '').toLowerCase();
  const pubLoc = (p.location || '').toLowerCase();
  const inOpsScope =
    p.operationsScopeCountries?.some((sc) => sc.toLowerCase().includes(c) || c.includes(sc.toLowerCase())) ?? false;
  return pubCountry.includes(c) || c.includes(pubCountry) || pubLoc.includes(c) || inOpsScope;
}

function matchesSearchQuery(p: Publisher, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    p.name.toLowerCase().includes(q) ||
    p.location.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    (p.countryName && p.countryName.toLowerCase().includes(q)) ||
    (p.adoptionGoalText && p.adoptionGoalText.toLowerCase().includes(q)) ||
    (p.operationsScopeCountries?.some((c) => c.toLowerCase().includes(q)) ?? false)
  );
}

function matchesFacet(p: Publisher, c: FacetCriteria): boolean {
  const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
  if (c.entityType && c.entityType !== 'ALL' && entityType !== c.entityType) return false;
  if (c.continent && c.continent !== 'ALL' && p.continent !== c.continent) return false;
  if (c.region && c.region !== 'ALL' && p.geopoliticalRegion !== c.region) return false;
  if (c.country && c.country !== 'ALL' && !matchesCountry(p, c.country)) return false;
  if (c.crisis && c.crisis !== 'ALL' && p.crisisNature !== c.crisis) return false;
  if (c.volunteerDomain && c.volunteerDomain !== 'ALL' && p.volunteerDomain !== c.volunteerDomain) return false;
  if (c.contentDomain && c.contentDomain !== 'ALL' && p.contentDomain !== c.contentDomain) return false;
  return true;
}

function getPublisherComparator(sortBy: SortByType): (a: Publisher, b: Publisher) => number {
  switch (sortBy) {
    case 'FAIR':
      return (a, b) =>
        (b.fairScore || 0) - (a.fairScore || 0) ||
        (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
        new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime();

    case 'NEAR_MONETIZATION':
      return (a, b) => {
        const nearA = a.isNearMonetization ? 1 : 0;
        const nearB = b.isNearMonetization ? 1 : 0;
        const progA = a.monetizationProgressPercent || 0;
        const progB = b.monetizationProgressPercent || 0;
        return (
          nearB - nearA ||
          progB - progA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      };

    case 'LOGISTICS_VERINAQL':
      return (a, b) => {
        const isACollective = a.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const isBCollective = b.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const catScoreA = (LOGISTICS_CATEGORIES[a.category] || 1) * isACollective;
        const catScoreB = (LOGISTICS_CATEGORIES[b.category] || 1) * isBCollective;
        return (
          catScoreB - catScoreA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      };

    case 'DALAL_SPONSORSHIP':
      return (a, b) => {
        const scoreA = (TIER_RANK[a.verificationLevel] || 1) * 20 + (a.fairScore || 0);
        const scoreB = (TIER_RANK[b.verificationLevel] || 1) * 20 + (b.fairScore || 0);
        return (
          scoreB - scoreA ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
        );
      };

    case 'AI_UN_URGENCY':
      return (a, b) =>
        ((b as any).aiUrgencyMultiplier || 1) - ((a as any).aiUrgencyMultiplier || 1) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VISITS_ASC':
      return (a, b) =>
        (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VISITS_DESC':
      return (a, b) =>
        (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'NEWEST':
      return (a, b) =>
        new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime() ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VERIFICATION':
      return (a, b) =>
        (TIER_RANK[b.verificationLevel] || 0) - (TIER_RANK[a.verificationLevel] || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    default:
      return () => 0;
  }
}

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
      const saved = sessionStorage.getItem('noor_platform_sort_by') as SortByType;
      if (saved && VALID_SORT_TYPES.has(saved)) {
        return saved;
      }
    } catch {
      // Fallback
    }
    return 'FAIR';
  });

  // Spotlight focus targeting state (Protocol 12 & 18)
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

  // Synchronized inbound artery listener from Home Screen & other sectors (Protocols 18 & 55)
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
            const el = document.getElementById('global-geographic-filter-container');
            if (el) {
              el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }, 250);
        }
      }
    });

    // Cross-sector visit synchronization: updates local state if an action happened elsewhere
    const unsubscribeVisited = eventBus.subscribe('PUBLISHER_VISITED', (event: any) => {
      if (event.payload?.source !== 'core' && event.payload?.publisherId) {
        setPublishers((prev) =>
          prev.map((p) =>
            p.id === event.payload.publisherId
              ? {
                  ...p,
                  totalVisitsFromPlatform: (p.totalVisitsFromPlatform || 0) + 1,
                  lastImpressionTime: new Date().toISOString(),
                }
              : p
          )
        );
      }
    });

    // Initial check from sessionStorage on mount (if navigated via direct storage flag)
    try {
      const initFilter = sessionStorage.getItem('noor_core_initial_filter');
      if (initFilter === 'near_monetization') {
        setSortBy('NEAR_MONETIZATION');
        sessionStorage.removeItem('noor_core_initial_filter');
      }
      const targetId = sessionStorage.getItem('noor_target_publisher_id');
      if (targetId) {
        setFocusedPublisherId(targetId);
        sessionStorage.removeItem('noor_target_publisher_id');
      }
      const openRadar = sessionStorage.getItem('noor_open_un_radar');
      if (openRadar === 'true') {
        setIsUnBriefModalOpen(true);
        sessionStorage.removeItem('noor_open_un_radar');
        setTimeout(() => {
          const el = document.getElementById('global-geographic-filter-container');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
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

  // Automatic filter conflict resolution, smooth scroll, and timed dismissal of focus highlight
  useEffect(() => {
    if (!focusedPublisherId) return;

    // Ensure focused publisher is not hidden by active conflicting filters
    const targetPub = publishers.find((p) => p.id === focusedPublisherId);
    if (targetPub) {
      if (searchQuery && !targetPub.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        setSearchQuery('');
      }
      if (selectedCategory !== 'ALL' && targetPub.category !== selectedCategory) {
        setSelectedCategory('ALL');
      }
      if (selectedPlatform !== 'ALL' && targetPub.platform !== selectedPlatform) {
        setSelectedPlatform('ALL');
      }
      if (selectedEntityType !== 'ALL' && targetPub.entityType && targetPub.entityType !== selectedEntityType) {
        setSelectedEntityType('ALL');
      }
      if (selectedContinent !== 'ALL' && targetPub.continent && targetPub.continent !== selectedContinent) {
        setSelectedContinent('ALL');
      }
      if (selectedCountry !== 'ALL' && targetPub.countryName && targetPub.countryName !== selectedCountry) {
        setSelectedCountry('ALL');
      }
    }

    const scrollTimer = setTimeout(() => {
      const el = document.getElementById(`publisher-opportunity-card-${focusedPublisherId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 300);

    const clearTimer = setTimeout(() => {
      setFocusedPublisherId(null);
    }, 7000);

    return () => {
      clearTimeout(scrollTimer);
      clearTimeout(clearTimer);
    };
  }, [
    focusedPublisherId,
    publishers,
    searchQuery,
    selectedCategory,
    selectedPlatform,
    selectedEntityType,
    selectedContinent,
    selectedCountry,
  ]);

  const { calculateScore } = useFairEngine(publishers, weights);

  // Filter pool matching entity and domain constraints (Base Pool for cascading options)
  const entityDomainFilteredPublishers = useMemo(() => {
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    return publishers.filter((p) => matchesFacet(p, criteria));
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

  // Reusable cascade sanitizer for domain selection (SSOT & Protocol 16)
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

  // Synchronized Volunteer Work Domain Selection (auto-aligns with Collective Initiatives & auto-sanitizes geographic filters)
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

  // Synchronized Individual Content Domain Selection (auto-aligns with Individual Creators & auto-sanitizes geographic filters)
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
    return publishers
      .map((p) => {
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
      })
      .filter((p) => {
        const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
        if (selectedEntityType !== 'ALL' && entityType !== selectedEntityType) return false;
        if (!matchesSearchQuery(p, searchQuery)) return false;
        if (selectedCategory !== 'ALL' && p.category !== selectedCategory) return false;
        if (selectedPlatform !== 'ALL' && p.platform !== selectedPlatform) return false;
        if (selectedContinent !== 'ALL' && p.continent !== selectedContinent) return false;
        if (selectedGeopoliticalRegion !== 'ALL' && p.geopoliticalRegion !== selectedGeopoliticalRegion) return false;
        if (!matchesCountry(p, selectedCountry)) return false;
        if (selectedCrisisNature !== 'ALL' && p.crisisNature !== selectedCrisisNature) return false;
        return true;
      });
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
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      continent: selectedContinent,
      region: selectedGeopoliticalRegion,
      crisis: selectedCrisisNature,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    publishers.forEach((p) => {
      if (p.category && matchesFacet(p, criteria)) {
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
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      continent: selectedContinent,
      region: selectedGeopoliticalRegion,
      crisis: selectedCrisisNature,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    publishers.forEach((p) => {
      if (!matchesFacet(p, criteria)) return;
      if (p.countryName) counts[p.countryName] = (counts[p.countryName] || 0) + 1;
      p.operationsScopeCountries?.forEach((c) => {
        if (c !== p.countryName) counts[c] = (counts[c] || 0) + 1;
      });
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

  // Smart Cascading Available Countries based on active domain/entity/region/crisis (SSOT derived from countryPublisherCounts)
  const availableCountries = useMemo(() => {
    const keys = Object.keys(countryPublisherCounts);
    if (keys.length > 0) {
      return keys.sort((a, b) => a.localeCompare(b, 'ar'));
    }
    if (selectedGeopoliticalRegion !== 'ALL') {
      return getCountriesForRegion(selectedGeopoliticalRegion);
    }
    if (selectedContinent !== 'ALL') {
      return getCountriesForContinent(selectedContinent);
    }
    return getAllConfiguredCountries();
  }, [countryPublisherCounts, selectedGeopoliticalRegion, selectedContinent]);
  const crisisNatureCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      continent: selectedContinent,
      region: selectedGeopoliticalRegion,
      country: selectedCountry,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    publishers.forEach((p) => {
      if (p.crisisNature && matchesFacet(p, criteria)) {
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
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      crisis: selectedCrisisNature,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    publishers.forEach((p) => {
      if (p.continent && matchesFacet(p, criteria)) {
        counts[p.continent] = (counts[p.continent] || 0) + 1;
      }
    });
    return counts;
  }, [publishers, selectedEntityType, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  // Dynamic count of publishers per geopolitical region
  const regionPublisherCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    const criteria: FacetCriteria = {
      entityType: selectedEntityType,
      continent: selectedContinent,
      crisis: selectedCrisisNature,
      volunteerDomain: selectedVolunteerDomain,
      contentDomain: selectedContentDomain,
    };
    publishers.forEach((p) => {
      if (p.geopoliticalRegion && matchesFacet(p, criteria)) {
        counts[p.geopoliticalRegion] = (counts[p.geopoliticalRegion] || 0) + 1;
      }
    });
    return counts;
  }, [publishers, selectedEntityType, selectedContinent, selectedCrisisNature, selectedVolunteerDomain, selectedContentDomain]);

  const processedPublishers = useMemo(() => {
    return geoCrisisFilteredPublishers
      .filter((p) => {
        if (selectedVolunteerDomain !== 'ALL' && selectedEntityType !== 'INDIVIDUAL_CREATOR') {
          if (p.volunteerDomain !== selectedVolunteerDomain) return false;
        }
        if (selectedContentDomain !== 'ALL' && selectedEntityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
          if (p.contentDomain !== selectedContentDomain) return false;
        }
        return true;
      })
      .sort(getPublisherComparator(sortBy));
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

      // Synchronize action across decoupled platform components via eventBus
      eventBus.publish('PUBLISHER_VISITED', {
        source: 'core',
        publisherId: targetPublisher.id,
        publisher: updatedPublisher,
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
    focusedPublisherId,
    setFocusedPublisherId,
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

