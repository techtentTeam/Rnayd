import React, { useMemo } from 'react';
import { BarChart3, FolderArchive, Globe, LayoutGrid, MessageSquare, Video } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';

export interface SupporterMobileNavProps {
  activeTab?: string;
  onSelectTab?: (tab: string) => void;
  onOpenPortalsSheet: () => void;
  lang: Language;
}

export const SupporterMobileNav: React.FC<SupporterMobileNavProps> = React.memo(({
  activeTab = 'overview',
  onSelectTab,
  onOpenPortalsSheet,
  lang,
}) => {
  const t = translations[lang];

  const navItems = useMemo(
    () => [
      { id: 'overview', label: t.mobileNavSupporterOverview, icon: BarChart3 },
      { id: 'my_media', label: t.mobileNavSupporterSponsored, icon: Video },
      { id: 'guidance', label: t.mobileNavSupporterGuidance, icon: MessageSquare },
      { id: 'explore', label: t.mobileNavSupporterExplore, icon: Globe },
      { id: 'vault', label: t.mobileNavSupporterVault, icon: FolderArchive },
    ],
    [t]
  );

  return (
    <nav
      aria-label={t.mobileNavSupporterAria}
      className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-950/95 border-t border-amber-200 dark:border-amber-500/30 backdrop-blur-2xl px-1.5 py-1 pb-safe flex items-center justify-between shadow-xl dark:shadow-2xl text-[10px] font-bold text-slate-600 dark:text-slate-400 select-none"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTab?.(item.id)}
            className={`flex-1 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-all duration-200 min-h-[44px] min-w-[44px] touch-manipulation active:scale-95 ${
              isActive
                ? 'text-amber-800 dark:text-amber-400 font-black bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110 text-amber-600 dark:text-amber-400' : ''}`} />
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
