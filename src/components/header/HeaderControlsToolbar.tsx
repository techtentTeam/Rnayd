import React from 'react';
import {
  Settings,
} from 'lucide-react';
import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import { NotificationBell, NotificationBellStateProps } from '../NotificationBell';

export interface HeaderControlsToolbarProps {
  lang: Language;
  role?: UserRole;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  onOpenSettings: () => void;
  isSettingsOpen?: boolean;
  onOpenAiAssistant?: () => void;
  notificationState: NotificationBellStateProps;
  isMobile?: boolean;
}

/**
 * Sovereign Header Controls Toolbar (Pure Dumb UI)
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 * Dark/Light toggle and language selector live inside AppSettingsModal.
 * Focus Session button moved down into PrimaryNavTabsBar beside Publisher Portal.
 */
export const HeaderControlsToolbar: React.FC<HeaderControlsToolbarProps> = React.memo(({
  lang,
  role,
  onNavigateTab,
  onOpenSettings,
  isSettingsOpen = false,
  notificationState,
  isMobile = false,
}) => {
  const t = translations[lang];

  if (isMobile) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
        <NotificationBell
          lang={lang}
          role={role}
          onNavigateTab={onNavigateTab}
          notificationState={notificationState}
        />

        <button
          type="button"
          onClick={onOpenSettings}
          aria-haspopup="dialog"
          aria-expanded={isSettingsOpen}
          className="p-2 min-h-[44px] min-w-[38px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition cursor-pointer"
          title={t.headerSettings || 'Settings'}
          aria-label={t.headerSettings || 'Settings'}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="hidden md:flex items-center justify-end gap-1.5 lg:gap-2 shrink-0">
      <NotificationBell
        lang={lang}
        role={role}
        onNavigateTab={onNavigateTab}
        notificationState={notificationState}
      />

      <button
        type="button"
        onClick={onOpenSettings}
        aria-haspopup="dialog"
        aria-expanded={isSettingsOpen}
        title={t.headerSettings || 'Settings'}
        aria-label={t.headerSettings || 'Settings'}
        className="p-1.5 px-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition inline-flex items-center justify-center cursor-pointer shrink-0"
      >
        <Settings className="w-4 h-4 text-slate-950" />
      </button>
    </div>
  );
});

HeaderControlsToolbar.displayName = 'HeaderControlsToolbar';
