import React from 'react';
import { Globe, MapPin } from 'lucide-react';
import { GeopoliticalRegionCode } from '../../../types';
import { GEOPOLITICAL_REGIONS } from '../../../lib/geoData';
import { HOTSPOTS_LIST } from './filterConstants';

interface FilterRegionTabProps {
  isAr: boolean;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  setSelectedGeopoliticalRegion?: (r: GeopoliticalRegionCode | 'ALL') => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  allRegionsLabel: string;
}

export const FilterRegionTab: React.FC<FilterRegionTabProps> = React.memo(({
  isAr,
  selectedGeopoliticalRegion = 'ALL',
  setSelectedGeopoliticalRegion,
  selectedRegion,
  setSelectedRegion,
  allRegionsLabel,
}) => {
  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* International Geopolitical Regions from geoData.ts */}
      <div>
        <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isAr
                ? 'الأقاليم الجيوسياسية الدولية (UN Geopolitical Scope)'
                : 'International Geopolitical Regions'}
            </span>
          </span>
          {selectedGeopoliticalRegion !== 'ALL' && setSelectedGeopoliticalRegion && (
            <button
              type="button"
              onClick={() => setSelectedGeopoliticalRegion('ALL')}
              className="text-[10px] text-emerald-400 hover:underline cursor-pointer"
            >
              {isAr ? 'إلغاء التحديد' : 'Clear'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => {
              if (setSelectedGeopoliticalRegion) setSelectedGeopoliticalRegion('ALL');
            }}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedGeopoliticalRegion === 'ALL'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {isAr ? 'كافة الأقاليم الدولية' : 'All International'}
          </button>
          {Object.entries(GEOPOLITICAL_REGIONS).map(([key, reg]) => {
            const isSelected = selectedGeopoliticalRegion === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setSelectedGeopoliticalRegion &&
                  setSelectedGeopoliticalRegion(key as GeopoliticalRegionCode)
                }
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                  isSelected
                    ? 'bg-emerald-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {isAr ? reg.nameAr : reg.nameEn}
              </button>
            );
          })}
        </div>
      </div>

      {/* Local & International Hotspots */}
      <div className="pt-1 border-t border-slate-800/60">
        <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-teal-400" />
            <span>
              {isAr ? 'المحافظات والبؤر الميدانية الساخنة' : 'Hotspots & Field Governorates'}
            </span>
          </span>
          {selectedRegion !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedRegion('ALL')}
              className="text-[10px] text-teal-400 hover:underline cursor-pointer"
            >
              {isAr ? 'إلغاء التحديد' : 'Clear'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedRegion('ALL')}
            className={`snap-start px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedRegion === 'ALL'
                ? 'bg-teal-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {allRegionsLabel}
          </button>
          {HOTSPOTS_LIST.map((hotspot) => {
            const isSelected = selectedRegion === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => setSelectedRegion(hotspot.id)}
                className={`snap-start px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {hotspot.icon && <span className="text-xs shrink-0">{hotspot.icon}</span>}
                <span>{isAr ? hotspot.nameAr : hotspot.nameEn}</span>
                {hotspot.unTag && (
                  <span className="px-1 py-0.2 bg-slate-900/90 text-amber-300 rounded text-[9px] border border-amber-500/30 font-mono">
                    {hotspot.unTag}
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

FilterRegionTab.displayName = 'FilterRegionTab';
