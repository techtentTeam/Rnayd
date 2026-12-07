/**
 * Humanitarian Taxonomy Selector (Unified Clean Orchestrator)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 *
 * Surgically decomposed into:
 * - HumanitarianCategoryIcon: Dynamic icon resolver for 18 humanitarian clusters.
 * - HumanitarianNaturalParserTab: NLP parser and suggestions card.
 * - HumanitarianMatrixTab: 5 Axes (Root, Intervention, Beneficiaries, Context, Phase) & Digital Content Layer.
 * - HumanitarianTaxonomyExplorerTab: 18 root categories explorer with WHO & UN references.
 * - HumanitarianFormulaStrip: Consolidated Sovereign Formula Strip (Rule 18).
 */

import React, { useState, useMemo } from 'react';
import { BookOpen, Layers, Sparkles } from 'lucide-react';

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
  HumanitarianClassificationSuggestion,
} from '../../modules/humanitarian-taxonomy/types';
import {
  getHumanitarianCategoryAffinity,
  matchesEntityAffinity,
} from '../../lib/taxonomyAffinity';
import { HumanitarianNaturalParserTab } from './HumanitarianNaturalParserTab';
import { HumanitarianMatrixTab } from './HumanitarianMatrixTab';
import { HumanitarianTaxonomyExplorerTab } from './HumanitarianTaxonomyExplorerTab';
import { HumanitarianFormulaStrip } from './HumanitarianFormulaStrip';

export interface HumanitarianTaxonomySelectorProps {
  // Free text query & suggestion
  naturalStatement: string;
  onNaturalStatementChange: (val: string) => void;
  isAnalyzing: boolean;
  suggestion: HumanitarianClassificationSuggestion | null;
  onRunAnalysis: (text?: string) => void;
  onApplySuggestion: (sug: HumanitarianClassificationSuggestion) => void;

  // Active View Tab
  activeTab: 'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER';
  onTabChange: (tab: 'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER') => void;

  // Selected State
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

  // Reference lists
  categories: HumanitarianCategory[];
  allCategories: HumanitarianCategory[];
  primaryCategory: HumanitarianCategory;
  secondaryCategories: HumanitarianCategory[];
  interventions: HumanitarianInterventionType[];
  beneficiaries: TargetBeneficiaryGroup[];
  contexts: CrisisContext[];
  phases: OperationalPhase[];
  channels: DigitalDocumentationChannel[];
  contentGoals: ContentGoal[];
  fundingModels: FundingModel[];
  orgStructures: OrganizationalNature[];

  // Search
  categorySearchQuery: string;
  onCategorySearchChange: (q: string) => void;

  // Optional View Optimization
  hideDigitalLayer?: boolean;
}

