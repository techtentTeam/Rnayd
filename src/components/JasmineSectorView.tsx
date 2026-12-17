import React, { useMemo } from 'react';
import { Video } from 'lucide-react';
import { JasmineCelebrity, Language } from '../types';
import { translations, isRTL } from '../lib/i18n';
import { JasmineMediaCard } from './JasmineMediaCard';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { getBundle3bJasmine } from '../lib/i18n/bundles/bundle3b';
import { JasmineHonorBanner } from './JasminePortal/JasmineHonorBanner';
import { JasmineFilterAccordion } from './JasminePortal/JasmineFilterAccordion';
import { useJasmineSectorFilters } from '../hooks/useJasmineSectorFilters';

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
  const t = translations[lang] || translations.en;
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

  const {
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
    hasActiveFilters,
    activeFiltersCount,
    totalCampaigns,
    adoptedCreatorsCount,
    resetFilters,
    handleCopyLink,
  } = useJasmineSectorFilters(celebrities, lang);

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
        onToggleOpen={handleToggleAccordion}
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
