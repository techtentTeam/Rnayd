/**
 * Creator Taxonomy Selector (Unified Clean Orchestrator)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 *
 * Decomposed surgically into:
 * - CreatorSelectedSummaryCard: Displays active primary and secondary categories.
 * - CreatorSearchFilterBar: Semantic keyword search and affinity toggle bar.
 * - CreatorSearchResultsList: Search results display and Smart Advisor fallback.
 * - CreatorProgressiveNavigator: 3-tier hierarchical navigation with affinity badges.
 */

import React, { useState, useMemo } from 'react';
import { Compass } from 'lucide-react';

import {
  ContentCreatorCategoryItem,
  TaxonomySearchResult,
  CategoryPathItem,
  PublisherEntityType,
  Language,
} from '../../types';
import {
  getCreatorCategoryAffinity,
  matchesEntityAffinity,
} from '../../lib/taxonomyAffinity';
import {
  getLocalizedCreatorName,
  getTaxonomyUi,
  isRtlTaxonomyLang,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';
import { CreatorSelectedSummaryCard } from './CreatorSelectedSummaryCard';
import { CreatorSearchFilterBar } from './CreatorSearchFilterBar';
import { CreatorSearchResultsList } from './CreatorSearchResultsList';
import { CreatorProgressiveNavigator } from './CreatorProgressiveNavigator';

export interface CreatorTaxonomySelectorProps {
  lang?: Language;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults: TaxonomySearchResult[];
  currentLevel: 1 | 2 | 3;
  currentParentItem: ContentCreatorCategoryItem | null;
  currentSubItem: ContentCreatorCategoryItem | null;
  rootCategories: ContentCreatorCategoryItem[];
  subCategories: ContentCreatorCategoryItem[];
  specializations: ContentCreatorCategoryItem[];
  primaryCategory: ContentCreatorCategoryItem | null;
  primaryPathArabic: string;
  primaryPath?: CategoryPathItem[];
  secondaryCategories: {
    item: ContentCreatorCategoryItem;
    path: CategoryPathItem[];
    pathAr: string;
  }[];
  isAddingSecondary: boolean;
  maxSecondaryAllowed: number;
  onSelectRoot: (id: string) => void;
  onSelectSub: (id: string) => void;
  onGoBack: () => void;
  onResetNavigation: () => void;
  onSelectCategoryItem: (item: ContentCreatorCategoryItem) => void;
  onSelectSearchResult: (result: TaxonomySearchResult) => void;
  onRemoveSecondary: (id: string) => void;
  onStartAddSecondary: () => void;
  onCancelAddSecondary: () => void;
  compact?: boolean;
  title?: string;
  subtitle?: string;
  entityType?: PublisherEntityType;
}

export const CreatorTaxonomySelector: React.FC<CreatorTaxonomySelectorProps> = React.memo(({
  lang,
  searchQuery,
  onSearchChange,
  searchResults,
  currentLevel,
  currentParentItem,
  currentSubItem,
  rootCategories,
  subCategories,
  specializations,
  primaryCategory,
  primaryPathArabic,
  primaryPath,
  secondaryCategories,
  isAddingSecondary,
  maxSecondaryAllowed,
  onSelectRoot,
  onGoBack,
  onResetNavigation,
  onSelectCategoryItem,
  onSelectSearchResult,
  onRemoveSecondary,
  onStartAddSecondary,
  onCancelAddSecondary,
  compact = false,
  title,
  subtitle,
  entityType = 'INDIVIDUAL_CREATOR',
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const isRtl = isRtlTaxonomyLang(effectiveLang);
  const isSearching = searchQuery.trim().length > 0;
  const [affinityFilter, setAffinityFilter] = useState<'ALL' | 'INDIVIDUAL_ONLY' | 'HYBRID_COMMON'>('ALL');

  const filteredRootCategories = useMemo(() => {
    return rootCategories.filter((root) => {
      const affinity = getCreatorCategoryAffinity(root.id);
      return matchesEntityAffinity(affinity, affinityFilter, entityType);
    });
  }, [rootCategories, affinityFilter, entityType]);

  const filteredSearchResults = useMemo(() => {
    return searchResults.filter((res) => {
      const rootId = res.path && res.path.length > 0 ? res.path[0].id : res.item.id;
      const affinity = getCreatorCategoryAffinity(res.item.id, rootId);
      return matchesEntityAffinity(affinity, affinityFilter, entityType);
    });
  }, [searchResults, affinityFilter, entityType]);

  const headingTitle = title ?? ui.creatorTitle;
  const headingSubtitle = subtitle ?? ui.creatorSubtitle;

  return (
    <div
      id="creator-taxonomy-selector-container"
      className={`bg-white dark:bg-slate-900/95 border border-emerald-200 dark:border-emerald-500/20 rounded-2xl ${
        compact ? 'p-3 sm:p-4' : 'p-5 sm:p-6'
      } text-start text-slate-900 dark:text-slate-100 shadow-md dark:shadow-xl space-y-4 transition-all duration-200`}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{headingTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{headingSubtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 px-2.5 py-1 rounded-lg font-mono">
              {ui.individualsOnlyBadge}
            </span>
          </div>
        </div>
      )}

      <CreatorSelectedSummaryCard
        lang={effectiveLang}
        primaryCategory={primaryCategory}
        primaryPathArabic={primaryPathArabic}
        primaryPath={primaryPath}
        secondaryCategories={secondaryCategories}
        maxSecondaryAllowed={maxSecondaryAllowed}
        isAddingSecondary={isAddingSecondary}
        onResetNavigation={onResetNavigation}
        onRemoveSecondary={onRemoveSecondary}
        onStartAddSecondary={onStartAddSecondary}
      />

      <CreatorSearchFilterBar
        lang={effectiveLang}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        currentParentName={
          currentParentItem ? getLocalizedCreatorName(currentParentItem, effectiveLang) : undefined
        }
        affinityFilter={affinityFilter}
        onAffinityFilterChange={setAffinityFilter}
        totalRootsCount={rootCategories.length}
        filteredRootsCount={filteredRootCategories.length}
      />

      {isSearching ? (
        <CreatorSearchResultsList
          lang={effectiveLang}
          searchQuery={searchQuery}
          searchResults={filteredSearchResults}
          primaryCategory={primaryCategory}
          secondaryCategories={secondaryCategories}
          onSelectSearchResult={onSelectSearchResult}
          onClearSearch={() => onSearchChange('')}
        />
      ) : (
        <CreatorProgressiveNavigator
          lang={effectiveLang}
          currentLevel={currentLevel}
          currentParentItem={currentParentItem}
          currentSubItem={currentSubItem}
          filteredRootCategories={filteredRootCategories}
          subCategories={subCategories}
          specializations={specializations}
          primaryCategory={primaryCategory}
          secondaryCategories={secondaryCategories}
          onResetNavigation={onResetNavigation}
          onSelectRoot={onSelectRoot}
          onGoBack={onGoBack}
          onSelectCategoryItem={onSelectCategoryItem}
        />
      )}

      {isAddingSecondary && (
        <div className="flex items-center justify-between bg-amber-50 dark:bg-slate-950/90 border border-amber-300 dark:border-amber-500/30 p-2.5 rounded-xl text-xs">
          <span className="text-amber-800 dark:text-amber-300 font-medium">
            {ui.addingSecondaryBanner}
          </span>
          <button
            type="button"
            onClick={onCancelAddSecondary}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
          >
            {ui.cancelAction}
          </button>
        </div>
      )}
    </div>
  );
});
