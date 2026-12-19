import React from 'react';
import {
  BookOpen,
  Globe,
  Moon,
  Smartphone,
  Sun,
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
  canShowPwaSetup?: boolean;
  onCloseModal: () => void;
  isPwaInstalled: boolean;
}

/**
 * Global Core Settings Wing (Pure Dumb UI - Strictly Universal Preferences Only)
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
  canShowPwaSetup = false,
  onCloseModal,
  isPwaInstalled,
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

      {/* Zero-Data & Battery Saver Mode */}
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
                  {labels.dataSaverBatteryBadge}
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

      {/* PWA Standalone Setup (Strictly gated behind opened account) */}
      {canShowPwaSetup && onOpenPwaModal ? (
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
      ) : (
        <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800">
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.pwaTitle}</h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            {labels.pwaAccountRequiredNotice}
          </p>
        </div>
      )}
    </div>
  );
});

SettingsGeneralTab.displayName = 'SettingsGeneralTab';
