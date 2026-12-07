import React, { useMemo } from 'react';
import { Building2, CheckCircle2 } from 'lucide-react';

import { Language, UNAgencyCode } from '../../types';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedUnAgencyMeta,
} from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { UN_AGENCY_PROFILES } from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface AgencyFilterBarProps {
  lang?: Language;
  isAr?: boolean;
  totalAlerts: number;
  selectedAgency: UNAgencyCode | 'ALL';
  agencyCounts: Record<string, number>;
  onSelectAgency: (agency: UNAgencyCode | 'ALL') => void;
}

export const AgencyFilterBar: React.FC<AgencyFilterBarProps> = React.memo(
  ({ lang, isAr, totalAlerts, selectedAgency, agencyCounts, onSelectAgency }) => {
    const effectiveLang = resolveUiLang(lang, isAr);
    const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);

    return (
      <div
        id="authoritative-agencies-filter-section"
        className="bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800 space-y-2.5 shadow-inner"
      >
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
            <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{o.unAgenciesHeading}</span>
            <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2 py-0.2 rounded-full border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
              <span>{o.unOriginsVerified}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {selectedAgency !== 'ALL' && (
              <button
                id="un-radar-clear-agency-filter-btn"
                type="button"
                onClick={() => onSelectAgency('ALL')}
                className="text-[10px] text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 underline font-medium cursor-pointer"
              >
                {o.unClearAgency}
              </button>
            )}
            <HelpTooltip id="cqm-un-radar-agencies-btn" helpKey="unRadarAgencies" lang={effectiveLang} accent="emerald" />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            id="un-agency-filter-all"
            type="button"
            onClick={() => onSelectAgency('ALL')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
              selectedAgency === 'ALL'
                ? 'bg-blue-50 dark:bg-blue-600/30 text-blue-700 dark:text-blue-200 border-blue-300 dark:border-blue-400/60 shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            <span>🌐</span>
            <span>{formatI18nTemplate(o.unAllAgenciesTpl, { count: totalAlerts })}</span>
          </button>

          {Object.entries(UN_AGENCY_PROFILES).map(([key, profile]) => {
            const code = key as UNAgencyCode;
            const isSelected = selectedAgency === key;
            const count = agencyCounts[key] || 0;
            const meta = getLocalizedUnAgencyMeta(code, effectiveLang);
            return (
              <button
                key={key}
                id={`un-agency-filter-${key.toLowerCase()}`}
                type="button"
                onClick={() => onSelectAgency(isSelected ? 'ALL' : code)}
                title={`${meta.name} — ${meta.desc}`}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-emerald-500 dark:ring-emerald-400 border-emerald-500 dark:border-emerald-400 ' + profile.badgeColor
                    : profile.badgeColor + ' hover:opacity-90'
                }`}
              >
                <span>{profile.icon}</span>
                <span>{meta.name}</span>
                <span className="bg-white/90 dark:bg-slate-950/80 text-slate-800 dark:text-slate-200 px-1.5 py-0.2 rounded-full text-[9px] font-bold border border-stone-300/80 dark:border-slate-700/50">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);
