import React, { useMemo } from 'react';
import { AlertTriangle, LayoutGrid, RefreshCw, ShieldCheck, Sliders } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';

export type AdminMobileSubTab = 'WEIGHTS' | 'VERIFICATION' | 'REPORTS' | 'SWEEPER';

export interface AdminMobileNavProps {
  activeSubTab?: AdminMobileSubTab;
  onSelectSubTab?: (subTab: AdminMobileSubTab) => void;
  onOpenPortalsSheet: () => void;
  lang: Language;
}

export const AdminMobileNav: React.FC<AdminMobileNavProps> = React.memo(({
  activeSubTab = 'WEIGHTS',
  onSelectSubTab,
  onOpenPortalsSheet,
  lang,
}) => {
  const t = translations[lang];

  const navItems = useMemo<
    Array<{
      id: AdminMobileSubTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
    }>
  >(
    () => [
      { id: 'WEIGHTS', label: t.mobileNavAdminWeights, icon: Sliders },
      { id: 'VERIFICATION', label: t.mobileNavAdminVerify, icon: ShieldCheck },
      { id: 'REPORTS', label: t.mobileNavAdminReports, icon: AlertTriangle },
      { id: 'SWEEPER', label: t.mobileNavAdminSweeper, icon: RefreshCw },
    ],
    [t]
  );

  return (
    <nav
      aria-label={t.mobileNavAdminAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 border-t border-rose-200 dark:border-rose-500/30 backdrop-blur-2xl px-1.5 py-1 pb-safe flex items-center justify-between shadow-xl dark:shadow-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 select-none"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSubTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectSubTab?.(item.id)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
              isActive
                ? 'text-rose-800 dark:text-rose-300 font-black bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110 text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400'}`} />
            <span className="truncate max-w-[60px]">{item.label}</span>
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
