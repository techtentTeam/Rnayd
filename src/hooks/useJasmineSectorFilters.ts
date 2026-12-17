import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import type { JasmineCelebrity, Language } from '../types';
import { getJasmineSupportedCountries } from '../lib/geoData';

const JASMINE_FILTERS_STORAGE_KEY = 'noor_jasmine_filters_state';

interface StoredJasmineFilters {
  isOpen?: boolean;
  searchQuery?: string;
  selectedCountry?: string;
  selectedCategory?: string;
  selectedSupporterType?: string;
  selectedPlatform?: string;
}

function readJasmineFiltersSession(): StoredJasmineFilters {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(JASMINE_FILTERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredJasmineFilters) : {};
  } catch {
    return {};
  }
}

const COUNTRY_EQUIVALENTS: Record<string, string[]> = {
  'فلسطين': ['فلسطين', 'غزة', 'palestine', 'gaza'],
  'الأردن': ['الأردن', 'jordan'],
  'مصر': ['مصر', 'egypt'],
  'الإمارات': ['الإمارات', 'uae', 'emirates'],
  'قطر': ['قطر', 'qatar'],
  'السعودية': ['السعودية', 'saudi'],
  'الكويت': ['الكويت', 'kuwait'],
  'العراق': ['العراق', 'iraq'],
  'لبنان': ['لبنان', 'lebanon'],
  'السودان': ['السودان', 'sudan'],
  'اليمن': ['اليمن', 'yemen'],
  'دولية': ['دولية', 'international', 'دولي'],
};

const CATEGORY_ALIASES: Record<string, string[]> = {
  'إنساني وإغاثي': ['إنساني وإغاثي', 'تغطية إنسانية وتطوعية', 'humanitarian', 'relief', 'إغاث'],
  'إعلام وصحافة': ['إعلام وصحافة', 'media', 'press', 'journal', 'صحف', 'إعلام'],
  'معرفي وتعليمي': ['معرفي وتعليمي', 'education', 'knowledge', 'تعليم', 'معرف'],
  'فني وثقافي': ['فني وثقافي', 'arts', 'culture', 'فن', 'ثقاف'],
};

const SUPPORTER_TYPE_ALIASES: Record<string, string[]> = {
  'شخصية عامة': ['شخصية عامة', 'public figure', 'journalist', 'influencer', 'media', 'إعلام', 'صحف', 'فن', 'شخصية', 'مؤثر'],
  'سفير إنساني': ['سفير إنساني', 'ambassador', 'goodwill', 'empowerment', 'سفير', 'تمكين', 'داعم', 'نوايا حسنة'],
  'كفيل مؤسسي': ['كفيل مؤسسي', 'institutional', 'foundation', 'sponsor', 'organization', 'مؤسس', 'شركة', 'شبكة'],
};

function matchesDetectedPlatform(item: JasmineCelebrity, selectedPlatform: string): boolean {
  if (selectedPlatform === 'ALL') return true;
  const rawPlatform = item.platform || '';
  const url = (item.videoUrl || '').toLowerCase();
  const detected =
    rawPlatform ||
    (url.includes('youtube') || url.includes('youtu.be')
      ? 'YouTube'
      : url.includes('tiktok')
        ? 'TikTok'
        : url.includes('x.com') || url.includes('twitter')
          ? 'X'
          : url.includes('t.me') || url.includes('telegram')
            ? 'Telegram'
            : url.includes('instagram')
              ? 'Instagram'
              : url.includes('facebook')
                ? 'Facebook'
                : url.includes('vimeo')
                  ? 'Vimeo'
                  : 'YouTube');
  return detected.toLowerCase() === selectedPlatform.toLowerCase() || url.includes(selectedPlatform.toLowerCase());
}

