import React from 'react';
import { Shield } from 'lucide-react';

import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { COLOR_THEMES } from '../config/headerNavConfig';
import { getVisibleFooterSectorLinks } from '../lib/headerNavigationUtils';

interface FooterProps {
  lang: Language;
  role?: UserRole;
  currentTab?: string;
  onNavigate?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = React.memo(({
  lang,
  role = 'SUPPORTER',
  currentTab = 'home',
  onNavigate,
}) => {
  const t = translations[lang];
  const sectorLinks = React.useMemo(() => getVisibleFooterSectorLinks(role), [role]);

  return (
    <footer className="relative z-10 bg-[#F4EFE6] dark:bg-slate-950 border-t border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs pt-4 pb-20 md:pb-4 px-2 sm:px-3 lg:px-4 px-safe-edge mt-3">
      <div className="max-w-[1680px] mx-auto flex flex-col lg:flex-row justify-between items-start gap-4 lg:gap-8">
        {/* Brand & Purpose */}
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
            <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.platformName}</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
            {t.footerPhilosophyDesc}
          </p>
        </div>

        {/* Platform Sectors Quick Links */}
        <div className="w-full lg:w-auto lg:min-w-[360px] shrink-0">
          <h4 className="text-slate-900 dark:text-white font-semibold mb-2 border-b border-stone-300/80 dark:border-slate-800 pb-1">
            {t.footerSectorsTitle}
          </h4>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1">
            {sectorLinks.map((item) => {
              const ItemIcon = item.icon;
              const theme = COLOR_THEMES[item.color];
              const isActive = currentTab === item.tab;
              const label = item.labelKey ? t[item.labelKey] : item.labelEn;
              const linkId = `footer-${item.tab}-sector-link`;
              const isElevatedItem = item.tab === 'analytics' || item.tab === 'errors' || item.tab === 'admin';

              return (
                <li key={item.tab}>
                  <button
                    id={linkId}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => onNavigate?.(item.tab)}
                    className={`w-full min-h-[40px] px-2 py-1.5 rounded-lg flex items-center gap-1.5 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border ${
                      isActive
                        ? `${theme.bg} ${theme.text} ${theme.border} font-bold`
                        : isElevatedItem
                          ? `border-transparent ${theme.text} font-semibold hover:bg-white/70 dark:hover:bg-slate-900/80`
                          : 'border-transparent text-slate-700 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-slate-900/80 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <ItemIcon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isActive || isElevatedItem ? theme.iconColor : 'text-slate-500 dark:text-slate-400'
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="max-w-[1680px] mx-auto border-t border-stone-300/60 dark:border-slate-900 mt-4 pt-3 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500">
        <p>
          © 2026 {t.platformName} - {t.footerArchitectUnit}.
        </p>
        <p className="mt-1 sm:mt-0 font-mono">
          v1.0.4-GazaPilot (Enterprise Release)
        </p>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
