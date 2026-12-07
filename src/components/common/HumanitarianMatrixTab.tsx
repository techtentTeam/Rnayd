/**
 * Humanitarian Multi-Dimensional Matrix Tab (5 Axes + Digital Content Layer)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  Filter,
  HeartHandshake,
  Layers,
  Radio,
  Search,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';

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
import {
  getHumanitarianCategoryAffinity,
  getAffinityBadgeData,
} from '../../lib/taxonomyAffinity';
import { renderHumanitarianCategoryIcon } from './HumanitarianCategoryIcon';

export interface HumanitarianMatrixTabProps {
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
  filteredCategories: HumanitarianCategory[];
  interventions: HumanitarianInterventionType[];
  beneficiaries: TargetBeneficiaryGroup[];
  contexts: CrisisContext[];
  phases: OperationalPhase[];
  channels: DigitalDocumentationChannel[];
  contentGoals: ContentGoal[];
  fundingModels: FundingModel[];
  orgStructures: OrganizationalNature[];

  // Category Search & Filter
  categorySearchQuery: string;
  onCategorySearchChange: (q: string) => void;
  affinityFilter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON';
  onAffinityFilterChange: (filter: 'ALL' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON') => void;

  hideDigitalLayer?: boolean;
}

export const HumanitarianMatrixTab: React.FC<HumanitarianMatrixTabProps> = React.memo(({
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
  const [activeMatrixSection, setActiveMatrixSection] = useState<
    'AXIS_CATEGORY' | 'AXIS_INTERVENTION' | 'AXIS_BENEFICIARIES' | 'AXIS_CONTEXT' | 'AXIS_PHASE' | 'LAYER_DIGITAL'
  >('AXIS_CATEGORY');

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-md dark:shadow-xl">
      {/* Section Selector Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        {[
          { id: 'AXIS_CATEGORY', label: 'المحور 1: القضية الإنسانية (الأم)', icon: Layers },
          { id: 'AXIS_INTERVENTION', label: 'المحور 2: نوع التدخل', icon: HeartHandshake },
          { id: 'AXIS_BENEFICIARIES', label: 'المحور 3: الفئات المستفيدة', icon: Users },
          { id: 'AXIS_CONTEXT', label: 'المحور 4: سياق الأزمة', icon: AlertTriangle },
          { id: 'AXIS_PHASE', label: 'المحور 5: مرحلة التدخل', icon: TrendingUp },
          ...(hideDigitalLayer
            ? []
            : [{ id: 'LAYER_DIGITAL', label: 'الطبقة الرقمية: القنوات والتمويل', icon: Radio }]),
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeMatrixSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveMatrixSection(tab.id as any)}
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

      {/* AXIS 1: HUMANITARIAN ISSUE (ROOT & SECONDARY) */}
      {activeMatrixSection === 'AXIS_CATEGORY' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                المحور الأول — ماذا تعالج المبادرة؟ (الأمهات الـ 18)
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                اختر <strong className="text-emerald-700 dark:text-emerald-400">أماً رئيسية واحدة</strong> تمثل جوهر التدخل، ويمكنك إضافة حتى 4 قضايا إنسانية مساندة.
              </p>
            </div>

            <div className="relative w-64">
              <input
                type="text"
                value={categorySearchQuery}
                onChange={(e) => onCategorySearchChange(e.target.value)}
                placeholder="ابحث بين الأمهات الـ 18..."
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 pr-8"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5" />
            </div>
          </div>

          {/* أزرار فرز الأمهات الإنسانية: الكل / مبادرات جماعية كبرى / مشترك هجين */}
          <div className="flex items-center justify-between gap-2 pt-1 flex-wrap border-t border-stone-200 dark:border-slate-800/60">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <Filter className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>فرز الأمهات الإنسانية:</span>
              </span>
              <button
                type="button"
                onClick={() => onAffinityFilterChange('ALL')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  affinityFilter === 'ALL'
                    ? 'bg-[#7030A0] text-white shadow-sm'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                الكل ({categories.length})
              </button>
              <button
                type="button"
                onClick={() => onAffinityFilterChange('COLLECTIVE_ONLY')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer ${
                  affinityFilter === 'COLLECTIVE_ONLY'
                    ? 'bg-[#7030A0] text-white shadow-sm'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <Users className="w-3 h-3" />
                <span>مبادرات جماعية كبرى</span>
              </button>
              <button
                type="button"
                onClick={() => onAffinityFilterChange('HYBRID_COMMON')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 cursor-pointer ${
                  affinityFilter === 'HYBRID_COMMON'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <Sparkles className="w-3 h-3" />
                <span>مشترك (أفراد ومبادرات)</span>
              </button>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">
              {filteredCategories.length} أم معتمدة متوافقة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCategories.map((cat) => {
              const isPrimary = cat.id === primaryCategoryId;
              const isSecondary = secondaryCategoryIds.includes(cat.id);
              const affinity = getHumanitarianCategoryAffinity(cat.id);
              const badge = getAffinityBadgeData(affinity);

              return (
                <div
                  key={cat.id}
                  className={`p-3.5 rounded-xl border transition-all text-right space-y-2 relative flex flex-col justify-between ${
                    isPrimary
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500/80 shadow-md dark:shadow-lg dark:shadow-emerald-950/50 ring-1 ring-emerald-500/40'
                      : isSecondary
                      ? 'bg-amber-50/70 dark:bg-slate-950/90 border-amber-400 dark:border-amber-500/60'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div
                        className="p-2 rounded-lg border"
                        style={{
                          backgroundColor: `${cat.accentColor}25`,
                          borderColor: `${cat.accentColor}50`,
                          color: cat.accentColor,
                        }}
                      >
                        {renderHumanitarianCategoryIcon(cat.iconName, 'w-4 h-4')}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] text-slate-500 font-mono block">
                            الأم {cat.order < 10 ? `0${cat.order}` : cat.order}
                          </span>
                          <span className={`inline-flex items-center gap-0.5 text-[9px] px-1.5 py-0.2 rounded border ${badge.badgeClass}`}>
                            {affinity === 'COLLECTIVE_ONLY' && <Users className="w-2.5 h-2.5" />}
                            {affinity === 'HYBRID_COMMON' && <Sparkles className="w-2.5 h-2.5" />}
                            <span>{badge.labelAr}</span>
                          </span>
                        </div>
                        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                          {cat.nameArabic}
                        </span>
                      </div>
                    </div>

                    {isPrimary && (
                      <span className="px-2 py-0.5 bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 rounded-md text-[10px] font-extrabold">
                        رئيسية
                      </span>
                    )}
                    {isSecondary && (
                      <span className="px-2 py-0.5 bg-amber-500 text-white dark:text-slate-950 rounded-md text-[10px] font-extrabold">
                        مساندة
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {cat.shortDescription}
                  </p>

                  <div className="pt-2 border-t border-stone-200 dark:border-slate-800/80 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPrimaryCategory(cat.id)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                        isPrimary
                          ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300'
                          : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                      }`}
                    >
                      {isPrimary ? 'تم التعيين كأم رئيسية' : 'تعيين كأم رئيسية'}
                    </button>

                    {!isPrimary && (
                      <button
                        type="button"
                        onClick={() => onToggleSecondaryCategory(cat.id)}
                        className={`text-[11px] px-2 py-1 rounded-lg font-semibold transition-all cursor-pointer ${
                          isSecondary
                            ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/30'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {isSecondary ? 'إلغاء المساندة' : '+ إضافة كمساندة'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AXIS 2: TYPE OF INTERVENTION */}
      {activeMatrixSection === 'AXIS_INTERVENTION' && (
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              المحور الثاني — ماذا تفعل المبادرة تحديداً؟ (نوع التدخل)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              حدد أشكال التدخل العملي التي تقدمها المبادرة للمستفيدين (يمكن اختيار أكثر من نوع).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {interventions.map((inv) => {
              const isSelected = interventionTypeIds.includes(inv.id);
              return (
                <button
                  key={inv.id}
                  type="button"
                  onClick={() => onToggleIntervention(inv.id)}
                  className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-500/80 shadow-md ring-1 ring-amber-400/50 dark:ring-amber-500/40 text-amber-900 dark:text-amber-200'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg border mt-0.5 ${
                      isSelected
                        ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-400'
                        : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    <HeartHandshake className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {inv.nameArabic}
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                      {inv.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* AXIS 3: TARGET BENEFICIARIES */}
      {activeMatrixSection === 'AXIS_BENEFICIARIES' && (
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              المحور الثالث — لمن تتدخل المبادرة؟ (الفئات السكانية المستفيدة)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              حدد الفئات التي تستهدفها المبادرة بحمايتها أو تقديم الدعم لها.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {beneficiaries.map((ben) => {
              const isSelected = beneficiaryGroupIds.includes(ben.id);
              return (
                <button
                  key={ben.id}
                  type="button"
                  onClick={() => onToggleBeneficiary(ben.id)}
                  className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-50 dark:bg-cyan-950/30 border-cyan-400 dark:border-cyan-500/80 shadow-md ring-1 ring-cyan-400/50 dark:ring-cyan-500/40 text-cyan-900 dark:text-cyan-200'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg border mt-0.5 ${
                      isSelected
                        ? 'bg-cyan-100 dark:bg-cyan-500/20 border-cyan-300 dark:border-cyan-500/40 text-cyan-700 dark:text-cyan-400'
                        : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    <Users className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {ben.nameArabic}
                    </span>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400">
                      عامل الهشاشة: {ben.vulnerabilityFactor}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* AXIS 4: CRISIS CONTEXT */}
      {activeMatrixSection === 'AXIS_CONTEXT' && (
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              المحور الرابع — في أي سياق تعمل المبادرة؟ (سياق الأزمة أو الحاجة)
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              فصل سياق الكارثة عن نوع المساعدة يمنح المنصة قدرة فريدة على التحليل وتوجيه الدعم.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {contexts.map((ctx) => {
              const isSelected = crisisContextIds.includes(ctx.id);
              return (
                <button
                  key={ctx.id}
                  type="button"
                  onClick={() => onToggleContext(ctx.id)}
                  className={`p-3.5 rounded-xl border text-right transition-all flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-500/80 shadow-md ring-1 ring-rose-400/50 dark:ring-rose-500/40 text-rose-900 dark:text-rose-200'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg border mt-0.5 ${
                      isSelected
                        ? 'bg-rose-100 dark:bg-rose-500/20 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-400'
                        : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-500'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {ctx.nameArabic}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      طبيعة الأزمة: {ctx.nature}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* AXIS 5: OPERATIONAL PHASE & ORG NATURE */}
      {activeMatrixSection === 'AXIS_PHASE' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              مرحلة دورة العمل الإنساني (Preparedness → Response → Recovery → Resilience)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {phases.map((ph) => {
                const isSelected = ph.id === operationalPhaseId;
                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => onSelectPhase(ph.id)}
                    className={`p-3.5 rounded-xl border text-right transition-all space-y-1 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-500/80 ring-1 ring-emerald-400/50 dark:ring-emerald-500/40 text-emerald-900 dark:text-emerald-200'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {ph.nameArabic}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        مرحلة {ph.standardCycleStep}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{ph.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              الطبيعة التنظيمية لمن يقف وراء المبادرة
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {orgStructures.map((org) => {
                const isSelected = org.id === orgNatureId;
                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => onSelectOrgNature(org.id)}
                    className={`p-3.5 rounded-xl border text-right transition-all space-y-1 cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-500/80 ring-1 ring-indigo-400/50 dark:ring-indigo-500/40 text-indigo-900 dark:text-indigo-200'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {org.nameArabic}
                    </span>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{org.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* LAYER: DIGITAL CHANNELS, CONTENT GOALS & FUNDING */}
      {activeMatrixSection === 'LAYER_DIGITAL' && (
        <div className="space-y-6">
          {/* Digital Channels */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              قنوات النشر وتوثيق المحتوى الرقمي
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              المنصات التي تنشر المبادرة إنجازاتها عبرها (ليست جزءاً من التصنيف الإنساني بل قنوات وصول).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
              {channels.map((ch) => {
                const isSelected = selectedChannels.some((c) => c.platform === ch.platform);
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => onToggleChannel(ch.platform)}
                    className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs">{ch.nameArabic}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content Goals */}
          <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              ما الهدف الوظيفي من المحتوى الرقمي للمبادرة؟
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {contentGoals.map((cg) => {
                const isSelected = contentGoalIds.includes(cg.id);
                return (
                  <button
                    key={cg.id}
                    type="button"
                    onClick={() => onToggleContentGoal(cg.id)}
                    className={`p-3 rounded-xl border text-right transition-all space-y-1 cursor-pointer ${
                      isSelected
                        ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-400 dark:border-purple-500/80 text-purple-900 dark:text-purple-200'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {cg.nameArabic}
                    </span>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400">{cg.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Funding Models */}
          <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              كيف تستمر المبادرة مالياً؟ (نموذج الاستدامة والتمويل)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {fundingModels.map((fm) => {
                const isSelected = fundingModelIds.includes(fm.id);
                return (
                  <button
                    key={fm.id}
                    type="button"
                    onClick={() => onToggleFundingModel(fm.id)}
                    className={`p-3 rounded-xl border text-right transition-all space-y-1 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-500/80 text-amber-900 dark:text-amber-200'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                      {fm.nameArabic}
                    </span>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400">{fm.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
