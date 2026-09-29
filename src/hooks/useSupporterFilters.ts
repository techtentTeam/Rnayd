import { useState, useMemo } from 'react';
import {
  Publisher,
  CategoryType,
  PlatformType,
  GeopoliticalRegionCode,
  VolunteerWorkDomain,
  IndividualContentDomain,
  CrisisNatureType,
} from '../types';
import { normalizeArabicText } from '../lib/contentCategorySearch';
import { matchesUnifiedPublisherSearch } from '../lib/publisherSearchUtils';

interface UseSupporterFiltersOptions {
  publishers: Publisher[];
  calculateScore: (p: Publisher) => number;
  calculateTrust: (p: Publisher) => number;
}

export function useSupporterFilters({
  publishers,
  calculateScore,
  calculateTrust,
}: UseSupporterFiltersOptions) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'ALL'>('ALL');
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedGeopoliticalRegion, setSelectedGeopoliticalRegion] = useState<GeopoliticalRegionCode | 'ALL'>('ALL');
  const [selectedVolunteerDomain, setSelectedVolunteerDomain] = useState<VolunteerWorkDomain | 'ALL'>('ALL');
  const [selectedContentDomain, setSelectedContentDomain] = useState<IndividualContentDomain | 'ALL'>('ALL');
  const [selectedCrisisNature, setSelectedCrisisNature] = useState<CrisisNatureType | 'ALL'>('ALL');
  const [isIpc5Only, setIsIpc5Only] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'ALL'>('ALL');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'FAIR' | 'VISITS_ASC' | 'VERIFICATION'>('FAIR');
  const [showDormantChannels, setShowDormantChannels] = useState(false);

  const dormantCount = useMemo(
    () => publishers.filter((p) => p.status === 'DORMANT_CHANNEL').length,
    [publishers]
  );

  const processedPublishers = useMemo(() => {
    let list = publishers.map((p) => ({
      ...p,
      fairScore: calculateScore(p),
      calculatedTrust: calculateTrust(p),
    }));

    if (searchQuery.trim()) {
      list = list.filter((p) => matchesUnifiedPublisherSearch(p, searchQuery));
    }

    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedRegion !== 'ALL') {
      const normRegion = normalizeArabicText(selectedRegion);
      list = list.filter((p) => {
        const inLocation = p.location ? normalizeArabicText(p.location).includes(normRegion) : false;
        const inCountry = p.countryName ? normalizeArabicText(p.countryName).includes(normRegion) : false;
        const inGovernorate = (p as any).governorate ? normalizeArabicText((p as any).governorate).includes(normRegion) : false;
        const inScope = p.operationsScopeCountries?.some((c) => normalizeArabicText(c).includes(normRegion)) ?? false;
        return inLocation || inCountry || inGovernorate || inScope;
      });
    }

    if (selectedGeopoliticalRegion !== 'ALL') {
      list = list.filter((p) => p.geopoliticalRegion === selectedGeopoliticalRegion);
    }

    if (selectedVolunteerDomain !== 'ALL') {
      list = list.filter((p) => p.volunteerDomain === selectedVolunteerDomain);
    }

    if (selectedContentDomain !== 'ALL') {
      list = list.filter((p) => p.contentDomain === selectedContentDomain);
    }

    if (selectedCrisisNature !== 'ALL') {
      list = list.filter((p) => p.crisisNature === selectedCrisisNature);
    }

    if (isIpc5Only) {
      list = list.filter(
        (p) =>
          p.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' ||
          p.crisisNature === 'FAMINE_FOOD_CRISIS' ||
          p.crisisNature === 'WAR_CONFLICT' ||
          (p.fairScore || 0) >= 95
      );
    }

    if (selectedPlatform !== 'ALL') {
      list = list.filter((p) => p.platform === selectedPlatform);
    }

    if (selectedStage !== 'ALL') {
      list = list.filter((p) => p.lifecycleStage === selectedStage);
    }

    if (!showDormantChannels && !searchQuery.trim()) {
      list = list.filter((p) => p.status !== 'DORMANT_CHANNEL');
    }

    if (sortBy === 'FAIR') {
      list.sort((a, b) => (b.fairScore || 0) - (a.fairScore || 0));
    } else if (sortBy === 'VISITS_ASC') {
      list.sort((a, b) => a.totalVisitsFromPlatform - b.totalVisitsFromPlatform);
    } else if (sortBy === 'VERIFICATION') {
      const tierRank: Record<string, number> = { PLATINUM: 3, GOLD: 2, BASIC: 1 };
      list.sort((a, b) => (tierRank[b.verificationLevel] || 0) - (tierRank[a.verificationLevel] || 0));
    }

    return list;
  }, [
    publishers,
    searchQuery,
    selectedCategory,
    selectedRegion,
    selectedGeopoliticalRegion,
    selectedVolunteerDomain,
    selectedContentDomain,
    selectedCrisisNature,
    isIpc5Only,
    selectedPlatform,
    selectedStage,
    showDormantChannels,
    sortBy,
    calculateScore,
    calculateTrust,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('ALL');
    setSelectedRegion('ALL');
    setSelectedGeopoliticalRegion('ALL');
    setSelectedVolunteerDomain('ALL');
    setSelectedContentDomain('ALL');
    setSelectedCrisisNature('ALL');
    setIsIpc5Only(false);
    setSelectedPlatform('ALL');
    setSelectedStage('ALL');
    setSortBy('FAIR');
    setShowDormantChannels(false);
  };

  return {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    selectedRegion,
    setSelectedRegion,
    selectedGeopoliticalRegion,
    setSelectedGeopoliticalRegion,
    selectedVolunteerDomain,
    setSelectedVolunteerDomain,
    selectedContentDomain,
    setSelectedContentDomain,
    selectedCrisisNature,
    setSelectedCrisisNature,
    isIpc5Only,
    setIsIpc5Only,
    selectedPlatform,
    setSelectedPlatform,
    selectedStage,
    setSelectedStage,
    sortBy,
    setSortBy,
    showDormantChannels,
    setShowDormantChannels,
    dormantCount,
    processedPublishers,
    resetFilters,
  };
}
