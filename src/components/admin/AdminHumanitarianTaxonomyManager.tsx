import React, { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle2, HeartHandshake, Layers, Plus, Search, ShieldCheck, SlidersHorizontal, Sparkles, Users } from 'lucide-react';

import { humanitarianTaxonomyService } from '../../services/humanitarianTaxonomyService';
import { useHumanitarianTaxonomy } from '../../hooks/useHumanitarianTaxonomy';
import { HumanitarianTaxonomySelector } from '../common/HumanitarianTaxonomySelector';
import { HumanitarianInitiativeProfile } from '../../modules/humanitarian-taxonomy/types';
import { HelpTooltip } from '../common/HelpTooltip';

export const AdminHumanitarianTaxonomyManager: React.FC = () => {
  const [managerTab, setManagerTab] = useState<
    'TAXONOMY_ADMIN' | 'NLP_TESTER' | 'INITIATIVES_REGISTRY' | 'AXES_MATRIX'
  >('TAXONOMY_ADMIN');

  const {
    naturalStatement,
    setNaturalStatement,
    isAnalyzing,
    suggestion,
    activeTab,
    setActiveTab,
    categorySearchQuery,
    setCategorySearchQuery,
    primaryCategoryId,
    setPrimaryCategoryId,
    secondaryCategoryIds,
    interventionTypeIds,
    beneficiaryGroupIds,
    crisisContextIds,
    operationalPhaseId,
    setOperationalPhaseId,
    orgNatureId,
    setOrgNatureId,
    selectedChannels,
    contentGoalIds,
    fundingModelIds,
    categories,
    allCategories,
    primaryCategory,
    secondaryCategories,
    interventions,
    beneficiaries,
    contexts,
    phases,
    channels,
    contentGoals,
    fundingModels,
    orgStructures,
    currentInitiativeProfile,
    runNaturalAnalysis,
    applySuggestion,
    toggleSecondaryCategory,
    toggleIntervention,
    toggleBeneficiary,
    toggleContext,
    toggleContentGoal,
    toggleFundingModel,
    toggleDigitalChannel,
    updateChannelUrl,
    handleSave,
  } = useHumanitarianTaxonomy();

  const [initiatives, setInitiatives] = useState<HumanitarianInitiativeProfile[]>(() =>
    humanitarianTaxonomyService.getAllInitiatives()
  );

  const stats = useMemo(() => humanitarianTaxonomyService.getTaxonomyStats(), [categories, initiatives]);

  const handleToggleCategoryStatus = (id: string) => {
    humanitarianTaxonomyService.toggleCategoryActive(id);
  };

  const handleSaveAndAdd = () => {
    const saved = handleSave();
    setInitiatives(humanitarianTaxonomyService.getAllInitiatives());
    setManagerTab('INITIATIVES_REGISTRY');
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/30 rounded-2xl p-6 space-y-6 shadow-xl dark:shadow-2xl" dir="rtl">
      {/* Header and KPI Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 text-xs font-bold border border-emerald-300 dark:border-emerald-500/20">
            <HeartHandshake className="w-4 h-4" />
            <span>منظومة تصنيف المبادرات الإنسانية والتطوعية غير الربحية ذات المحتوى الرقمي</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>إدارة شجرة التصنيف الإنساني متعددة الأبعاد (18 أُم معيارية)</span>
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 font-mono">
            {stats.rootCategoriesCount} أمهات تصنيفية
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-mono">
            {stats.registeredInitiativesCount} مبادرة مسجلة
          </span>
          <HelpTooltip id="cqm-admin-tax-humanitarian-btn" helpKey="adminTaxHumanitarian" accent="emerald" />
        </div>
      </div>

      {/* Internal Navigation Subtabs */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setManagerTab('TAXONOMY_ADMIN')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'TAXONOMY_ADMIN'
              ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <Layers className={`w-4 h-4 ${managerTab === 'TAXONOMY_ADMIN' ? 'text-white' : 'text-slate-950'}`} />
          <span>الأمهات الـ 18 ومعايير الاستجابة</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('NLP_TESTER')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'NLP_TESTER'
              ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <Sparkles className={`w-4 h-4 ${managerTab === 'NLP_TESTER' ? 'text-amber-200' : 'text-slate-950'}`} />
          <span>المحلل والمصنف التفاعلي (مربّع الحوار الذكي)</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('INITIATIVES_REGISTRY')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'INITIATIVES_REGISTRY'
              ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <Users className={`w-4 h-4 ${managerTab === 'INITIATIVES_REGISTRY' ? 'text-white' : 'text-slate-950'}`} />
          <span>سجل المبادرات الإنسانية المصنفة ({initiatives.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('AXES_MATRIX')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'AXES_MATRIX'
              ? 'bg-[#7030A0] text-white shadow-lg shadow-[#7030A0]/25'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <SlidersHorizontal className={`w-4 h-4 ${managerTab === 'AXES_MATRIX' ? 'text-white' : 'text-slate-950'}`} />
          <span>مصفوفة الأبعاد الستة وقنوات المحتوى</span>
        </button>
      </div>

      {/* VIEW 1: 18 ROOT CATEGORIES MANAGEMENT */}
      {managerTab === 'TAXONOMY_ADMIN' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF8F4] dark:bg-slate-950/60 p-4 rounded-xl border border-stone-200 dark:border-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200">
                فهرس الأمهات الـ 18 المعياري للعمل الإنساني (Non-Profit & Humanitarian Roots)
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                مطابق لمعايير تنسيق الشؤون الإنسانية (UN OCHA Cluster System) ومنظمة الصحة العالمية (WHO).
              </p>
            </div>

            <div className="relative w-72">
              <input
                type="text"
                value={categorySearchQuery}
                onChange={(e) => setCategorySearchQuery(e.target.value)}
                placeholder="ابحث بالاسم، الكلمات الدلالية، المرجع..."
                className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 pr-8"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className={`p-4 rounded-xl border transition-all space-y-3 flex flex-col justify-between ${
                  cat.isActive
                    ? 'bg-[#FAF8F4] dark:bg-slate-950/80 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
                    : 'bg-[#F4EFE6]/60 dark:bg-slate-950/40 border-stone-200/60 dark:border-slate-800/40 opacity-60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        الأم {cat.order < 10 ? `0${cat.order}` : cat.order} • {cat.code}
                      </span>
                      <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: cat.accentColor }}
                        ></span>
                        <span>{cat.nameArabic}</span>
                      </h5>
                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-sans">{cat.nameEnglish}</span>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#F4EFE6] dark:bg-slate-900 border border-stone-300 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                      {cat.standardReference}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/50 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800/60">
                    {cat.shortDescription}
                  </p>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block">المجالات الفرعية:</span>
                    <div className="flex flex-wrap gap-1">
                      {cat.subDomains.map((sub, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[10px] text-slate-500">
                    الكلمات المفتاحية: {cat.keywords.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCategoryStatus(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                      cat.isActive
                        ? 'bg-[#70AD47] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 hover:bg-rose-600 hover:text-white hover:border-rose-500'
                        : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900'
                    }`}
                  >
                    {cat.isActive ? 'تعطيل مؤقت' : 'تفعيل'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: INTERACTIVE NATURAL LANGUAGE TESTER & CLASSIFIER */}
      {managerTab === 'NLP_TESTER' && (
        <div className="space-y-6">
          <HumanitarianTaxonomySelector
            naturalStatement={naturalStatement}
            onNaturalStatementChange={setNaturalStatement}
            isAnalyzing={isAnalyzing}
            suggestion={suggestion}
            onRunAnalysis={runNaturalAnalysis}
            onApplySuggestion={applySuggestion}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            primaryCategoryId={primaryCategoryId}
            onSelectPrimaryCategory={setPrimaryCategoryId}
            secondaryCategoryIds={secondaryCategoryIds}
            onToggleSecondaryCategory={toggleSecondaryCategory}
            interventionTypeIds={interventionTypeIds}
            onToggleIntervention={toggleIntervention}
            beneficiaryGroupIds={beneficiaryGroupIds}
            onToggleBeneficiary={toggleBeneficiary}
            crisisContextIds={crisisContextIds}
            onToggleContext={toggleContext}
            operationalPhaseId={operationalPhaseId}
            onSelectPhase={setOperationalPhaseId}
            orgNatureId={orgNatureId}
            onSelectOrgNature={setOrgNatureId}
            selectedChannels={selectedChannels}
            onToggleChannel={toggleDigitalChannel}
            onUpdateChannelUrl={updateChannelUrl}
            contentGoalIds={contentGoalIds}
            onToggleContentGoal={toggleContentGoal}
            fundingModelIds={fundingModelIds}
            onToggleFundingModel={toggleFundingModel}
            categories={categories}
            allCategories={allCategories}
            primaryCategory={primaryCategory}
            secondaryCategories={secondaryCategories}
            interventions={interventions}
            beneficiaries={beneficiaries}
            contexts={contexts}
            phases={phases}
            channels={channels}
            contentGoals={contentGoals}
            fundingModels={fundingModels}
            orgStructures={orgStructures}
            categorySearchQuery={categorySearchQuery}
            onCategorySearchChange={setCategorySearchQuery}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleSaveAndAdd}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white rounded-xl text-xs font-bold transition shadow-lg shadow-[#7030A0]/25 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>حفظ وتثبيت المبادرة في سجل نور الأماني السيادي</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW 3: REGISTERED INITIATIVES WITH CONSOLIDATED FORMULAS */}
      {managerTab === 'INITIATIVES_REGISTRY' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3 bg-[#FAF8F4] dark:bg-slate-950/60 p-4 rounded-xl border border-stone-200 dark:border-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-200">
                سجل المبادرات الإنسانية الرقمية المصنفة في المنصة
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                كل مبادرة موثقة بصيغتها الدقيقة: [القضية] + [الفئة] + [السياق] + [التدخل] + [القنوات الرقمية].
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('NATURAL_PARSER');
                setManagerTab('NLP_TESTER');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تصنيف مبادرة جديدة</span>
            </button>
          </div>

          {initiatives.length === 0 ? (
            <div className="text-center py-12 bg-[#FAF8F4] dark:bg-slate-950/40 rounded-xl border border-stone-200 dark:border-slate-800/80 space-y-3">
              <HeartHandshake className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">لا توجد مبادرات محفوظة بعد في السجل</div>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                استخدم المحلل الذكي أعلاه لإضافة مبادرات وتصنيفها متعدد الأبعاد.
              </p>
              <button
                type="button"
                onClick={() => setManagerTab('NLP_TESTER')}
                className="px-4 py-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-bold rounded-lg transition cursor-pointer"
              >
                جرب الآن
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {initiatives.map((init) => (
                <div
                  key={init.id}
                  className="bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800/90 rounded-xl p-4 space-y-3 hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 text-[10px] font-bold">
                          {init.primaryCategoryNameArabic || 'قضية إنسانية'}
                        </span>
                        <h5 className="text-xs font-bold text-slate-900 dark:text-white">{init.initiativeTitle}</h5>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">{init.summaryDescription}</p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{init.verifiedStatus}</span>
                    </div>
                  </div>

                  {/* Formula */}
                  <div className="bg-white dark:bg-slate-900/80 p-3 rounded-lg border border-stone-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                      التوصيف المعياري للمبادرة:
                    </span>
                    مبادرة مستهدفةً مستفيدين في سياق الأزمة المعنية عبر التدخلات الإنسانية المعينة وتوثيق ذلك عبر المنصات الرقمية.
                  </div>

                  <div className="flex flex-wrap gap-2 text-[10px] text-slate-600 dark:text-slate-400 pt-1">
                    <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800">
                      القنوات: {init.digitalChannels?.map((c) => c.platform).join(', ') || 'YouTube'}
                    </span>
                    <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800">
                      المرحلة: {init.operationalPhaseId}
                    </span>
                    <span className="bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800">
                      الهيكل: {init.orgNatureId}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 4: AXES MATRIX */}
      {managerTab === 'AXES_MATRIX' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4" />
              <span>أنواع التدخلات الإنسانية ({interventions.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300">
              {interventions.map((inv) => (
                <li key={inv.id} className="bg-white dark:bg-slate-900/70 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                  <div className="font-bold text-slate-900 dark:text-slate-200">{inv.nameArabic}</div>
                  <div className="text-[10px] text-slate-500">{inv.description}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-cyan-700 dark:text-cyan-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>الفئات السكانية المستفيدة ({beneficiaries.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300">
              {beneficiaries.map((ben) => (
                <li key={ben.id} className="bg-white dark:bg-slate-900/70 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                  <div className="font-bold text-slate-900 dark:text-slate-200">{ben.nameArabic}</div>
                  <div className="text-[10px] text-slate-500">{ben.vulnerabilityFactor}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>سياقات الأزمات الإنسانية ({contexts.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-700 dark:text-slate-300">
              {contexts.map((ctx) => (
                <li key={ctx.id} className="bg-white dark:bg-slate-900/70 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                  <div className="font-bold text-slate-900 dark:text-slate-200">{ctx.nameArabic}</div>
                  <div className="text-[10px] text-slate-500">طبيعة الأزمة: {ctx.nature}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
