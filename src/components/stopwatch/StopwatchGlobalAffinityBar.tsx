import React from 'react';
import { ChevronDown, Globe, Sparkles } from 'lucide-react';
import { Language } from '../../types';
import { CONTINENTS } from '../../lib/geoData';
import { isRTL } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getLocalizedContinentLabel } from '../../lib/i18n/publisher';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

interface StopwatchGlobalAffinityBarProps {
  lang?: Language;
  isAr?: boolean;
  selectedContinent: string;
  onSelectContinent: (code: string) => void;
  onSmartAutoMatch: () => void;
}

export const StopwatchGlobalAffinityBar: React.FC<StopwatchGlobalAffinityBarProps> = React.memo(({
  lang,
  isAr,
  selectedContinent,
  onSelectContinent,
  onSmartAutoMatch,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const c = getBundle3cCore(resolvedLang);

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="bg-white dark:bg-slate-950/90 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl p-3.5 space-y-2 text-start shadow-sm dark:shadow-none"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="text-xs font-bold text-slate-900 dark:text-white">
            {c.swCompassLabel}
          </span>
        </div>
        <button
          type="button"
          onClick={onSmartAutoMatch}
          className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-200 dark:border-emerald-500/40 px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer active:scale-95 shadow-sm"
          title={c.swSmartMatchTitle}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          <span>{c.swSmartMatchBtn}</span>
        </button>
      </div>

      {/* Continent / Regional Filter Dropdown */}
      <div className="relative">
        <select
          value={selectedContinent}
          onChange={(e) => onSelectContinent(e.target.value)}
          aria-label={c.swRegionAria}
          className="w-full appearance-none bg-[#FAF8F4] dark:bg-slate-900 border border-stone-300 dark:border-slate-700 hover:border-emerald-500/50 focus:border-emerald-500 text-slate-900 dark:text-slate-200 rounded-xl ps-3.5 pe-9 py-2 text-xs font-bold focus:outline-none transition cursor-pointer shadow-inner"
        >
          <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
            🌐 {c.swGlobalAll}
          </option>
          {CONTINENTS.map((cont) => (
            <option key={cont.code} value={cont.code} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
              {cont.icon} {getLocalizedContinentLabel(cont.code, resolvedLang)}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-600 dark:text-emerald-400 pointer-events-none" />
      </div>
    </div>
  );
});

StopwatchGlobalAffinityBar.displayName = 'StopwatchGlobalAffinityBar';