export function useJasmineSectorFilters(celebrities: JasmineCelebrity[], lang: Language) {
  const initialFilters = useMemo(() => readJasmineFiltersSession(), []);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isFilterAccordionOpen, setIsFilterAccordionOpen] = useState<boolean>(Boolean(initialFilters.isOpen));
  const [searchQuery, setSearchQuery] = useState<string>(initialFilters.searchQuery || '');
  const [selectedCountry, setSelectedCountry] = useState<string>(initialFilters.selectedCountry || 'ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialFilters.selectedCategory || 'ALL');
  const [selectedSupporterType, setSelectedSupporterType] = useState<string>(
    initialFilters.selectedSupporterType || 'ALL'
  );
  const [selectedPlatform, setSelectedPlatform] = useState<string>(initialFilters.selectedPlatform || 'ALL');

  const supportedCountries = useMemo(() => getJasmineSupportedCountries(lang, true), [lang]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(
        JASMINE_FILTERS_STORAGE_KEY,
        JSON.stringify({
          isOpen: isFilterAccordionOpen,
          searchQuery,
          selectedCountry,
          selectedCategory,
          selectedSupporterType,
          selectedPlatform,
        })
      );
    } catch {
      // Ignore restricted session storage
    }
  }, [isFilterAccordionOpen, searchQuery, selectedCountry, selectedCategory, selectedSupporterType, selectedPlatform]);

  const handleToggleAccordion = useCallback(() => {
    setIsFilterAccordionOpen((prev) => !prev);
  }, []);

  const handleCopyLink = useCallback((id: string, link: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(link).catch((err) => {
        console.error('Error copying reference link:', err);
      });
    }
    setCopiedId(id);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedId(null), 2500);
  }, []);

  const filteredCelebrities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return celebrities.filter((item) => {
      const matchesSearch =
        !q ||
        item.celebrityName.toLowerCase().includes(q) ||
        item.titleRole.toLowerCase().includes(q) ||
        item.humanitarianStatement.toLowerCase().includes(q) ||
        Boolean(item.endorsedCampaign && item.endorsedCampaign.toLowerCase().includes(q));

      const rawCountry = (item.countryCode || item.country || '').toLowerCase();
      const countryEquivalents = COUNTRY_EQUIVALENTS[selectedCountry] || [selectedCountry.toLowerCase()];
      const matchesCountry =
        selectedCountry === 'ALL' ||
        rawCountry === selectedCountry.toLowerCase() ||
        countryEquivalents.some((alias) => rawCountry.includes(alias));

      const rawCategory = (item.categoryKey || item.category || 'إنساني وإغاثي').toLowerCase();
      const categoryAliases = CATEGORY_ALIASES[selectedCategory] || [selectedCategory.toLowerCase()];
      const matchesCategory =
        selectedCategory === 'ALL' ||
        rawCategory === selectedCategory.toLowerCase() ||
        categoryAliases.some((alias) => rawCategory.includes(alias.toLowerCase()));

      const roleText = item.titleRole.toLowerCase();
      const typeAliases = SUPPORTER_TYPE_ALIASES[selectedSupporterType] || [selectedSupporterType.toLowerCase()];
      const matchesSupporterType =
        selectedSupporterType === 'ALL' ||
        item.supporterTypeKey === selectedSupporterType ||
        typeAliases.some((alias) => roleText.includes(alias.toLowerCase()));

      return (
        matchesSearch &&
        matchesCountry &&
        matchesCategory &&
        matchesSupporterType &&
        matchesDetectedPlatform(item, selectedPlatform)
      );
    });
  }, [celebrities, searchQuery, selectedCountry, selectedCategory, selectedSupporterType, selectedPlatform]);

  const resetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCountry('ALL');
    setSelectedCategory('ALL');
    setSelectedSupporterType('ALL');
    setSelectedPlatform('ALL');
  }, []);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim() !== '') count++;
    if (selectedCountry !== 'ALL') count++;
    if (selectedCategory !== 'ALL') count++;
    if (selectedSupporterType !== 'ALL') count++;
    if (selectedPlatform !== 'ALL') count++;
    return count;
  }, [searchQuery, selectedCountry, selectedCategory, selectedSupporterType, selectedPlatform]);

  const adoptedCreatorsCount = useMemo(
    () => celebrities.filter((c) => Boolean(c.endorsedCampaign || c.videoUrl)).length,
    [celebrities]
  );

  return {
    copiedId,
    isFilterAccordionOpen,
    handleToggleAccordion,
    searchQuery,
    setSearchQuery,
    selectedCountry,
    setSelectedCountry,
    selectedCategory,
    setSelectedCategory,
    selectedSupporterType,
    setSelectedSupporterType,
    selectedPlatform,
    setSelectedPlatform,
    supportedCountries,
    filteredCelebrities,
    hasActiveFilters: activeFiltersCount > 0,
    activeFiltersCount,
    totalCampaigns: celebrities.length,
    adoptedCreatorsCount,
    resetFilters,
    handleCopyLink,
  };
}
