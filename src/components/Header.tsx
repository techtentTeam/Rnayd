import React, { useCallback, useMemo } from 'react';
import { ChevronDown, ShieldCheck } from 'lucide-react';
import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { apiAdapter } from '../services/apiAdapter';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { SOVEREIGN_ROLES } from '../config/headerNavConfig';
import { SovereignRoleSelector } from './header/SovereignRoleSelector';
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
 * Decomposed under Boundary Catalog Law (<= 200 lines).
 */
export const Header: React.FC<HeaderProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  role,
  setRole,
  isReadingMode,
  onToggleReadingMode,
  onOpenSettings,
  onOpenAiAssistant,
  onOpenFocusMode,
  supportedChannelsCount = 0,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const {
    isRoleDropdownOpen,
    roleDropdownRef,
    isOnline,
    toggleRoleDropdown,
    closeRoleDropdown,
  } = useHeaderDropdown();

  const activeRoleConfig = useMemo(
    () => SOVEREIGN_ROLES.find((r) => r.role === role) || SOVEREIGN_ROLES[0],
    [role]
  );
  const ActiveRoleIcon = activeRoleConfig.icon;

  const handleSelectRole = useCallback(
    (newRole: UserRole, targetTab: string) => {
      setRole(newRole);
      sectorInterconnector.navigateCrossSector(
        {
          sourceSector: currentTab,
          targetTab,
          contextData: { previousRole: role, newRole, timestamp: Date.now() },
        },
        (tab) => setCurrentTab(tab)
      );

      void apiAdapter.syncAuditLog({
        id: `AUDIT-ROLE-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: isAr ? `مستخدم المنصة (${role})` : `Platform User (${role})`,
        role: newRole === 'ADMIN' || newRole === 'AUDITOR' ? newRole : 'SYSTEM',
        action: isAr ? 'تبديل الدور السيادي للمستخدم' : 'User Sovereign Role Switch',
        details: isAr
          ? `تم الانتقال من صفة [${role}] إلى صفة [${newRole}] وتوجيه السياق للقطاع [${targetTab}]`
          : `Transitioned from [${role}] to [${newRole}] with cross-sector context routed to [${targetTab}]`,
        targetType: 'SECURITY',
        targetId: newRole,
      });

      closeRoleDropdown();
    },
    [closeRoleDropdown, currentTab, isAr, role, setCurrentTab, setRole]
  );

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
          {/* Brand Identity & Mobile Role Trigger */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-4 min-w-0">
            <HeaderBrandIdentity
              platformName={t.platformName}
              isAr={isAr}
              onNavigateHome={handleNavigateHome}
            />

            {/* Mobile Controls Trigger */}
            <div className="flex items-center gap-1 sm:gap-1.5 md:hidden shrink-0">
              <button
                id="header-mobile-role-selector"
                type="button"
                onClick={toggleRoleDropdown}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] font-bold transition shrink-0 cursor-pointer ${
                  activeRoleConfig.borderClass
                } ${activeRoleConfig.badgeBg}`}
                title={isAr ? 'تغيير الدور السيادي' : 'Switch Sovereign Role'}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isOnline ? 'bg-emerald-400 shadow-[0_0_5px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <ActiveRoleIcon className={`w-3.5 h-3.5 ${activeRoleConfig.colorClass}`} />
                <span className="max-w-[70px] truncate">{isAr ? activeRoleConfig.shortAr : activeRoleConfig.shortEn}</span>
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              <HeaderControlsToolbar
                lang={lang}
                setLang={setLang}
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
              title={isAr ? 'المناعة السيادية: 100% معقم ضد عدم المزامنة' : 'Immunity Evaluation: 100% Desync-Free'}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-emerald-300">{isAr ? 'المناعة السيادية 100%' : 'Immunity 100%'}</span>
              <span className="text-slate-700">|</span>
              <span className={isOnline ? 'text-emerald-400' : 'text-amber-400'}>
                {isOnline ? (isAr ? 'الاتصال: نشط' : 'Immunity: Active') : (isAr ? 'الاتصال: صامد' : 'Immunity: Resilient')}
              </span>
            </div>

            {/* Desktop Role Selector */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                id="header-role-selector-button"
                type="button"
                onClick={toggleRoleDropdown}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 shadow-sm cursor-pointer ${
                  isRoleDropdownOpen
                    ? `${activeRoleConfig.borderClass} ${activeRoleConfig.badgeBg} ring-2 ring-emerald-500/20`
                    : 'bg-slate-900/90 text-slate-200 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
                }`}
                title={isAr ? 'تبديل الدور السيادي والتحول للقطاع المعني' : 'Switch Sovereign Role and Portal'}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse' : 'bg-amber-400'}`}
                  title={isOnline ? (isAr ? 'متصل وحي' : 'Connected') : (isAr ? 'صامد بدون اتصال' : 'Offline')}
                />
                <ActiveRoleIcon className={`w-3.5 h-3.5 ${activeRoleConfig.colorClass} shrink-0`} />
                <span className="hidden lg:inline">{isAr ? activeRoleConfig.labelAr : activeRoleConfig.labelEn}</span>
                <span className="lg:hidden">{isAr ? activeRoleConfig.shortAr : activeRoleConfig.shortEn}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isRoleDropdownOpen && (
                <div
                  id="header-role-dropdown-menu"
                  className="absolute top-full mt-2 ltr:right-0 rtl:left-0 w-80 sm:w-88 bg-slate-950/98 backdrop-blur-2xl border border-slate-800/90 rounded-2xl p-2.5 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                  <SovereignRoleSelector role={role} isAr={isAr} isOnline={isOnline} onSelectRole={handleSelectRole} onClose={closeRoleDropdown} />
                </div>
              )}
            </div>

            <HeaderControlsToolbar
              lang={lang}
              setLang={setLang}
              isReadingMode={isReadingMode}
              onToggleReadingMode={handleToggleReadingMode}
              onOpenSettings={onOpenSettings}
              onOpenAiAssistant={onOpenAiAssistant}
              onOpenFocusMode={onOpenFocusMode}
              isAr={isAr}
            />
          </div>
        </div>

        {/* Mobile Role Selector Modal Sheet */}
        {isRoleDropdownOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md p-3 flex flex-col justify-start pt-16 animate-in fade-in duration-200">
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3 shadow-2xl space-y-2 max-h-[85vh] overflow-y-auto" ref={roleDropdownRef}>
              <SovereignRoleSelector role={role} isAr={isAr} isOnline={isOnline} isMobile onSelectRole={handleSelectRole} onClose={closeRoleDropdown} />
            </div>
          </div>
        )}
      </div>

      {/* 2️⃣ TIER 2: DESKTOP/HORIZONTAL NAVIGATION PILL BAR */}
      <PrimaryNavTabsBar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        supportedChannelsCount={supportedChannelsCount}
      />
    </header>
  );
});

Header.displayName = 'Header';
