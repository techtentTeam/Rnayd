import React from 'react';
import { ChevronDown, Globe, Sparkles } from 'lucide-react';
import { CONTINENTS } from '../../lib/geoData';

interface StopwatchGlobalAffinityBarProps {
  isAr: boolean;
  selectedContinent: string;
  onSelectContinent: (code: string) => void;
  onSmartAutoMatch: () => void;
}

export const StopwatchGlobalAffinityBar: React.FC<StopwatchGlobalAffinityBarProps> = React.memo(({
  isAr,
  selectedContinent,
  onSelectContinent,
  onSmartAutoMatch,
}) => {
  return (
    <div className="bg-slate-950/90 border border-emerald-500/30 rounded-2xl p-3.5 space-y-2 text-right">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold text-white">
            {isAr ? 'البوصلة الإنسانية (اختر إقليمك أو انطلق عالمياً):' : 'Global Humanitarian Compass:'}
          </span>
        </div>
        <button
          type="button"
          onClick={onSmartAutoMatch}
          className="text-[11px] font-bold text-emerald-300 hover:text-emerald-200 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 px-2.5 py-1 rounded-lg transition flex items-center gap-1.5 self-start sm:self-auto cursor-pointer active:scale-95 shadow-sm"
          title={isAr ? 'ترشيح القناة الأكثر استحقاقاً في إقليمك تلقائياً' : 'Auto-match most deserving channel in your affinity'}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{isAr ? 'ترشيح ذكي تلقائي' : 'Smart Fair Match'}</span>
        </button>
      </div>

      {/* Continent / Regional Filter Dropdown */}
      <div className="relative">
        <select
          value={selectedContinent}
          onChange={(e) => onSelectContinent(e.target.value)}
          aria-label={isAr ? 'اختر النطاق الجغرافي أو الإقليم' : 'Select Geographical Region'}
          className="w-full appearance-none bg-slate-900 border border-slate-700 hover:border-emerald-500/50 focus:border-emerald-500 text-slate-200 rounded-xl px-3.5 py-2 text-xs font-bold focus:outline-none transition cursor-pointer pl-9 rtl:pl-9 rtl:pr-3.5 ltr:pr-9 ltr:pl-3.5 shadow-inner"
        >
          <option value="ALL" className="bg-slate-900 text-white">
            🌐 {isAr ? 'عالمي (الكل)' : 'Global (All)'}
          </option>
          {CONTINENTS.map((cont) => (
            <option key={cont.code} value={cont.code} className="bg-slate-900 text-white">
              {cont.icon} {isAr ? cont.nameAr : cont.nameEn}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 pointer-events-none" />
      </div>
    </div>
  );
});

StopwatchGlobalAffinityBar.displayName = 'StopwatchGlobalAffinityBar';
