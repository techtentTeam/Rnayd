import React from 'react';
import { Building2, CheckCircle2 } from 'lucide-react';

import { UNAgencyCode } from '../../types';
import { UN_AGENCY_PROFILES } from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface AgencyFilterBarProps {
  isAr: boolean;
  totalAlerts: number;
  selectedAgency: UNAgencyCode | 'ALL';
  agencyCounts: Record<string, number>;
  onSelectAgency: (agency: UNAgencyCode | 'ALL') => void;
}

export const AgencyFilterBar: React.FC<AgencyFilterBarProps> = React.memo(({
  isAr,
  totalAlerts,
  selectedAgency,
  agencyCounts,
  onSelectAgency,
}) => (
  <div
    id="authoritative-agencies-filter-section"
    className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2.5 shadow-inner"
  >
    <div className="flex items-center justify-between">
      <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 flex-wrap">
        <Building2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>
          {isAr
            ? 'الهيئات والمؤسسات المرجعية المعتمدة في الفرز والمسح الميداني الذكي:'
            : 'Verified Authoritative Agencies (Grounded Field Sources):'}
        </span>
        <span className="text-[9px] bg-emerald-950/60 text-emerald-300 px-2 py-0.2 rounded-full border border-emerald-500/30 flex items-center gap-1 font-mono">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
          <span>{isAr ? 'مصادر موثقة 100%' : '100% Verified Origins'}</span>
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {selectedAgency !== 'ALL' && (
          <button
            id="un-radar-clear-agency-filter-btn"
            onClick={() => onSelectAgency('ALL')}
            className="text-[10px] text-amber-400 hover:text-amber-300 underline font-medium"
          >
            {isAr ? 'إلغاء تصفية الهيئة' : 'Clear agency filter'}
          </button>
        )}
        <HelpTooltip id="cqm-un-radar-agencies-btn" helpKey="unRadarAgencies" accent="emerald" />
      </div>
    </div>
    <div className="flex flex-wrap gap-1.5">
      <button
        id="un-agency-filter-all"
        onClick={() => onSelectAgency('ALL')}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition ${
          selectedAgency === 'ALL'
            ? 'bg-blue-600/30 text-blue-200 border-blue-400/60 shadow-sm'
            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
        }`}
      >
        <span>🌐</span>
        <span>{isAr ? `كافة الهيئات المرجعية (${totalAlerts})` : `All Agencies (${totalAlerts})`}</span>
      </button>
      {Object.entries(UN_AGENCY_PROFILES).map(([key, profile]) => {
        const isSelected = selectedAgency === key;
        const count = agencyCounts[key] || 0;
        return (
          <button
            key={key}
            id={`un-agency-filter-${key.toLowerCase()}`}
            onClick={() => onSelectAgency(isSelected ? 'ALL' : (key as UNAgencyCode))}
            title={`${isAr ? profile.nameAr : profile.nameEn} — ${profile.descriptionAr}`}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border transition ${
              isSelected
                ? 'ring-2 ring-emerald-400 border-emerald-400 ' + profile.badgeColor
                : profile.badgeColor + ' hover:opacity-90'
            }`}
          >
            <span>{profile.icon}</span>
            <span>{isAr ? profile.nameAr : profile.nameEn}</span>
            <span className="bg-slate-950/80 px-1.5 py-0.2 rounded-full text-[9px] font-bold border border-slate-700/50">
              {count}
            </span>
          </button>
        );
      })}
    </div>
  </div>
));
