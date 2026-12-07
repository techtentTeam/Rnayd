import React from 'react';
import { Award, Clock, Heart, LayoutGrid, ShieldAlert, Sparkles, Square, Truck, X, Zap } from 'lucide-react';
import { FocusModePreferences, Language } from '../../types';
import { translations } from '../../lib/i18n';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

export type FocusGoalFilter =
  | 'DEFAULT'
  | 'LOGISTICS_VERINAQL'
  | 'DALAL_SPONSORSHIP'
  | 'AI_UN_URGENCY';

interface FocusedModeBarProps {
  lang: Language;
  publishersCount: number;
  isFilteredSubset: boolean;
  onResetToAll?: () => void;
  internalGoalFocus: FocusGoalFilter;
  onChangeGoalFocus: (goal: FocusGoalFilter) => void;
  prefs: FocusModePreferences;
  onPrefChange: (updated: Partial<FocusModePreferences>) => void;
  focusDurationMins: number;
  onChangeDuration: (mins: number) => void;
  formattedTime: string;
  sessionSupportedCount: number;
  onClose: () => void;
}

export const FocusedModeBar: React.FC<FocusedModeBarProps> = React.memo(({
  lang,
  publishersCount,
  isFilteredSubset,
  onResetToAll,
  internalGoalFocus,
  onChangeGoalFocus,
  prefs,
  onPrefChange,
  focusDurationMins,
  onChangeDuration,
  formattedTime,
  sessionSupportedCount,
  onClose,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);

  return (
    <div className="bg-white/95 dark:bg-slate-900/90 border-b border-stone-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-4 shadow-sm dark:shadow-none">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/20">
          <Zap className="w-5 h-5 fill-white" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">{t.focusedMode}</h2>
            <span className="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20 font-medium">
              {publishersCount} {t.publisherCount}
            </span>
            {isFilteredSubset && (
              <span className="flex items-center gap-1 bg-amber-50 dark:bg-yellow-500/15 text-amber-800 dark:text-yellow-300 text-[11px] px-2.5 py-0.5 rounded-full border border-amber-300 dark:border-yellow-500/30 font-semibold">
                <Sparkles className="w-3 h-3 text-amber-600 dark:text-yellow-400" />
                <span>{c.fmFilteredBadge}</span>
                {onResetToAll && (
                  <button
                    type="button"
                    onClick={onResetToAll}
                    className="text-[10px] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline ms-1 cursor-pointer"
                  >
                    ({c.fmShowAll})
                  </button>
                )}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 hidden sm:block">{t.focusedModeSubtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
        <div className="flex items-center gap-1.5 bg-[#F4EFE6] dark:bg-slate-900/90 px-2 py-1 rounded-xl border border-stone-200 dark:border-slate-700/80 text-xs">
          {internalGoalFocus === 'LOGISTICS_VERINAQL' ? (
            <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 animate-pulse" />
          ) : internalGoalFocus === 'DALAL_SPONSORSHIP' ? (
            <Award className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0 animate-pulse" />
          ) : internalGoalFocus === 'AI_UN_URGENCY' ? (
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0 animate-pulse" />
          ) : (
            <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          )}
          <select
            value={internalGoalFocus}
            onChange={(e) => onChangeGoalFocus(e.target.value as FocusGoalFilter)}
            className="bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 text-xs border border-stone-200 dark:border-slate-800 rounded px-2 py-0.5 focus:outline-none focus:border-emerald-500 cursor-pointer max-w-[140px] sm:max-w-none"
          >
            <option value="DEFAULT" className="bg-white dark:bg-slate-950 text-amber-700 dark:text-amber-300">{c.fmGoalDefault}</option>
            <option value="LOGISTICS_VERINAQL" className="bg-white dark:bg-slate-950 text-emerald-700 dark:text-emerald-300">{c.fmGoalLogistics}</option>
            <option value="DALAL_SPONSORSHIP" className="bg-white dark:bg-slate-950 text-purple-700 dark:text-purple-300">{c.fmGoalDalal}</option>
            <option value="AI_UN_URGENCY" className="bg-white dark:bg-slate-950 text-rose-700 dark:text-rose-300">{c.fmGoalUn}</option>
          </select>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-[#F4EFE6] dark:bg-slate-800/80 px-2.5 py-1 rounded-xl border border-stone-200 dark:border-slate-700/60 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition text-[11px]">
            <input
              type="checkbox"
              checked={prefs.autoNextOnSupport}
              onChange={(e) => onPrefChange({ autoNextOnSupport: e.target.checked })}
              className="w-3.5 h-3.5 accent-emerald-600 dark:accent-emerald-500 rounded cursor-pointer"
            />
            <span>{t.autoAdvanceOnSupport}</span>
          </label>
        </div>

        <div className="flex items-center bg-[#F4EFE6] dark:bg-slate-800 p-0.5 rounded-lg border border-stone-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onPrefChange({ viewLayout: 'SINGLE_CARD' })}
            title={t.singleCardMode}
            className={`p-1.5 rounded transition cursor-pointer ${
              prefs.viewLayout === 'SINGLE_CARD'
                ? 'bg-[#7030A0] text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Square className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onPrefChange({ viewLayout: 'COMPACT_GRID' })}
            title={t.compactGridMode}
            className={`p-1.5 rounded transition cursor-pointer ${
              prefs.viewLayout === 'COMPACT_GRID'
                ? 'bg-[#7030A0] text-white font-bold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 bg-[#F4EFE6] dark:bg-slate-800/90 px-2.5 py-1 rounded-xl border border-stone-200 dark:border-slate-700/80 text-xs">
          <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <select
            value={focusDurationMins}
            onChange={(e) => onChangeDuration(Number(e.target.value))}
            className="bg-white dark:bg-slate-950 text-amber-700 dark:text-amber-300 font-mono font-bold text-xs border border-stone-200 dark:border-slate-700/80 rounded px-1.5 py-0.5 focus:outline-none focus:border-amber-500 cursor-pointer"
          >
            {[5, 10, 15, 25, 30, 45, 60].map((m) => (
              <option key={m} value={m} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-amber-300">{m}m</option>
            ))}
          </select>
          <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-950 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800 text-[11px]">
            {formattedTime}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1.5 bg-[#F4EFE6] dark:bg-slate-800/80 px-2.5 py-1 rounded-xl border border-stone-200 dark:border-slate-700/60 text-xs">
          <Heart className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400 fill-rose-500 dark:fill-rose-400 shrink-0" />
          <span className="text-slate-600 dark:text-slate-300 text-[11px]">{t.sessionImpact}:</span>
          <span className="font-bold text-emerald-700 dark:text-emerald-400 text-xs">{sessionSupportedCount}</span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-600 hover:to-orange-600 text-white px-3 py-1.5 rounded-xl border border-amber-400/60 dark:border-amber-500/50 shadow-md shadow-amber-500/20 dark:shadow-orange-950/40 transition text-xs font-bold cursor-pointer"
        >
          <X className="w-4 h-4 text-white" />
          <span className="hidden sm:inline">{t.exitFocusedMode}</span>
        </button>
      </div>
    </div>
  );
});

FocusedModeBar.displayName = 'FocusedModeBar';
