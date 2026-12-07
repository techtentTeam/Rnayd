import React from 'react';
import { Globe, MapPin } from 'lucide-react';
import { GeopoliticalRegionCode, Language } from '../../../types';
import { GEOPOLITICAL_REGIONS } from '../../../lib/geoData';
import { HOTSPOTS_LIST } from './filterConstants';
import { getLocalizedRegionLabel } from '../../../lib/i18n/publisher';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { getLocalizedHotspotTag, getLocalizedHotspotTitle, resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface FilterRegionTabProps {
  isAr: boolean;
  lang?: Language;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  setSelectedGeopoliticalRegion?: (r: GeopoliticalRegionCode | 'ALL') => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  allRegionsLabel: string;
}

export const FilterRegionTab: React.FC<FilterRegionTabProps> = React.memo(({
  isAr,
  lang,
  selectedGeopoliticalRegion = 'ALL',
  setSelectedGeopoliticalRegion,
  selectedRegion,
  setSelectedRegion,
  allRegionsLabel,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* International Geopolitical Regions */}
      <div>
        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{s.flIntlRegionsTitle}</span>
          </span>
          {selectedGeopoliticalRegion !== 'ALL' && setSelectedGeopoliticalRegion && (
            <button
              type="button"
              onClick={() => setSelectedGeopoliticalRegion('ALL')}
              className="text-[10px] text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              {s.flClearBtn}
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
                ? 'bg-[#7030A0] text-white shadow-md'
                : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {s.flAllIntlBtn}
          </button>
          {Object.keys(GEOPOLITICAL_REGIONS).map((key) => {
            const isSelected = selectedGeopoliticalRegion === key;
            const regCode = key as GeopoliticalRegionCode;
            return (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setSelectedGeopoliticalRegion &&
                  setSelectedGeopoliticalRegion(regCode)
                }
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                  isSelected
                    ? 'bg-[#7030A0] text-white shadow-md'
                    : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                {getLocalizedRegionLabel(regCode, resolvedLang)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Local & International Hotspots */}
      <div className="pt-1 border-t border-stone-200 dark:border-slate-800/60">
        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{s.flHotspotsTitle}</span>
          </span>
          {selectedRegion !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedRegion('ALL')}
              className="text-[10px] text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              {s.flClearBtn}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedRegion('ALL')}
            className={`snap-start px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedRegion === 'ALL'
                ? 'bg-[#7030A0] text-white shadow-md'
                : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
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
                    ? 'bg-[#7030A0] text-white shadow-md'
                    : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                {hotspot.icon && <span className="text-xs shrink-0">{hotspot.icon}</span>}
                <span>{getLocalizedHotspotTitle(hotspot.id, resolvedLang)}</span>
                {hotspot.unTag && (
                  <span className="px-1 py-0.2 bg-amber-50 dark:bg-slate-900/90 text-amber-800 dark:text-amber-300 rounded text-[9px] border border-amber-200 dark:border-amber-500/30 font-mono">
                    {getLocalizedHotspotTag(hotspot.unTag, resolvedLang)}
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
