import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';

import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { apiAdapter } from '../services/apiAdapter';
import { sectorInterconnector } from '../services/sectorInterconnector';
import {
  COLOR_THEMES,
  PRIMARY_NAV_TABS,
  SOVEREIGN_ROLES,
} from '../config/headerNavConfig';
import { SovereignRoleSelector } from './header/SovereignRoleSelector';
import { HeaderControlsToolbar } from './header/HeaderControlsToolbar';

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

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const closeRoleDropdown = useCallback(() => {
    setIsRoleDropdownOpen(false);
  }, []);

  const toggleRoleDropdown = useCallback(() => {
    setIsRoleDropdownOpen((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (roleDropdownRef.current && !roleDropdownRef.current.contains(event.target as Node)) {
        closeRoleDropdown();
      }
    };
    if (isRoleDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [closeRoleDropdown, isRoleDropdownOpen]);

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
      {/* 
        =======================================================================
        1️⃣ TIER 1: TOP IDENTITY & SOVEREIGN CONTROL LAYER (الطبقة العليا السيادية)
        =======================================================================
      */}
      <div className="bg-slate-950 px-2 sm:px-4 py-2 sm:py-2.5 border-b border-slate-800/80 w-full max-w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 w-full min-w-0">
          {/* Brand & Sovereign Identity */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-4 min-w-0">
            <div
              onClick={handleNavigateHome}
              className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 shrink"
            >
              <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-800 flex items-center justify-center text-white shadow-lg shadow-emerald-950/50 border border-emerald-400/40 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6 text-white animate-pulse drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-amber-400 rounded-full border-2 border-slate-950" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h1 className="text-sm sm:text-lg font-black tracking-wide truncate bg-gradient-to-r from-yellow-400 to-cyan-400 bg-clip-text text-transparent animate-pulse drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
                    {t.platformName}
                  </h1>
                  <span className="hidden xs:inline-block text-[9px] sm:text-[10px] font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-400 border border-emerald-800/80 shadow-inner shrink-0">
                    REF
                  </span>
                </div>
                <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate max-w-[130px] sm:max-w-none hidden xs:block">
                  {isAr ? 'منصة مرجعية حوكمية لا تستضيف الفيديوهات' : 'Governed Non-Hosting Reference Platform'}
                </p>
              </div>
            </div>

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
            {/* Sovereign Immunity & Zero Chatter Status Pill */}
            <div
              className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] font-bold"
              title={isAr ? 'تقييم المناعة السيادية: 100% معقم ضد عدم المزامنة وصفر ثرثرة شبكية' : 'Immunity Evaluation: 100% Desync-Free & Zero Network Chatter'}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span className="text-emerald-300">{isAr ? 'المناعة السيادية 100%' : 'Immunity 100%'}</span>
              <span className="text-slate-700">|</span>
              <span className={isOnline ? 'text-emerald-400' : 'text-amber-400'}>
                {isOnline ? (isAr ? 'حصانة الاتصال: نشطة' : 'Immunity: Active') : (isAr ? 'حصانة الاتصال: صامد' : 'Immunity: Resilient')}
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
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isOnline
                      ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)] animate-pulse'
                      : 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]'
                  }`}
                  title={isOnline ? (isAr ? 'البنية الخلفية متصلة وحية (200 OK)' : 'Backend Connected Live') : (isAr ? 'وضع الصمود بدون اتصال' : 'Offline Resilient Mode')}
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
                  <SovereignRoleSelector
                    role={role}
                    isAr={isAr}
                    isOnline={isOnline}
                    onSelectRole={handleSelectRole}
                    onClose={closeRoleDropdown}
                  />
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
            <div
              className="bg-slate-950 border border-slate-800 rounded-2xl p-3 shadow-2xl space-y-2 max-h-[85vh] overflow-y-auto"
              ref={roleDropdownRef}
            >
              <SovereignRoleSelector
                role={role}
                isAr={isAr}
                isOnline={isOnline}
                isMobile
                onSelectRole={handleSelectRole}
                onClose={closeRoleDropdown}
              />
            </div>
          </div>
        )}
      </div>

      {/* 
        =======================================================================
        2️⃣ TIER 2: DESKTOP/HORIZONTAL NAVIGATION PILL BAR (شريط التبويبات الرشيق)
        =======================================================================
      */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-2 sm:px-4 py-1.5 w-full max-w-full">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto scrollbar-none py-0.5 w-full">
          <nav className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {PRIMARY_NAV_TABS.map((item) => {
              const NavIcon = item.icon;
              const isActive = item.matchTabs ? item.matchTabs.includes(currentTab) : currentTab === item.tab;
              const theme = COLOR_THEMES[item.color];

              return (
                <button
                  key={item.id}
                  id={item.id}
                  type="button"
                  onClick={() => setCurrentTab(item.tab)}
                  className={`group relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer select-none ${
                    isActive
                      ? `${theme.bg} ${theme.text} border ${theme.border} font-bold ${theme.shadow}`
                      : 'text-slate-300 hover:bg-slate-800/90 hover:text-white border border-slate-800/60'
                  }`}
                  title={isAr ? item.labelAr : item.labelEn}
                >
                  <span className="relative flex items-center justify-center">
                    <NavIcon
                      className={`w-3.5 h-3.5 ${isActive ? theme.iconColor : 'text-slate-400'} transition-transform group-hover:scale-110 ${
                        isActive && item.hasPulse ? 'animate-pulse' : ''
                      }`}
                    />
                    {isActive && item.hasPulse && (
                      <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                    )}
                  </span>
                  <span>{isAr ? item.labelAr : item.labelEn}</span>

                  {/* Counter Badge if active and present */}
                  {item.hasCounter && supportedChannelsCount > 0 && (
                    <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black rounded-full bg-amber-500 text-slate-950 shadow-sm animate-pulse">
                      {supportedChannelsCount}
                    </span>
                  )}

                  {/* Sector Tag Badge */}
                  {item.badgeAr && (!item.hasCounter || supportedChannelsCount === 0) && (
                    <span className="hidden xl:inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-950/80 text-slate-400 border border-slate-800">
                      {isAr ? item.badgeAr : item.badgeEn}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
});

Header.displayName = 'Header';
