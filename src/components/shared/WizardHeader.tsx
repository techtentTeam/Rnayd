import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Language } from '../../types';
import { isRTL } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../../lib/i18n/bundles/bundle3b';

export interface WizardHeaderProps {
  currentStep: number;
  onBack?: () => void;
  title: string;
  isAr?: boolean;
  lang?: Language;
}

export const WizardHeader: React.FC<WizardHeaderProps> = ({
  currentStep,
  onBack,
  title,
  isAr = true,
  lang,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const j = getBundle3bJasmine(resolvedLang);

  return (
    <div className="sticky top-0 z-30 flex items-center justify-between w-full py-2.5 px-3 sm:px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-stone-200 dark:border-slate-800/80 mb-4 rounded-xl shadow-sm dark:shadow-md transition-all">
      <div className="flex items-center gap-2">
        {onBack && (
          <button
            onClick={onBack}
            type="button"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] active:scale-95 transition-all rounded-lg border border-[#5E9639]/60 dark:border-[#7FBC56]/50 shadow-sm cursor-pointer min-h-[38px] touch-manipulation"
            aria-label={j.whBackAria}
          >
            {rtl ? (
              <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
            ) : (
              <ArrowLeft className="w-3.5 h-3.5 text-slate-950" />
            )}
            <span>{j.whBackBtn}</span>
          </button>
        )}
        <h2 className="text-xs sm:text-sm font-bold text-amber-700 dark:text-amber-400 truncate max-w-[200px] sm:max-w-xs">{title}</h2>
      </div>

      <div className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300 bg-[#FAF8F4] dark:bg-slate-800/90 px-2.5 py-1 rounded-full border border-stone-200 dark:border-slate-700/60 flex items-center gap-1">
        <span>{j.whStepWord}</span>
        <span className="text-amber-700 dark:text-amber-400 font-extrabold">{currentStep}</span>
        <span>{j.whOfThree}</span>
      </div>
    </div>
  );
};
