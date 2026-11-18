import React, { useMemo } from 'react';
import {
  Globe,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react';
import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import { NotificationBell, NotificationBellStateProps } from '../NotificationBell';
import { getNotificationCenterLabels } from '../../lib/notificationRoleUtils';

export interface HeaderControlsToolbarProps {
  lang: Language;
  onSelectLanguage: (lang: Language) => void;
  role?: UserRole;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  onOpenSettings: () => void;
  onOpenAiAssistant?: () => void;
  onOpenFocusMode?: () => void;
  notificationState: NotificationBellStateProps;
  isMobile?: boolean;
}

/**
 * Sovereign Header Controls Toolbar (Pure Dumb UI)
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 * Purged direct translationService side-effect & dead reading-mode props.
 */
export const HeaderControlsToolbar: React.FC<HeaderControlsToolbarProps> = React.memo(({
  lang,
  onSelectLanguage,
  role,
  onNavigateTab,
  onOpenSettings,
  onOpenAiAssistant,
  onOpenFocusMode,
  notificationState,
  isMobile = false,
}) => {
  const t = translations[lang];
  const labels = useMemo(() => getNotificationCenterLabels(lang), [lang]);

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

        <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-1.5 py-1">
          <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <select
            value={lang}
            onChange={handleLanguageChange}
            aria-label={labels.langSelectAria}
            className="bg-transparent text-[11px] text-slate-300 font-bold focus:outline-none cursor-pointer max-w-[55px]"
          >
            <option value="ar" className="bg-slate-900 text-white">AR</option>
            <option value="en" className="bg-slate-900 text-white">EN</option>
            <option value="fa" className="bg-slate-900 text-white">FA</option>
            <option value="ur" className="bg-slate-900 text-white">UR</option>
            <option value="fr" className="bg-slate-900 text-white">FR</option>
            <option value="es" className="bg-slate-900 text-white">ES</option>
            <option value="de" className="bg-slate-900 text-white">DE</option>
            <option value="tr" className="bg-slate-900 text-white">TR</option>
            <option value="id" className="bg-slate-900 text-white">ID</option>
            <option value="ru" className="bg-slate-900 text-white">RU</option>
            <option value="zh" className="bg-slate-900 text-white">ZH</option>
            <option value="ja" className="bg-slate-900 text-white">JA</option>
            <option value="pt" className="bg-slate-900 text-white">PT</option>
            <option value="hi" className="bg-slate-900 text-white">HI</option>
            <option value="sw" className="bg-slate-900 text-white">SW</option>
          </select>
        </div>

        {onOpenAiAssistant && (
          <button
            type="button"
            onClick={onOpenAiAssistant}
            className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:text-white cursor-pointer"
            title={t.aiAssistant}
            aria-label={t.aiAssistant}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
          </button>
        )}

        {onOpenFocusMode && (
          <button
            type="button"
            onClick={onOpenFocusMode}
            aria-haspopup="dialog"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:text-cyan-300 hover:border-cyan-500/40 transition-colors cursor-pointer"
            title={t.headerFocusTitle || t.focusedMode}
          >
            <Target className="w-4 h-4" />
            <span className="sr-only">{t.headerFocusTitle || t.focusedMode}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
          title={t.headerSettings || 'Settings'}
          aria-label={t.headerSettings || 'Settings'}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="hidden md:flex flex-wrap items-center justify-end gap-2.5 w-full md:w-auto">
      <NotificationBell
        lang={lang}
        role={role}
        onNavigateTab={onNavigateTab}
        notificationState={notificationState}
      />

      {onOpenAiAssistant && (
        <button
          type="button"
          onClick={onOpenAiAssistant}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-teal-500/20 border border-amber-500/40 text-amber-300 hover:text-white hover:border-amber-400 transition flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
          title={t.aiAssistant}
          aria-label={t.aiAssistant}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span className="hidden lg:inline">{t.aiAssistant}</span>
        </button>
      )}

      {onOpenFocusMode && (
        <button
          type="button"
          onClick={onOpenFocusMode}
          aria-haspopup="dialog"
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 hover:bg-slate-850 transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
          title={t.headerFocusTitle || t.focusedMode}
        >
          <Target className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden lg:inline">{t.headerFocusMode || t.focusedMode}</span>
        </button>
      )}

      <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2 py-1">
        <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <select
          value={lang}
          onChange={handleLanguageChange}
          aria-label={labels.langSelectAria}
          className="bg-transparent text-xs text-slate-300 font-medium focus:outline-none cursor-pointer"
        >
          <option value="ar" className="bg-slate-900 text-white">العربية (AR)</option>
          <option value="en" className="bg-slate-900 text-white">English (EN)</option>
          <option value="fa" className="bg-slate-900 text-white">فارسی (FA)</option>
          <option value="ur" className="bg-slate-900 text-white">اردو (UR)</option>
          <option value="fr" className="bg-slate-900 text-white">Français (FR)</option>
          <option value="es" className="bg-slate-900 text-white">Español (ES)</option>
          <option value="de" className="bg-slate-900 text-white">Deutsch (DE)</option>
          <option value="tr" className="bg-slate-900 text-white">Türkçe (TR)</option>
          <option value="id" className="bg-slate-900 text-white">Bahasa Indonesia (ID)</option>
          <option value="ru" className="bg-slate-900 text-white">Русский (RU)</option>
          <option value="zh" className="bg-slate-900 text-white">中文 (ZH)</option>
          <option value="ja" className="bg-slate-900 text-white">日本語 (JA)</option>
          <option value="pt" className="bg-slate-900 text-white">Português (PT)</option>
          <option value="hi" className="bg-slate-900 text-white">हिन्दी (HI)</option>
          <option value="sw" className="bg-slate-900 text-white">Kiswahili (SW)</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onOpenSettings}
        className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer"
      >
        <Settings className="w-3.5 h-3.5 text-emerald-400" />
        <span>{t.headerSettings || 'Settings'}</span>
      </button>
    </div>
  );
});

HeaderControlsToolbar.displayName = 'HeaderControlsToolbar';
