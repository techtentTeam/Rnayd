import React from 'react';
import { Flame, AlertTriangle } from 'lucide-react';
import { CrisisNatureType } from '../../../types';
import { CRISIS_NATURES } from '../../../lib/geoData';

interface FilterCrisisTabProps {
  isAr: boolean;
  isIpc5Only?: boolean;
  setIsIpc5Only?: React.Dispatch<React.SetStateAction<boolean>> | ((b: boolean | ((prev: boolean) => boolean)) => void);
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  setSelectedCrisisNature?: (cr: CrisisNatureType | 'ALL') => void;
}

export const FilterCrisisTab: React.FC<FilterCrisisTabProps> = React.memo(({
  isAr,
  isIpc5Only = false,
  setIsIpc5Only,
  selectedCrisisNature = 'ALL',
  setSelectedCrisisNature,
}) => {
  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* Acute IPC-5 Emergency Toggle Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-red-950/30 border border-red-500/30 p-3 rounded-xl">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-red-500/20 text-red-400 shrink-0">
            <Flame className="w-4 h-4 text-red-400 animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-bold text-red-300 block">
              {isAr
                ? 'إنذار المجاعة القصوى والنزوح الحرج (IPC-5 Top Priority)'
                : 'Catastrophic Famine & Crisis (IPC-5)'}
            </span>
            <span className="text-[10px] text-slate-400">
              {isAr
                ? 'تصفية القنوات التي تغطي بؤر المجاعة الكارثية والمناطق المعزولة ميدانياً.'
                : 'Channels covering acute starvation hotspots.'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsIpc5Only && setIsIpc5Only((prev: boolean) => !prev)}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 min-h-[40px] touch-manipulation active:scale-95 shrink-0 cursor-pointer ${
            isIpc5Only
              ? 'bg-red-600 text-white border-red-400 shadow-lg shadow-red-950/60'
              : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-red-400 hover:border-red-500/40'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>
            {isIpc5Only
              ? isAr
                ? 'مُفعّل: عرض بؤر IPC-5 فقط'
                : 'Active: IPC-5 Only'
              : isAr
              ? 'تفعيل فلتر IPC-5'
              : 'Filter IPC-5 Only'}
          </span>
        </button>
      </div>

      {/* Full Crisis Nature Taxonomy */}
      <div>
        <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'تصنيف طبيعة الأزمة الإنسانية' : 'Humanitarian Crisis Taxonomy'}</span>
          </span>
          {selectedCrisisNature !== 'ALL' && setSelectedCrisisNature && (
            <button
              type="button"
              onClick={() => setSelectedCrisisNature('ALL')}
              className="text-[10px] text-amber-400 hover:underline cursor-pointer"
            >
              {isAr ? 'عرض الكل' : 'Show All'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedCrisisNature && setSelectedCrisisNature('ALL')}
            className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedCrisisNature === 'ALL'
                ? 'bg-red-500 text-white shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {isAr ? 'كافة طبيعة الأزمات' : 'All Crisis Types'}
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
                    ? 'bg-red-500 text-white shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span>{isAr ? cr.nameAr : cr.nameEn}</span>
                {(cr.code === 'SIEGE_MANUFACTURED_FAMINE' ||
                  cr.code === 'FAMINE_FOOD_CRISIS' ||
                  cr.code === 'WAR_CONFLICT') && (
                  <span className="px-1.5 py-0.2 bg-red-950 text-red-300 rounded text-[9px] border border-red-500/40 font-mono">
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
