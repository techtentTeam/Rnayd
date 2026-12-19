import React, { useState, useEffect, useMemo } from 'react';
import { Bot, LayoutGrid, PlusCircle, Radio, ShieldCheck } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';

export interface PublisherMobileNavProps {
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
  onNavigateTab?: (tab: string) => void;
  onOpenPortalsSheet: () => void;
  onOpenAiAssistant?: () => void;
  lang: Language;
}

export const PublisherMobileNav: React.FC<PublisherMobileNavProps> = React.memo(({
  activeTab = 'stages',
  onSelectTab,
  onNavigateTab,
  onOpenPortalsSheet,
  onOpenAiAssistant,
  lang,
}) => {
  const t = translations[lang];
  const [currentActive, setCurrentActive] = useState(activeTab);

  useEffect(() => {
    setCurrentActive(activeTab);
  }, [activeTab]);

  const handleItemClick = (
    itemId: string,
    targetRoute?: string,
    elementId?: string
  ) => {
    if (targetRoute) {
      onNavigateTab?.(targetRoute);
      return;
    }

    setCurrentActive(itemId);
    onSelectTab?.(itemId);

    if (elementId && typeof document !== 'undefined') {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const navItems = useMemo(
    () => [
      { id: 'core', targetRoute: 'core', label: t.mobileNavPublisherDirectory, icon: Radio },
      { id: 'register', elementId: 'publisher-register-form', label: t.mobileNavPublisherRegister, icon: PlusCircle },
      { id: 'stages', elementId: 'publisher-lifecycle-pipeline', label: t.mobileNavPublisherPipeline, icon: ShieldCheck },
    ],
    [t]
  );

  return (
    <nav
      aria-label={t.mobileNavPublisherAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 border-t border-purple-200 dark:border-purple-500/30 backdrop-blur-2xl px-1.5 py-1 pb-safe flex items-center justify-between shadow-xl dark:shadow-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 select-none"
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
          <span className="truncate max-w-[62px]">{t.aiAssistant}</span>
        </button>
      )}

      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentActive === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleItemClick(item.id, item.targetRoute, item.elementId)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
              isActive
                ? 'text-purple-800 dark:text-purple-300 font-black bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/30 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110 text-purple-600 dark:text-purple-400' : ''}`} />
            <span className="truncate max-w-[62px]">{item.label}</span>
          </button>
        );
      })}

      <button
        type="button"
        onClick={onOpenPortalsSheet}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 border border-indigo-200 dark:border-indigo-500/20 bg-indigo-50/70 dark:bg-indigo-950/30"
      >
        <LayoutGrid className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
        <span className="truncate max-w-[60px] font-bold">{t.mobileNavSectors}</span>
      </button>
    </nav>
  );
});
