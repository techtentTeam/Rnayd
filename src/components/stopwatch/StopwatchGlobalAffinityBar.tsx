import React from 'react';
import { Globe, Sparkles } from 'lucide-react';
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

      {/* Continent / Regional Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
        <button
          type="button"
          onClick={() => onSelectContinent('ALL')}
          className={`px-2.5 py-1 rounded-lg font-bold transition whitespace-nowrap cursor-pointer ${
            selectedContinent === 'ALL'
              ? 'bg-emerald-500 text-slate-950 shadow'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          🌐 {isAr ? 'عالمي (الكل)' : 'Global (All)'}
        </button>
        {CONTINENTS.map((cont) => (
          <button
            key={cont.code}
            type="button"
            onClick={() => onSelectContinent(cont.code)}
            className={`px-2.5 py-1 rounded-lg font-bold transition whitespace-nowrap flex items-center gap-1 cursor-pointer ${
              selectedContinent === cont.code
                ? 'bg-emerald-500 text-slate-950 shadow'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <span>{cont.icon}</span>
            <span>{isAr ? cont.nameAr : cont.nameEn}</span>
          </button>
        ))}
      </div>
    </div>
  );
});

StopwatchGlobalAffinityBar.displayName = 'StopwatchGlobalAffinityBar';
