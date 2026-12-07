import React from 'react';
import { Sparkles } from 'lucide-react';

import { ContinentCode, GeopoliticalRegionCode, CrisisNatureType, Language } from '../../types';
import { PROMINENT_HOTSPOTS } from '../../lib/geoData';
import { isRTL, translations } from '../../lib/i18n';
import {
  formatI18nTemplate,
  getLocalizedHotspotTag,
  getLocalizedHotspotTitle,
} from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';

interface ProminentHotspotsBarProps {
  lang: Language;
  selectedContinent: ContinentCode | 'ALL';
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  selectedCountry: string;
  onSelectHotspot: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
  onReset: () => void;
  onOpenUnBriefModal?: () => void;
  publisherCount: number;
  totalPublishersCount: number;
}

export const ProminentHotspotsBar: React.FC<ProminentHotspotsBarProps> = React.memo(({
  lang,
  selectedContinent,
  selectedGeopoliticalRegion,
  selectedCountry,
  onSelectHotspot,
  onReset,
  onOpenUnBriefModal,
  publisherCount,
  totalPublishersCount,
}) => {
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);

  return (
    <div className="pt-2.5 border-t border-stone-200 dark:border-slate-800/60 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
            <span>{t.hotspotsBarTitle}</span>
          </span>

          {onOpenUnBriefModal && (
            <button
              id="un-radar-hotspots-header-btn"
              onClick={onOpenUnBriefModal}
              title={t.hotspotsRadarTooltip}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200 dark:bg-blue-950/80 dark:hover:bg-blue-900 dark:text-blue-300 dark:hover:text-white text-[11px] font-bold transition border dark:border-blue-500/40 shadow-xs active:scale-95 group"
            >
              <span>🇺🇳</span>
              <span>{t.hotspotsRadarBtn}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse group-hover:scale-110 transition" />
            </button>
          )}

          <CognitiveHelpButton
            id="cqm-prominent-hotspots-btn"
            accent="blue"
            isRtl={rtl}
            title={t.cqmHotspotsTitle}
            purpose={t.cqmHotspotsPurpose}
            controls={t.cqmHotspotsControls}
            instructions={t.cqmHotspotsInstructions}
            labels={{
              openTooltip: t.cqmOpenHelpTooltip,
              closeLabel: t.cqmCloseHelp,
              purposeLabel: t.cqmPurposeLabel,
              controlsLabel: t.cqmControlsLabel,
              instructionsLabel: t.cqmInstructionsLabel,
            }}
          />
        </div>

        <span className="text-[10px] text-slate-500 dark:text-slate-400">
          {formatI18nTemplate(t.hotspotsShowingSummary, {
            shown: publisherCount,
            total: totalPublishersCount,
          })}
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {PROMINENT_HOTSPOTS.map((hotspot, idx) => {
          const isMatch =
            selectedContinent === hotspot.continent &&
            selectedGeopoliticalRegion === hotspot.region &&
            (selectedCountry === hotspot.country || selectedCountry === 'ALL');

          const active = isMatch && selectedCountry === hotspot.country;

          return (
            <button
              key={idx}
              onClick={() => {
                if (active) {
                  onReset();
                } else {
                  onSelectHotspot({
                    continent: hotspot.continent,
                    region: hotspot.region,
                    country: hotspot.country,
                    crisis: hotspot.crisis,
                  });
                }
              }}
              className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-xl text-[11px] font-medium transition border ${
                active
                  ? 'bg-emerald-600 text-white border-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-400 font-bold shadow-sm'
                  : 'bg-white hover:bg-stone-50 text-slate-700 hover:text-slate-900 border-stone-200 hover:border-stone-300 dark:bg-slate-950/80 dark:hover:bg-slate-800 dark:text-slate-300 dark:hover:text-white dark:border-slate-800 dark:hover:border-slate-700'
              }`}
            >
              <span>{hotspot.icon}</span>
              <span>{getLocalizedHotspotTitle(hotspot.country, lang)}</span>
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded border ${
                  active
                    ? 'bg-emerald-700/40 text-white border-emerald-400/50 dark:bg-slate-900/80 dark:text-emerald-200 dark:border-emerald-700/50'
                    : 'bg-stone-100 text-slate-600 border-stone-200 dark:bg-slate-900/80 dark:text-slate-400 dark:border-slate-700/50'
                }`}
              >
                {getLocalizedHotspotTag(hotspot.unTag, lang)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
});

ProminentHotspotsBar.displayName = 'ProminentHotspotsBar';
