import React from 'react';
import { motion } from 'motion/react';
import { Language } from '../../types';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

interface StopwatchDurationSelectorProps {
  lang?: Language;
  isAr?: boolean;
  showPostSessionPrompt: boolean;
  isRunning: boolean;
  selectedMinutes: number;
  onSelectMinutes: (mins: number) => void;
  onRegisterClick?: () => void;
  onDismissPostPrompt: () => void;
}

export const StopwatchDurationSelector: React.FC<StopwatchDurationSelectorProps> = React.memo(({
  lang,
  isAr,
  showPostSessionPrompt,
  isRunning,
  selectedMinutes,
  onSelectMinutes,
  onRegisterClick,
  onDismissPostPrompt,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const c = getBundle3cCore(resolvedLang);

  if (showPostSessionPrompt) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-500/30 text-center flex flex-col items-center"
      >
        <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-2">
          {c.swThanksTitle}
        </h3>
        <p className="text-[11px] text-slate-700 dark:text-slate-300 mb-4 max-w-sm">
          {c.swThanksDesc}
        </p>
        <div className="flex gap-2 w-full max-w-xs">
          <button
            type="button"
            onClick={() => {
              onDismissPostPrompt();
              if (onRegisterClick) onRegisterClick();
            }}
            className="flex-1 py-2 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition cursor-pointer"
          >
            {c.swCreateAccountBtn}
          </button>
          <button
            type="button"
            onClick={onDismissPostPrompt}
            className="flex-1 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 font-bold text-xs transition cursor-pointer"
          >
            {c.swLaterBtn}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="pt-1 flex flex-col justify-center">
      <div className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold mb-1.5">
        {c.swDurationLabel}
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-wrap items-center justify-center lg:justify-start gap-2"
      >
        {[5, 10, 15, 20, 30].map((mins) => (
          <button
            key={mins}
            type="button"
            onClick={() => onSelectMinutes(mins)}
            disabled={isRunning}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer min-h-[36px] ${
              selectedMinutes === mins && !isRunning
                ? 'bg-[#7030A0] text-white font-black shadow-md'
                : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:bg-[#F4EFE6] dark:hover:bg-slate-800 border border-stone-300 dark:border-slate-800'
            } ${isRunning ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {mins} {c.swMinsUnit}
          </button>
        ))}
      </motion.div>
    </div>
  );
});

StopwatchDurationSelector.displayName = 'StopwatchDurationSelector';
