import React from 'react';
import { Sparkles } from 'lucide-react';

import { ContinentCode, GeopoliticalRegionCode, CrisisNatureType, Language } from '../../types';
import { PROMINENT_HOTSPOTS } from '../../lib/geoData';
import { isRTL, translations } from '../../lib/i18n';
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

export const ProminentHotspotsBar: React.FC<ProminentHotspotsBarProps> = ({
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
  const isAr = lang === 'ar';
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);

  return (
    <div className="pt-2.5 border-t border-slate-800/60 space-y-2">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'بؤر إنسانية عاجلة معتمدة أممياً:' : 'Urgent UN Hotspots:'}</span>
          </span>

          {onOpenUnBriefModal && (
            <button
              id="un-radar-hotspots-header-btn"
              onClick={onOpenUnBriefModal}
              title={isAr ? 'فتح رادار القرارات والتقارير الإنسانية للأمم المتحدة' : 'Open UN Humanitarian Intelligence Radar'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-950/80 hover:bg-blue-900 text-blue-300 hover:text-white text-[11px] font-bold transition border border-blue-500/40 shadow-sm active:scale-95 group"
            >
              <span>🇺🇳</span>
              <span>{isAr ? 'رادار القرارات الأممية' : 'UN Agency Radar'}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse group-hover:scale-110 transition" />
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

        <span className="text-[10px] text-slate-400">
          {isAr
            ? `عرض ${publisherCount} من أصل ${totalPublishersCount} ناشر ومبادرة`
            : `Showing ${publisherCount} of ${totalPublishersCount} initiatives`}
        </span>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {PROMINENT_HOTSPOTS.map((hotspot, idx) => {
          const isMatch =
            selectedContinent === hotspot.continent &&
            selectedGeopoliticalRegion === hotspot.region &&
            (selectedCountry === hotspot.country || selectedCountry === 'ALL');

          return (
            <button
              key={idx}
              onClick={() => {
                if (isMatch && selectedCountry === hotspot.country) {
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
                isMatch && selectedCountry === hotspot.country
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
              }`}
            >
              <span>{hotspot.icon}</span>
              <span>{isAr ? hotspot.titleAr : hotspot.titleEn}</span>
              <span className="text-[9px] bg-slate-900/80 px-1.5 py-0.5 rounded text-slate-400 border border-slate-700/50">
                {hotspot.unTag}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
