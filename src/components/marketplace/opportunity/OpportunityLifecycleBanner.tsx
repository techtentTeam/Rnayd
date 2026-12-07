import React, { useMemo } from 'react';
import { Award, Clock, Sparkles, Target, TrendingUp } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';
import { calculateMonetizationProgress } from '../../../lib/monetizationEngine';

interface OpportunityLifecycleBannerProps {
  publisher: Publisher;
  lang: Language;
}

/**
 * OPPORTUNITY LIFECYCLE BANNER
 * [الأمر السيادي رقم 1.1 والعملية 226] [CMD-2026-1014-ADAPTIVE-LIFECYCLE-INTEGRATION-226]
 * 
 * Adaptive Dumb UI Component displaying publisher lifecycle stage automatically:
 * 1. REGISTRATION / VERIFICATION_PENDING -> "قيد التدقيق والاعتماد الميداني" (Field Audit & Verification Pending)
 * 2. ACTIVE_SUPPORT / GROWTH -> "فرصة عادلة • تكافؤ الظهور ومحرك العدالة" (Fair Opportunity & Equity)
 * 3. DALAL_TRANSITION -> مسطرة التقدم نحو شروط التسييل المستقل وعتبة الكرامة (Dignity Monetization Progress)
 * 4. RAEDA_SUCCESS / GRADUATED -> "نجاح واكتفاء • تسييل مستدام موثق" (Sustainable Success & Verified Monetization)
 * 
 * Protocols: Protocol 18 (Dumb UI), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield), Zero-Wasted-Pixel Law
 */
export const OpportunityLifecycleBanner: React.FC<OpportunityLifecycleBannerProps> = React.memo(({
  publisher,
  lang,
}) => {
  const t = translations[lang] || translations.ar;
  const isAr = lang === 'ar';
  const stage = publisher.lifecycleStage || 'ACTIVE_SUPPORT';
  const isPendingAudit = stage === 'REGISTRATION' || stage === 'VERIFICATION_PENDING' || publisher.status === 'PENDING';
  const isDalal = stage === 'DALAL_TRANSITION' || (!isPendingAudit && publisher.isNearMonetization);
  const isRaeda = stage === 'RAEDA_SUCCESS' || stage === 'GRADUATED';
  const isActiveSupport = !isPendingAudit && !isDalal && !isRaeda;

  const monetizationProgress = useMemo(() => {
    if (!isDalal) return 0;
    return calculateMonetizationProgress(publisher, 80);
  }, [publisher, isDalal]);

  // Stage 1: Registration & Field Audit Review
  if (isPendingAudit) {
    return (
      <div
        id={`lifecycle-banner-audit-${publisher.id}`}
        className="bg-amber-50 border-amber-300 dark:bg-amber-950/40 border dark:border-amber-500/40 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-xs text-xs"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-amber-100 border-amber-300 dark:bg-amber-500/20 border dark:border-amber-500/40 flex items-center justify-center shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-amber-900 dark:text-amber-300 block truncate">
              {isAr ? 'قيد التدقيق والاعتماد الميداني' : 'Field Audit & Verification Pending'}
            </span>
            <span className="text-[10px] text-amber-700 dark:text-amber-400/80 block truncate">
              {isAr ? 'تخضع القناة لبروتوكول التحقق والنزاهة الرقمية' : 'Undergoing forensic integrity and verification review'}
            </span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 border dark:border-amber-500/30 shrink-0">
          {isAr ? 'مراجعة أولية' : 'Pending'}
        </span>
      </div>
    );
  }

  // Stage 3: Dalal Sector (Monetization & Dignity Threshold Progress)
  if (isDalal) {
    return (
      <div
        id={`lifecycle-banner-dalal-${publisher.id}`}
        className="bg-gradient-to-r from-amber-50 via-[#FAF8F4] to-white dark:from-amber-950/40 dark:via-slate-900 dark:to-slate-950 border border-amber-300 dark:border-amber-500/40 rounded-xl p-2.5 space-y-1.5 shadow-xs text-xs"
      >
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <Target className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="font-extrabold text-amber-800 dark:text-amber-300 text-[11px] truncate">
              {isAr ? 'عتبة التسييل المستقل • قطاع دلال' : 'Monetization Threshold • Dalal Sector'}
            </span>
          </div>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border-amber-300 dark:text-amber-300 dark:bg-amber-500/20 px-2 py-0.5 rounded-full border dark:border-amber-500/30 shrink-0">
            {monetizationProgress}%
          </span>
        </div>

        {/* Progress Bar towards Dignity Monetization Threshold */}
        <div className="space-y-1">
          <div className="w-full bg-stone-200 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden border border-stone-200 dark:border-slate-700/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 via-emerald-400 to-teal-400 transition-all duration-500"
              style={{ width: `${monetizationProgress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-400">
            <span>{t.dignityMonetizationReadinessLabel || (isAr ? 'الجاهزية للتسييل وعتبة الكرامة:' : 'Dignity Readiness:')}</span>
            <span className="text-amber-700 dark:text-amber-400 font-semibold">{monetizationProgress}%</span>
          </div>
        </div>
      </div>
    );
  }

  // Stage 4: Raeda Sector (Sustainable Self-Reliance & Monetization Success)
  if (isRaeda) {
    return (
      <div
        id={`lifecycle-banner-raeda-${publisher.id}`}
        className="bg-gradient-to-r from-amber-50 via-emerald-50 to-teal-50 dark:from-amber-950/40 dark:via-emerald-950/40 dark:to-teal-950/30 border border-amber-300 dark:border-amber-400/40 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-xs text-xs"
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-amber-100 border-amber-300 dark:bg-amber-500/20 border dark:border-amber-400/50 flex items-center justify-center shrink-0 shadow-inner">
            <Award className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-amber-900 dark:text-amber-200 block truncate">
              {isAr ? 'نجاح واكتفاء • تسييل مستدام موثق' : 'Sustainable Success • Verified Monetization'}
            </span>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block truncate">
              {isAr ? 'حققت القناة الاكتفاء الذاتي والتسييل الميداني بنجاح' : 'Achieved full independent monetization and self-reliance'}
            </span>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-400/20 dark:text-amber-200 border dark:border-amber-400/40 shrink-0">
          {isAr ? 'قطاع رائدة' : 'Raeda Sector'}
        </span>
      </div>
    );
  }

  // Stage 2: Active Support & Fair Opportunity Rotation (Default Active State)
  return (
    <div
      id={`lifecycle-banner-active-${publisher.id}`}
      className="bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/30 border dark:border-emerald-500/30 rounded-xl p-2 flex items-center justify-between gap-2 shadow-xs text-xs"
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="font-bold text-emerald-800 dark:text-emerald-300 text-[11px] truncate">
          {isAr ? 'فرصة عادلة • تكافؤ الظهور ومحرك العدالة' : 'Fair Opportunity • FairEngine Equity'}
        </span>
      </div>
      <div className="flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-400 shrink-0 font-mono">
        <TrendingUp className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
        <span>{publisher.fairScore || 50}/100</span>
      </div>
    </div>
  );
});

OpportunityLifecycleBanner.displayName = 'OpportunityLifecycleBanner';
