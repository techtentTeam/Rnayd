import React from 'react';
import { AlertTriangle, HeartHandshake, Plus, ShieldCheck, Users } from 'lucide-react';
import type {
  CrisisContext,
  HumanitarianInitiativeProfile,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
} from '../../modules/humanitarian-taxonomy/types';

interface InitiativesRegistryProps {
  initiatives: HumanitarianInitiativeProfile[];
  onStartNewClassification: () => void;
}

export const AdminHumanitarianInitiativesRegistry: React.FC<InitiativesRegistryProps> = ({
  initiatives,
  onStartNewClassification,
}) => (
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
        onClick={onStartNewClassification}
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
          onClick={onStartNewClassification}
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
);

interface AxesMatrixProps {
  interventions: HumanitarianInterventionType[];
  beneficiaries: TargetBeneficiaryGroup[];
  contexts: CrisisContext[];
}

export const AdminHumanitarianAxesMatrix: React.FC<AxesMatrixProps> = ({
  interventions,
  beneficiaries,
  contexts,
}) => (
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
);
