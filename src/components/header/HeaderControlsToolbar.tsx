import React from 'react';
import {
  BookOpen,
  Globe,
  Settings,
  Sparkles,
  Target,
} from 'lucide-react';
import { Language } from '../../types';
import { NotificationBell } from '../NotificationBell';

export interface HeaderControlsToolbarProps {
  lang: Language;
  setLang: (lang: Language) => void;
  isReadingMode: boolean;
  onToggleReadingMode: () => void;
  onOpenSettings: () => void;
  onOpenAiAssistant?: () => void;
  onOpenFocusMode?: () => void;
  isAr: boolean;
  isMobile?: boolean;
}

export const HeaderControlsToolbar: React.FC<HeaderControlsToolbarProps> = React.memo(({
  lang,
  setLang,
  isReadingMode,
  onToggleReadingMode,
  onOpenSettings,
  onOpenAiAssistant,
  onOpenFocusMode,
  isAr,
  isMobile = false,
}) => {
  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLang(e.target.value as Language);
  };

  if (isMobile) {
    return (
      <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
        <NotificationBell lang={lang} />

        {onOpenAiAssistant && (
          <button
            type="button"
            onClick={onOpenAiAssistant}
            className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:text-white cursor-pointer"
            title={isAr ? 'المساعد الذكي' : 'AI Assistant'}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
          </button>
        )}

        {onOpenFocusMode && (
          <button
            type="button"
            onClick={onOpenFocusMode}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-cyan-400 hover:text-cyan-300 cursor-pointer"
            title={isAr ? 'نمط التركيز والإسناد' : 'Focus Mode'}
          >
            <Target className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReadingMode}
          className={`p-2 rounded-xl text-xs font-bold border transition flex items-center gap-1 cursor-pointer ${
            isReadingMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-slate-900 text-slate-400 border-slate-800'
          }`}
          title={isAr ? 'وضع القراءة' : 'Reading Mode'}
        >
          <BookOpen className="w-4 h-4 text-amber-400" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
          title={isAr ? 'الإعدادات' : 'Settings'}
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="hidden md:flex flex-wrap items-center justify-end gap-2.5 w-full md:w-auto">
      <NotificationBell lang={lang} />

      {onOpenAiAssistant && (
        <button
          type="button"
          onClick={onOpenAiAssistant}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-emerald-500/15 to-teal-500/20 border border-amber-500/40 text-amber-300 hover:text-white hover:border-amber-400 transition flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
          title={isAr ? 'المساعد الذكي السيادي للمنصة' : 'Sovereign AI Assistant'}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span className="hidden lg:inline">{isAr ? 'المساعد الذكي' : 'AI Assistant'}</span>
        </button>
      )}

      {onOpenFocusMode && (
        <button
          type="button"
          onClick={onOpenFocusMode}
          className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition flex items-center gap-1.5 text-xs font-bold shadow-sm cursor-pointer"
          title={isAr ? 'جلسة التركيز والإسناد الفوري' : 'Focus & Direct Support Mode'}
        >
          <Target className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden lg:inline">{isAr ? 'نمط التركيز' : 'Focus'}</span>
        </button>
      )}

      <button
        type="button"
        onClick={onToggleReadingMode}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 shadow-sm cursor-pointer ${
          isReadingMode
            ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-amber-950/20'
            : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-850'
        }`}
        title={isAr ? 'تفعيل/إلغاء وضع القراءة المريح للعين' : 'Toggle Comfortable Reading Mode'}
      >
        <BookOpen className={`w-3.5 h-3.5 ${isReadingMode ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
        <span>{isAr ? 'وضع القراءة' : 'Reading Mode'}</span>
        {isReadingMode && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>}
      </button>

      <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl px-2 py-1">
        <Globe className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <select
          value={lang}
          onChange={handleLanguageChange}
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
        <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
      </button>
    </div>
  );
});

HeaderControlsToolbar.displayName = 'HeaderControlsToolbar';
