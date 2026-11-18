import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';

import { UNCountryEmergencyProfile } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';

interface CountryProfileCardProps {
  isAr: boolean;
  profile: UNCountryEmergencyProfile;
}

export const CountryProfileCard: React.FC<CountryProfileCardProps> = React.memo(({ isAr, profile }) => (
  <div
    id={`un-country-profile-${profile.countryName.replace(/\s+/g, '-').toLowerCase()}`}
    className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-3"
  >
    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
      <div className="flex items-center gap-2">
        <span className="text-lg">📍</span>
        <div>
          <h4 className="text-sm font-bold text-emerald-300">
            {isAr
              ? `الملف الإنساني الأممي: ${profile.countryName}`
              : `UN Humanitarian Profile: ${profile.countryName}`}
          </h4>
          <span className="text-[10px] text-slate-400 flex items-center gap-1.5 flex-wrap">
            <span>{isAr ? 'المرجع الرسمي: ' : 'Official Reference: '}</span>
            {profile.officialReportUrl ? (
              <a
                href={profile.officialReportUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={isAr ? 'الانتقال إلى تقرير الملف الإنساني الرسمي' : 'Open official humanitarian situation report'}
                className="text-emerald-400 hover:text-emerald-300 font-medium inline-flex items-center gap-1 bg-emerald-950/40 hover:bg-emerald-900/60 px-1.5 py-0.5 rounded border border-emerald-500/30 transition group/ref"
              >
                <span>{profile.unReportSource}</span>
                <ExternalLink className="w-2.5 h-2.5 text-emerald-400 group-hover/ref:text-emerald-300" />
              </a>
            ) : (
              <span className="text-slate-300 font-medium">{profile.unReportSource}</span>
            )}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="bg-rose-500/20 text-rose-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-rose-500/30 flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          <span>
            {isAr
              ? `مؤشر الطوارئ: ${profile.unEmergencyScore}%`
              : `Emergency Index: ${profile.unEmergencyScore}%`}
          </span>
        </div>
        <HelpTooltip id="cqm-un-radar-country-btn" helpKey="unRadarCountry" accent="emerald" />
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-slate-300">
      {profile.famineAlertLevel && (
        <div className="bg-slate-900/80 p-2.5 rounded-xl border border-amber-500/20">
          <span className="text-[10px] text-amber-400 block font-semibold mb-0.5">
            🌾 {isAr ? 'مؤشر الأمن الغذائي (FAO/IPC):' : 'Food Security / IPC:'}
          </span>
          <span className="text-xs font-medium text-white">{profile.famineAlertLevel}</span>
        </div>
      )}
      {profile.healthEmergencyStatus && (
        <div className="bg-slate-900/80 p-2.5 rounded-xl border border-emerald-500/20">
          <span className="text-[10px] text-emerald-400 block font-semibold mb-0.5">
            🏥 {isAr ? 'الوضع الصحي (WHO):' : 'Health Situation (WHO):'}
          </span>
          <span className="text-xs font-medium text-white">{profile.healthEmergencyStatus}</span>
        </div>
      )}
      {profile.displacementCountEstimate && (
        <div className="bg-slate-900/80 p-2.5 rounded-xl border border-indigo-500/20">
          <span className="text-[10px] text-indigo-400 block font-semibold mb-0.5">
            ⛺ {isAr ? 'تقديرات النزوح (UNHCR):' : 'Displacement (UNHCR):'}
          </span>
          <span className="text-xs font-medium text-white">{profile.displacementCountEstimate}</span>
        </div>
      )}
    </div>

    <p className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 leading-relaxed">
      {isAr ? profile.latestBriefSummaryAr : profile.latestBriefSummaryEn}
    </p>
  </div>
));
