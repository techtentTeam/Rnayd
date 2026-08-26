import React, { useState, useMemo } from 'react';
import {
  HeartHandshake,
  Layers,
  Sparkles,
  Search,
  CheckCircle2,
  AlertTriangle,
  Users,
  Radio,
  BookOpen,
  Eye,
  ShieldCheck,
  TrendingUp,
  RefreshCw,
  Plus,
  Coins,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import { humanitarianTaxonomyService } from '../../services/humanitarianTaxonomyService';
import { useHumanitarianTaxonomy } from '../../hooks/useHumanitarianTaxonomy';
import { HumanitarianTaxonomySelector } from '../common/HumanitarianTaxonomySelector';
import { HumanitarianInitiativeProfile } from '../../modules/humanitarian-taxonomy/types';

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
    <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-6 shadow-2xl" dir="rtl">
      {/* Header and KPI Overview */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
            <HeartHandshake className="w-4 h-4" />
            <span>منظومة تصنيف المبادرات الإنسانية والتطوعية غير الربحية ذات المحتوى الرقمي</span>
          </div>
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <span>إدارة شجرة التصنيف الإنساني متعددة الأبعاد (18 أُم معيارية)</span>
          </h3>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            المنظومة المعرفية المستقلة لتصنيف المبادرات وفق أبعاد: [القضية الإنسانية] ← [نوع التدخل] ← [الفئة المستفيدة] ← [سياق الأزمة] ← [مرحلة العمل]، مع عزل تام للطبقة الرقمية والتمويلية.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 font-mono">
            {stats.rootCategoriesCount} أمهات تصنيفية
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-xs text-emerald-300 font-mono">
            {stats.registeredInitiativesCount} مبادرة مسجلة
          </span>
        </div>
      </div>

      {/* Internal Navigation Subtabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setManagerTab('TAXONOMY_ADMIN')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'TAXONOMY_ADMIN'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-400" />
          <span>الأمهات الـ 18 ومعايير الاستجابة</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('NLP_TESTER')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'NLP_TESTER'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>المحلل والمصنف التفاعلي (مربّع الحوار الذكي)</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('INITIATIVES_REGISTRY')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'INITIATIVES_REGISTRY'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <Users className="w-4 h-4 text-cyan-400" />
          <span>سجل المبادرات الإنسانية المصنفة ({initiatives.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setManagerTab('AXES_MATRIX')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            managerTab === 'AXES_MATRIX'
              ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-950/50'
              : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4 text-purple-400" />
          <span>مصفوفة الأبعاد الستة وقنوات المحتوى</span>
        </button>
      </div>

      {/* VIEW 1: 18 ROOT CATEGORIES MANAGEMENT */}
      {managerTab === 'TAXONOMY_ADMIN' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-200">
                فهرس الأمهات الـ 18 المعياري للعمل الإنساني (Non-Profit & Humanitarian Roots)
              </h4>
              <p className="text-xs text-slate-400">
                مطابق لمعايير تنسيق الشؤون الإنسانية (UN OCHA Cluster System) ومنظمة الصحة العالمية (WHO).
              </p>
            </div>

            <div className="relative w-72">
              <input
                type="text"
                value={categorySearchQuery}
                onChange={(e) => setCategorySearchQuery(e.target.value)}
                placeholder="ابحث بالاسم، الكلمات الدلالية، المرجع..."
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500 pr-8"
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
                    ? 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                    : 'bg-slate-950/40 border-slate-800/40 opacity-60'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        الأم {cat.order < 10 ? `0${cat.order}` : cat.order} • {cat.code}
                      </span>
                      <h5 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                        <span
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: cat.accentColor }}
                        ></span>
                        <span>{cat.nameArabic}</span>
                      </h5>
                      <span className="text-[10px] text-slate-400 font-sans">{cat.nameEnglish}</span>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-700 text-slate-300">
                      {cat.standardReference}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-300 leading-relaxed bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/60">
                    {cat.shortDescription}
                  </p>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-emerald-400 block">المجالات الفرعية:</span>
                    <div className="flex flex-wrap gap-1">
                      {cat.subDomains.map((sub, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[10px] text-slate-500">
                    الكلمات المفتاحية: {cat.keywords.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleCategoryStatus(cat.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                      cat.isActive
                        ? 'bg-slate-800 text-slate-300 hover:bg-rose-950/60 hover:text-rose-300'
                        : 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900'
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
              className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-emerald-950/60 cursor-pointer"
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
          <div className="flex items-center justify-between gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
            <div>
              <h4 className="text-sm font-bold text-slate-200">
                سجل المبادرات الإنسانية الرقمية المصنفة في المنصة
              </h4>
              <p className="text-xs text-slate-400">
                كل مبادرة موثقة بصيغتها الدقيقة: [القضية] + [الفئة] + [السياق] + [التدخل] + [القنوات الرقمية].
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setActiveTab('NATURAL_PARSER');
                setManagerTab('NLP_TESTER');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>تصنيف مبادرة جديدة</span>
            </button>
          </div>

          {initiatives.length === 0 ? (
            <div className="text-center py-12 bg-slate-950/40 rounded-xl border border-slate-800/80 space-y-3">
              <HeartHandshake className="w-10 h-10 text-slate-600 mx-auto" />
              <div className="text-xs font-bold text-slate-400">لا توجد مبادرات محفوظة بعد في السجل</div>
              <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                استخدم المحلل الذكي أعلاه لإضافة مبادرات وتصنيفها متعدد الأبعاد.
              </p>
              <button
                type="button"
                onClick={() => setManagerTab('NLP_TESTER')}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg transition"
              >
                جرب الآن
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {initiatives.map((init) => (
                <div
                  key={init.id}
                  className="bg-slate-950 border border-slate-800/90 rounded-xl p-4 space-y-3 hover:border-emerald-500/40 transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                          {init.primaryCategoryNameArabic || 'قضية إنسانية'}
                        </span>
                        <h5 className="text-xs font-bold text-white">{init.initiativeTitle}</h5>
                      </div>
                      <p className="text-[11px] text-slate-400">{init.summaryDescription}</p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{init.verifiedStatus}</span>
                    </div>
                  </div>

                  {/* Formula */}
                  <div className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <span className="text-[10px] font-bold text-emerald-400 block mb-1">
                      التوصيف المعياري للمبادرة:
                    </span>
                    مبادرة مستهدفةً مستفيدين في سياق الأزمة المعنية عبر التدخلات الإنسانية المعينة وتوثيق ذلك عبر المنصات الرقمية.
                  </div>

                  <div className="flex flex-wrap gap-2 text-[10px] text-slate-400 pt-1">
                    <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      القنوات: {init.digitalChannels?.map((c) => c.platform).join(', ') || 'YouTube'}
                    </span>
                    <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                      المرحلة: {init.operationalPhaseId}
                    </span>
                    <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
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
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4" />
              <span>أنواع التدخلات الإنسانية ({interventions.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-300">
              {interventions.map((inv) => (
                <li key={inv.id} className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                  <div className="font-bold text-slate-200">{inv.nameArabic}</div>
                  <div className="text-[10px] text-slate-500">{inv.description}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <Users className="w-4 h-4" />
              <span>الفئات السكانية المستفيدة ({beneficiaries.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-300">
              {beneficiaries.map((ben) => (
                <li key={ben.id} className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                  <div className="font-bold text-slate-200">{ben.nameArabic}</div>
                  <div className="text-[10px] text-slate-500">{ben.vulnerabilityFactor}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
            <h5 className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>سياقات الأزمات الإنسانية ({contexts.length})</span>
            </h5>
            <ul className="space-y-1.5 text-[11px] text-slate-300">
              {contexts.map((ctx) => (
                <li key={ctx.id} className="bg-slate-900/70 p-2 rounded-lg border border-slate-800/80">
                  <div className="font-bold text-slate-200">{ctx.nameArabic}</div>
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
