import React from 'react';
import { Activity, Cpu, Layers, Server } from 'lucide-react';
import { HelpTooltip } from '../common/HelpTooltip';


export const FutureExtensionsTab: React.FC = React.memo(() => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 text-xs font-semibold border border-purple-300 dark:border-purple-500/20">
            <Cpu className="w-3.5 h-3.5" />
            <span>تجهيز وإعداد التوسعات القادمة (Modular Expansion Nodes)</span>
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            بنية التطوير القادم والتوسيع البرمجي
          </h3>
        </div>
        <HelpTooltip id="cqm-admin-extensions-btn" helpKey="adminExtensions" accent="indigo" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#FAF8F4] dark:bg-slate-950 p-5 rounded-2xl border border-purple-200 dark:border-purple-500/30 space-y-3">
          <div className="p-2.5 rounded-xl bg-purple-100 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 w-fit">
            <Activity className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">رادار الرصد الفوري والتلمتري</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            وحدة قياس سرعة الاستجابة، استهلاك الذاكرة، ومعدلات الأخطاء المباشرة لكل شاشة بفرعية حقيقية.
          </p>
          <span className="inline-block text-[10px] text-purple-800 dark:text-purple-400 bg-purple-100 dark:bg-purple-500/10 px-2 py-0.5 rounded border border-purple-300 dark:border-purple-500/20 font-bold">
            جاهز للتفعيل (Node Ready)
          </span>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950 p-5 rounded-2xl border border-sky-200 dark:border-sky-500/30 space-y-3">
          <div className="p-2.5 rounded-xl bg-sky-100 dark:bg-sky-500/10 text-sky-700 dark:text-sky-400 w-fit">
            <Server className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">محرك مزامنة قاعدة البيانات السيادية</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            تجهيز المكونات للربط المباشر مع Cloud SQL PostgreSQL و Prisma ORM عند الاعتماد النهائي.
          </p>
          <span className="inline-block text-[10px] text-sky-800 dark:text-sky-400 bg-sky-100 dark:bg-sky-500/10 px-2 py-0.5 rounded border border-sky-300 dark:border-sky-500/20 font-bold">
            مجهز للمرحلة القادمة
          </span>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950 p-5 rounded-2xl border border-amber-200 dark:border-amber-500/30 space-y-3">
          <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 w-fit">
            <Layers className="w-5 h-5" />
          </div>
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">بوابة التوثيق البيومتري والشهادات</h4>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            ربط تسجيل الدخول بشهادات الأمان الرقمية للمشرفين والتحقق الثنائي عبر الأجهزة المعتمدة.
          </p>
          <span className="inline-block text-[10px] text-amber-800 dark:text-amber-400 bg-amber-100 dark:bg-amber-500/10 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-500/20 font-bold">
            مخطط المرحلة النهائية
          </span>
        </div>
      </div>
    </div>
  );
});

FutureExtensionsTab.displayName = 'FutureExtensionsTab';
