import React, { useCallback } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { HeaderControlsToolbar } from './header/HeaderControlsToolbar';
import { PrimaryNavTabsBar } from './header/PrimaryNavTabsBar';
import { HeaderBrandIdentity } from './header/HeaderBrandIdentity';
import { useHeaderDropdown } from '../hooks/useHeaderDropdown';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  isReadingMode: boolean;
  onToggleReadingMode: (active: boolean) => void;
  onOpenSettings: () => void;
  onOpenAiAssistant?: () => void;
  onOpenFocusMode?: () => void;
  supportedChannelsCount?: number;
}

/**
 * Sovereign Header Shell (Tier 1 & Tier 2 Orchestrator)
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-0929-HEADER-ROLE-BADGE-CONVERSION-148]
 * [CMD-2026-0929-HEADER-PURGE-ROLE-BADGE-150]
 * Decomposed under Boundary Catalog Law (<= 200 lines).
 * Completely purged redundant role badge/button from desktop and mobile viewports.
 */
export const Header: React.FC<HeaderProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  role,
  setRole: _setRole,
  isReadingMode,
  onToggleReadingMode,
  onOpenSettings,
  onOpenAiAssistant,
  onOpenFocusMode,
  supportedChannelsCount = 0,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const { isOnline } = useHeaderDropdown();

  const handleNavigateHome = useCallback(() => {
    setCurrentTab('home');
  }, [setCurrentTab]);

  const handleToggleReadingMode = useCallback(() => {
    onToggleReadingMode(!isReadingMode);
  }, [isReadingMode, onToggleReadingMode]);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/90 shadow-2xl">
      {/* 1️⃣ TIER 1: TOP IDENTITY & SOVEREIGN CONTROL LAYER */}
      <div className="bg-slate-950 px-2 sm:px-4 py-2 sm:py-2.5 border-b border-slate-800/80 w-full max-w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
          {/* Brand Identity */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-4 min-w-0">
            <HeaderBrandIdentity
              platformName={t.platformName}
              isAr={isAr}
              onNavigateHome={handleNavigateHome}
            />

            {/* Mobile Controls Toolbar */}
            <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
              <HeaderControlsToolbar
                lang={lang}
                setLang={setLang}
                role={role}
                onNavigateTab={setCurrentTab}
                isReadingMode={isReadingMode}
                onToggleReadingMode={handleToggleReadingMode}
                onOpenSettings={onOpenSettings}
                onOpenAiAssistant={onOpenAiAssistant}
                onOpenFocusMode={onOpenFocusMode}
                isAr={isAr}
                isMobile
              />
            </div>
          </div>

          {/* Desktop Controls Layer */}
          <div className="hidden md:flex flex-wrap items-center justify-end gap-2.5 w-full md:w-auto">
            {/* Sovereign Immunity Status Pill */}
            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-bold"
              title={t.headerImmunityTitle || (isAr ? 'المناعة السيادية: 100% معقم ضد عدم المزامنة' : 'Immunity Evaluation: 100% Desync-Free')}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-emerald-300">{t.headerImmunity || (isAr ? 'المناعة السيادية 100%' : 'Immunity 100%')}</span>
              <span className="text-slate-700">|</span>
              <span className={isOnline ? 'text-emerald-400' : 'text-amber-400'}>
                {isOnline ? (isAr ? 'الاتصال: نشط' : 'Immunity: Active') : (isAr ? 'الاتصال: صامد' : 'Immunity: Resilient')}
              </span>
            </div>

            <HeaderControlsToolbar
              lang={lang}
              setLang={setLang}
              role={role}
              onNavigateTab={setCurrentTab}
              isReadingMode={isReadingMode}
              onToggleReadingMode={handleToggleReadingMode}
              onOpenSettings={onOpenSettings}
              onOpenAiAssistant={onOpenAiAssistant}
              onOpenFocusMode={onOpenFocusMode}
              isAr={isAr}
            />
          </div>
        </div>
      </div>

      {/* 2️⃣ TIER 2: DESKTOP/HORIZONTAL NAVIGATION PILL BAR */}
      <PrimaryNavTabsBar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        role={role}
        supportedChannelsCount={supportedChannelsCount}
      />
    </header>
  );
});

Header.displayName = 'Header';
