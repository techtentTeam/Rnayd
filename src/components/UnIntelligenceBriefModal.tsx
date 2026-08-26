import React, { useMemo } from 'react';
import {
  X,
  Globe,
  AlertTriangle,
  Flame,
  Activity,
  Users,
  ShieldAlert,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  FileText,
  Building2,
  Clock,
  Zap,
} from 'lucide-react';
import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  Language,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../types';
import { UN_AGENCY_PROFILES } from '../services/unCrisisIntelligenceService';

interface UnIntelligenceBriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  alerts: UNAgencyAlert[];
  countryProfile: UNCountryEmergencyProfile | null;
  selectedCountry: string;
  onApplyHotspotFilter: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
}

export const UnIntelligenceBriefModal: React.FC<UnIntelligenceBriefModalProps> = ({
  isOpen,
  onClose,
  lang,
  alerts,
  countryProfile,
  selectedCountry,
  onApplyHotspotFilter,
}) => {
  const isAr = lang === 'ar';

  if (!isOpen) return null;

  return (
    <div
      id="un-intelligence-brief-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="un-intelligence-brief-modal-card"
        className="bg-slate-900 border border-emerald-500/30 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden relative"
      >
        {/* Top Ambient Highlight */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-blue-500 via-emerald-400 to-amber-500" />

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              🇺🇳
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">
                  {isAr
                    ? 'رادار القرارات والتقارير الإنسانية للأمم المتحدة والمنظمات الدولية'
                    : 'UN & Global Humanitarian Agencies Intelligence Radar'}
                </h3>
                <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-blue-500/40 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  <span>{isAr ? 'مدعوم بذكاء المسح الإنساني' : 'AI Grounded'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isAr
                  ? 'رصد متكامل لقرارات وتقارير منظمة الصحة العالمية (WHO)، الفاو (FAO IPC)، الـ OCHA، ومفوضية اللاجئين'
                  : 'Synthesized intelligence from WHO, FAO IPC Famine alerts, UN OCHA appeals, and UNHCR'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-700/60"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Active Partner Agencies Bar */}
          <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2">
            <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'الهيئات والمؤسسات المرجعية المعتمدة في الفرز:' : 'Authoritative Reference Frameworks:'}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(UN_AGENCY_PROFILES).map(([key, profile]) => (
                <div
                  key={key}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium border ${profile.badgeColor}`}
                >
                  <span>{profile.icon}</span>
                  <span>{isAr ? profile.nameAr : profile.nameEn}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Country Profile Highlight (If any) */}
          {countryProfile && (
            <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📍</span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-300">
                      {isAr
                        ? `الملف الإنساني الأممي: ${countryProfile.countryName}`
                        : `UN Humanitarian Profile: ${countryProfile.countryName}`}
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      {isAr ? 'المرجع الرسمي: ' : 'Official Reference: '}
                      <span className="text-slate-300 font-medium">{countryProfile.unReportSource}</span>
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="bg-rose-500/20 text-rose-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-rose-500/30 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    <span>{isAr ? `مؤشر الطوارئ: ${countryProfile.unEmergencyScore}%` : `Emergency Index: ${countryProfile.unEmergencyScore}%`}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-slate-300">
                {countryProfile.famineAlertLevel && (
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-amber-500/20">
                    <span className="text-[10px] text-amber-400 block font-semibold mb-0.5">
                      🌾 {isAr ? 'مؤشر الأمن الغذائي (FAO/IPC):' : 'Food Security / IPC:'}
                    </span>
                    <span className="text-xs font-medium text-white">{countryProfile.famineAlertLevel}</span>
                  </div>
                )}
                {countryProfile.healthEmergencyStatus && (
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-emerald-500/20">
                    <span className="text-[10px] text-emerald-400 block font-semibold mb-0.5">
                      🏥 {isAr ? 'الوضع الصحي (WHO):' : 'Health Situation (WHO):'}
                    </span>
                    <span className="text-xs font-medium text-white">{countryProfile.healthEmergencyStatus}</span>
                  </div>
                )}
                {countryProfile.displacementCountEstimate && (
                  <div className="bg-slate-900/80 p-2.5 rounded-xl border border-indigo-500/20">
                    <span className="text-[10px] text-indigo-400 block font-semibold mb-0.5">
                      ⛺ {isAr ? 'تقديرات النزوح (UNHCR):' : 'Displacement (UNHCR):'}
                    </span>
                    <span className="text-xs font-medium text-white">{countryProfile.displacementCountEstimate}</span>
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 leading-relaxed">
                {isAr ? countryProfile.latestBriefSummaryAr : countryProfile.latestBriefSummaryEn}
              </p>
            </div>
          )}

          {/* Active UN Emergency Alerts Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-sky-400" />
                <span>
                  {isAr
                    ? `النشرات والإنذارات الإنسانية العاجلة (${alerts.length} إنذار نشط):`
                    : `Active Humanitarian Bulletins & Alerts (${alerts.length} Alerts):`}
                </span>
              </h4>
            </div>

            <div className="space-y-3">
              {alerts.map((alert) => {
                const agencyMeta = UN_AGENCY_PROFILES[alert.agency] || UN_AGENCY_PROFILES.UN_OCHA;
                return (
                  <div
                    key={alert.id}
                    className="bg-slate-950/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 space-y-3 transition shadow-lg group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border flex items-center gap-1 ${agencyMeta.badgeColor}`}>
                          <span>{alert.agencyIcon}</span>
                          <span>{isAr ? alert.agencyNameAr : alert.agencyNameEn}</span>
                        </span>
                        <span className="bg-slate-800 text-emerald-300 text-[10px] font-medium px-2 py-0.5 rounded-lg border border-slate-700">
                          📍 {alert.countryName}
                        </span>
                        {alert.ipcPhase && (
                          <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-amber-500/40">
                            🌾 {alert.ipcPhase === 'PHASE_5_CATASTROPHE' ? (isAr ? 'مجاعة IPC 5' : 'IPC Phase 5 Famine') : (isAr ? 'طوارئ IPC 4' : 'IPC Phase 4')}
                          </span>
                        )}
                        {alert.whoGrade && (
                          <span className="bg-rose-500/20 text-rose-300 text-[10px] font-bold px-2 py-0.5 rounded-lg border border-rose-500/40">
                            🏥 {isAr ? 'طوارئ صحية قصوى (Grade 3)' : 'WHO Grade 3 Emergency'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{alert.issuedDate}</span>
                        <span className="text-slate-600">|</span>
                        <span className="font-mono text-slate-400">{alert.unResolutionOrReportRef}</span>
                      </div>
                    </div>

                    <div>
                      <h5 className="text-xs sm:text-sm font-bold text-white group-hover:text-emerald-300 transition mb-1">
                        {isAr ? alert.headlineAr : alert.headlineEn}
                      </h5>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {isAr ? alert.summaryAr : alert.summaryEn}
                      </p>
                    </div>

                    {/* Quick Apply Filter Button for this Alert */}
                    <div className="flex items-center justify-between pt-1 border-t border-slate-800/60">
                      <div className="flex items-center gap-1 text-[11px] text-amber-400 font-medium">
                        <Zap className="w-3.5 h-3.5" />
                        <span>
                          {isAr
                            ? `مضاعف الأولوية العادلة للذكاء الاصطناعي: +${Math.round((alert.aiUrgencyWeightBoost - 1) * 100)}%`
                            : `AI Urgency Priority Boost: +${Math.round((alert.aiUrgencyWeightBoost - 1) * 100)}%`}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          onApplyHotspotFilter({
                            continent: alert.continent,
                            region: alert.geopoliticalRegion,
                            country: alert.countryName.split('(')[0].trim(),
                            crisis: alert.crisisNature,
                          });
                          onClose();
                          // Smooth scroll to opportunities marketplace if available
                          const marketEl = document.getElementById('marketplace-opportunities-section') || document.getElementById('global-geographic-filter-container');
                          if (marketEl) {
                            marketEl.scrollIntoView({ behavior: 'smooth' });
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-md flex items-center gap-1.5 border border-emerald-400/40"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                        <span>{isAr ? 'تبني هذه التوصية وسوق الحمولات فوراً' : 'Adopt Recommendation & View Loads'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
          <div className="text-[11px] text-slate-400 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isAr ? 'نظام العدالة الرقمية لمنصة نور الأماني' : 'Noor Al-Amani Fair Intelligence Matrix'}</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition border border-slate-700"
          >
            {isAr ? 'إغلاق الرادار' : 'Close Radar'}
          </button>
        </div>
      </div>
    </div>
  );
};
