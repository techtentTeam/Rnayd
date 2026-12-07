import React from 'react';
import {
  BookOpen,
  Globe,
  Moon,
  Smartphone,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Language } from '../../types';
import { LANGUAGE_OPTIONS } from '../../lib/i18n';
import { AppSettingsLabels } from '../../lib/appSettingsLabels';
import { getThemeToggleLabels } from '../../lib/i18n/bundles/bundle3a/headerNavLabels';

interface SettingsGeneralTabProps {
  labels: AppSettingsLabels;
  lang: Language;
  hasLangSetter: boolean;
  onLanguageChange: (lang: Language) => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isReadingMode: boolean;
  onToggleReadingMode: (active: boolean) => void;
  dataSaver: boolean;
  onToggleDataSaver: (active: boolean) => void;
  isSoundEnabled: boolean;
  onToggleSound: (active: boolean) => void;
  onOpenPwaModal?: () => void;
  onCloseModal: () => void;
  isPwaInstalled: boolean;
  onPurgeTempCache: () => void;
  tempCachePurgedNotice: boolean;
  confirmClearSupporterCache: boolean;
  onSetConfirmClearSupporterCache: (val: boolean) => void;
  onExecuteClearSupporterCache: () => void;
  supporterCachePurgedNotice: boolean;
}

