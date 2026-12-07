import React, { useMemo, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, ChevronDown, Eye, FileCheck2, Lock, ShieldCheck } from 'lucide-react';
import { Language, IntegrityChannelItem } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

export type { IntegrityChannelItem };

export interface IntegrityHealthRadarProps {
  channels: IntegrityChannelItem[];
  overallPurityPercent: number;
  lang: Language;
  onRefreshRadar?: () => void;
  onInspectChannel?: (channelId: string) => void;
}

export const IntegrityHealthRadar: React.FC<IntegrityHealthRadarProps> = React.memo(
  ({ channels, overallPurityPercent, lang, onInspectChannel }) => {
    const rtl = isRTL(lang);
    const o = useMemo(() => getBundle3cOps(lang), [lang]);
    const [isOpen, setIsOpen] = useState<boolean>(false);

    const getStatusBadge = (status: IntegrityChannelItem['status']) => {
      switch (status) {
        case 'clean':
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{o.irStatusClean}</span>
            </span>
          );
        case 'shielded':
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/30 text-[11px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
              <span>{o.irStatusShielded}</span>
            </span>
          );
        case 'review':
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-[11px] font-bold">
              <Activity className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse" />
              <span>{o.irStatusReview}</span>
            </span>
          );
        case 'warning':
          return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>{o.irStatusWarning}</span>
            </span>
          );
        default:
          return null;
      }
    };

    return (
      <div
        id="integrity-health-radar-card"
        dir={rtl ? 'rtl' : 'ltr'}
        className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/80 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl shadow-stone-900/5 dark:shadow-2xl space-y-4 relative overflow-hidden backdrop-blur-xl transition-all duration-300"
      >
        <div className="absolute top-0 start-0 w-72 h-72 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none -ms-24 -mt-24" />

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
            <div className="p-3 bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 rounded-2xl text-cyan-600 dark:text-cyan-400 shadow-inner group-hover:border-cyan-400 dark:group-hover:border-cyan-500/60 transition shrink-0">
              <ShieldCheck className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base md:text-xl font-black text-slate-900 dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition">
                  {o.irTitle}
                </h3>
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/20">
                  NA-EXEC-013
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <div className="flex items-center gap-3 bg-[#FAF8F4] dark:bg-slate-950/80 border border-cyan-200 dark:border-cyan-500/30 px-3.5 py-1.5 rounded-2xl shadow-sm dark:shadow-md">
              <div className="flex flex-col text-start">
                <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{o.irPurityLabel}</span>
                <span className="text-base font-black text-emerald-700 dark:text-emerald-400">{overallPurityPercent}%</span>
              </div>
              <div className="p-1.5 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl text-emerald-600 dark:text-emerald-400">
                <FileCheck2 className="w-4 h-4" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? o.icCollapse : o.icExpand}
              className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 hover:border-cyan-300 dark:hover:border-cyan-500/30 transition flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
            >
              <ChevronDown className={`w-5 h-5 text-cyan-600 dark:text-cyan-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <HelpTooltip id="cqm-sup-radar-btn" helpKey="supRadar" lang={lang} accent="teal" />
          </div>
        </div>

        <div
          className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
            isOpen ? 'grid-rows-[1fr] opacity-100 mt-4' : 'grid-rows-[0fr] opacity-0 mt-0'
          }`}
        >
          <div className="overflow-hidden space-y-4">
            <div className="space-y-3 relative z-10">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-400 px-2">
                <span>{o.irColChannel}</span>
                <span>{o.irColStatus}</span>
              </div>

              {channels.length === 0 ? (
                <div className="p-6 text-center bg-[#FAF8F4] dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800 rounded-2xl text-slate-600 dark:text-slate-400 text-xs">
                  {o.irEmpty}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {channels.map((channel) => (
                    <div
                      key={channel.id}
                      id={`integrity-channel-row-${channel.id}`}
                      className="bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500/40 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 rounded-xl text-cyan-600 dark:text-cyan-400 group-hover:border-cyan-400 dark:group-hover:border-cyan-500/40 transition">
                          <ShieldCheck className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-cyan-700 dark:group-hover:text-cyan-300 transition">
                            {channel.name}
                          </h4>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>{formatI18nTemplate(o.irLastAuditTpl, { date: channel.lastAuditDate })}</span>
                            <span>•</span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                              {formatI18nTemplate(o.irPurityScoreTpl, { score: channel.purityScore })}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200 dark:border-slate-800/80">
                        {getStatusBadge(channel.status)}

                        {onInspectChannel && (
                          <button
                            type="button"
                            onClick={() => onInspectChannel(channel.id)}
                            className="p-1.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold rounded-lg transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs flex items-center gap-1 cursor-pointer"
                            title={o.irInspectTitle}
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-950" />
                            <span className="hidden sm:inline text-[10px]">{o.irInspectBtn}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800/80 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300 relative z-10">
              <Lock className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <p className="text-[11px]">{o.irNotice}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
);

IntegrityHealthRadar.displayName = 'IntegrityHealthRadar';
