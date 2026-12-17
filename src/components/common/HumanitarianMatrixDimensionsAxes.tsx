/**
 * Humanitarian Matrix Axes 2–5: Intervention, Beneficiaries, Context, Operational Phase & Org Nature
 * Dumb UI Presentational Component — Protocol 18, 19, 88 & Article (100) Compliant.
 */

import React from 'react';
import { AlertTriangle, HeartHandshake, Users } from 'lucide-react';
import type { Language } from '../../types';
import type {
  CrisisContext,
  HumanitarianInterventionType,
  OperationalPhase,
  OrganizationalNature,
  TargetBeneficiaryGroup,
} from '../../modules/humanitarian-taxonomy/types';
import {
  formatTaxonomyText,
  getLocalizedBeneficiary,
  getLocalizedContext,
  getLocalizedIntervention,
  getLocalizedOrgNature,
  getLocalizedPhase,
  getTaxonomyUi,
} from '../../lib/i18n/taxonomy';

export type MatrixDimensionSection =
  | 'AXIS_INTERVENTION'
  | 'AXIS_BENEFICIARIES'
  | 'AXIS_CONTEXT'
  | 'AXIS_PHASE';

export interface HumanitarianMatrixDimensionsAxesProps {
  lang: Language;
  activeSection: MatrixDimensionSection;
  interventions: HumanitarianInterventionType[];
  interventionTypeIds: string[];
  onToggleIntervention: (invId: string) => void;
  beneficiaries: TargetBeneficiaryGroup[];
  beneficiaryGroupIds: string[];
  onToggleBeneficiary: (benId: string) => void;
  contexts: CrisisContext[];
  crisisContextIds: string[];
  onToggleContext: (ctxId: string) => void;
  phases: OperationalPhase[];
  operationalPhaseId: string;
  onSelectPhase: (phaseId: string) => void;
  orgStructures: OrganizationalNature[];
  orgNatureId: string;
  onSelectOrgNature: (orgId: string) => void;
}

export const HumanitarianMatrixDimensionsAxes: React.FC<HumanitarianMatrixDimensionsAxesProps> = React.memo(({
  lang,
  activeSection,
  interventions,
  interventionTypeIds,
  onToggleIntervention,
  beneficiaries,
  beneficiaryGroupIds,
  onToggleBeneficiary,
  contexts,
  crisisContextIds,
  onToggleContext,
  phases,
  operationalPhaseId,
  onSelectPhase,
  orgStructures,
  orgNatureId,
  onSelectOrgNature,
}) => {
  const ui = getTaxonomyUi(lang);

  if (activeSection === 'AXIS_INTERVENTION') {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humAxis2Heading}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">{ui.humAxis2Sub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {interventions.map((inv) => {
            const isSelected = interventionTypeIds.includes(inv.id);
            const loc = getLocalizedIntervention(inv, lang);
            return (
              <button
                key={inv.id}
                type="button"
                onClick={() => onToggleIntervention(inv.id)}
                className={`p-3.5 rounded-xl border text-start transition-all flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-500/80 shadow-md ring-1 ring-amber-400/50 dark:ring-amber-500/40 text-amber-900 dark:text-amber-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div
                  className={`p-2 rounded-lg border mt-0.5 shrink-0 ${
                    isSelected
                      ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-400'
                      : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{loc.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeSection === 'AXIS_BENEFICIARIES') {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humAxis3Heading}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">{ui.humAxis3Sub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {beneficiaries.map((ben) => {
            const isSelected = beneficiaryGroupIds.includes(ben.id);
            const loc = getLocalizedBeneficiary(ben, lang);
            return (
              <button
                key={ben.id}
                type="button"
                onClick={() => onToggleBeneficiary(ben.id)}
                className={`p-3.5 rounded-xl border text-start transition-all flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-50 dark:bg-cyan-950/30 border-cyan-400 dark:border-cyan-500/80 shadow-md ring-1 ring-cyan-400/50 dark:ring-cyan-500/40 text-cyan-900 dark:text-cyan-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div
                  className={`p-2 rounded-lg border mt-0.5 shrink-0 ${
                    isSelected
                      ? 'bg-cyan-100 dark:bg-cyan-500/20 border-cyan-300 dark:border-cyan-500/40 text-cyan-700 dark:text-cyan-400'
                      : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                  <p className="text-[10px] text-slate-600 dark:text-slate-400">
                    {ui.humVulnerabilityLabel} {loc.vulnerability}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeSection === 'AXIS_CONTEXT') {
    return (
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humAxis4Heading}</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400">{ui.humAxis4Sub}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {contexts.map((ctx) => {
            const isSelected = crisisContextIds.includes(ctx.id);
            const loc = getLocalizedContext(ctx, lang);
            return (
              <button
                key={ctx.id}
                type="button"
                onClick={() => onToggleContext(ctx.id)}
                className={`p-3.5 rounded-xl border text-start transition-all flex items-start gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-500/80 shadow-md ring-1 ring-rose-400/50 dark:ring-rose-500/40 text-rose-900 dark:text-rose-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div
                  className={`p-2 rounded-lg border mt-0.5 shrink-0 ${
                    isSelected
                      ? 'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-400'
                      : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                  <span className="text-[10px] text-slate-500 block">
                    {ui.humCrisisNatureLabel} {loc.natureLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humAxis5PhaseHeading}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {phases.map((ph) => {
            const isSelected = ph.id === operationalPhaseId;
            const loc = getLocalizedPhase(ph, lang);
            return (
              <button
                key={ph.id}
                type="button"
                onClick={() => onSelectPhase(ph.id)}
                className={`p-3.5 rounded-xl border text-start transition-all space-y-1 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/80 ring-1 ring-emerald-400/50 dark:ring-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{loc.name}</span>
                  <span className="text-[10px] text-slate-500 font-mono shrink-0">
                    {formatTaxonomyText(ui.humPhaseStep, { step: ph.standardCycleStep })}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{loc.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humAxis5OrgHeading}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {orgStructures.map((org) => {
            const isSelected = org.id === orgNatureId;
            const loc = getLocalizedOrgNature(org, lang);
            return (
              <button
                key={org.id}
                type="button"
                onClick={() => onSelectOrgNature(org.id)}
                className={`p-3.5 rounded-xl border text-start transition-all space-y-1 cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-500/80 ring-1 ring-indigo-400/50 dark:ring-indigo-500/40 text-indigo-900 dark:text-indigo-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400">{loc.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
