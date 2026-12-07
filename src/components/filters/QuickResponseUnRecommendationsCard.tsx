import React from 'react';
import { ArrowLeft, ArrowRight, Compass, Flame, ShieldCheck, Video, Zap } from 'lucide-react';

import {
  Language,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../../types';
import {
  UN_AGENCY_ALERTS,
  UN_AGENCY_PROFILES,
} from '../../services/unCrisisIntelligenceService';
import { isRTL, translations } from '../../lib/i18n';
import {
  getLocalizedRecommendedCampaign,
  getLocalizedUnAgencyShort,
  getLocalizedUnAlertHeadline,
  getLocalizedUnCountryHeading,
} from '../../lib/i18n/bundles/bundle3a/unQuickLabels';

interface QuickResponseUnRecommendationsCardProps {
  lang: Language;
  selectedCountry: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  selectedContinent?: ContinentCode | 'ALL';
  onSelectHotspot: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
  onOpenUnBriefModal?: () => void;
}

export const QuickResponseUnRecommendationsCard: React.FC<
  QuickResponseUnRecommendationsCardProps
> = React.memo(({
  lang,
  selectedCountry,
  selectedGeopoliticalRegion,
  onSelectHotspot,
  onOpenUnBriefModal,
}) => {
  const t = translations[lang] || translations.ar;
  const ArrowIcon = isRTL(lang) ? ArrowLeft : ArrowRight;

  const topPriorityAlerts = React.useMemo(() => {
    const alerts = [...UN_AGENCY_ALERTS];
    return alerts
      .sort((a, b) => (b.aiUrgencyWeightBoost || 1) - (a.aiUrgencyWeightBoost || 1))
      .slice(0, 3);
  }, []);

  return (
    <div
      id="quick-response-un-recommendations-card"
      className="mt-3.5 bg-gradient-to-br from-sky-50/80 via-white to-emerald-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950/40 p-4 sm:p-5 rounded-2xl border border-sky-200 hover:border-sky-300 dark:border-blue-500/30 dark:hover:border-blue-400/50 transition-all duration-300 shadow-md dark:shadow-xl relative overflow-hidden space-y-4"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-emerald-400 to-amber-400" />

      {/* Header with Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-stone-200 dark:border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 dark:bg-blue-500/15 dark:border-blue-400/30 flex items-center justify-center dark:text-blue-300 text-lg shadow-xs shrink-0">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                <span>{t.unQuickTitle}</span>
              </h4>
              <span className="bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border dark:border-amber-500/40 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>{t.unQuickPriorityBadge}</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {t.unQuickSubtitle}
            </p>
          </div>
        </div>

        {onOpenUnBriefModal && (
          <button
            id="quick-response-open-radar-btn"
            onClick={onOpenUnBriefModal}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200 dark:bg-blue-900/40 dark:hover:bg-blue-800/60 dark:text-blue-200 dark:hover:text-white text-[11px] font-bold transition border dark:border-blue-400/30 shadow-xs active:scale-95 shrink-0"
          >
            <span>🇺🇳</span>
            <span>{t.unQuickOpenRadarBtn}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Recommended Priority Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topPriorityAlerts.map((alert) => {
          const agencyMeta = UN_AGENCY_PROFILES[alert.agency] || UN_AGENCY_PROFILES.UN_OCHA;
          const isSelected =
            selectedCountry === alert.countryName.split('(')[0].trim() ||
            (selectedCountry === 'ALL' &&
              selectedGeopoliticalRegion !== undefined &&
              selectedGeopoliticalRegion !== 'ALL' &&
              selectedGeopoliticalRegion === alert.geopoliticalRegion);
          const campaignText = getLocalizedRecommendedCampaign(alert.humanitarianCluster, lang);

          return (
            <div
              key={alert.id}
              id={`un-priority-recommendation-${alert.id}`}
              className={`p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between space-y-2.5 ${
                isSelected
                  ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-400/50 dark:bg-blue-950/60 dark:border-emerald-400 shadow-md'
                  : 'bg-white border-stone-200 hover:border-sky-300 dark:bg-slate-950/80 dark:border-slate-800/90 dark:hover:border-blue-500/40 shadow-xs'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 ${agencyMeta.badgeColor}`}
                  >
                    <span>{alert.agencyIcon}</span>
                    <span>{getLocalizedUnAgencyShort(alert, lang)}</span>
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                  </span>

                  <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 px-2 py-0.5 rounded-lg border dark:border-amber-500/30 flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                    <span>+{Math.round(((alert.aiUrgencyWeightBoost || 1) - 1) * 100)}%</span>
                  </span>
                </div>

                <div>
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1 leading-snug">
                    <span className="text-emerald-600 dark:text-emerald-400">📍</span>
                    <span>{getLocalizedUnCountryHeading(alert.countryName, lang)}</span>
                  </h5>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5 leading-relaxed font-normal">
                    {getLocalizedUnAlertHeadline(alert, lang)}
                  </p>
                </div>

                <div className="bg-[#FAF8F4] dark:bg-slate-900/90 p-2 rounded-lg border border-cyan-200 dark:border-cyan-500/20 text-[10px] text-slate-700 dark:text-slate-300 flex items-start gap-1.5">
                  <Video className="w-3 h-3 text-cyan-600 dark:text-cyan-400 shrink-0 mt-0.5" />
                  <div className="leading-tight">
                    <span className="text-slate-500 dark:text-slate-400 block font-semibold">
                      {t.unQuickTargetCampaignLabel}
                    </span>
                    <span className="text-cyan-700 dark:text-cyan-300 font-medium">{campaignText}</span>
                  </div>
                </div>
              </div>

              <button
                id={`apply-un-recommendation-${alert.id}`}
                onClick={() => {
                  onSelectHotspot({
                    continent: alert.continent,
                    region: alert.geopoliticalRegion,
                    country: alert.countryName.split('(')[0].trim(),
                    crisis: alert.crisisNature,
                  });
                }}
                className={`w-full py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition flex items-center justify-center gap-1.5 border active:scale-[0.98] ${
                  isSelected
                    ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-md'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200 dark:bg-slate-900 dark:hover:bg-blue-900/70 dark:text-slate-200 dark:hover:text-white dark:border-slate-700 dark:hover:border-blue-400/50'
                }`}
              >
                <Compass className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-sky-600 dark:text-blue-300'}`} />
                <span>
                  {isSelected ? t.unQuickHotspotActiveBtn : t.unQuickPrioritizeBtn}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
});

QuickResponseUnRecommendationsCard.displayName = 'QuickResponseUnRecommendationsCard';
