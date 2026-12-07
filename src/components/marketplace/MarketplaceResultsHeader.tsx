import React, { useMemo } from 'react';
import { ArrowUpDown, Award, HeartHandshake, ShieldAlert, ShieldCheck, Sparkle, Sparkles, Target, Truck, User, Zap } from 'lucide-react';

import {
  Language,
  PublisherEntityType,
  Publisher,
  GeopoliticalRegionCode,
  CrisisNatureType,
  SortByType,
} from '../../types';
import { translations } from '../../lib/i18n';
import { HelpTooltip } from '../common/HelpTooltip';
import { getLocalizedCountryLabel } from '../../lib/i18n/publisher/countryLabels';
import { getMarketplaceSortOptions } from '../../lib/i18n/bundles/bundle3a/emptyStateResolver';

export type { SortByType };

interface MarketplaceResultsHeaderProps {
  lang: Language;
  resultsCount: number;
  selectedEntityType: PublisherEntityType | 'ALL';
  processedPublishers: Publisher[];
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
  selectedCountry?: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  isAiUnRankingEnabled?: boolean;
  sortBy?: SortByType;
  onSortChange?: (newSort: SortByType) => void;
}

export const MarketplaceResultsHeader: React.FC<MarketplaceResultsHeaderProps> = React.memo(({
  lang,
  resultsCount,
  selectedEntityType,
  processedPublishers,
  onOpenFocusMode,
  selectedCountry,
  selectedCrisisNature,
  sortBy = 'FAIR',
  onSortChange,
}) => {
  const t = translations[lang];

  const collectiveCount = useMemo(
    () => processedPublishers.filter((p) => p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE').length,
    [processedPublishers]
  );
  const individualCount = useMemo(
    () => processedPublishers.filter((p) => p.entityType === 'INDIVIDUAL_CREATOR').length,
    [processedPublishers]
  );

  const isHotspotActive =
    (selectedCountry && selectedCountry !== 'ALL') ||
    (selectedCrisisNature && selectedCrisisNature !== 'ALL');

  const sortOptions = useMemo(() => getMarketplaceSortOptions(t), [t]);

  const sortBadgeInfo = useMemo(() => {
    switch (sortBy) {
      case 'LOGISTICS_VERINAQL':
        return {
          icon: <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 animate-pulse" />,
          label: t.mktBadgeLogistics,
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/70 dark:border-emerald-500/50 dark:text-emerald-300 shadow-sm',
        };
      case 'DALAL_SPONSORSHIP':
        return {
          icon: <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 animate-pulse" />,
          label: t.mktBadgeDalal,
          bg: 'bg-purple-50 border-purple-300 text-purple-800 dark:bg-purple-950/70 dark:border-purple-500/50 dark:text-purple-300 shadow-sm',
        };
      case 'AI_UN_URGENCY':
        return {
          icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 animate-pulse" />,
          label: t.mktBadgeUnUrgency,
          bg: 'bg-rose-50 border-rose-300 text-rose-800 dark:bg-rose-950/60 dark:border-rose-500/40 dark:text-rose-300',
        };
      case 'VISITS_ASC':
        return {
          icon: <Zap className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />,
          label: t.mktBadgeLeastSupported,
          bg: 'bg-cyan-50 border-cyan-300 text-cyan-800 dark:bg-cyan-950/60 dark:border-cyan-500/40 dark:text-cyan-300',
        };
      case 'NEWEST':
        return {
          icon: <Sparkle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
          label: t.mktBadgeNewest,
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-500/40 dark:text-emerald-300',
        };
      case 'NEAR_MONETIZATION':
        return {
          icon: <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />,
          label: t.mktBadgeNearMonetization,
          bg: 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/70 dark:border-amber-500/50 dark:text-amber-300 shadow-sm',
        };
      case 'VERIFICATION':
        return {
          icon: <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />,
          label: t.mktBadgeVerification,
          bg: 'bg-indigo-50 border-indigo-300 text-indigo-800 dark:bg-indigo-950/60 dark:border-indigo-500/40 dark:text-indigo-300',
        };
      case 'FAIR':
      default:
        return {
          icon: <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />,
          label: t.mktBadgeFair,
          bg: 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-500/40 dark:text-amber-300',
        };
    }
  }, [sortBy, t]);

  const localizedHotspotCountry = useMemo(
    () => (selectedCountry && selectedCountry !== 'ALL' ? getLocalizedCountryLabel(selectedCountry, lang) : ''),
    [selectedCountry, lang]
  );

  return (
    <div
      id="marketplace-opportunities-section"
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400 px-1 py-1"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 px-2.5 py-1 rounded-xl shadow-xs">
          <span>{t.publisherCount}</span>
          <span className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 font-extrabold px-2 py-0.5 rounded-lg border dark:border-emerald-500/40 text-xs">
            {resultsCount}
          </span>
        </div>

        {/* Directional Hotspot Support Flow Counter */}
        {isHotspotActive && (
          <div
            id="hotspot-support-flow-counter"
            className="flex items-center gap-2 bg-gradient-to-r from-sky-50 via-white to-emerald-50 dark:from-blue-950/90 dark:via-slate-900 dark:to-emerald-950/80 border border-sky-300 dark:border-blue-500/40 px-2.5 py-1 rounded-xl text-[11px] text-slate-700 dark:text-slate-200 shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-sky-700 dark:text-blue-300 font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>
                {localizedHotspotCountry
                  ? `${t.mktHotspotPrefix} ${localizedHotspotCountry}`
                  : t.mktCertifiedHotspotBadge}
              </span>
            </div>
            <span className="text-stone-300 dark:text-slate-600 font-bold">|</span>
            <span className="text-amber-700 dark:text-amber-300 font-extrabold flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500 dark:text-amber-400" />
              <span>{t.mktTargetFlowActive}</span>
            </span>
          </div>
        )}

        {selectedEntityType === 'ALL' && resultsCount > 0 && !isHotspotActive && (
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800/90 px-2.5 py-1 rounded-xl text-[11px]">
            <span className="flex items-center gap-1 text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 font-bold dark:bg-amber-950/60 px-2 py-0.5 rounded-md border dark:border-amber-500/30">
              <HeartHandshake className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>{collectiveCount}</span>
              <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 font-normal">
                {t.mktCollectiveBadgeLabel}
              </span>
            </span>
            <span className="text-stone-300 dark:text-slate-600 font-bold">|</span>
            <span className="flex items-center gap-1 text-sky-800 bg-sky-50 border-sky-200 dark:text-sky-300 font-bold dark:bg-sky-950/60 px-2 py-0.5 rounded-md border dark:border-sky-500/30">
              <User className="w-3 h-3 text-sky-600 dark:text-sky-400" />
              <span>{individualCount}</span>
              <span className="text-[10px] text-sky-700/80 dark:text-sky-300/80 font-normal">
                {t.mktCreatorsBadgeLabel}
              </span>
            </span>
          </div>
        )}

        {selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' && (
          <span className="bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border dark:border-amber-500/30 flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{t.mktCollectiveFilterPill}</span>
          </span>
        )}
        {selectedEntityType === 'INDIVIDUAL_CREATOR' && (
          <span className="bg-sky-50 text-sky-800 border-sky-200 dark:bg-blue-500/15 dark:text-blue-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border dark:border-blue-500/30 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-sky-600 dark:text-blue-400" />
            <span>{t.mktCreatorFilterPill}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
        {onOpenFocusMode && processedPublishers.length > 0 && (
          <button
            onClick={() => onOpenFocusMode(processedPublishers)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 dark:bg-yellow-500/10 dark:hover:bg-yellow-500/20 dark:text-yellow-400 border dark:border-yellow-500/30 text-[11px] font-semibold transition shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            title={t.mktFocusFilteredTitle}
          >
            <Zap className="w-3 h-3 fill-amber-400/20" />
            <span>{t.mktFocusFilteredBtn}</span>
          </button>
        )}

        {/* Interactive Contextual Dynamic Ranking Badge */}
        {onSortChange ? (
          <div className="relative inline-flex items-center">
            <label htmlFor="dynamic-sort-select" className="sr-only">
              {t.mktDynamicSortAria}
            </label>
            <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-xl border transition shadow-sm ${sortBadgeInfo.bg}`}>
              {sortBadgeInfo.icon}
              <span className="text-slate-500 dark:text-slate-400 font-normal">{t.mktDynamicPrefix}</span>
              <select
                id="dynamic-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortByType)}
                className="bg-transparent text-current font-bold text-[11px] focus:outline-none cursor-pointer pr-1"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className={opt.colorClass}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ArrowUpDown className="w-3 h-3 opacity-60 ml-0.5" />
            </div>
          </div>
        ) : (
          <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${sortBadgeInfo.bg}`}>
            {sortBadgeInfo.icon}
            <span>{`${t.mktDynamicPrefix} ${sortBadgeInfo.label}`}</span>
          </div>
        )}
        <HelpTooltip id="cqm-mkt-results-bar-btn" helpKey="mktResultsBar" lang={lang} accent="amber" />
      </div>
    </div>
  );
});

MarketplaceResultsHeader.displayName = 'MarketplaceResultsHeader';
