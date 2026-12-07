import React, { useMemo } from 'react';
import { Activity, Check, Clock, Compass, Copy, ExternalLink, Flame, ShieldCheck, Video, Zap } from 'lucide-react';

import { Language, UNAgencyAlert } from '../../types';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedHumanitarianClusterMeta,
  getLocalizedUnAgencyMeta,
} from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  getRecommendedEngagementCampaign,
  getLocalizedUnAlertText,
} from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface AlertCardProps {
  lang?: Language;
  isAr?: boolean;
  alert: UNAgencyAlert;
  isCopied: boolean;
  onCopyRef: (refId: string) => void;
  onAdoptAlert: (alert: UNAgencyAlert) => void;
}

export const AlertCard: React.FC<AlertCardProps> = React.memo(
  ({ lang, isAr, alert, isCopied, onCopyRef, onAdoptAlert }) => {
    const effectiveLang = resolveUiLang(lang, isAr);
    const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);
    const agencyStyle = UN_AGENCY_PROFILES[alert.agency] || UN_AGENCY_PROFILES.UN_OCHA;
    const localizedAgency = useMemo(
      () => getLocalizedUnAgencyMeta(alert.agency, effectiveLang),
      [alert.agency, effectiveLang]
    );
    const clusterStyle = alert.humanitarianCluster
      ? HUMANITARIAN_CLUSTERS_META[alert.humanitarianCluster]
      : null;
    const localizedCluster = useMemo(
      () =>
        alert.humanitarianCluster
          ? getLocalizedHumanitarianClusterMeta(alert.humanitarianCluster, effectiveLang)
          : null,
      [alert.humanitarianCluster, effectiveLang]
    );
    const alertText = useMemo(
      () => getLocalizedUnAlertText(alert, effectiveLang),
      [alert, effectiveLang]
    );
    const isFlashAlert = (alert.aiUrgencyWeightBoost || 1) >= 1.4;
    const recommendedCampaign = useMemo(
      () => getRecommendedEngagementCampaign(alert.humanitarianCluster, effectiveLang),
      [alert.humanitarianCluster, effectiveLang]
    );

    return (
      <div
        id={`un-alert-card-${alert.id}`}
        className="bg-white dark:bg-slate-950/95 border border-stone-200 dark:border-slate-800/90 hover:border-emerald-400 dark:hover:border-emerald-500/60 rounded-2xl p-3.5 sm:p-4 space-y-3 transition duration-200 shadow-lg shadow-stone-900/5 dark:shadow-xl group relative overflow-hidden"
        data-alert-id={alert.id}
        data-origin-agency={alert.agency}
        data-source-verified="true"
      >
        <div className={`absolute top-0 inset-x-0 h-0.5 ${isFlashAlert ? 'bg-red-500' : 'bg-emerald-500/50 dark:bg-emerald-500/40'}`} />

        <div
          id={`un-alert-header-${alert.id}`}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 ${agencyStyle.badgeColor}`}
              title={formatI18nTemplate(o.unAlertVerifiedTitleTpl, { agency: localizedAgency.name })}
            >
              <span>{alert.agencyIcon}</span>
              <span>{localizedAgency.name}</span>
              <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 inline-block ms-0.5" />
            </span>
            <span className="bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 text-[10px] font-medium px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-slate-700">
              📍 {alert.countryName}
            </span>
            {clusterStyle && localizedCluster && (
              <span
                className={`px-2 py-0.5 rounded-lg text-[10px] font-medium border flex items-center gap-1 ${clusterStyle.badgeColor}`}
              >
                <span>{clusterStyle.icon}</span>
                <span>{localizedCluster.name}</span>
              </span>
            )}
            {isFlashAlert && (
              <span className="bg-red-50 dark:bg-red-500/20 text-red-700 dark:text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-red-200 dark:border-red-500/40 flex items-center gap-1 animate-pulse">
                <Flame className="w-3 h-3 text-red-600 dark:text-red-400" />
                <span>{o.unFlashAlert}</span>
              </span>
            )}
            {alert.ipcPhase && (
              <span className="bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-amber-200 dark:border-amber-500/40">
                🌾 {alert.ipcPhase === 'PHASE_5_CATASTROPHE' ? o.unIpc5 : o.unIpc4}
              </span>
            )}
            {alert.whoGrade && (
              <span className="bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-rose-200 dark:border-rose-500/40">
                🏥 {o.unWhoGrade3}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-slate-600 dark:text-slate-400">
            <Clock className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
            <span>{alert.issuedDate}</span>
            <span className="text-slate-400 dark:text-slate-600">|</span>
            <a
              id={`open-ref-link-${alert.id}`}
              href={alert.officialReportUrl || `https://reliefweb.int/updates?search=${encodeURIComponent(alert.unResolutionOrReportRef)}`}
              target="_blank"
              rel="noopener noreferrer"
              title={formatI18nTemplate(o.unOpenRefTitleTpl, { ref: alert.unResolutionOrReportRef })}
              className="font-mono text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200 flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/80 px-2 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-500/40 hover:border-emerald-400 transition active:scale-[0.98] group/link shadow-sm"
            >
              <span>{alert.unResolutionOrReportRef}</span>
              <ExternalLink className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 group-hover/link:text-emerald-800 dark:group-hover/link:text-emerald-200 shrink-0" />
            </a>
            <button
              id={`copy-ref-btn-${alert.id}`}
              type="button"
              onClick={() => onCopyRef(alert.unResolutionOrReportRef)}
              title={o.unCopyRefTitle}
              className="p-1 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition active:scale-95 cursor-pointer"
              aria-label={o.unCopyRefAria}
            >
              {isCopied ? (
                <Check className="w-3 h-3 text-slate-950" />
              ) : (
                <Copy className="w-2.5 h-2.5 text-slate-950" />
              )}
            </button>
            <HelpTooltip id={`cqm-un-alert-card-${alert.id}-btn`} helpKey="unRadarAlertCard" lang={effectiveLang} accent="emerald" />
          </div>
        </div>

        <div id={`un-alert-body-${alert.id}`} className="space-y-1.5">
          <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition leading-snug">
            {alertText.headline}
          </h5>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">{alertText.summary}</p>
        </div>

        {alertText.impactMetric && (
          <div className="bg-[#FAF8F4] dark:bg-slate-900/90 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-slate-800/80 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
              {o.unFieldMetricLabel}{' '}
              <span className="text-amber-700 dark:text-amber-300 font-normal">{alertText.impactMetric}</span>
            </span>
          </div>
        )}

        <div className="bg-cyan-50/70 dark:bg-slate-900/80 px-3 py-2 rounded-xl border border-cyan-200 dark:border-cyan-500/30 flex items-center gap-2">
          <Video className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
            {o.unRecEngageLabel}{' '}
            <span className="text-cyan-700 dark:text-cyan-300 font-medium">{recommendedCampaign}</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-stone-200 dark:border-slate-800/60">
          <div className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
            <Zap className="w-3.5 h-3.5" />
            <span>
              {formatI18nTemplate(o.unUrgencyBoostTpl, {
                pct: Math.round((alert.aiUrgencyWeightBoost - 1) * 100),
              })}
            </span>
          </div>

          <button
            id={`adopt-alert-btn-${alert.id}`}
            type="button"
            onClick={() => onAdoptAlert(alert)}
            title={o.unViewChannelsTitle}
            className="px-3.5 py-1.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] active:scale-[0.98] text-white text-xs font-bold transition-all duration-150 shadow-md flex items-center justify-center gap-1.5 border border-[#8A44BE]/40 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5 text-white" />
            <span>{o.unViewChannelsBtn}</span>
          </button>
        </div>
      </div>
    );
  }
);
