import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Video } from 'lucide-react';
import { JasmineCelebrity, Language } from '../types';
import { translations, isRTL } from '../lib/i18n';
import { JasmineMediaCard } from './JasmineMediaCard';
import { getJasmineSupportedCountries } from '../lib/geoData';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { getBundle3bJasmine } from '../lib/i18n/bundles/bundle3b';
import { JasmineHonorBanner } from './JasminePortal/JasmineHonorBanner';
import { JasmineFilterAccordion } from './JasminePortal/JasmineFilterAccordion';

const JASMINE_FILTERS_STORAGE_KEY = 'noor_jasmine_filters_state';

function readJasmineFiltersSession(): {
  isOpen?: boolean;
  searchQuery?: string;
  selectedCountry?: string;
  selectedCategory?: string;
  selectedSupporterType?: string;
  selectedPlatform?: string;
} {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(JASMINE_FILTERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export interface JasmineSectorViewProps {
  celebrities: JasmineCelebrity[];
  lang: Language;
  accountVerificationStatus?: 'VERIFIED' | 'PENDING' | 'REJECTED';
  isGhostMode?: boolean;
  onNavigateToSupporterPortal?: () => void;
}

export const JasmineSectorView: React.FC<JasmineSectorViewProps> = ({
  celebrities,
  lang,
  isGhostMode = false,
  onNavigateToSupporterPortal,
}) => {
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);
  const j = useMemo(() => getBundle3bJasmine(lang), [lang]);

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const initialFilters = useMemo(() => readJasmineFiltersSession(), []);
  const [isFilterAccordionOpen, setIsFilterAccordionOpen] = useState<boolean>(Boolean(initialFilters.isOpen));
  const [searchQuery, setSearchQuery] = useState<string>(initialFilters.searchQuery || '');
  const [selectedCountry, setSelectedCountry] = useState<string>(initialFilters.selectedCountry || 'ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialFilters.selectedCategory || 'ALL');
  const [selectedSupporterType, setSelectedSupporterType] = useState<string>(
    initialFilters.selectedSupporterType || 'ALL'
  );
  const [selectedPlatform, setSelectedPlatform] = useState<string>(initialFilters.selectedPlatform || 'ALL');
  const supportedCountries = useMemo(() => getJasmineSupportedCountries(lang, false), [lang]);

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

  const handleCopyLink = useCallback((id: string, link: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(link).catch((err) => {
        console.error('Error in Noor Al-Amani Module:', err);
      });
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  }, []);

  const filteredCelebrities = useMemo(() => {
    return celebrities.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.celebrityName.toLowerCase().includes(q) ||
        item.titleRole.toLowerCase().includes(q) ||
        item.humanitarianStatement.toLowerCase().includes(q) ||
        (item.endorsedCampaign && item.endorsedCampaign.toLowerCase().includes(q));

      const itemCountry = item.country || 'فلسطين';
      const matchesCountry = selectedCountry === 'ALL' || itemCountry === selectedCountry;

      const itemCategory = item.category || 'تغطية إنسانية وتطوعية';
      const matchesCategory =
        selectedCategory === 'ALL' ||
        itemCategory.includes(selectedCategory) ||
        selectedCategory.includes(itemCategory);

      const matchesSupporterType =
        selectedSupporterType === 'ALL' ||
        item.titleRole.includes(selectedSupporterType) ||
        (selectedSupporterType === 'شخصية عامة' &&
          (item.titleRole.includes('إعلام') ||
            item.titleRole.includes('صحف') ||
            item.titleRole.includes('فن') ||
            item.titleRole.includes('شخصية'))) ||
        (selectedSupporterType === 'سفير إنساني' &&
          (item.titleRole.includes('سفير') || item.titleRole.includes('تمكين') || item.titleRole.includes('داعم'))) ||
        (selectedSupporterType === 'كفيل مؤسسي' &&
          (item.titleRole.includes('مؤسس') || item.titleRole.includes('شركة') || item.titleRole.includes('شبكة')));

      const rawPlatform = item.platform || '';
      const url = (item.videoUrl || '').toLowerCase();
      const detectedPlatform =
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
                    : 'YouTube');

      const matchesPlatform =
        selectedPlatform === 'ALL' ||
        detectedPlatform.toLowerCase() === selectedPlatform.toLowerCase() ||
        url.includes(selectedPlatform.toLowerCase());

      return matchesSearch && matchesCountry && matchesCategory && matchesSupporterType && matchesPlatform;
    });
  }, [celebrities, searchQuery, selectedCountry, selectedCategory, selectedSupporterType, selectedPlatform]);

  const memoizedCelebrityList = useMemo(() => {
    return filteredCelebrities.map((item) => (
      <JasmineMediaCard
        key={item.id}
        item={item}
        copiedId={copiedId}
        onCopyLink={handleCopyLink}
        lang={lang}
        isGhostMode={isGhostMode}
      />
    ));
  }, [filteredCelebrities, copiedId, handleCopyLink, lang, isGhostMode]);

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

  const hasActiveFilters = activeFiltersCount > 0;
  const totalCampaigns = celebrities.length;
  const adoptedCreatorsCount = useMemo(() => {
    return celebrities.filter((c) => c.endorsedCampaign || c.videoUrl).length;
  }, [celebrities]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="w-full px-2 sm:px-4 space-y-5 text-start">
      <JasmineHonorBanner
        rtl={rtl}
        t={t}
        j={j}
        cqmLabels={cqmLabels}
        totalCampaigns={totalCampaigns}
        adoptedCreatorsCount={adoptedCreatorsCount}
        onNavigateToSupporterPortal={onNavigateToSupporterPortal}
      />

      <JasmineFilterAccordion
        lang={lang}
        rtl={rtl}
        t={t}
        j={j}
        cqmLabels={cqmLabels}
        isOpen={isFilterAccordionOpen}
        onToggleOpen={() => setIsFilterAccordionOpen((prev) => !prev)}
        hasActiveFilters={hasActiveFilters}
        activeFiltersCount={activeFiltersCount}
        onResetFilters={resetFilters}
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        selectedCountry={selectedCountry}
        onCountryChange={setSelectedCountry}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        selectedSupporterType={selectedSupporterType}
        onSupporterTypeChange={setSelectedSupporterType}
        selectedPlatform={selectedPlatform}
        onPlatformChange={setSelectedPlatform}
        supportedCountries={supportedCountries}
      />

      {filteredCelebrities.length === 0 ? (
        <div className="relative bg-white dark:bg-slate-900/60 border border-stone-200 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3 shadow-sm">
          <div className="absolute top-3.5 end-3.5">
            <CognitiveHelpButton
              id="cqm-jasmine-empty-btn"
              accent="amber"
              isRtl={rtl}
              title={t.cqmJasmineEmptyTitle}
              purpose={t.cqmJasmineEmptyPurpose}
              controls={t.cqmJasmineEmptyControls}
              instructions={t.cqmJasmineEmptyInstructions}
              labels={cqmLabels}
            />
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-500/20">
            <Video className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-200">{j.svEmptyTitle}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">{j.svEmptyDesc}</p>
          {hasActiveFilters && (
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs rounded-xl transition cursor-pointer shadow-sm"
            >
              {j.svResetFiltersBtn}
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {memoizedCelebrityList}
        </div>
      )}
    </div>
  );
};

export default JasmineSectorView;
