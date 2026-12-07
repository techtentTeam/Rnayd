import React, { useMemo, useState } from 'react';
import { Award, BarChart3, ChevronDown, Clock, Download, ShieldCheck, TrendingUp, Users, Zap } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate, getTimeLocaleForLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

export interface ImpactCalculatorProps {
  totalEngagementHours: number;
  totalOutboundVisits: number;
  sponsoredChannelsCount: number;
  integrityHealthPercent: number;
  autonomyGrowthPercent: number;
  lang: Language;
  onExportReport?: () => void;
}

export const ImpactCalculator: React.FC<ImpactCalculatorProps> = React.memo(
  ({
    totalEngagementHours,
    totalOutboundVisits,
    sponsoredChannelsCount,
    integrityHealthPercent,
    autonomyGrowthPercent,
    lang,
    onExportReport,
  }) => {
    const rtl = isRTL(lang);
    const o = useMemo(() => getBundle3cOps(lang), [lang]);
    const timeLocale = useMemo(() => getTimeLocaleForLang(lang), [lang]);
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const averageHoursPerChannel = useMemo(() => {
      if (sponsoredChannelsCount === 0) return 0;
      return Math.round(totalEngagementHours / sponsoredChannelsCount);
    }, [totalEngagementHours, sponsoredChannelsCount]);

    const estimatedReachMultiplier = useMemo(() => {
      return (totalOutboundVisits * 1.8).toLocaleString(timeLocale);
    }, [totalOutboundVisits, timeLocale]);

    return (
      <div
        id="impact-calculator-container"
        dir={rtl ? 'rtl' : 'ltr'}
        className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/80 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl shadow-stone-900/5 dark:shadow-2xl relative overflow-hidden backdrop-blur-xl transition-all duration-300"
      >
        <div className="absolute top-0 end-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -me-20 -mt-20" />
        <div className="absolute bottom-0 start-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none -ms-20 -mb-20" />

        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 ${
            isOpen ? 'border-b border-stone-200 dark:border-slate-800/60 pb-4' : ''
          }`}
        >
          <div
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex items-center gap-3 cursor-pointer group select-none flex-1 min-h-[56px]"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
              }
            }}
            aria-expanded={isOpen}
          >
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl text-amber-600 dark:text-amber-400 shadow-inner group-hover:border-amber-400 dark:group-hover:border-amber-500/60 transition shrink-0">
              <BarChart3 className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base md:text-xl font-black text-emerald-700 dark:text-emerald-400 group-hover:text-emerald-800 dark:group-hover:text-emerald-300 transition">
                  {o.icTitle}
                </h3>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
                  {o.icBadge}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            {onExportReport && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExportReport();
                }}
                id="export-impact-report-btn"
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 bg-emerald-50 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-slate-700 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 text-xs font-bold rounded-xl border border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition cursor-pointer min-h-[44px] touch-manipulation active:scale-95 shadow-sm dark:shadow-md"
              >
                <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{o.icExportBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? o.icCollapse : o.icExpand}
              className="p-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
            >
              <ChevronDown className={`w-5 h-5 text-slate-950 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <HelpTooltip id="cqm-sup-calculator-btn" helpKey="supCalculator" lang={lang} accent="emerald" />
          </div>
        </div>

        <div
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden space-y-6 pt-1">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 w-full relative z-10">
              <div
                id="stat-card-hours"
                className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-amber-200 dark:border-amber-500/30 p-5 rounded-2xl shadow-sm dark:shadow-lg space-y-2 relative overflow-hidden group hover:border-amber-400 dark:hover:border-amber-500/50 transition"
              >
                <div className="flex items-center justify-between text-amber-600 dark:text-amber-400">
                  <Clock className="w-5 h-5" />
                  <span className="text-[10px] font-bold bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/20">
                    {o.icHoursBadge}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white flex items-baseline gap-1">
                  <span>{totalEngagementHours.toLocaleString(timeLocale)}</span>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{o.icHoursUnit}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{o.icHoursDesc}</p>
              </div>

              <div
                id="stat-card-visits"
                className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-emerald-200 dark:border-emerald-500/30 p-5 rounded-2xl shadow-sm dark:shadow-lg space-y-2 relative overflow-hidden group hover:border-emerald-400 dark:hover:border-emerald-500/50 transition"
              >
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400">
                  <TrendingUp className="w-5 h-5" />
                  <span className="text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
                    {o.icVisitsBadge}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white flex items-baseline gap-1">
                  <span>{totalOutboundVisits.toLocaleString(timeLocale)}</span>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">{o.icVisitsUnit}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{o.icVisitsDesc}</p>
              </div>

              <div
                id="stat-card-integrity"
                className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-cyan-200 dark:border-cyan-500/30 p-5 rounded-2xl shadow-sm dark:shadow-lg space-y-2 relative overflow-hidden group hover:border-cyan-400 dark:hover:border-cyan-500/50 transition"
              >
                <div className="flex items-center justify-between text-cyan-600 dark:text-cyan-400">
                  <ShieldCheck className="w-5 h-5" />
                  <span className="text-[10px] font-bold bg-cyan-50 dark:bg-cyan-500/10 px-2 py-0.5 rounded text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20">
                    {o.icIntegrityBadge}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-emerald-700 dark:text-emerald-400 flex items-baseline gap-1">
                  <span>{integrityHealthPercent}%</span>
                  <span className="text-xs font-bold text-cyan-700 dark:text-cyan-300">{o.icIntegrityUnit}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{o.icIntegrityDesc}</p>
              </div>

              <div
                id="stat-card-autonomy"
                className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-purple-200 dark:border-purple-500/30 p-5 rounded-2xl shadow-sm dark:shadow-lg space-y-2 relative overflow-hidden group hover:border-purple-400 dark:hover:border-purple-500/50 transition"
              >
                <div className="flex items-center justify-between text-purple-600 dark:text-purple-400">
                  <Award className="w-5 h-5" />
                  <span className="text-[10px] font-bold bg-purple-50 dark:bg-purple-500/10 px-2 py-0.5 rounded text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/20">
                    {o.icAutonomyBadge}
                  </span>
                </div>
                <div className="text-2xl md:text-3xl font-black text-purple-800 dark:text-purple-200 flex items-baseline gap-1">
                  <span>{autonomyGrowthPercent}%</span>
                  <span className="text-xs font-bold text-purple-700 dark:text-purple-400">{o.icAutonomyUnit}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">{o.icAutonomyDesc}</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs relative z-10">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400 shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <p className="text-slate-700 dark:text-slate-300 font-medium">
                  <strong className="text-amber-700 dark:text-amber-400 font-bold">{o.icAvgLabel} </strong>
                  {formatI18nTemplate(o.icAvgDescTpl, {
                    hours: averageHoursPerChannel,
                    reach: estimatedReachMultiplier,
                  })}
                </p>
              </div>

              <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
                <Users className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>
                  {formatI18nTemplate(o.icTotalSponsoredTpl, {
                    count: sponsoredChannelsCount,
                  })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

ImpactCalculator.displayName = 'ImpactCalculator';
