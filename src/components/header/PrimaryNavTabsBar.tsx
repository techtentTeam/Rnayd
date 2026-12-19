import React from 'react';
import { Target } from 'lucide-react';
import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import {
  COLOR_THEMES,
  PRIMARY_NAV_TABS,
} from '../../config/headerNavConfig';
import {
  getVisiblePrimaryNavTabs,
  isPrimaryNavTabActive,
  resolveSecondarySectorContext,
} from '../../lib/headerNavigationUtils';

export interface PrimaryNavTabsBarProps {
  currentTab: string;
  setCurrentTab: (tab: string, context?: Record<string, unknown>) => void;
  lang: Language;
  role?: UserRole;
  supportedChannelsCount?: number;
  onOpenFocusMode?: () => void;
}

/**
 * Sovereign Primary Navigation Tabs Bar (Tier 2 Pill Bar)
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-0930-NAV-ROLE-FILTER-162]
 * [CMD-2026-1118-HEADER-ARTERIAL-NAV-212]
 * Single Responsibility: Renders horizontal cross-sector navigation tabs + active sub-sector context.
 * Dumb UI: Purely props-driven with zero side effects.
 */
export const PrimaryNavTabsBar: React.FC<PrimaryNavTabsBarProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  role = 'SUPPORTER',
  supportedChannelsCount = 0,
  onOpenFocusMode,
}) => {
  const t = translations[lang];

  const visibleTabs = React.useMemo(
    () => getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, role).filter((item) => item.tab !== 'home'),
    [role]
  );

  const secondarySector = React.useMemo(
    () => resolveSecondarySectorContext(currentTab, role),
    [currentTab, role]
  );

  const SecondaryIcon = secondarySector?.icon;
  const secondaryTheme = secondarySector ? COLOR_THEMES[secondarySector.color] : null;
  const secondaryParentLabel = secondarySector ? t[secondarySector.parentLabelKey] : '';

  return (
    <div className="hidden md:block bg-[#F7F4EC]/95 dark:bg-slate-900/90 border-b border-stone-200/80 dark:border-slate-800/80 px-2 sm:px-3 lg:px-4 px-safe-edge py-1 w-full max-w-full">
      <div className="max-w-[1680px] mx-auto flex items-center justify-between gap-2 overflow-x-auto scrollbar-none py-0.5 w-full">
        <nav className="flex items-center gap-1.5 text-xs font-medium shrink-0" role="tablist">
          {visibleTabs.map((item) => {
            const NavIcon = item.icon;
            const isActive = isPrimaryNavTabActive(item, currentTab);
            const theme = COLOR_THEMES[item.color];
            const tabLabel = t[item.labelKey];
            const badgeLabel = item.badgeKey ? t[item.badgeKey] : '';

            return (
              <React.Fragment key={item.id}>
                <button
                  id={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setCurrentTab(item.tab)}
                  className={`group relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer select-none ${
                    isActive
                      ? `${theme.bg} ${theme.text} border ${theme.border} font-bold ${theme.shadow}`
                      : 'bg-white/70 dark:bg-transparent text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800/90 hover:text-slate-950 dark:hover:text-white border border-stone-200/80 dark:border-slate-800/60'
                  }`}
                  title={tabLabel}
                >
                  <span className="relative flex items-center justify-center">
                    <NavIcon
                      className={`w-3.5 h-3.5 ${isActive ? theme.iconColor : 'text-slate-500 dark:text-slate-400'} transition-transform group-hover:scale-110`}
                    />
                    {isActive && item.hasPulse && (
                      <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-500 dark:bg-emerald-400 rounded-full animate-ping" />
                    )}
                  </span>
                  <span>{tabLabel}</span>

                  {item.hasCounter && supportedChannelsCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black rounded-full bg-amber-500 text-white dark:text-slate-950 shadow-sm">
                      {supportedChannelsCount}
                    </span>
                  )}

                  {item.badgeKey && (!item.hasCounter || supportedChannelsCount === 0) && (
                    <span className="hidden xl:inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded bg-stone-100 dark:bg-slate-950/80 text-slate-600 dark:text-slate-400 border border-stone-200 dark:border-slate-800">
                      {badgeLabel}
                    </span>
                  )}
                </button>

                {item.tab === 'publisher' && onOpenFocusMode && (
                  <button
                    id="header-nav-focus-mode"
                    type="button"
                    onClick={onOpenFocusMode}
                    aria-haspopup="dialog"
                    className="px-3 sm:px-3.5 py-1.5 rounded-xl bg-sky-50/80 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 text-sky-800 dark:text-slate-300 hover:bg-sky-100 dark:hover:text-white dark:hover:border-cyan-500/40 transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap select-none"
                    title={t.headerFocusTitle || t.focusedMode}
                  >
                    <Target className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
                    <span>{t.headerFocusMode || t.focusedMode}</span>
                  </button>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {secondarySector && SecondaryIcon && secondaryTheme && (
          <div
            aria-current="page"
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-bold whitespace-nowrap shrink-0 ${secondaryTheme.bg} ${secondaryTheme.text} ${secondaryTheme.border}`}
          >
            <SecondaryIcon className={`w-3.5 h-3.5 shrink-0 ${secondaryTheme.iconColor}`} />
            <span>{t[secondarySector.labelKey]}</span>
            <span className="text-stone-400 dark:text-slate-600">|</span>
            <button
              type="button"
              onClick={() => setCurrentTab(secondarySector.parentTab)}
              className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
              title={`${t.navBackToPrefix} ${secondaryParentLabel}`}
            >
              {secondaryParentLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

PrimaryNavTabsBar.displayName = 'PrimaryNavTabsBar';
