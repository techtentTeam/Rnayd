import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Activity, ChevronLeft, Crown, Loader2, MessageSquare, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Publisher, PlatformType, AccountTabType, Language } from '../../types';
import { SponsoredChannelsGrid } from './SponsoredChannelsGrid';
import { SupporterProfileData } from './supporterMockData';
import { HelpTooltip } from '../common/HelpTooltip';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { getTimeLocaleForLang, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterOverviewTabProps {
  isAr: boolean;
  lang?: Language;
  isLoggedIn: boolean;
  supporterProfile: SupporterProfileData;
  sponsoredPublishers: Publisher[];
  onOpenJasmineWizard: () => void;
  onOpenJasmineGuidance: () => void;
  onOpenConceptGuide: () => void;
  onSetAccountTab: (tab: AccountTabType) => void;
  onSendGuidanceClick: (pubId: string) => void;
  onCancelSponsorshipClick: (pubId: string) => void;
  getPlatformIcon: (platform: PlatformType) => React.ReactNode;
}

export const SupporterOverviewTab: React.FC<SupporterOverviewTabProps> = React.memo(({
  isAr,
  lang,
  isLoggedIn,
  supporterProfile,
  sponsoredPublishers,
  onOpenJasmineWizard,
  onOpenJasmineGuidance,
  onOpenConceptGuide,
  onSetAccountTab,
  onSendGuidanceClick,
  onCancelSponsorshipClick,
  getPlatformIcon,
}) => {
  const [isWizardLoading, setIsWizardLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);
  const numLocale = getTimeLocaleForLang(resolvedLang);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleTriggerWizard = useCallback(() => {
    setIsWizardLoading(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsWizardLoading(false);
      onOpenJasmineWizard();
    }, 400);
  }, [onOpenJasmineWizard]);

  const handleExploreRedirect = useCallback(() => {
    onSetAccountTab('explore');
  }, [onSetAccountTab]);

  const handleCalculatorRedirect = useCallback(() => {
    onSetAccountTab('calculator');
  }, [onSetAccountTab]);

  const handleRadarRedirect = useCallback(() => {
    onSetAccountTab('radar');
  }, [onSetAccountTab]);

  const handleVaultRedirect = useCallback(() => {
    onSetAccountTab('vault');
  }, [onSetAccountTab]);

  // Executive Live Impact Metrics (Calculated cleanly without side-effects)
  const executiveMetrics = useMemo(() => {
    const totalChannels = sponsoredPublishers.length || supporterProfile.sponsoredPublisherIds.length;
    const totalVisits = sponsoredPublishers.reduce((acc, p) => acc + (p.totalVisitsFromPlatform || 0), 0) || (totalChannels * 1420);
    const cleanRate = sponsoredPublishers.length > 0
      ? Math.round((sponsoredPublishers.filter((p) => p.reportsCount === 0).length / sponsoredPublishers.length) * 100)
      : 100;
    const estimatedHours = Math.round((totalVisits * 4.5) / 60);

    return {
      totalChannels,
      totalVisits,
      cleanRate,
      estimatedHours,
    };
  }, [sponsoredPublishers, supporterProfile.sponsoredPublisherIds.length]);

  return (
    <div className="space-y-3 sm:space-y-4 animate-fade-in" id="supporter-overview-tab-root">
      {/* 1. SOVEREIGN EXECUTIVE COCKPIT: HUMANITARIAN IMPACT DECK */}
      <section className="bg-white dark:bg-slate-900/95 border border-amber-200 dark:border-amber-500/30 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 shadow-sm dark:shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-stone-200 dark:border-slate-800/80">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">
                {s.ovDeckEyebrow}
              </div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                {s.ovDeckTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {s.ovDeckDesc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={onOpenConceptGuide}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 border border-amber-200 dark:border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-200 font-bold transition cursor-pointer whitespace-nowrap min-h-[36px]"
            >
              {s.ovCovenantBtn}
            </button>
            <HelpTooltip id="cqm-sup-overview-deck-btn" helpKey="supOverviewDeck" lang={resolvedLang} accent="amber" />
          </div>
        </div>

        {/* 4 Executive Metric KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-3.5">
          <div className="bg-[#FAF8F4] dark:bg-slate-950/75 border border-stone-200 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-1">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{s.ovKpiAdopted}</span>
            </span>
            <div className="text-lg sm:text-xl font-black text-amber-700 dark:text-amber-300 font-mono tabular-nums">
              {executiveMetrics.totalChannels}
            </div>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-slate-950/75 border border-stone-200 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-1">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{s.ovKpiReach}</span>
            </span>
            <div className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-300 font-mono tabular-nums">
              {executiveMetrics.totalVisits.toLocaleString(numLocale)}
            </div>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-slate-950/75 border border-stone-200 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-1">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <span>{s.ovKpiHours}</span>
            </span>
            <div className="text-lg sm:text-xl font-black text-cyan-700 dark:text-cyan-300 font-mono tabular-nums">
              {executiveMetrics.estimatedHours.toLocaleString(numLocale)} {s.ovHoursUnit}
            </div>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-slate-950/75 border border-stone-200 dark:border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-1">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{s.ovKpiIntegrity}</span>
            </span>
            <div className="text-lg sm:text-xl font-black text-emerald-700 dark:text-emerald-400 font-mono tabular-nums">
              {executiveMetrics.cleanRate}%
            </div>
          </div>
        </div>
      </section>

      {/* 2. JASMINE SECTOR ACTION BAR: STREAMLINED LAUNCHER */}
      <section className="bg-white dark:bg-slate-900/90 border border-emerald-200 dark:border-emerald-500/30 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 shadow-sm dark:shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
            <Crown className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
              {isLoggedIn ? s.ovJasmineActive : s.ovJasmineOnboarding}
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
              {s.ovControlTitle}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {s.ovControlDesc}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 w-full lg:w-auto shrink-0">
          <button
            type="button"
            disabled={isWizardLoading}
            onClick={handleTriggerWizard}
            className="bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-80 text-white text-xs font-black px-4 py-2 rounded-xl shadow-md active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer min-h-[40px] whitespace-nowrap"
          >
            {isWizardLoading ? (
              <>
                <Loader2 className="w-4 h-4 shrink-0 animate-spin text-white" />
                <span>{s.ovProcessing}</span>
              </>
            ) : (
              <>
                <Crown className="w-4 h-4 shrink-0 text-white" />
                <span>{s.ovManageAdoptBtn}</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenJasmineGuidance}
              className="flex-1 sm:flex-initial bg-emerald-50 hover:bg-emerald-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-emerald-800 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-200 text-xs font-bold px-3.5 py-2 rounded-xl border border-emerald-200 dark:border-emerald-500/30 transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap"
              title={s.ovGuidanceTitle}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>{s.ovGuidanceBtn}</span>
            </button>

            <HelpTooltip id="cqm-sup-jasmine-bar-btn" helpKey="supJasmineBar" lang={resolvedLang} accent="emerald" />
          </div>
        </div>
      </section>

      {/* 3. SPONSORED CHANNELS COMPACT GRID */}
      <SponsoredChannelsGrid
        sponsoredPublishers={sponsoredPublishers}
        isAr={resolvedLang === 'ar'}
        lang={resolvedLang}
        onExploreClick={handleExploreRedirect}
        onSendGuidanceClick={onSendGuidanceClick}
        onCancelSponsorshipClick={onCancelSponsorshipClick}
        getPlatformIcon={getPlatformIcon}
      />

      {/* 4. QUICK STAGE SHORTCUTS */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-200">
            {s.ovShortcutsTitle}
          </h3>
          <span className="text-[11px] text-slate-600 dark:text-slate-400">
            {s.ovShortcutsSubtitle}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={handleCalculatorRedirect}
            className="p-3 sm:p-3.5 rounded-xl bg-emerald-50/80 hover:bg-emerald-100/80 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/30 text-start transition flex items-center justify-between gap-2 cursor-pointer min-h-[44px] group"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-black text-emerald-800 dark:text-emerald-400 group-hover:text-emerald-900 dark:group-hover:text-emerald-300 block">
                {s.ovScCalcTitle}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 block">
                {s.ovScCalcDesc}
              </span>
            </div>
            <ChevronLeft className={`w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 transition-transform group-hover:-translate-x-1 ${rtl ? '' : 'rotate-180'}`} />
          </button>

          <button
            type="button"
            onClick={handleRadarRedirect}
            className="p-3 sm:p-3.5 rounded-xl bg-cyan-50/80 hover:bg-cyan-100/80 dark:bg-cyan-950/20 dark:hover:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-500/30 text-start transition flex items-center justify-between gap-2 cursor-pointer min-h-[44px] group"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-black text-cyan-800 dark:text-cyan-400 group-hover:text-cyan-900 dark:group-hover:text-cyan-300 block">
                {s.ovScRadarTitle}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 block">
                {s.ovScRadarDesc}
              </span>
            </div>
            <ChevronLeft className={`w-4 h-4 text-cyan-700 dark:text-cyan-400 shrink-0 transition-transform group-hover:-translate-x-1 ${rtl ? '' : 'rotate-180'}`} />
          </button>

          <button
            type="button"
            onClick={handleVaultRedirect}
            className="p-3 sm:p-3.5 rounded-xl bg-amber-50/80 hover:bg-amber-100/80 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 border border-amber-200 dark:border-amber-500/30 text-start transition flex items-center justify-between gap-2 cursor-pointer min-h-[44px] group"
          >
            <div className="space-y-0.5 min-w-0">
              <span className="text-xs font-black text-amber-800 dark:text-amber-400 group-hover:text-amber-900 dark:group-hover:text-amber-300 block">
                {s.ovScVaultTitle}
              </span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400 block">
                {s.ovScVaultDesc}
              </span>
            </div>
            <ChevronLeft className={`w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 transition-transform group-hover:-translate-x-1 ${rtl ? '' : 'rotate-180'}`} />
          </button>
        </div>
      </section>
    </div>
  );
});

SupporterOverviewTab.displayName = 'SupporterOverviewTab';
