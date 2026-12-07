/**
 * Humanitarian Natural Statement Parser Tab (NLP & Suggestion Card)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import { HumanitarianClassificationSuggestion } from '../../modules/humanitarian-taxonomy/types';

export interface HumanitarianNaturalParserTabProps {
  naturalStatement: string;
  onNaturalStatementChange: (val: string) => void;
  isAnalyzing: boolean;
  suggestion: HumanitarianClassificationSuggestion | null;
  onRunAnalysis: (text?: string) => void;
  onApplySuggestion: (sug: HumanitarianClassificationSuggestion) => void;
}

const PRESET_EXAMPLES = [
  'نحن نساعد أطفالاً نازحين من خلال توفير الطعام والتعليم وننشر ما نفعله على يوتيوب للحصول على مشاهدات ودعم.',
  'توزيع وجبات يومية ومياه شرب للأسر المحاصرة في المخيمات وتوثيق العمليات عبر تيك توك وإنستغرام.',
  'إنشاء عيادة متنقلة وتوفير أدوية مجانية لمرضى الفشل الكلوي والأمراض المزمنة في مناطق الحرب.',
  'ترميم المنازل المتضررة بعد الزلزال وتوفير خيام ومستلزمات الشتاء للأسر التي فقدت بيوتها.',
  'تمكين الأمهات والأرامل من خلال ورش خياطة وتمليك أدوات إنتاج لتحقيق دخل مستدام.',
];

export const HumanitarianNaturalParserTab: React.FC<HumanitarianNaturalParserTabProps> = React.memo(({
  naturalStatement,
  onNaturalStatementChange,
  isAnalyzing,
  suggestion,
  onRunAnalysis,
  onApplySuggestion,
}) => {
  return (
    <div className="bg-gradient-to-b from-white to-[#FAF8F4] dark:from-slate-900/90 dark:to-slate-950/90 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-md dark:shadow-xl">
      <div className="space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              ما القضية التي تعمل مبادرتك على معالجتها؟ (باللغة الطبيعية)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              اكتب وصفاً عفوياً لما تقدمه مبادرتك، وسيقوم المحرك الذكي بتحليله واقتراح كافة الأبعاد الإنسانية والرقمية.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative">
          <textarea
            value={naturalStatement}
            onChange={(e) => onNaturalStatementChange(e.target.value)}
            placeholder="مثال: نحن فريق شبابي نساعد أطفالاً نازحين في المخيمات عبر توفير وجبات طعام ساخنة وصفوف تعليم بديلة، ونوثق ذلك على يوتيوب وتيك توك لحشد الدعم..."
            rows={3}
            className="w-full bg-white dark:bg-slate-950/90 border border-stone-300 dark:border-slate-800 rounded-xl p-4 text-xs sm:text-sm text-slate-900 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all resize-none shadow-inner"
          />
          <button
            type="button"
            onClick={() => onRunAnalysis()}
            disabled={isAnalyzing || !naturalStatement.trim()}
            className="absolute bottom-3 left-3 flex items-center gap-2 px-4 py-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>جارٍ الاستخلاص والتصنيف...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-amber-200 dark:text-amber-300" />
                <span>تحليل واقتراح الأبعاد الإنسانية</span>
              </>
            )}
          </button>
        </div>

        {/* Quick Example Chips */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">أو جرب أحد النماذج الميدانية الجاهزة:</span>
          <div className="flex flex-wrap gap-2">
            {PRESET_EXAMPLES.map((ex, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  onNaturalStatementChange(ex);
                  onRunAnalysis(ex);
                }}
                className="text-[11px] font-bold text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 px-3 py-1.5 rounded-lg text-right transition-all cursor-pointer"
              >
                «{ex.slice(0, 48)}...»
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Suggestion Card */}
      {suggestion && (
        <div className="bg-white dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/30 rounded-xl p-5 space-y-4 shadow-lg dark:shadow-xl">
          <div className="flex items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 rounded-lg text-xs font-bold">
                اقترحنا لك (نسبة الثقة: {suggestion.confidenceScore}%)
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400">
                بناءً على الأبعاد المعيارية للعمل الإنساني
              </span>
            </div>
            <button
              type="button"
              onClick={() => onApplySuggestion(suggestion)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>اعتماد الاقتراح وتعبئة الأبعاد</span>
            </button>
          </div>

          <p className="text-xs text-slate-700 dark:text-slate-300 bg-[#F4EFE6] dark:bg-slate-900/80 p-3 rounded-lg border border-stone-200 dark:border-slate-800">
            {suggestion.explanationArabic}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 block">
                1. القضية الإنسانية الأساسية
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedPrimaryCategory.nameArabic}
              </span>
              {suggestion.suggestedSecondaryCategories.length > 0 && (
                <div className="text-[10px] text-slate-600 dark:text-slate-400 pt-1">
                  ثانوية: {suggestion.suggestedSecondaryCategories.map((c) => c.nameArabic).join('، ')}
                </div>
              )}
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 block">
                2. نوع التدخل الإنساني
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedInterventions.map((i) => i.nameArabic).join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-cyan-700 dark:text-cyan-400 block">
                3. الفئات السكانية المستفيدة
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedBeneficiaries.map((b) => b.nameArabic).join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 block">
                4. سياق الأزمة / الحاجة
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedContexts.map((c) => c.nameArabic).join(' + ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400 block">
                5. قنوات التوثيق والوصول
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedChannels.join(' • ')}
              </span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1">
              <span className="text-[11px] font-semibold text-purple-700 dark:text-purple-400 block">
                6. الهدف والنموذج الاقتصادي
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                {suggestion.suggestedContentGoals.map((g) => g.nameArabic).slice(0, 1).join(', ')} / {suggestion.suggestedFundingModels.map((m) => m.nameArabic).slice(0, 1).join(', ')}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