export const HumanitarianTaxonomySelector: React.FC<HumanitarianTaxonomySelectorProps> = React.memo(({
  naturalStatement,
  onNaturalStatementChange,
  isAnalyzing,
  suggestion,
  onRunAnalysis,
  onApplySuggestion,
  activeTab,
  onTabChange,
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
  onUpdateChannelUrl,
  contentGoalIds,
  onToggleContentGoal,
  fundingModelIds,
  onToggleFundingModel,
  categories,
  allCategories,
  primaryCategory,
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
  hideDigitalLayer = false,
}) => {
  const [humanitarianAffinityFilter, setHumanitarianAffinityFilter] = useState<'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON'>('ALL');

  // Filter humanitarian categories by search query and entity affinity
  const filteredHumanitarianCategories = useMemo(() => {
    return categories.filter((cat) => {
      const affinity = getHumanitarianCategoryAffinity(cat.id);
      return matchesEntityAffinity(affinity, humanitarianAffinityFilter, 'COLLECTIVE_VOLUNTEER_INITIATIVE');
    });
  }, [categories, humanitarianAffinityFilter]);

  return (
    <div className="space-y-6" dir="rtl">
      {/* Top Selector Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-2 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl shadow-sm dark:shadow-none">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onTabChange('NATURAL_PARSER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'NATURAL_PARSER'
                ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-[#F4EFE6] dark:hover:bg-slate-800/60'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${activeTab === 'NATURAL_PARSER' ? 'text-amber-200' : 'text-amber-500 dark:text-amber-300'}`} />
            <span>المحلل الذكي للوصف البشري (NLP)</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('MANUAL_MATRIX')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'MANUAL_MATRIX'
                ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-[#F4EFE6] dark:hover:bg-slate-800/60'
            }`}
          >
            <Layers className={`w-4 h-4 ${activeTab === 'MANUAL_MATRIX' ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
            <span>المصفوفة الخماسية + طبقة المحتوى</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange('TAXONOMY_EXPLORER')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'TAXONOMY_EXPLORER'
                ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-[#F4EFE6] dark:hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className={`w-4 h-4 ${activeTab === 'TAXONOMY_EXPLORER' ? 'text-white' : 'text-cyan-600 dark:text-cyan-400'}`} />
            <span>دليل الأمهات الـ 18 والمعايير الدولية</span>
          </button>
        </div>

        <div className="flex items-center gap-2 px-3 py-1 bg-[#FAF8F4] dark:bg-slate-950/80 rounded-lg border border-stone-200 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>معايير WHO & UN Cluster System</span>
        </div>
      </div>

      {/* TAB 1: NATURAL LANGUAGE PARSER */}
      {activeTab === 'NATURAL_PARSER' && (
        <HumanitarianNaturalParserTab
          naturalStatement={naturalStatement}
          onNaturalStatementChange={onNaturalStatementChange}
          isAnalyzing={isAnalyzing}
          suggestion={suggestion}
          onRunAnalysis={onRunAnalysis}
          onApplySuggestion={onApplySuggestion}
        />
      )}

      {/* TAB 2: MANUAL MULTI-DIMENSIONAL MATRIX */}
      {activeTab === 'MANUAL_MATRIX' && (
        <HumanitarianMatrixTab
          primaryCategoryId={primaryCategoryId}
          onSelectPrimaryCategory={onSelectPrimaryCategory}
          secondaryCategoryIds={secondaryCategoryIds}
          onToggleSecondaryCategory={onToggleSecondaryCategory}
          interventionTypeIds={interventionTypeIds}
          onToggleIntervention={onToggleIntervention}
          beneficiaryGroupIds={beneficiaryGroupIds}
          onToggleBeneficiary={onToggleBeneficiary}
          crisisContextIds={crisisContextIds}
          onToggleContext={onToggleContext}
          operationalPhaseId={operationalPhaseId}
          onSelectPhase={onSelectPhase}
          orgNatureId={orgNatureId}
          onSelectOrgNature={onSelectOrgNature}
          selectedChannels={selectedChannels}
          onToggleChannel={onToggleChannel}
          onUpdateChannelUrl={onUpdateChannelUrl}
          contentGoalIds={contentGoalIds}
          onToggleContentGoal={onToggleContentGoal}
          fundingModelIds={fundingModelIds}
          onToggleFundingModel={onToggleFundingModel}
          categories={categories}
          filteredCategories={filteredHumanitarianCategories}
          interventions={interventions}
          beneficiaries={beneficiaries}
          contexts={contexts}
          phases={phases}
          channels={channels}
          contentGoals={contentGoals}
          fundingModels={fundingModels}
          orgStructures={orgStructures}
          categorySearchQuery={categorySearchQuery}
          onCategorySearchChange={onCategorySearchChange}
          affinityFilter={humanitarianAffinityFilter}
          onAffinityFilterChange={setHumanitarianAffinityFilter}
          hideDigitalLayer={hideDigitalLayer}
        />
      )}

      {/* TAB 3: TAXONOMY EXPLORER */}
      {activeTab === 'TAXONOMY_EXPLORER' && (
        <HumanitarianTaxonomyExplorerTab allCategories={allCategories} />
      )}

      {/* CONSOLIDATED SOVEREIGN FORMULA STRIP (Rule 18) */}
      <HumanitarianFormulaStrip
        primaryCategory={primaryCategory}
        beneficiaries={beneficiaries}
        beneficiaryGroupIds={beneficiaryGroupIds}
        contexts={contexts}
        crisisContextIds={crisisContextIds}
        interventions={interventions}
        interventionTypeIds={interventionTypeIds}
        selectedChannels={selectedChannels}
        contentGoals={contentGoals}
        contentGoalIds={contentGoalIds}
      />
    </div>
  );
});
