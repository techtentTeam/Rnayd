import React from 'react';
import { AlertTriangle, Compass, RefreshCw, ShieldCheck, Sliders } from 'lucide-react';

import { Language } from '../../types';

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
  const isAr = lang === 'ar';

  const navItems: Array<{
    id: AdminMobileSubTab;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'WEIGHTS', labelAr: 'المحرك', labelEn: 'FairEngine', icon: Sliders },
    { id: 'VERIFICATION', labelAr: 'التحقق', labelEn: 'Verify', icon: ShieldCheck },
    { id: 'REPORTS', labelAr: 'البلاغات', labelEn: 'Reports', icon: AlertTriangle },
    { id: 'SWEEPER', labelAr: 'المكنسة', labelEn: 'Sweeper', icon: RefreshCw },
  ];

  return (
    <nav
      aria-label={isAr ? 'شريط تنقل لوحة الإدارة والحوكمة' : 'Admin & Governance Mobile Navigation'}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-950/95 border-t border-rose-500/30 backdrop-blur-2xl px-1.5 py-1 pb-safe flex items-center justify-between shadow-2xl text-[10px] font-bold text-slate-400 select-none"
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
                ? 'text-rose-300 font-black bg-rose-500/10 border border-rose-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110 text-rose-400' : 'text-slate-400'}`} />
            <span className="truncate max-w-[60px]">
              {isAr ? item.labelAr : item.labelEn}
            </span>
          </button>
        );
      })}

      {/* Portals Switcher Button */}
      <button
        type="button"
        onClick={onOpenPortalsSheet}
        className="flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-indigo-400 hover:text-indigo-300 transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 border border-indigo-500/20 bg-indigo-950/30"
      >
        <Compass className="w-4 h-4 text-indigo-400" />
        <span className="truncate max-w-[60px] font-bold">
          {isAr ? 'القطاعات' : 'Sectors'}
        </span>
      </button>
    </nav>
  );
});
