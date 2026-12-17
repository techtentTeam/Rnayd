import React, { useCallback, useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { HeaderControlsToolbar } from './header/HeaderControlsToolbar';
import { PrimaryNavTabsBar } from './header/PrimaryNavTabsBar';
import { HeaderBrandIdentity } from './header/HeaderBrandIdentity';
import { useHeaderDropdown } from '../hooks/useHeaderDropdown';
import { useNotifications } from '../hooks/useNotifications';
import { NotificationBellStateProps } from './NotificationBell';
import { getLocalizedNotificationCenterLabels } from '../lib/i18n/bundles/bundle3a/headerNavLabels';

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
  setLang,
  role,
  onOpenSettings,
  isSettingsOpen = false,
  onOpenAiAssistant,
  onOpenFocusMode,
  supportedChannelsCount = 0,
  isDarkMode = false,
  onToggleDarkMode,
}) => {
  const t = translations[lang];
  const labels = useMemo(() => getLocalizedNotificationCenterLabels(lang), [lang]);

  const { isOnline, handleLanguageSelect, dispatchHeaderNavigation } = useHeaderDropdown();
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

  const onSelectLanguage = useCallback(
    (selectedLang: Language) => {
      handleLanguageSelect(selectedLang, setLang);
    },
    [handleLanguageSelect, setLang]
  );

  return (
    <header className="sticky top-0 z-40 pt-safe-edge bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-b border-stone-200/90 dark:border-slate-800/90 shadow-sm dark:shadow-2xl">
      {/* 1️⃣ TIER 1: TOP IDENTITY & SOVEREIGN CONTROL LAYER */}
      <div className="bg-white/95 dark:bg-slate-950 px-1.5 sm:px-3 lg:px-4 px-safe-edge py-1.5 sm:py-2 border-b border-stone-200/80 dark:border-slate-800/80 w-full max-w-full">
        <div className="max-w-[1680px] mx-auto flex items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
          {/* Brand Identity */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-3 min-w-0">
            <HeaderBrandIdentity
              platformName={t.platformName}
              lang={lang}
              onNavigateHome={handleNavigateHome}
            />

            {/* Mobile Controls Toolbar */}
            <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
              <HeaderControlsToolbar
                lang={lang}
                onSelectLanguage={onSelectLanguage}
                role={role}
                onNavigateTab={handleHeaderNavigate}
                onOpenSettings={onOpenSettings}
                isSettingsOpen={isSettingsOpen}
                onOpenAiAssistant={onOpenAiAssistant}
                onOpenFocusMode={onOpenFocusMode}
                notificationState={notificationState}
                isDarkMode={isDarkMode}
                onToggleDarkMode={onToggleDarkMode}
                isMobile
              />
            </div>
          </div>

          {/* Tablet / Desktop Controls Layer */}
          <div className="hidden md:flex items-center justify-end gap-2 lg:gap-2.5 shrink-0">
            {/* Sovereign Immunity Status Pill */}
            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50/90 dark:bg-slate-900/80 border border-emerald-200 dark:border-slate-800 text-[11px] font-bold whitespace-nowrap"
              title={t.headerImmunityTitle}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="text-emerald-800 dark:text-emerald-300">{t.headerImmunity}</span>
              <span className="text-stone-300 dark:text-slate-700">|</span>
              <span className={isOnline ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
                {isOnline ? labels.onlineLabel : labels.offlineLabel}
              </span>
            </div>

            <HeaderControlsToolbar
              lang={lang}
              onSelectLanguage={onSelectLanguage}
              role={role}
              onNavigateTab={handleHeaderNavigate}
              onOpenSettings={onOpenSettings}
              isSettingsOpen={isSettingsOpen}
              onOpenAiAssistant={onOpenAiAssistant}
              onOpenFocusMode={onOpenFocusMode}
              notificationState={notificationState}
              isDarkMode={isDarkMode}
              onToggleDarkMode={onToggleDarkMode}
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
      />
    </header>
  );
});

Header.displayName = 'Header';
