import React from 'react';
import { Activity, Check, Clock, Compass, Copy, ExternalLink, Flame, ShieldCheck, Video, Zap } from 'lucide-react';

import { UNAgencyAlert } from '../../types';
import {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  getRecommendedEngagementCampaign,
} from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface AlertCardProps {
  isAr: boolean;
  alert: UNAgencyAlert;
  isCopied: boolean;
  onCopyRef: (refId: string) => void;
  onAdoptAlert: (alert: UNAgencyAlert) => void;
}

export const AlertCard: React.FC<AlertCardProps> = React.memo(({
  isAr,
  alert,
  isCopied,
  onCopyRef,
  onAdoptAlert,
}) => {
  const agencyMeta = UN_AGENCY_PROFILES[alert.agency] || UN_AGENCY_PROFILES.UN_OCHA;
  const clusterMeta = alert.humanitarianCluster
    ? HUMANITARIAN_CLUSTERS_META[alert.humanitarianCluster]
    : null;
  const isFlashAlert = (alert.aiUrgencyWeightBoost || 1) >= 1.4;
  const recommendedCampaign = getRecommendedEngagementCampaign(alert.humanitarianCluster, isAr);

  return (
    <div
      id={`un-alert-card-${alert.id}`}
      className="bg-slate-950/95 border border-slate-800/90 hover:border-emerald-500/60 rounded-2xl p-3.5 sm:p-4 space-y-3 transition duration-200 shadow-xl group relative overflow-hidden"
      data-alert-id={alert.id}
      data-origin-agency={alert.agency}
      data-source-verified="true"
    >
      <div className={`absolute top-0 left-0 right-0 h-0.5 ${isFlashAlert ? 'bg-red-500' : 'bg-emerald-500/40'}`} />

      <div
        id={`un-alert-header-${alert.id}`}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2"
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 ${agencyMeta.badgeColor}`}
            title={isAr ? `المصدر الموثق: ${agencyMeta.nameAr}` : `Verified Source: ${agencyMeta.nameEn}`}
          >
            <span>{alert.agencyIcon}</span>
            <span>{isAr ? alert.agencyNameAr : alert.agencyNameEn}</span>
            <ShieldCheck className="w-3 h-3 text-emerald-400 inline-block ml-0.5" />
          </span>
          <span className="bg-slate-800 text-emerald-300 text-[10px] font-medium px-2 py-0.5 rounded-lg border border-slate-700">
            📍 {alert.countryName}
          </span>
          {clusterMeta && (
            <span
              className={`px-2 py-0.5 rounded-lg text-[10px] font-medium border flex items-center gap-1 ${clusterMeta.badgeColor}`}
            >
              <span>{clusterMeta.icon}</span>
              <span>{isAr ? clusterMeta.nameAr : clusterMeta.nameEn}</span>
            </span>
          )}
          {isFlashAlert && (
            <span className="bg-red-500/20 text-red-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-red-500/40 flex items-center gap-1 animate-pulse">
              <Flame className="w-3 h-3 text-red-400" />
              <span>{isAr ? 'إنذار أحمر عاجل' : 'Flash Alert'}</span>
            </span>
          )}
          {alert.ipcPhase && (
            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-amber-500/40">
              🌾{' '}
              {alert.ipcPhase === 'PHASE_5_CATASTROPHE'
                ? isAr
                  ? 'مجاعة IPC 5'
                  : 'IPC Phase 5 Famine'
                : isAr
                ? 'طوارئ IPC 4'
                : 'IPC Phase 4'}
            </span>
          )}
          {alert.whoGrade && (
            <span className="bg-rose-500/20 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-rose-500/40">
              🏥 {isAr ? 'طوارئ صحية قصوى (Grade 3)' : 'WHO Grade 3 Emergency'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <Clock className="w-3 h-3 text-slate-500 shrink-0" />
          <span>{alert.issuedDate}</span>
          <span className="text-slate-600">|</span>
          <a
            id={`open-ref-link-${alert.id}`}
            href={alert.officialReportUrl || `https://reliefweb.int/updates?search=${encodeURIComponent(alert.unResolutionOrReportRef)}`}
            target="_blank"
            rel="noopener noreferrer"
            title={isAr ? `الانتقال إلى الوثيقة الأممية الرسمية المعتمدة (${alert.unResolutionOrReportRef})` : `Open verified official UN report (${alert.unResolutionOrReportRef})`}
            className="font-mono text-emerald-300 hover:text-emerald-200 flex items-center gap-1 bg-emerald-950/50 hover:bg-emerald-900/80 px-2 py-0.5 rounded-lg border border-emerald-500/40 hover:border-emerald-400 transition active:scale-[0.98] group/link shadow-sm"
          >
            <span>{alert.unResolutionOrReportRef}</span>
            <ExternalLink className="w-2.5 h-2.5 text-emerald-400 group-hover/link:text-emerald-200 shrink-0" />
          </a>
          <button
            id={`copy-ref-btn-${alert.id}`}
            onClick={() => onCopyRef(alert.unResolutionOrReportRef)}
            title={isAr ? 'نسخ المعرف المرجعي للحافظة' : 'Copy reference code to clipboard'}
            className="p-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition active:scale-95"
            aria-label={isAr ? 'نسخ رمز الوثيقة' : 'Copy document code'}
          >
            {isCopied ? (
              <Check className="w-3 h-3 text-emerald-400" />
            ) : (
              <Copy className="w-2.5 h-2.5" />
            )}
          </button>
          <HelpTooltip id={`cqm-un-alert-card-${alert.id}-btn`} helpKey="unRadarAlertCard" accent="emerald" />
        </div>
      </div>

      <div id={`un-alert-body-${alert.id}`} className="space-y-1.5">
        <h5 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition leading-snug">
          {isAr ? alert.headlineAr : alert.headlineEn}
        </h5>
        <p className="text-xs text-slate-300 leading-relaxed font-normal">
          {isAr ? alert.summaryAr : alert.summaryEn}
        </p>
      </div>

      {/* ReliefWeb / HDX Impact Metric Badge */}
      {(alert.impactMetricAr || alert.impactMetricEn) && (
        <div className="bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800/80 flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-[11px] font-semibold text-slate-200">
            {isAr ? 'المؤشر الميداني المعتمد: ' : 'Verified Field Metric: '}
            <span className="text-amber-300 font-normal">
              {isAr ? alert.impactMetricAr : alert.impactMetricEn}
            </span>
          </span>
        </div>
      )}

      {/* Recommended Digital Engagement & Content Campaign */}
      <div className="bg-slate-900/80 px-3 py-2 rounded-xl border border-cyan-500/30 flex items-center gap-2">
        <Video className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span className="text-[11px] font-semibold text-slate-300">
          {isAr ? 'نوع الدعم التفاعلي والتوعوي الموصى به: ' : 'Recommended Creator Engagement: '}
          <span className="text-cyan-300 font-medium">{recommendedCampaign}</span>
        </span>
      </div>

      {/* Quick Apply Filter Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
        <div className="flex items-center gap-1 text-[11px] text-amber-400 font-medium">
          <Zap className="w-3.5 h-3.5" />
          <span>
            {isAr
              ? `مضاعف الأولوية العادلة للذكاء الاصطناعي: +${Math.round(
                  (alert.aiUrgencyWeightBoost - 1) * 100
                )}%`
              : `AI Urgency Priority Boost: +${Math.round(
                  (alert.aiUrgencyWeightBoost - 1) * 100
                )}%`}
          </span>
        </div>

        <button
          id={`adopt-alert-btn-${alert.id}`}
          onClick={() => onAdoptAlert(alert)}
          title={
            isAr
              ? 'تصفية دليل القنوات وفهرستها حسب بؤرة هذا الإنذار المعتمد'
              : 'Filter directory for verified channels covering this hotspot'
          }
          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-[0.98] text-white text-xs font-bold transition-all duration-150 shadow-md flex items-center justify-center gap-1.5 border border-emerald-400/40"
        >
          <Compass className="w-3.5 h-3.5 text-emerald-200" />
          <span>{isAr ? 'عرض القنوات الموثقة لهذه البؤرة في الدليل' : 'View Verified Crisis Channels in Directory'}</span>
        </button>
      </div>
    </div>
  );
});
