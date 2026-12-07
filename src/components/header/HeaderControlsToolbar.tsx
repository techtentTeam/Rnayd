import React, { useMemo } from 'react';
import {
  Globe,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Target,
} from 'lucide-react';
import { Language, UserRole } from '../../types';
import { LANGUAGE_OPTIONS, translations } from '../../lib/i18n';
import { NotificationBell, NotificationBellStateProps } from '../NotificationBell';
import {
  getLocalizedNotificationCenterLabels,
  getThemeToggleLabels,
} from '../../lib/i18n/bundles/bundle3a/headerNavLabels';

export interface HeaderControlsToolbarProps {
  lang: Language;
  onSelectLanguage: (lang: Language) => void;
  role?: UserRole;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  onOpenSettings: () => void;
  isSettingsOpen?: boolean;
  onOpenAiAssistant?: () => void;
  onOpenFocusMode?: () => void;
  notificationState: NotificationBellStateProps;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isMobile?: boolean;
}

/**
 * Sovereign Header Controls Toolbar (Pure Dumb UI)
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 */
export const HeaderControlsToolbar: React.FC<HeaderControlsToolbarProps> = React.memo(({
  lang,
  onSelectLanguage,
  role,
  onNavigateTab,
  onOpenSettings,
  isSettingsOpen = false,
  onOpenAiAssistant,
  onOpenFocusMode,
  notificationState,
  isDarkMode = false,
  onToggleDarkMode,
  isMobile = false,
}) => {
  const t = translations[lang];
  const labels = useMemo(() => getLocalizedNotificationCenterLabels(lang), [lang]);
  const themeLabels = useMemo(() => getThemeToggleLabels(lang), [lang]);
  const themeTooltip = isDarkMode ? themeLabels.switchToLight : themeLabels.switchToDark;

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onSelectLanguage(e.target.value as Language);
  };

  if (isMobile) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
        <NotificationBell
          lang={lang}
          role={role}
          onNavigateTab={onNavigateTab}
          notificationState={notificationState}
        />

        {onToggleDarkMode && (
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-amber-600 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title={themeTooltip}
            aria-label={themeTooltip}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        )}

        <div className="flex items-center gap-1 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl px-1.5 py-1">
          <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <select
            value={lang}
            onChange={handleLanguageChange}
            aria-label={labels.langSelectAria}
            className="bg-transparent text-[11px] text-slate-700 dark:text-slate-300 font-bold focus:outline-none cursor-pointer max-w-[55px]"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
                {opt.shortCode}
              </option>
            ))}
          </select>
        </div>

        {onOpenAiAssistant && (
          <button
            type="button"
            onClick={onOpenAiAssistant}
            className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:text-white cursor-pointer"
            title={t.aiAssistant}
            aria-label={t.aiAssistant}
          >
            <Sparkles className="w-4 h-4 text-amber-500 dark:text-amber-400" />
          </button>
        )}

        {onOpenFocusMode && (
          <button
            type="button"
            onClick={onOpenFocusMode}
            aria-haspopup="dialog"
            className="p-2 rounded-xl bg-sky-50 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 text-sky-700 dark:text-cyan-400 hover:bg-sky-100 dark:hover:text-cyan-300 dark:hover:border-cyan-500/40 transition-colors cursor-pointer"
            title={t.headerFocusTitle || t.focusedMode}
          >
            <Target className="w-4 h-4" />
            <span className="sr-only">{t.headerFocusTitle || t.focusedMode}</span>
          </button>
        )}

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

      {onToggleDarkMode && (
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="p-1.5 px-2.5 rounded-xl bg-amber-50/90 dark:bg-slate-900 border border-amber-200/90 dark:border-slate-800 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
          title={themeTooltip}
          aria-label={themeTooltip}
        >
          {isDarkMode ? (
            <Sun className="w-3.5 h-3.5 text-amber-400" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-slate-700" />
          )}
          <span className="hidden xl:inline">{isDarkMode ? themeLabels.lightName : themeLabels.darkName}</span>
        </button>
      )}

      {onOpenAiAssistant && (
        <button
          type="button"
          onClick={onOpenAiAssistant}
          className="px-2.5 lg:px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-50 via-emerald-50 to-teal-50 dark:from-amber-500/20 dark:via-emerald-500/15 dark:to-teal-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 hover:border-amber-400 dark:hover:text-white transition flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
          title={t.aiAssistant}
          aria-label={t.aiAssistant}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
          <span className="hidden lg:inline">{t.aiAssistant}</span>
        </button>
      )}

      {onOpenFocusMode && (
        <button
          type="button"
          onClick={onOpenFocusMode}
          aria-haspopup="dialog"
          className="px-2.5 lg:px-3 py-1.5 rounded-xl bg-sky-50/80 dark:bg-slate-900 border border-sky-200 dark:border-slate-800 text-sky-800 dark:text-slate-300 hover:bg-sky-100 dark:hover:text-white dark:hover:border-cyan-500/40 transition-all flex items-center gap-1.5 text-xs font-bold shadow-xs cursor-pointer whitespace-nowrap"
          title={t.headerFocusTitle || t.focusedMode}
        >
          <Target className="w-3.5 h-3.5 text-sky-600 dark:text-cyan-400" />
          <span className="hidden lg:inline">{t.headerFocusMode || t.focusedMode}</span>
        </button>
      )}

      <div className="flex items-center gap-1 bg-stone-50 dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl px-2 py-1">
        <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <select
          value={lang}
          onChange={handleLanguageChange}
          aria-label={labels.langSelectAria}
          className="bg-transparent text-xs text-slate-700 dark:text-slate-300 font-medium focus:outline-none cursor-pointer max-w-[92px] lg:max-w-none"
        >
          {LANGUAGE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-white">
              {opt.fullLabel}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={onOpenSettings}
        aria-haspopup="dialog"
        aria-expanded={isSettingsOpen}
        title={t.headerSettings || 'Settings'}
        aria-label={t.headerSettings || 'Settings'}
        className="px-2.5 lg:px-3 py-1.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer whitespace-nowrap"
      >
        <Settings className="w-3.5 h-3.5 text-slate-950" />
        <span className="hidden sm:inline">{t.headerSettings || 'Settings'}</span>
      </button>
    </div>
  );
});

HeaderControlsToolbar.displayName = 'HeaderControlsToolbar';
