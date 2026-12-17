/**
 * Humanitarian Multi-Dimensional Matrix Tab (5 Axes + Digital Content Layer)
 * Protocol 18, 19, 88 & Article (100) Compliant — Decomposed <= 400 lines.
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  HeartHandshake,
  Layers,
  Radio,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { Language } from '../../types';
import {
  HumanitarianCategory,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
  CrisisContext,
  OperationalPhase,
  DigitalDocumentationChannel,
  ContentGoal,
  FundingModel,
  OrganizationalNature,
} from '../../modules/humanitarian-taxonomy/types';
import { getTaxonomyUi, resolveTaxonomyLang } from '../../lib/i18n/taxonomy';
import { HumanitarianMatrixCategoryAxis } from './HumanitarianMatrixCategoryAxis';
import {
  HumanitarianMatrixDimensionsAxes,
  MatrixDimensionSection,
} from './HumanitarianMatrixDimensionsAxes';
import { HumanitarianMatrixDigitalLayer } from './HumanitarianMatrixDigitalLayer';

export interface HumanitarianMatrixTabProps {
  lang?: Language;
  primaryCategoryId: string;
  onSelectPrimaryCategory: (catId: string) => void;
  secondaryCategoryIds: string[];
  onToggleSecondaryCategory: (catId: string) => void;
  interventionTypeIds: string[];
  onToggleIntervention: (invId: string) => void;
  beneficiaryGroupIds: string[];
  onToggleBeneficiary: (benId: string) => void;
  crisisContextIds: string[];
  onToggleContext: (ctxId: string) => void;
  operationalPhaseId: string;
  onSelectPhase: (phaseId: string) => void;
  orgNatureId: string;
  onSelectOrgNature: (orgId: string) => void;
  selectedChannels: { platform: string; handleOrUrl: string }[];
  onToggleChannel: (platformName: string) => void;
  onUpdateChannelUrl: (platformName: string, url: string) => void;
  contentGoalIds: string[];
  onToggleContentGoal: (goalId: string) => void;
  fundingModelIds: string[];
  onToggleFundingModel: (modelId: string) => void;
  categories: HumanitarianCategory[];
  filteredCategories: HumanitarianCategory[];
  interventions: HumanitarianInterventionType[];
  beneficiaries: TargetBeneficiaryGroup[];
  contexts: CrisisContext[];
  phases: OperationalPhase[];
  channels: DigitalDocumentationChannel[];
  contentGoals: ContentGoal[];
  fundingModels: FundingModel[];
  orgStructures: OrganizationalNature[];
  categorySearchQuery: string;
  onCategorySearchChange: (q: string) => void;
  affinityFilter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON';
  onAffinityFilterChange: (filter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON') => void;
  hideDigitalLayer?: boolean;
}

type MatrixSectionId = 'AXIS_CATEGORY' | MatrixDimensionSection | 'LAYER_DIGITAL';

export const HumanitarianMatrixTab: React.FC<HumanitarianMatrixTabProps> = React.memo(({
  lang,
  primaryCategoryId,
  onSelectPrimaryCategory,
  secondaryCategoryIds,
  onToggleSecondaryCategory,
  interventionTypeIds,
  onToggleIntervention,
  beneficiaryGroupIds,
  onToggleBeneficiary,
  crisisContextIds,
  onToggleContext,
  operationalPhaseId,
  onSelectPhase,
  orgNatureId,
  onSelectOrgNature,
  selectedChannels,
  onToggleChannel,
  contentGoalIds,
  onToggleContentGoal,
  fundingModelIds,
  onToggleFundingModel,
  categories,
  filteredCategories,
  interventions,
  beneficiaries,
  contexts,
  phases,
  channels,
  contentGoals,
  fundingModels,
  orgStructures,
  categorySearchQuery,
  onCategorySearchChange,
  affinityFilter,
  onAffinityFilterChange,
  hideDigitalLayer = false,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);
  const [activeMatrixSection, setActiveMatrixSection] = useState<MatrixSectionId>('AXIS_CATEGORY');

  const tabs: Array<{ id: MatrixSectionId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'AXIS_CATEGORY', label: ui.matrixTab1, icon: Layers },
    { id: 'AXIS_INTERVENTION', label: ui.matrixTab2, icon: HeartHandshake },
    { id: 'AXIS_BENEFICIARIES', label: ui.matrixTab3, icon: Users },
    { id: 'AXIS_CONTEXT', label: ui.matrixTab4, icon: AlertTriangle },
    { id: 'AXIS_PHASE', label: ui.matrixTab5, icon: TrendingUp },
    ...(hideDigitalLayer
      ? []
      : [{ id: 'LAYER_DIGITAL' as MatrixSectionId, label: ui.matrixTab6, icon: Radio }]),
  ];

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-md dark:shadow-xl">
      <div className="flex flex-wrap gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        {tabs.map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeMatrixSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMatrixSection(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#7030A0] text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-[#F4EFE6] dark:hover:bg-slate-800'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeMatrixSection === 'AXIS_CATEGORY' && (
        <HumanitarianMatrixCategoryAxis
          lang={effectiveLang}
          primaryCategoryId={primaryCategoryId}
          onSelectPrimaryCategory={onSelectPrimaryCategory}
          secondaryCategoryIds={secondaryCategoryIds}
          onToggleSecondaryCategory={onToggleSecondaryCategory}
          categories={categories}
          filteredCategories={filteredCategories}
          categorySearchQuery={categorySearchQuery}
          onCategorySearchChange={onCategorySearchChange}
          affinityFilter={affinityFilter}
          onAffinityFilterChange={onAffinityFilterChange}
        />
      )}

      {activeMatrixSection !== 'AXIS_CATEGORY' && activeMatrixSection !== 'LAYER_DIGITAL' && (
        <HumanitarianMatrixDimensionsAxes
          lang={effectiveLang}
          activeSection={activeMatrixSection}
          interventions={interventions}
          interventionTypeIds={interventionTypeIds}
          onToggleIntervention={onToggleIntervention}
          beneficiaries={beneficiaries}
          beneficiaryGroupIds={beneficiaryGroupIds}
          onToggleBeneficiary={onToggleBeneficiary}
          contexts={contexts}
          crisisContextIds={crisisContextIds}
          onToggleContext={onToggleContext}
          phases={phases}
          operationalPhaseId={operationalPhaseId}
          onSelectPhase={onSelectPhase}
          orgStructures={orgStructures}
          orgNatureId={orgNatureId}
          onSelectOrgNature={onSelectOrgNature}
        />
      )}

      {activeMatrixSection === 'LAYER_DIGITAL' && (
        <HumanitarianMatrixDigitalLayer
          lang={effectiveLang}
          channels={channels}
          selectedChannels={selectedChannels}
          onToggleChannel={onToggleChannel}
          contentGoals={contentGoals}
          contentGoalIds={contentGoalIds}
          onToggleContentGoal={onToggleContentGoal}
          fundingModels={fundingModels}
          fundingModelIds={fundingModelIds}
          onToggleFundingModel={onToggleFundingModel}
        />
      )}
    </div>
  );
});
