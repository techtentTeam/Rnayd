import React from 'react';
import { Clock, Pause, Play, RotateCcw } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { resolveUiLang, formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

interface StopwatchLiveCounterCardProps {
  lang?: Language;
  isAr?: boolean;
  selectedPublisher: Publisher | null;
  isRunning: boolean;
  formattedTime: string;
  badgeTitle: string;
  calculatedViews: number;
  progressToNextBadge: number;
  totalDonatedMinutes: number;
  onStartSession: () => void;
  onReset: () => void;
}

export const StopwatchLiveCounterCard: React.FC<StopwatchLiveCounterCardProps> = React.memo(({
  lang,
  isAr,
  selectedPublisher,
  isRunning,
  formattedTime,
  badgeTitle,
  calculatedViews,
  progressToNextBadge,
  totalDonatedMinutes,
  onStartSession,
  onReset,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const c = getBundle3cCore(resolvedLang);

  return (
    <div className="bg-white dark:bg-slate-950/90 border border-emerald-200 dark:border-emerald-500/40 rounded-2xl p-6 w-full lg:max-w-sm flex flex-col items-center justify-center space-y-4 shadow-md dark:shadow-inner">
      <div className="text-center space-y-1 w-full">
        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block truncate px-2">
          {isRunning
            ? formatI18nTemplate(c.swLiveActiveTpl, { name: selectedPublisher?.name || '' })
            : selectedPublisher
            ? formatI18nTemplate(c.swLiveReadyTpl, { name: selectedPublisher.name })
            : c.swLiveWaiting}
        </span>
        <div className="text-4xl md:text-5xl font-mono font-black tracking-widest text-emerald-700 dark:text-emerald-300 drop-shadow-sm dark:drop-shadow-md py-1">
          {formattedTime}
        </div>
        {selectedPublisher && isRunning && (
          <span className="text-[10px] text-slate-600 dark:text-slate-400 block font-medium">
            {c.swEmpoweringNow}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 w-full">
        <button
          type="button"
          onClick={onStartSession}
          className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer min-h-[44px] shadow-lg active:scale-95 ${
            isRunning
              ? 'bg-amber-500 hover:bg-amber-400 text-white dark:text-slate-950'
              : 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{isRunning ? c.swPauseBtn : c.swStartBtn}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          className="p-3 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-xl transition min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          title={c.swResetTitle}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Impact Stats & Time Contribution Progress */}
      <div className="w-full pt-3 border-t border-stone-200 dark:border-slate-900 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-800 dark:text-slate-300 font-bold">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{badgeTitle}</span>
          </span>
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-bold">
            {calculatedViews} {c.swViewsImpact}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-[#F4EFE6] dark:bg-slate-900 rounded-full overflow-hidden p-0.5 border border-stone-200 dark:border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
            style={{ width: `${progressToNextBadge}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400 pt-1">
          <span>{c.swTimeMetric}</span>
          <span>{totalDonatedMinutes} {c.swMinsDonated}</span>
        </div>
      </div>
    </div>
  );
});

StopwatchLiveCounterCard.displayName = 'StopwatchLiveCounterCard';
