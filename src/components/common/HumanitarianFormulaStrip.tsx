/**
 * Consolidated Sovereign Formula Strip for Humanitarian Taxonomy (Rule 18)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { Language } from '../../types';
import {
  HumanitarianCategory,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
  CrisisContext,
  ContentGoal,
} from '../../modules/humanitarian-taxonomy/types';
import {
  getLocalizedBeneficiary,
  getLocalizedContext,
  getLocalizedContentGoal,
  getLocalizedHumanitarianCat,
  getLocalizedIntervention,
  getTaxonomyUi,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';

export interface HumanitarianFormulaStripProps {
  lang?: Language;
  primaryCategory?: HumanitarianCategory;
  beneficiaries: TargetBeneficiaryGroup[];
  beneficiaryGroupIds: string[];
  contexts: CrisisContext[];
  crisisContextIds: string[];
  interventions: HumanitarianInterventionType[];
  interventionTypeIds: string[];
  selectedChannels: { platform: string; handleOrUrl: string }[];
  contentGoals: ContentGoal[];
  contentGoalIds: string[];
}

export const HumanitarianFormulaStrip: React.FC<HumanitarianFormulaStripProps> = React.memo(({
  lang,
  primaryCategory,
  beneficiaries,
  beneficiaryGroupIds,
  contexts,
  crisisContextIds,
  interventions,
  interventionTypeIds,
  selectedChannels,
  contentGoals,
  contentGoalIds,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const joiner = ui.formulaJoiner;

  const primaryLabel = primaryCategory
    ? getLocalizedHumanitarianCat(primaryCategory, effectiveLang).name
    : '—';

  const beneficiariesLabel =
    beneficiaries
      .filter((b) => beneficiaryGroupIds.includes(b.id))
      .map((b) => getLocalizedBeneficiary(b, effectiveLang).name)
      .join(joiner) || ui.formulaFallbackBen;

  const contextsLabel =
    contexts
      .filter((c) => crisisContextIds.includes(c.id))
      .map((c) => getLocalizedContext(c, effectiveLang).name)
      .join(joiner) || ui.formulaFallbackCtx;

  const interventionsLabel =
    interventions
      .filter((i) => interventionTypeIds.includes(i.id))
      .map((i) => getLocalizedIntervention(i, effectiveLang).name)
      .join(joiner) || ui.formulaFallbackInv;

  const channelsLabel = selectedChannels.map((c) => c.platform).join(joiner) || ui.formulaFallbackCh;

  const goalsLabel =
    contentGoals
      .filter((g) => contentGoalIds.includes(g.id))
      .map((g) => getLocalizedContentGoal(g, effectiveLang).name)
      .join(joiner) || ui.formulaFallbackGoal;

  return (
    <div className="bg-[#FAF8F4] dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-md dark:shadow-xl space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        <span>{ui.formulaTitle}</span>
      </div>
      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
        {ui.formulaSegment1}
        <strong className="text-emerald-700 dark:text-emerald-300">{primaryLabel}</strong>
        {ui.formulaSegment2}
        <strong className="text-cyan-700 dark:text-cyan-300">{beneficiariesLabel}</strong>
        {ui.formulaSegment3}
        <strong className="text-rose-700 dark:text-rose-300">{contextsLabel}</strong>
        {ui.formulaSegment4}
        <strong className="text-amber-700 dark:text-amber-300">{interventionsLabel}</strong>
        {ui.formulaSegment5}
        <strong className="text-indigo-700 dark:text-indigo-300">{channelsLabel}</strong>
        {ui.formulaSegment6}
        <strong className="text-purple-700 dark:text-purple-300">{goalsLabel}</strong>
        {ui.formulaSegment7}
      </p>
    </div>
  );
});
