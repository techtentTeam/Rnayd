import React from 'react';
import { Flame, AlertTriangle } from 'lucide-react';
import { CrisisNatureType, Language } from '../../../types';
import { CRISIS_NATURES } from '../../../lib/geoData';
import { getLocalizedCrisisNatureLabel } from '../../../lib/i18n/publisher';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface FilterCrisisTabProps {
  isAr: boolean;
  lang?: Language;
  isIpc5Only?: boolean;
  setIsIpc5Only?: React.Dispatch<React.SetStateAction<boolean>> | ((b: boolean | ((prev: boolean) => boolean)) => void);
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  setSelectedCrisisNature?: (cr: CrisisNatureType | 'ALL') => void;
}

export const FilterCrisisTab: React.FC<FilterCrisisTabProps> = React.memo(({
  isAr,
  lang,
  isIpc5Only = false,
  setIsIpc5Only,
  selectedCrisisNature = 'ALL',
  setSelectedCrisisNature,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* Acute IPC-5 Emergency Toggle Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-rose-50 dark:bg-red-950/30 border border-rose-200 dark:border-red-500/30 p-3 rounded-xl">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-rose-100 dark:bg-red-500/20 text-rose-600 dark:text-red-400 shrink-0">
            <Flame className="w-4 h-4 text-rose-600 dark:text-red-400 animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-bold text-rose-800 dark:text-red-300 block">
              {s.flIpc5Title}
            </span>
            <span className="text-[10px] text-slate-600 dark:text-slate-400">
              {s.flIpc5Desc}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsIpc5Only && setIsIpc5Only((prev: boolean) => !prev)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 min-h-[40px] touch-manipulation active:scale-95 shrink-0 cursor-pointer ${
            isIpc5Only
              ? 'bg-red-600 text-white border-red-500 dark:border-red-400 shadow-lg shadow-red-600/20 dark:shadow-red-950/60'
              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-stone-200 dark:border-slate-800 hover:text-rose-700 dark:hover:text-red-400 hover:border-rose-300 dark:hover:border-red-500/40'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{isIpc5Only ? s.flIpc5ActiveBtn : s.flIpc5EnableBtn}</span>
        </button>
      </div>

      {/* Full Crisis Nature Taxonomy */}
      <div>
        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{s.flCrisisTaxonomyTitle}</span>
          </span>
          {selectedCrisisNature !== 'ALL' && setSelectedCrisisNature && (
            <button
              type="button"
              onClick={() => setSelectedCrisisNature('ALL')}
              className="text-[10px] text-amber-700 dark:text-amber-400 hover:underline cursor-pointer"
            >
              {s.flShowAllBtn}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedCrisisNature && setSelectedCrisisNature('ALL')}
            className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedCrisisNature === 'ALL'
                ? 'bg-red-600 dark:bg-red-500 text-white shadow-md'
                : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {s.flAllCrisisBtn}
          </button>
          {CRISIS_NATURES.map((cr) => {
            const isSelected = selectedCrisisNature === cr.code;
            return (
              <button
                key={cr.code}
                type="button"
                onClick={() => setSelectedCrisisNature && setSelectedCrisisNature(cr.code)}
                className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-red-600 dark:bg-red-500 text-white shadow-md'
                    : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <span>{getLocalizedCrisisNatureLabel(cr.code, resolvedLang)}</span>
                {(cr.code === 'SIEGE_MANUFACTURED_FAMINE' ||
                  cr.code === 'FAMINE_FOOD_CRISIS' ||
                  cr.code === 'WAR_CONFLICT') && (
                  <span className="px-1.5 py-0.2 bg-rose-100 dark:bg-red-950 text-rose-800 dark:text-red-300 rounded text-[9px] border border-rose-300 dark:border-red-500/40 font-mono">
                    IPC-5
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

FilterCrisisTab.displayName = 'FilterCrisisTab';
