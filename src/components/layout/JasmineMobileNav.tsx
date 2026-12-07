import React from 'react';
import { Award, Compass, HelpCircle, ShieldCheck, Sparkles } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';

export interface JasmineMobileNavProps {
  onOpenPortalsSheet: () => void;
  lang: Language;
}

export const JasmineMobileNav: React.FC<JasmineMobileNavProps> = React.memo(({
  onOpenPortalsSheet,
  lang,
}) => {
  const t = translations[lang];

  return (
    <nav
      aria-label={t.mobileNavJasmineAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 border-t border-amber-200 dark:border-amber-500/30 backdrop-blur-2xl px-1.5 py-1 pb-safe flex items-center justify-between shadow-xl dark:shadow-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 select-none"
    >
      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-amber-800 dark:text-amber-300 font-black bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 min-h-[44px]">
        <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        <span>{t.mobileNavJasmineEndorsements}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-slate-600 dark:text-slate-400 min-h-[44px]">
        <Award className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <span>{t.mobileNavJasmineFigures}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-slate-600 dark:text-slate-400 min-h-[44px]">
        <ShieldCheck className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <span>{t.mobileNavJasmineSovereignty}</span>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-slate-600 dark:text-slate-400 min-h-[44px]">
        <HelpCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" />
        <span>{t.mobileNavJasmineGuidance}</span>
      </div>

      <button
        type="button"
        onClick={onOpenPortalsSheet}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/70 dark:bg-indigo-950/30"
      >
        <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span className="truncate max-w-[60px] font-bold">
          {t.mobileNavSectors}
        </span>
      </button>
    </nav>
  );
});
