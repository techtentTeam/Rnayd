/**
 * Consolidated Sovereign Formula Strip for Humanitarian Taxonomy (Rule 18)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  HumanitarianCategory,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
  CrisisContext,
  ContentGoal,
} from '../../modules/humanitarian-taxonomy/types';

export interface HumanitarianFormulaStripProps {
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
  return (
    <div className="bg-[#FAF8F4] dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-md dark:shadow-xl space-y-2">
      <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
        <CheckCircle2 className="w-4 h-4" />
        <span>الوحدة المعلوماتية المعتمدة للمبادرة في نور الأماني:</span>
      </div>
      <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
        «مبادرة <strong className="text-emerald-700 dark:text-emerald-300">{primaryCategory?.nameArabic || 'الغذاء والتغذية'}</strong>{' '}
        مستهدفةً{' '}
        <strong className="text-cyan-700 dark:text-cyan-300">
          {beneficiaries
            .filter((b) => beneficiaryGroupIds.includes(b.id))
            .map((b) => b.nameArabic)
            .join(' و ') || 'المتضررين'}
        </strong>{' '}
        في سياق{' '}
        <strong className="text-rose-700 dark:text-rose-300">
          {contexts
            .filter((c) => crisisContextIds.includes(c.id))
            .map((c) => c.nameArabic)
            .join(' و ') || 'الأزمة'}
        </strong>
        ، تقدم{' '}
        <strong className="text-amber-700 dark:text-amber-300">
          {interventions
            .filter((i) => interventionTypeIds.includes(i.id))
            .map((i) => i.nameArabic)
            .join(' و ') || 'مساعدات إنسانية'}
        </strong>
        ، وتوثق أثرها عبر{' '}
        <strong className="text-indigo-700 dark:text-indigo-300">
          {selectedChannels.map((c) => c.platform).join(' و ') || 'المنصات الرقمية'}
        </strong>{' '}
        لـ{' '}
        <strong className="text-purple-700 dark:text-purple-300">
          {contentGoals
            .filter((g) => contentGoalIds.includes(g.id))
            .map((g) => g.nameArabic)
            .join(' و ') || 'توثيق الأثر وحشد الدعم'}
        </strong>
        .»
      </p>
    </div>
  );
});
