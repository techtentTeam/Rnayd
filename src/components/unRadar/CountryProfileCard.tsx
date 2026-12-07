import React, { useMemo } from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';

import { Language, UNCountryEmergencyProfile } from '../../types';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { getLocalizedCountryBriefSummary } from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface CountryProfileCardProps {
  lang?: Language;
  isAr?: boolean;
  profile: UNCountryEmergencyProfile;
}

export const CountryProfileCard: React.FC<CountryProfileCardProps> = React.memo(
  ({ lang, isAr, profile }) => {
    const effectiveLang = resolveUiLang(lang, isAr);
    const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);
    const summaryText = useMemo(
      () => getLocalizedCountryBriefSummary(profile, effectiveLang),
      [profile, effectiveLang]
    );

    return (
      <div
        id={`un-country-profile-${profile.countryName.replace(/\s+/g, '-').toLowerCase()}`}
        className="bg-gradient-to-br from-white via-[#FAF8F4] to-emerald-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-500/40 space-y-3"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-lg">📍</span>
            <div>
              <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {formatI18nTemplate(o.unCountryHeadingTpl, { country: profile.countryName })}
              </h4>
              <span className="text-[10px] text-slate-600 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                <span>{o.unOfficialRefLabel} </span>
                {profile.officialReportUrl ? (
                  <a
                    href={profile.officialReportUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={o.unOpenReportTitle}
                    className="text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 font-medium inline-flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/30 transition group/ref"
                  >
                    <span>{profile.unReportSource}</span>
                    <ExternalLink className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400 group-hover/ref:text-emerald-800 dark:group-hover/ref:text-emerald-300" />
                  </a>
                ) : (
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{profile.unReportSource}</span>
                )}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-rose-200 dark:border-rose-500/30 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>{formatI18nTemplate(o.unEmergencyIdxTpl, { score: profile.unEmergencyScore })}</span>
            </div>
            <HelpTooltip id="cqm-un-radar-country-btn" helpKey="unRadarCountry" lang={effectiveLang} accent="emerald" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-slate-700 dark:text-slate-300">
          {profile.famineAlertLevel && (
            <div className="bg-white dark:bg-slate-900/80 p-2.5 rounded-xl border border-amber-200 dark:border-amber-500/20">
              <span className="text-[10px] text-amber-700 dark:text-amber-400 block font-semibold mb-0.5">
                🌾 {o.unFoodSecLabel}
              </span>
              <span className="text-xs font-medium text-slate-900 dark:text-white">{profile.famineAlertLevel}</span>
            </div>
          )}
          {profile.healthEmergencyStatus && (
            <div className="bg-white dark:bg-slate-900/80 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-semibold mb-0.5">
                🏥 {o.unHealthLabel}
              </span>
              <span className="text-xs font-medium text-slate-900 dark:text-white">{profile.healthEmergencyStatus}</span>
            </div>
          )}
          {profile.displacementCountEstimate && (
            <div className="bg-white dark:bg-slate-900/80 p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/20">
              <span className="text-[10px] text-indigo-700 dark:text-indigo-400 block font-semibold mb-0.5">
                ⛺ {o.unDisplaceLabel}
              </span>
              <span className="text-xs font-medium text-slate-900 dark:text-white">{profile.displacementCountEstimate}</span>
            </div>
          )}
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800 leading-relaxed">
          {summaryText}
        </p>
      </div>
    );
  }
);
