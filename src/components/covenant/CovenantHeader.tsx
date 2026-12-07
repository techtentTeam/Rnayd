import React, { useMemo } from 'react';
import { Crown, ArrowRight, ArrowLeft, ShieldCheck, Award } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';

interface CovenantHeaderProps {
  isAr?: boolean;
  lang?: Language;
  onBackToSupporterPortal?: () => void;
  onBackToHome?: () => void;
}

export const CovenantHeader: React.FC<CovenantHeaderProps> = ({
  isAr,
  lang,
  onBackToSupporterPortal,
  onBackToHome,
}) => {
  const effectiveLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(effectiveLang);
  const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-[#FAF8F4] to-blue-50/80 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950 border-2 border-blue-200 dark:border-blue-500/40 p-5 sm:p-7 shadow-xl shadow-blue-900/10 dark:shadow-2xl dark:shadow-blue-950/50"
    >
      <div className="absolute top-0 end-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 start-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-blue-700 dark:from-blue-600 dark:via-indigo-700 dark:to-slate-950 border-2 border-blue-300 dark:border-blue-400/50 flex items-center justify-center text-amber-200 dark:text-amber-300 shadow-lg shadow-blue-900/20 dark:shadow-xl dark:shadow-blue-900/60 shrink-0">
            <Crown className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-50 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-400/40">
                [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-400/40">
                {o.covSectorBadge}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-wide">
              {o.covTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
          {onBackToSupporterPortal && (
            <button
              type="button"
              onClick={onBackToSupporterPortal}
              className="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              {rtl ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{o.covBackSectorBtn}</span>
            </button>
          )}
          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="blue" />
          <HelpTooltip id="cqm-covenant-header-btn" helpKey="covenantHeader" lang={effectiveLang} accent="indigo" />
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-blue-200/80 dark:border-blue-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="flex items-start gap-2 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-500/30 rounded-xl p-3">
          <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-blue-800 dark:text-blue-300 block font-bold">{o.covSponsorshipTitle}</strong>
            <span className="text-slate-700 dark:text-slate-300 text-[11px]">{o.covSponsorshipDesc}</span>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-[#F4EFE6]/90 dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800 rounded-xl p-3">
          <Award className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-700 dark:text-emerald-400 block font-bold">{o.covSupporterGateTitle}</strong>
            <span className="text-slate-600 dark:text-slate-400 text-[11px]">{o.covSupporterGateDesc}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
