import React, { useCallback, useMemo, useState } from 'react';
import { Home } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { HeaderControlsToolbar } from './header/HeaderControlsToolbar';
import { PrimaryNavTabsBar } from './header/PrimaryNavTabsBar';
import { HeaderBrandIdentity } from './header/HeaderBrandIdentity';
import { HeaderCurtainDrawer } from './header/HeaderCurtainDrawer';
import { HeaderImmunityBar } from './header/HeaderImmunityBar';
import { useHeaderDropdown } from '../hooks/useHeaderDropdown';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationBellStateProps } from './NotificationBell';
import { getHeaderCurtainLabels } from '../lib/i18n/bundles/bundle3a/headerNavLabels';
import { getHeaderImmunityLabels } from '../lib/i18n/bundles/bundle3a/headerImmunityLabels';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string, context?: Record<string, unknown>) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  role: UserRole;
  onOpenSettings: () => void;
  isSettingsOpen?: boolean;
  onOpenAiAssistant?: () => void;
  onOpenFocusMode?: () => void;
  supportedChannelsCount?: number;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
}

/**
 * Sovereign Header Shell (Tier 1 & Tier 2 Orchestrator)
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-0929-HEADER-PURGE-ROLE-BADGE-150]
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 * Single authoritative instance of useNotifications(role) shared between mobile and desktop toolbars.
 */
