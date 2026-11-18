import React from 'react';
import { Check, FileText, Globe, Search, Share2, Sparkles, X } from 'lucide-react';

import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  Language,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../types';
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
  onApplyHotspotFilter,
}) => {
  const isAr = lang === 'ar';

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
    isAr,
    onApplyHotspotFilter,
    onClose,
  });

  if (!isOpen) return null;

  return (
    <div
      id="un-intelligence-brief-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="un-intelligence-brief-modal-card"
        className="bg-slate-900 border border-emerald-500/30 rounded-3xl w-full max-w-4xl max-h-[95vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Top Ambient Highlight */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-500" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              🇺🇳
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  {isAr
                    ? 'رادار القرارات والتقارير الإنسانية للأمم المتحدة والمنظمات الدولية'
                    : 'UN & Global Humanitarian Agencies Intelligence Radar'}
                </h3>
                <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-500/40 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  <span>{isAr ? 'الأمر السيادي رقم 2.1 - مدعوم بذكاء المسح الإنساني' : '[CMD-2.1] AI Grounded'}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <HelpTooltip id="cqm-un-radar-header-btn" helpKey="unRadarHeader" lang={lang} accent="emerald" />
            {/* Export / Share Report Button */}
            <button
              id="un-radar-export-brief-btn"
              onClick={handleCopyFullReport}
              className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.97] text-slate-200 hover:text-white flex items-center gap-1.5 text-xs font-semibold border border-slate-700/80 hover:border-emerald-500/50 transition-all duration-150 shadow-sm"
              title={
                isAr
                  ? 'تصدير وحفظ التقرير الاستخباري الأممي كوثيقة مرجعية موثقة'
                  : 'Export and copy certified UN humanitarian intelligence brief'
              }
              aria-label={isAr ? 'تصدير التقرير الاستخباري للأمم المتحدة' : 'Export UN intelligence brief'}
            >
              {isCopiedAllReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400 animate-in zoom-in-50 duration-150" />
                  <span className="text-emerald-300 font-bold">{isAr ? 'تم نسخ التقرير الموثق' : 'Brief Copied'}</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-emerald-400/80" />
                  <span>{isAr ? 'تصدير التقرير الموثق' : 'Export Brief'}</span>
                </>
              )}
            </button>

            <button
              id="un-radar-close-modal-btn"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700/60"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-3 sm:p-5 overflow-y-auto space-y-3.5 flex-1 text-xs">
          {/* Quick Search & Keyword Filtering Bar */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-2.5 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                id="un-radar-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? 'بحث في التقارير أو الدول أو القرارات...'
                    : 'Search bulletins, countries, or codes...'
                }
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pr-9 pl-9 py-2 text-xs text-white placeholder-slate-500 outline-none transition"
              />
              {searchQuery && (
                <button
                  id="un-radar-clear-search-btn"
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-2.5 text-slate-400 hover:text-white text-xs"
                >
                  ✕
                </button>
              )}
            </div>
            <HelpTooltip id="cqm-un-radar-search-btn" helpKey="unRadarSearch" lang={lang} accent="emerald" />
          </div>

          {/* Active Partner Agencies Bar */}
          <AgencyFilterBar
            isAr={isAr}
            totalAlerts={alerts.length}
            selectedAgency={selectedAgencyFilter}
            agencyCounts={agencyCounts}
            onSelectAgency={setSelectedAgencyFilter}
          />

          {/* IASC Humanitarian Clusters Quick Filter */}
          <ClusterFilterBar
            isAr={isAr}
            totalAlerts={alerts.length}
            selectedCluster={selectedClusterFilter}
            clusterCounts={clusterCounts}
            onSelectCluster={setSelectedClusterFilter}
          />

          {/* Selected Country Profile Highlight (If any) */}
          {countryProfile && <CountryProfileCard isAr={isAr} profile={countryProfile} />}

          {/* Active UN Emergency Alerts Grid */}
          <div id="un-emergency-alerts-container" className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-400" />
                <span>
                  {isAr
                    ? `النشرات والإنذارات الإنسانية العاجلة (${processedAlerts.length} من أصل ${alerts.length}):`
                    : `Active Humanitarian Bulletins & Alerts (${processedAlerts.length}/${alerts.length}):`}
                </span>
              </h4>
              <div className="flex items-center gap-2 shrink-0">
                {selectedCountry && selectedCountry !== 'ALL' && (
                  <span className="text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                    {isAr ? `مرتب حسب مسرح العمليات: ${selectedCountry}` : `Prioritized by: ${selectedCountry}`}
                  </span>
                )}
                <HelpTooltip id="cqm-un-radar-alerts-list-btn" helpKey="unRadarAlertsList" lang={lang} accent="sky" />
              </div>
            </div>

            <div className="space-y-3">
              {processedAlerts.length === 0 ? (
                <div
                  id="un-alerts-empty-state"
                  className="relative p-8 text-center bg-slate-950/50 rounded-2xl border border-slate-800 text-slate-400 space-y-2"
                >
                  <div className="absolute top-3 end-3">
                    <HelpTooltip id="cqm-un-radar-empty-btn" helpKey="unRadarEmpty" lang={lang} accent="amber" />
                  </div>
                  <p className="text-xs">
                    {isAr
                      ? 'لا توجد إنذارات تطابق عوامل التصفية أو البحث الحالية.'
                      : 'No alerts match current search or filter criteria.'}
                  </p>
                  <button
                    id="un-alerts-reset-filters-btn"
                    onClick={handleResetFilters}
                    className="text-emerald-400 underline text-xs font-bold"
                  >
                    {isAr ? 'إعادة ضبط عوامل التصفية والبحث' : 'Reset filters and search'}
                  </button>
                </div>
              ) : (
                processedAlerts.map((alert) => (
                  <AlertCard
                    key={alert.id}
                    isAr={isAr}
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

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isAr ? '[الأمر السيادي رقم 2.2] نظام العدالة الرقمية لمنصة نور الأماني' : '[CMD-2.2] Noor Al-Amani Fair Intelligence Matrix'}</span>
          </div>

          <button
            id="un-radar-footer-close-btn"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition border border-slate-700"
          >
            {isAr ? 'إغلاق الرادار' : 'Close Radar'}
          </button>
        </div>
      </div>
    </div>
  );
};