/**
 * Global Core Settings Wing (Pure Dumb UI - General System Preferences)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export const SettingsGeneralTab: React.FC<SettingsGeneralTabProps> = React.memo(({
  labels,
  lang,
  hasLangSetter,
  onLanguageChange,
  isDarkMode = false,
  onToggleDarkMode,
  isReadingMode,
  onToggleReadingMode,
  dataSaver,
  onToggleDataSaver,
  isSoundEnabled,
  onToggleSound,
  onOpenPwaModal,
  onCloseModal,
  isPwaInstalled,
  onPurgeTempCache,
  tempCachePurgedNotice,
  confirmClearSupporterCache,
  onSetConfirmClearSupporterCache,
  onExecuteClearSupporterCache,
  supporterCachePurgedNotice,
}) => {
  const thumbShift4 = labels.isRtl ? '-translate-x-5' : 'translate-x-5';
  const themeLabels = getThemeToggleLabels(lang);

  return (
    <div className="space-y-3.5">
      {/* Platform Language Selector */}
      {hasLangSetter && (
        <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{labels.langTitle}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{labels.langDesc}</p>
            </div>
          </div>

          <select
            id="settings-language-select"
            value={lang}
            onChange={(e) => onLanguageChange(e.target.value as Language)}
            aria-label={labels.langAria}
            className="bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 hover:border-emerald-500/60 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 cursor-pointer shrink-0"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {opt.fullLabel}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Sunlit Hope / Night Mode Theme Toggle */}
      {onToggleDarkMode && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50/80 via-[#FAF8F4] to-emerald-50/60 dark:from-slate-950/80 dark:via-slate-950/80 dark:to-slate-900 border border-amber-200/80 dark:border-slate-800/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              isDarkMode
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                : 'bg-amber-100 text-amber-600 border border-amber-300'
            }`}>
              {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>{isDarkMode ? themeLabels.darkName : themeLabels.lightName}</span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${
                  isDarkMode
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  {isDarkMode ? themeLabels.darkName : themeLabels.lightName}
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {isDarkMode ? themeLabels.switchToLight : themeLabels.switchToDark}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={isDarkMode}
            aria-label={isDarkMode ? themeLabels.switchToLight : themeLabels.switchToDark}
            onClick={onToggleDarkMode}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
              isDarkMode ? 'bg-indigo-500' : 'bg-amber-500'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                isDarkMode ? thumbShift4 : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      )}

      {/* Eye-Care Reading Mode Toggle */}
      <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isReadingMode ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30' : 'bg-stone-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-stone-200 dark:border-transparent'
          }`}>
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {labels.readingTitle}
              {isReadingMode && (
                <span className="text-[9px] bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded-full font-bold border border-amber-300 dark:border-amber-500/30">
                  {labels.readingActiveBadge}
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{labels.readingDesc}</p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isReadingMode}
          aria-label={labels.readingTitle}
          onClick={() => onToggleReadingMode(!isReadingMode)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
            isReadingMode ? 'bg-amber-500' : 'bg-stone-300 dark:bg-slate-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
              isReadingMode ? thumbShift4 : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Zero-Data & Battery Saver Mode (Connected to html.data-saver-active) */}
      <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            dataSaver ? 'bg-teal-50 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-500/30' : 'bg-stone-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-stone-200 dark:border-transparent'
          }`}>
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              {labels.dataSaverTitle}
              {dataSaver && (
                <span className="text-[9px] bg-teal-50 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 px-1.5 py-0.5 rounded-full font-bold border border-teal-200 dark:border-teal-500/30">
                  0KB
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{labels.dataSaverDesc}</p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={dataSaver}
          aria-label={labels.dataSaverTitle}
          onClick={() => onToggleDataSaver(!dataSaver)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
            dataSaver ? 'bg-[#7030A0]' : 'bg-stone-300 dark:bg-slate-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
              dataSaver ? thumbShift4 : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Unified Notification Chime Sound Control */}
      <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            isSoundEnabled ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30' : 'bg-stone-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-stone-200 dark:border-transparent'
          }`}>
            {isSoundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">{labels.soundTitle}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{labels.soundDesc}</p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isSoundEnabled}
          aria-label={labels.soundTitle}
          onClick={() => onToggleSound(!isSoundEnabled)}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
            isSoundEnabled ? 'bg-[#7030A0]' : 'bg-stone-300 dark:bg-slate-800'
          }`}
        >
          <span
            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
              isSoundEnabled ? thumbShift4 : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* PWA Standalone Setup (Available to ALL users in Global Core) */}
      {onOpenPwaModal && (
        <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{labels.pwaTitle}</span>
              {isPwaInstalled && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                  {labels.pwaInstalledBadge}
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{labels.pwaDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              onOpenPwaModal();
              onCloseModal();
            }}
            className="px-3 py-2 rounded-lg bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition cursor-pointer shrink-0"
          >
            {labels.pwaOpenBtn}
          </button>
        </div>
      )}

      {/* Honest Session Hygiene: Temporary Cache Sweeper + Supporter Cache Reset */}
      <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/50 border border-stone-200 dark:border-slate-800/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300">{labels.tempCacheTitle}</h4>
            <p className="text-[11px] text-slate-500">{labels.tempCacheDesc}</p>
          </div>
          <button
            type="button"
            onClick={onPurgeTempCache}
            className="px-3 py-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{labels.tempCacheBtn}</span>
          </button>
        </div>
        {tempCachePurgedNotice && (
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{labels.tempCacheDone}</p>
        )}

        <div className="border-t border-stone-200 dark:border-slate-800/70 pt-2.5 flex items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300">{labels.supporterCacheTitle}</h4>
            <p className="text-[11px] text-slate-500">{labels.supporterCacheDesc}</p>
          </div>
          {!confirmClearSupporterCache ? (
            <button
              type="button"
              onClick={() => onSetConfirmClearSupporterCache(true)}
              className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/60 border border-stone-300 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-500/40 text-slate-600 hover:text-rose-700 dark:text-slate-400 dark:hover:text-rose-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{labels.supporterCacheBtn}</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onExecuteClearSupporterCache}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
              >
                {labels.supporterCacheConfirm}
              </button>
              <button
                type="button"
                onClick={() => onSetConfirmClearSupporterCache(false)}
                className="px-2.5 py-1 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 text-[11px] font-bold cursor-pointer"
              >
                {labels.supporterCacheCancel}
              </button>
            </div>
          )}
        </div>
        {supporterCachePurgedNotice && (
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{labels.supporterCacheDone}</p>
        )}
      </div>
    </div>
  );
});

SettingsGeneralTab.displayName = 'SettingsGeneralTab';