export const Header: React.FC<HeaderProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  role,
  onOpenSettings,
  isSettingsOpen = false,
  onOpenAiAssistant,
  onOpenFocusMode,
  supportedChannelsCount = 0,
}) => {
  const t = translations[lang];
  const curtainLabels = useMemo(() => getHeaderCurtainLabels(lang), [lang]);
  const immunityLabels = useMemo(() => getHeaderImmunityLabels(lang), [lang]);
  const [isCurtainExpanded, setIsCurtainExpanded] = useState(false);

  const {
    immunitySummary,
    verifyImmunityNow,
    dispatchHeaderNavigation,
  } = useHeaderDropdown({ isCurtainExpanded });
  const notificationsHook = useNotifications(role, currentTab, lang);

  const notificationState = useMemo<NotificationBellStateProps>(
    () => ({
      roleNotifications: notificationsHook.roleNotifications,
      filteredRoleNotifications: notificationsHook.filteredRoleNotifications,
      filterMode: notificationsHook.filterMode,
      setFilterMode: notificationsHook.setFilterMode,
      roleUnreadCount: notificationsHook.roleUnreadCount,
      hasOwnedRoleNotifications: notificationsHook.hasOwnedRoleNotifications,
      isGuestMode: notificationsHook.isGuestMode,
      permission: notificationsHook.permission,
      isSoundEnabled: notificationsHook.isSoundEnabled,
      notificationError: notificationsHook.notificationError,
      requestPermission: notificationsHook.requestPermission,
      clearNotificationError: notificationsHook.clearNotificationError,
      markAsRead: notificationsHook.markAsRead,
      markAllAsRead: notificationsHook.markAllAsRead,
      clearRoleNotifications: notificationsHook.clearRoleNotifications,
      toggleSound: notificationsHook.toggleSound,
    }),
    [
      notificationsHook.roleNotifications,
      notificationsHook.filteredRoleNotifications,
      notificationsHook.filterMode,
      notificationsHook.setFilterMode,
      notificationsHook.roleUnreadCount,
      notificationsHook.hasOwnedRoleNotifications,
      notificationsHook.isGuestMode,
      notificationsHook.permission,
      notificationsHook.isSoundEnabled,
      notificationsHook.notificationError,
      notificationsHook.requestPermission,
      notificationsHook.clearNotificationError,
      notificationsHook.markAsRead,
      notificationsHook.markAllAsRead,
      notificationsHook.clearRoleNotifications,
      notificationsHook.toggleSound,
    ]
  );

  const handleHeaderNavigate = useCallback(
    (tab: string, context?: Record<string, unknown>) => {
      dispatchHeaderNavigation(tab, role, setCurrentTab, context);
    },
    [dispatchHeaderNavigation, role, setCurrentTab]
  );

  const handleNavigateHome = useCallback(() => {
    handleHeaderNavigate('home');
  }, [handleHeaderNavigate]);

  const handleToggleCurtain = useCallback(() => {
    setIsCurtainExpanded((prev) => !prev);
  }, []);

  return (
    <header className="sticky top-0 z-40 pt-safe-edge bg-transparent">
      <div className="relative z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-stone-200/90 dark:border-slate-800/90 shadow-sm dark:shadow-2xl">
        {/* 1️⃣ TIER 1: TOP IDENTITY & SOVEREIGN CONTROL LAYER */}
        <div className="bg-white/95 dark:bg-slate-950 px-1.5 sm:px-3 lg:px-4 px-safe-edge py-1.5 sm:py-2 border-b border-stone-200/80 dark:border-slate-800/80 w-full max-w-full">
          <div className="max-w-[1680px] mx-auto grid grid-cols-[auto_minmax(0,1fr)_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-1.5 sm:gap-3 w-full min-w-0">
            {/* Start Edge: Home Button (Elevated to site name's former position) */}
            <div className="flex items-center justify-self-start shrink-0">
              <button
                id="header-nav-home"
                type="button"
                aria-current={currentTab === 'home' ? 'page' : undefined}
                onClick={handleNavigateHome}
                title={t.navHome}
                aria-label={t.navHome}
                className={`group relative flex items-center gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer select-none text-xs ${
                  currentTab === 'home'
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/50 ring-1 ring-emerald-500/20 dark:ring-emerald-400/40 font-bold shadow-sm dark:shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                    : 'bg-white/70 dark:bg-transparent text-slate-700 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-slate-800/90 hover:text-slate-950 dark:hover:text-white border border-stone-200/80 dark:border-slate-800/60 font-medium'
                }`}
              >
                <Home
                  className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                    currentTab === 'home'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  } transition-transform group-hover:scale-110`}
                />
                <span className="hidden sm:inline">{t.navHome}</span>
              </button>
            </div>

            {/* Center: Platform Brand Identity */}
            <div className="flex items-center justify-center justify-self-center min-w-0">
              <HeaderBrandIdentity
                platformName={t.platformName}
                lang={lang}
                onNavigateHome={handleNavigateHome}
              />
            </div>

            {/* End Edge: Controls Toolbar */}
            <div className="flex items-center justify-self-end gap-1 sm:gap-2 shrink-0">
              <HeaderControlsToolbar
                lang={lang}
                role={role}
                onNavigateTab={handleHeaderNavigate}
                onOpenSettings={onOpenSettings}
                isSettingsOpen={isSettingsOpen}
                onOpenAiAssistant={onOpenAiAssistant}
                notificationState={notificationState}
                isMobile
              />
              <HeaderControlsToolbar
                lang={lang}
                role={role}
                onNavigateTab={handleHeaderNavigate}
                onOpenSettings={onOpenSettings}
                isSettingsOpen={isSettingsOpen}
                onOpenAiAssistant={onOpenAiAssistant}
                notificationState={notificationState}
              />
            </div>
          </div>
        </div>

        {/* 2️⃣ TIER 2: DESKTOP/IPAD HORIZONTAL NAVIGATION PILL BAR */}
        <PrimaryNavTabsBar
          currentTab={currentTab}
          setCurrentTab={handleHeaderNavigate}
          lang={lang}
          role={role}
          supportedChannelsCount={supportedChannelsCount}
          onOpenFocusMode={onOpenFocusMode}
        />
      </div>

      {/* 3️⃣ HIDDEN PEEKING SLIDING HEADER CURTAIN (Live Immunity & Server Connection Bar) */}
      <HeaderCurtainDrawer
        isExpanded={isCurtainExpanded}
        onToggle={handleToggleCurtain}
        labels={curtainLabels}
      >
        <HeaderImmunityBar
          summary={immunitySummary}
          labels={immunityLabels}
          onRecheck={verifyImmunityNow}
        />
      </HeaderCurtainDrawer>
    </header>
  );
});

Header.displayName = 'Header';
