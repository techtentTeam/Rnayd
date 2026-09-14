import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Activity, ChevronLeft, Crown, Loader2, MessageSquare, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { Publisher, PlatformType } from '../../types';
import { SponsoredChannelsGrid } from './SponsoredChannelsGrid';
import { SupporterProfileData } from './supporterMockData';
import { AccountTabType } from './SupporterTabs';

interface SupporterOverviewTabProps {
  isAr: boolean;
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
    <div className="space-y-4 sm:space-y-5 animate-fade-in" id="supporter-overview-tab-root">
      {/* 1. SOVEREIGN EXECUTIVE COCKPIT: LIVE HUMANITARIAN IMPACT METRICS */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <Sparkles className="w-4 h-4 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                <span>{isAr ? 'قمرة القيادة والأثر الإنساني الحي' : 'Executive Humanitarian Impact Deck'}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {isAr ? 'مباشر' : 'LIVE'}
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isAr
                  ? 'رصد نبض الانتشار وساعات الإسناد المعنوي التي حققتها كفالاتك الميدانية'
                  : 'Real-time overview of reach and non-monetary support delivered across channels'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenConceptGuide}
            className="text-[11px] text-amber-400 hover:text-amber-300 font-bold underline underline-offset-4 cursor-pointer self-end sm:self-auto"
          >
            {isAr ? 'ميثاق الشرف والسيادة الأخلاقية' : 'Celebrity Sovereign Covenant'}
          </button>
        </div>

