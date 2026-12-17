import React, { useMemo } from 'react';
import { Check, FileText, Globe, Search, Share2, Sparkles, X } from 'lucide-react';

import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  Language,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../types';
import { isRTL } from '../lib/i18n/translator';
import { formatI18nTemplate, getTimeLocaleForLang } from '../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../lib/i18n/bundles/bundle3c/opsResolvers';
import { useUnRadarLogic } from '../hooks/useUnRadarLogic';
import { AgencyFilterBar } from './unRadar/AgencyFilterBar';
import { ClusterFilterBar } from './unRadar/ClusterFilterBar';
import { CountryProfileCard } from './unRadar/CountryProfileCard';
import { AlertCard } from './unRadar/AlertCard';
import { HelpTooltip } from './common/HelpTooltip';

interface UnIntelligenceBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  alerts: UNAgencyAlert[];
  countryProfile: UNCountryEmergencyProfile | null;
  selectedCountry: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  selectedContinent?: ContinentCode | 'ALL';
  sourceMode?: 'LIVE_RELIEFWEB' | 'VERIFIED_SNAPSHOT';
  lastSyncedAt?: string | null;
  onApplyHotspotFilter: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
}

export const UnIntelligenceBriefModal: React.FC<UnIntelligenceBriefModalProps> = ({
  isOpen,
  onClose,
  lang,
  alerts,
  countryProfile,
  selectedCountry,
  selectedGeopoliticalRegion,
  sourceMode = 'VERIFIED_SNAPSHOT',
  lastSyncedAt,
  onApplyHotspotFilter,
}) => {
  const rtl = isRTL(lang);
  const o = useMemo(() => getBundle3cOps(lang), [lang]);
  const formattedSyncedAt = useMemo(() => {
    if (!lastSyncedAt) return null;
    const parsed = new Date(lastSyncedAt);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed.toLocaleString(getTimeLocaleForLang(lang), {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  }, [lastSyncedAt, lang]);

  const {
    searchQuery,
    setSearchQuery,
    selectedAgencyFilter,
    setSelectedAgencyFilter,
    selectedClusterFilter,
    setSelectedClusterFilter,
    copiedRefId,
    isCopiedAllReport,
    agencyCounts,
    clusterCounts,
    processedAlerts,
    handleCopyRef,
    handleAdoptAlert,
    handleCopyFullReport,
    handleResetFilters,
  } = useUnRadarLogic({
    alerts,
    selectedCountry,
    selectedGeopoliticalRegion,
    lang,
    onApplyHotspotFilter,
    onClose,
  });

  if (!isOpen) return null;

  return (
    <div
      id="un-intelligence-brief-modal-overlay"
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="un-intelligence-brief-modal-card"
        className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 rounded-3xl w-full max-w-4xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-500" />

        <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between bg-[#FAF8F4] dark:bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-xl shadow-sm dark:shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              🇺🇳
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{o.unModalTitle}</h3>
                <span className="bg-sky-50 dark:bg-blue-500/20 text-sky-800 dark:text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-200 dark:border-blue-500/40 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-sky-600 dark:text-blue-400" />
                  <span>{o.unCmdBadge}</span>
                </span>
                <span
                  data-testid="un-radar-source-badge"
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    sourceMode === 'LIVE_RELIEFWEB'
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/40'
                      : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/40'
                  }`}
                >
                  {sourceMode === 'LIVE_RELIEFWEB' ? o.unSourceLive : o.unSourceSnapshot}
                </span>
                {formattedSyncedAt && (
                  <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                    {formatI18nTemplate(o.unLastSyncedTpl, { date: formattedSyncedAt })}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <HelpTooltip id="cqm-un-radar-header-btn" helpKey="unRadarHeader" lang={lang} accent="emerald" />
            <button
              id="un-radar-export-brief-btn"
              type="button"
              onClick={handleCopyFullReport}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] active:scale-[0.97] text-slate-950 flex items-center gap-1.5 text-xs font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition-all duration-150 shadow-sm cursor-pointer"
              title={o.unExportTitle}
              aria-label={o.unExportAria}
            >
              {isCopiedAllReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-slate-950 animate-in zoom-in-50 duration-150" />
                  <span className="text-slate-950 font-bold">{o.unCopiedBtn}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-slate-950" />
                  <span>{o.unExportBtn}</span>
                </>
              )}
            </button>

            <button
              id="un-radar-close-modal-btn"
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 flex items-center justify-center transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 cursor-pointer"
              aria-label={o.unCloseAria}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-3 sm:p-5 overflow-y-auto space-y-3.5 flex-1 text-xs">
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-2.5 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
              <input
                id="un-radar-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={o.unSearchPlaceholder}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 focus:border-emerald-500 rounded-xl ps-9 pe-9 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition"
              />
              {searchQuery && (
                <button
                  id="un-radar-clear-search-btn"
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute end-3 top-2.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-xs cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>
            <HelpTooltip id="cqm-un-radar-search-btn" helpKey="unRadarSearch" lang={lang} accent="emerald" />
          </div>

          <AgencyFilterBar
            lang={lang}
            totalAlerts={alerts.length}
            selectedAgency={selectedAgencyFilter}
            agencyCounts={agencyCounts}
            onSelectAgency={setSelectedAgencyFilter}
          />

          <ClusterFilterBar
            lang={lang}
            totalAlerts={alerts.length}
            selectedCluster={selectedClusterFilter}
            clusterCounts={clusterCounts}
            onSelectCluster={setSelectedClusterFilter}
          />

          {countryProfile && <CountryProfileCard lang={lang} profile={countryProfile} />}

          <div id="un-emergency-alerts-container" className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                <span>
                  {formatI18nTemplate(o.unBulletinsHeadingTpl, {
                    shown: processedAlerts.length,
                    total: alerts.length,
                  })}
                </span>
              </h4>
              <div className="flex items-center gap-2 shrink-0">
                {selectedCountry && selectedCountry !== 'ALL' && (
                  <span className="text-[10px] text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-500/30">
                    {formatI18nTemplate(o.unPrioritizedTpl, { country: selectedCountry })}
                  </span>
                )}
                <HelpTooltip id="cqm-un-radar-alerts-list-btn" helpKey="unRadarAlertsList" lang={lang} accent="sky" />
              </div>
            </div>

            <div className="space-y-3">
              {processedAlerts.length === 0 ? (
                <div
                  id="un-alerts-empty-state"
                  className="relative p-8 text-center bg-[#FAF8F4] dark:bg-slate-950/50 rounded-2xl border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 space-y-2"
                >
                  <div className="absolute top-3 end-3">
                    <HelpTooltip id="cqm-un-radar-empty-btn" helpKey="unRadarEmpty" lang={lang} accent="amber" />
                  </div>
                  <p className="text-xs">{o.unEmptyText}</p>
                  <button
                    id="un-alerts-reset-filters-btn"
                    type="button"
                    onClick={handleResetFilters}
                    className="text-emerald-700 dark:text-emerald-400 underline text-xs font-bold cursor-pointer"
                  >
                    {o.unResetFiltersBtn}
                  </button>
                </div>
              ) : (
                processedAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    lang={lang}
                    alert={alert}
                    isCopied={copiedRefId === alert.unResolutionOrReportRef}
                    onCopyRef={handleCopyRef}
                    onAdoptAlert={handleAdoptAlert}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-stone-200 dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{o.unFooterText}</span>
          </div>

          <button
            id="un-radar-footer-close-btn"
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 cursor-pointer"
          >
            {o.unCloseBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
