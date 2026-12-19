import React from 'react';
import { Bot, LayoutGrid, Radio, Sparkles, TrendingUp } from 'lucide-react';

import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import { isGeneralMobileMoreTabActive } from '../../lib/headerNavigationUtils';

export interface GeneralMobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenPortalsSheet: () => void;
  onOpenAiAssistant?: () => void;
  lang: Language;
  role?: UserRole;
}

export const GeneralMobileNav: React.FC<GeneralMobileNavProps> = React.memo(({
  currentTab,
  setCurrentTab,
  onOpenPortalsSheet,
  onOpenAiAssistant,
  lang,
  role = 'SUPPORTER',
}) => {
  const t = translations[lang];
  const isMoreActive = isGeneralMobileMoreTabActive(currentTab, role);

  return (
    <nav
      aria-label={t.mobileNavGeneralAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 border-t border-stone-200 dark:border-slate-800/90 backdrop-blur-2xl px-2 py-1 pb-safe flex items-center justify-around shadow-xl dark:shadow-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 select-none"
    >
      {onOpenAiAssistant && (
        <button
          type="button"
          onClick={onOpenAiAssistant}
          title={t.aiAssistant}
          aria-label={t.aiAssistant}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 bg-gradient-to-r from-amber-50 via-emerald-50 to-teal-50 dark:from-amber-500/20 dark:via-emerald-500/15 dark:to-teal-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:border-amber-400"
        >
          <Bot className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span className="truncate max-w-[68px]">{t.aiAssistant}</span>
        </button>
      )}

      <button
        type="button"
        aria-current={currentTab === 'core' ? 'page' : undefined}
        onClick={() => setCurrentTab('core')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
          currentTab === 'core'
            ? 'text-emerald-700 dark:text-emerald-400 font-extrabold bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30'
            : 'hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Radio className={`w-4 h-4 ${currentTab === 'core' ? 'text-emerald-600 dark:text-emerald-400 scale-110' : ''}`} />
        <span>{t.mobileNavCore}</span>
      </button>

      <button
        type="button"
        aria-current={currentTab === 'jasmine' ? 'page' : undefined}
        onClick={() => setCurrentTab('jasmine')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
          currentTab === 'jasmine'
            ? 'text-amber-800 dark:text-amber-400 font-extrabold bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30'
            : 'hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <Sparkles className={`w-4 h-4 ${currentTab === 'jasmine' ? 'text-amber-600 dark:text-amber-400 scale-110' : ''}`} />
        <span>{t.mobileNavJasmine}</span>
      </button>

      <button
        type="button"
        aria-current={currentTab === 'dalal' ? 'page' : undefined}
        onClick={() => setCurrentTab('dalal')}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
          currentTab === 'dalal'
            ? 'text-teal-800 dark:text-teal-400 font-extrabold bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-500/30'
            : 'hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <TrendingUp className={`w-4 h-4 ${currentTab === 'dalal' ? 'text-teal-600 dark:text-teal-400 scale-110' : ''}`} />
        <span>{t.mobileNavDalal}</span>
      </button>

      <button
        type="button"
        onClick={onOpenPortalsSheet}
        className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/70 dark:bg-indigo-950/30 ${
          isMoreActive
            ? 'text-indigo-700 dark:text-indigo-400 font-extrabold border-indigo-400 dark:border-indigo-500/50'
            : 'text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300'
        }`}
      >
        <LayoutGrid className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span>{t.mobileNavMore}</span>
      </button>
    </nav>
  );
});