        {/* 4 Executive Metric Pills */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-3.5">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-400" />
              <span>{isAr ? 'القنوات المكفولة' : 'Adopted Channels'}</span>
            </span>
            <div className="text-base sm:text-xl font-black text-amber-300 font-mono">
              {executiveMetrics.totalChannels}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-emerald-400" />
              <span>{isAr ? 'الوصول الميداني' : 'Field Reach'}</span>
            </span>
            <div className="text-base sm:text-xl font-black text-emerald-300 font-mono">
              {executiveMetrics.totalVisits.toLocaleString()}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block flex items-center gap-1">
              <Activity className="w-3 h-3 text-cyan-400" />
              <span>{isAr ? 'ساعات الإسناد' : 'Support Hours'}</span>
            </span>
            <div className="text-base sm:text-xl font-black text-cyan-300 font-mono">
              {executiveMetrics.estimatedHours.toLocaleString()} {isAr ? 'س' : 'hrs'}
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 sm:p-3 space-y-1">
            <span className="text-[10px] text-slate-400 font-bold block flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>{isAr ? 'مؤشر النقاء العام' : 'Integrity Index'}</span>
            </span>
            <div className="text-base sm:text-xl font-black text-emerald-400 font-mono">
              {executiveMetrics.cleanRate}%
            </div>
          </div>
        </div>
      </div>

      {/* 2. JASMINE SECTOR ACTION BAR: STREAMLINED LAUNCHER */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-3.5 sm:p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 shrink-0">
            <Crown className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
              <span className="text-emerald-400">{isAr ? 'قطاع الياسمين • الكفالة والتبني الميداني' : 'Jasmine Sector • Adoption Control'}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30">
                {isLoggedIn ? (isAr ? 'كفيل نشط' : 'Active Sponsor') : (isAr ? 'انضمام كفيل' : 'Sponsor Onboarding')}
              </span>
            </h4>
            <p className="text-[11px] text-slate-300 mt-0.5">
              {isAr
                ? 'إعادة هيكلة الكفالة القائمة أو استكشاف وتبني قناة ميدانية جديدة بنقرة واحدة'
                : 'Restructure active sponsorships or adopt new field channels in one click.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <button
            type="button"
            disabled={isWizardLoading}
            onClick={handleTriggerWizard}
            className="flex-1 md:flex-initial bg-emerald-500 hover:bg-emerald-400 disabled:opacity-80 text-slate-950 text-xs font-black px-4 py-2 rounded-xl shadow-md active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer min-h-[40px]"
          >
            {isWizardLoading ? (
              <>
                <Loader2 className="w-4 h-4 shrink-0 animate-spin text-slate-950" />
                <span className="whitespace-nowrap font-black">
                  {isAr ? 'جاري المعالجة...' : 'Processing...'}
                </span>
              </>
            ) : (
              <>
                <Crown className="w-4 h-4 shrink-0 text-slate-950" />
                <span className="whitespace-nowrap font-black">
                  {isAr ? 'تعديل الكفالة وتبني قناة جديدة' : 'Manage & Adopt Channel'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenJasmineGuidance}
            className="bg-slate-800 hover:bg-slate-700 text-emerald-300 hover:text-emerald-200 text-xs font-bold px-3 py-2 rounded-xl border border-emerald-500/30 transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px]"
            title={isAr ? 'فتح نافذة التوجيه المباشر' : 'Open Direct Guidance'}
          >
            <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            <span className="whitespace-nowrap">{isAr ? 'توجيه أحادي' : 'Direct Guidance'}</span>
          </button>
        </div>
      </div>

      {/* 3. SPONSORED CHANNELS COMPACT GRID */}
      <SponsoredChannelsGrid
        sponsoredPublishers={sponsoredPublishers}
        isAr={isAr}
        onExploreClick={handleExploreRedirect}
        onSendGuidanceClick={onSendGuidanceClick}
        onCancelSponsorshipClick={onCancelSponsorshipClick}
        getPlatformIcon={getPlatformIcon}
      />

      {/* 4. QUICK STAGE SHORTCUTS (ZERO-WASTED-PIXEL: DIRECT STAGE ACCESS) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleCalculatorRedirect}
          className="p-3 rounded-xl bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-500/30 text-right transition flex items-center justify-between cursor-pointer min-h-[44px] group"
        >
          <div className="space-y-0.5">
            <span className="text-xs font-black text-emerald-400 group-hover:text-emerald-300 block">
              {isAr ? 'حاسبة الأثر والتبني المباشر' : 'Impact Calculator'}
            </span>
            <span className="text-[10px] text-slate-400 block">
              {isAr ? 'حساب ساعات الإشهار ونمو القنوات' : 'Engagement & Autonomy Metrics'}
            </span>
          </div>
          <ChevronLeft className={`w-4 h-4 text-emerald-400 shrink-0 transition-transform group-hover:-translate-x-1 ${isAr ? '' : 'rotate-180'}`} />
        </button>

        <button
          type="button"
          onClick={handleRadarRedirect}
          className="p-3 rounded-xl bg-cyan-950/20 hover:bg-cyan-950/40 border border-cyan-500/30 text-right transition flex items-center justify-between cursor-pointer min-h-[44px] group"
        >
          <div className="space-y-0.5">
            <span className="text-xs font-black text-cyan-400 group-hover:text-cyan-300 block">
              {isAr ? 'رادار النقاء وفحص التوثيق' : 'Purity Health Radar'}
            </span>
            <span className="text-[10px] text-slate-400 block">
              {isAr ? 'مراقبة حركة الزيارات والشارات' : 'Purity & Audit Inspection'}
            </span>
          </div>
          <ChevronLeft className={`w-4 h-4 text-cyan-400 shrink-0 transition-transform group-hover:-translate-x-1 ${isAr ? '' : 'rotate-180'}`} />
        </button>

        <button
          type="button"
          onClick={handleVaultRedirect}
          className="p-3 rounded-xl bg-amber-950/20 hover:bg-amber-950/40 border border-amber-500/30 text-right transition flex items-center justify-between cursor-pointer min-h-[44px] group"
        >
          <div className="space-y-0.5">
            <span className="text-xs font-black text-amber-400 group-hover:text-amber-300 block">
              {isAr ? 'الخزانة والشهادات السيادية' : 'Sovereign Vault'}
            </span>
            <span className="text-[10px] text-slate-400 block">
              {isAr ? 'أرشيف الرخص والتوثيق الميداني' : 'Certificates & Vault Archive'}
            </span>
          </div>
          <ChevronLeft className={`w-4 h-4 text-amber-400 shrink-0 transition-transform group-hover:-translate-x-1 ${isAr ? '' : 'rotate-180'}`} />
        </button>
      </div>
    </div>
  );
});

SupporterOverviewTab.displayName = 'SupporterOverviewTab';
