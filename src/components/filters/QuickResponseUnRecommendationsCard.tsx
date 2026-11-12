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
  HUMANITARIAN_CLUSTERS_META,
  getRecommendedEngagementCampaign,
} from '../../services/unCrisisIntelligenceService';
import { formatLocalizedCountry } from '../../lib/publisherCardTranslationGateway';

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
> = ({
  lang,
  selectedCountry,
  selectedGeopoliticalRegion,
  onSelectHotspot,
  onOpenUnBriefModal,
}) => {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  // Filter top 3 highest priority emergency alerts
  const topPriorityAlerts = React.useMemo(() => {
    const alerts = [...UN_AGENCY_ALERTS];
    return alerts
      .sort((a, b) => (b.aiUrgencyWeightBoost || 1) - (a.aiUrgencyWeightBoost || 1))
      .slice(0, 3);
  }, []);

  return (
    <div
      id="quick-response-un-recommendations-card"
      className="mt-3.5 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950/40 p-4 sm:p-5 rounded-2xl border border-blue-500/30 hover:border-blue-400/50 transition-all duration-300 shadow-xl relative overflow-hidden space-y-4"
    >
      {/* Top Ambient Glow Line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-400" />

      {/* Header with Badges */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-400/30 flex items-center justify-center text-blue-300 text-lg shadow-[0_0_12px_rgba(59,130,246,0.2)] shrink-0">
            ⚡
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-extrabold text-white tracking-tight flex items-center gap-1.5">
                <span>{isAr ? 'حاوية الاستجابة السريعة والتوصيات الأممية لصناع المحتوى' : 'UN Rapid Response & Creator Prioritization Matrix'}</span>
              </h4>
              <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" />
                <span>{isAr ? 'أولوية دعم قصوى' : 'Highest Support Priority'}</span>
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {isAr
                ? 'توجيه الدعم الرقمي التفاعلي (مشاهدات، ساعات تفاعل، تزكية) لصناع المحتوى الميداني في بؤر الطوارئ المعتمدة أممياً.'
                : 'Directing creator engagement and audience support toward field initiatives in UN-certified crisis hotspots.'}
            </p>
          </div>
        </div>

        {onOpenUnBriefModal && (
          <button
            id="quick-response-open-radar-btn"
            onClick={onOpenUnBriefModal}
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900/40 hover:bg-blue-800/60 text-blue-200 hover:text-white text-[11px] font-bold transition border border-blue-400/30 shadow-sm active:scale-95 shrink-0"
          >
            <span>🇺🇳</span>
            <span>{isAr ? 'فتح الرادار الشامل' : 'Full Intelligence Radar'}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Recommended Priority Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topPriorityAlerts.map((alert) => {
          const agencyMeta = UN_AGENCY_PROFILES[alert.agency] || UN_AGENCY_PROFILES.UN_OCHA;
          const clusterMeta = alert.humanitarianCluster
            ? HUMANITARIAN_CLUSTERS_META[alert.humanitarianCluster]
            : null;
          const isSelected =
            selectedCountry === alert.countryName.split('(')[0].trim() ||
            (selectedCountry === 'ALL' &&
              selectedGeopoliticalRegion !== undefined &&
              selectedGeopoliticalRegion !== 'ALL' &&
              selectedGeopoliticalRegion === alert.geopoliticalRegion);
          const campaignText = getRecommendedEngagementCampaign(alert.humanitarianCluster, isAr);

          return (
            <div
              key={alert.id}
              id={`un-priority-recommendation-${alert.id}`}
              className={`p-3.5 rounded-xl border transition-all duration-200 flex flex-col justify-between space-y-2.5 ${
                isSelected
                  ? 'bg-blue-950/60 border-emerald-400 ring-1 ring-emerald-400/50 shadow-lg'
                  : 'bg-slate-950/80 border-slate-800/90 hover:border-blue-500/40'
              }`}
            >
              <div className="space-y-2">
                {/* Agency & Crisis Nature Tag */}
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[9px] font-bold border flex items-center gap-1 ${agencyMeta.badgeColor}`}
                  >
                    <span>{alert.agencyIcon}</span>
                    <span>{isAr ? alert.agencyNameAr.split('(')[0] : alert.agencyNameEn.split('(')[0]}</span>
                    <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                  </span>

                  <span className="text-[10px] font-bold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded-lg border border-amber-500/30 flex items-center gap-1">
                    <Zap className="w-2.5 h-2.5 text-amber-400" />
                    <span>+{Math.round(((alert.aiUrgencyWeightBoost || 1) - 1) * 100)}%</span>
                  </span>
                </div>

                {/* Country and Headline */}
                <div>
                  <h5 className="text-xs font-bold text-white flex items-center gap-1 leading-snug">
                    <span className="text-emerald-400">📍</span>
                    <span>{formatLocalizedCountry(alert.countryName, lang)}</span>
                  </h5>
                  <p className="text-[11px] text-slate-300 line-clamp-2 mt-0.5 leading-relaxed font-normal">
                    {isAr ? alert.headlineAr : alert.headlineEn}
                  </p>
                </div>

                {/* Engagement Campaign Recommendation Pill */}
                <div className="bg-slate-900/90 p-2 rounded-lg border border-cyan-500/20 text-[10px] text-slate-300 flex items-start gap-1.5">
                  <Video className="w-3 h-3 text-cyan-400 shrink-0 mt-0.5" />
                  <div className="leading-tight">
                    <span className="text-slate-400 block font-semibold">
                      {isAr ? 'مسار الدعم التفاعلي المستهدف:' : 'Target Creator Campaign:'}
                    </span>
                    <span className="text-cyan-300 font-medium">{campaignText}</span>
                  </div>
                </div>
              </div>

              {/* Action Button: Prioritize In Directory */}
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
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-md'
                    : 'bg-slate-900 hover:bg-blue-900/70 text-slate-200 hover:text-white border-slate-700 hover:border-blue-400/50'
                }`}
              >
                <Compass className="w-3 h-3 text-blue-300" />
                <span>
                  {isSelected
                    ? isAr
                      ? 'البؤرة محددة حالياً بالدليل'
                      : 'Hotspot Active'
                    : isAr
                    ? 'توجيه الدعم لقنوات هذه البؤرة'
                    : 'Prioritize Hotspot Channels'}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
