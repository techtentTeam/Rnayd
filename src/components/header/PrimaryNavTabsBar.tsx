import React from 'react';
import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import {
  COLOR_THEMES,
  PRIMARY_NAV_TABS,
} from '../../config/headerNavConfig';

export interface PrimaryNavTabsBarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  role?: UserRole;
  supportedChannelsCount?: number;
}

/**
 * Sovereign Primary Navigation Tabs Bar (Tier 2 Pill Bar)
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-0930-NAV-ROLE-FILTER-162]
 * Single Responsibility: Renders horizontal cross-sector navigation tabs.
 * Dumb UI: Purely props-driven with zero side effects.
 */
export const PrimaryNavTabsBar: React.FC<PrimaryNavTabsBarProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  role = 'SUPPORTER',
  supportedChannelsCount = 0,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const visibleTabs = React.useMemo(() => {
    return PRIMARY_NAV_TABS.filter((item) => {
      if (!item.requiredRoles || item.requiredRoles.length === 0) return true;
      return item.requiredRoles.includes(role);
    });
  }, [role]);

  return (
    <div className="bg-slate-900/90 border-b border-slate-800/80 px-2 sm:px-4 py-1.5 w-full max-w-full">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto scrollbar-none py-0.5 w-full">
        <nav className="flex items-center gap-1.5 text-xs font-medium shrink-0" role="tablist">
          {visibleTabs.map((item) => {
            const NavIcon = item.icon;
            const isActive = item.matchTabs ? item.matchTabs.includes(currentTab) : currentTab === item.tab;
            const theme = COLOR_THEMES[item.color];

            return (
              <button
                key={item.id}
                id={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCurrentTab(item.tab)}
                className={`group relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer select-none ${
                  isActive
                    ? `${theme.bg} ${theme.text} border ${theme.border} font-bold ${theme.shadow}`
                    : 'text-slate-300 hover:bg-slate-800/90 hover:text-white border border-slate-800/60'
                }`}
                title={t[item.labelKey] || (isAr ? item.labelAr : item.labelEn)}
              >
                <span className="relative flex items-center justify-center">
                  <NavIcon
                    className={`w-3.5 h-3.5 ${isActive ? theme.iconColor : 'text-slate-400'} transition-transform group-hover:scale-110 ${
                      isActive && item.hasPulse ? 'animate-pulse' : ''
                    }`}
                  />
                  {isActive && item.hasPulse && (
                    <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                  )}
                </span>
                <span>{t[item.labelKey] || (isAr ? item.labelAr : item.labelEn)}</span>

                {/* Counter Badge if active and present */}
                {item.hasCounter && supportedChannelsCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black rounded-full bg-amber-500 text-slate-950 shadow-sm animate-pulse">
                    {supportedChannelsCount}
                  </span>
                )}

                {/* Sector Tag Badge */}
                {item.badgeAr && (!item.hasCounter || supportedChannelsCount === 0) && (
                  <span className="hidden xl:inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-950/80 text-slate-400 border border-slate-800">
                    {(item.badgeKey && t[item.badgeKey]) || (isAr ? item.badgeAr : item.badgeEn)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
});

PrimaryNavTabsBar.displayName = 'PrimaryNavTabsBar';
