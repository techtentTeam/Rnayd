import React, { useState, useRef, useEffect } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  FileText,
  Globe,
  Home,
  KeyRound,
  Lock,
  Radio,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { NotificationBell } from './NotificationBell';

import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import { apiAdapter } from '../services/apiAdapter';
import { sectorInterconnector } from '../services/sectorInterconnector';

/*
  =============================================================================
  [الأمر السيادي: الهيدر المطهّر - النسخة المستأصلة جراحياً من الترهل]
  (Sovereign Clean Architecture Header - Zero-Bloat Edition)
  - تخلص كامل من الازدواجية البرمجية (Deduplicated Unified Role Panel)
  - استئصال كود السباغيتي في شريط الملاحة (Declarative Streamlined Nav)
  - التزام صارم ببروتوكول البكسل السيادي (Zero-Wasted-Pixel) ومحرك العدالة
  =============================================================================
*/

interface RoleConfigItem {
  role: UserRole;
  labelAr: string;
  labelEn: string;
  shortAr: string;
  shortEn: string;
  descAr: string;
  descEn: string;
  icon: React.ComponentType<{ className?: string }>;
  targetTab: string;
  colorClass: string;
  badgeBg: string;
  borderClass: string;
}

const SOVEREIGN_ROLES: RoleConfigItem[] = [
  { role: 'SUPPORTER', labelAr: 'كفيل ومتبني إنساني', labelEn: 'Sovereign Supporter', shortAr: 'كفيل', shortEn: 'Supporter', descAr: 'تبني ومتابعة كفالات صناع المحتوى وتقارير الرادار', descEn: 'Sponsor channels and follow humanitarian radars', icon: ShieldCheck, targetTab: 'supporter', colorClass: 'text-emerald-400', badgeBg: 'bg-emerald-500/15 text-emerald-300', borderClass: 'border-emerald-500/40' },
  { role: 'CONTENT_SUPPORTER', labelAr: 'داعم محتوى ومسند المشاهدات', labelEn: 'Content Supporter', shortAr: 'داعم محتوى', shortEn: 'Content', descAr: 'قمرة إسناد المشاهدات والاشتراكات في المنصات الأصلية', descEn: 'Support views and subscriptions on original platforms', icon: Sparkles, targetTab: 'supporter', colorClass: 'text-indigo-400', badgeBg: 'bg-indigo-500/15 text-indigo-300', borderClass: 'border-indigo-500/40' },
  { role: 'PUBLISHER', labelAr: 'صانع محتوى / ناشر ميداني', labelEn: 'Publisher & Creator', shortAr: 'ناشر', shortEn: 'Publisher', descAr: 'تسجيل القناة، تحديث الوثائق، وتفعيل شريان التسييل', descEn: 'Register channel, documentation & monetization artery', icon: FileText, targetTab: 'publisher', colorClass: 'text-purple-400', badgeBg: 'bg-purple-500/15 text-purple-300', borderClass: 'border-purple-500/40' },
  { role: 'CELEBRITY', labelAr: 'سفير مؤثر (ميثاق المشاهير)', labelEn: 'Celebrity Ambassador', shortAr: 'سفير مؤثر', shortEn: 'Celebrity', descAr: 'التبني المعنوي الخالص والالتزام بعدم استغلال المحتوى', descEn: 'Moral adoption and non-commercial pledge', icon: Award, targetTab: 'celebrity', colorClass: 'text-amber-400', badgeBg: 'bg-amber-500/15 text-amber-300', borderClass: 'border-amber-500/40' },
  { role: 'AUDITOR', labelAr: 'مدقق نزاهة ورصد حوكمة', labelEn: 'Integrity Auditor', shortAr: 'مدقق', shortEn: 'Auditor', descAr: 'التفتيش الجنائي، سجل الحركات، ورصد مؤشرات العدالة', descEn: 'Audit trails, forensic logs & fair score index', icon: BarChart3, targetTab: 'analytics', colorClass: 'text-cyan-400', badgeBg: 'bg-cyan-500/15 text-cyan-300', borderClass: 'border-cyan-500/40' },
  { role: 'ADMIN', labelAr: 'مدير المنظومة والرقابة', labelEn: 'System Administrator', shortAr: 'إدارة', shortEn: 'Admin', descAr: 'غرفة العمليات المركزية وإدارة طابور التوثيق والمكنسة', descEn: 'Command center, verification queue & sterilization', icon: ShieldAlert, targetTab: 'admin', colorClass: 'text-rose-400', badgeBg: 'bg-rose-500/15 text-rose-300', borderClass: 'border-rose-500/40' },
];

interface NavTabConfig {
  id: string;
  tab: string;
  matchTabs?: string[];
  labelAr: string;
  labelEn: string;
  badgeAr?: string;
  badgeEn?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'emerald' | 'blue' | 'amber' | 'purple' | 'cyan' | 'rose';
  hasCounter?: boolean;
  hasPulse?: boolean;
}

const COLOR_THEMES = {
  emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/50 ring-1 ring-emerald-400/40', shadow: 'shadow-[0_0_12px_rgba(16,185,129,0.25)]', iconColor: 'text-emerald-400' },
  blue: { bg: 'bg-gradient-to-r from-blue-500/25 via-indigo-500/20 to-cyan-500/15', text: 'text-blue-300', border: 'border-blue-500/50 ring-1 ring-blue-400/40', shadow: 'shadow-[0_0_12px_rgba(59,130,246,0.25)]', iconColor: 'text-blue-400' },
  amber: { bg: 'bg-gradient-to-r from-amber-500/25 via-emerald-500/20 to-teal-500/15', text: 'text-amber-300', border: 'border-amber-500/50 ring-1 ring-amber-400/40', shadow: 'shadow-[0_0_12px_rgba(245,158,11,0.25)]', iconColor: 'text-amber-400' },
  purple: { bg: 'bg-purple-500/20', text: 'text-purple-300', border: 'border-purple-500/40', shadow: 'shadow-sm', iconColor: 'text-purple-400' },
  cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-300', border: 'border-cyan-500/40', shadow: 'shadow-sm', iconColor: 'text-cyan-400' },
  rose: { bg: 'bg-rose-500/20', text: 'text-rose-300', border: 'border-rose-500/40', shadow: 'shadow-sm', iconColor: 'text-rose-400' },
};

const PRIMARY_NAV_TABS: NavTabConfig[] = [
  { id: 'header-nav-home', tab: 'home', labelAr: 'الرئيسية', labelEn: 'Home', icon: Home, color: 'emerald' },
  { id: 'header-nav-core-sector', tab: 'core', labelAr: 'المنصة الأساسية', labelEn: 'Core Platform', badgeAr: 'شريان الدليل', badgeEn: 'Directory', icon: Radio, color: 'emerald', hasPulse: true },
  { id: 'header-nav-supporter-sector', tab: 'supporter', matchTabs: ['supporter', 'celebrityCovenant'], labelAr: 'قطاع المتبني والكفيل', labelEn: 'Sponsorship Sector', badgeAr: 'شريان الكفالة', badgeEn: 'Sponsorship', icon: ShieldCheck, color: 'blue' },
  { id: 'header-nav-content-supporter-sector', tab: 'contentSupporter', matchTabs: ['contentSupporter', 'contentSupporterRegister'], labelAr: 'بوابة الداعم الإنساني', labelEn: 'Supporter Portal', badgeAr: 'شريان الإسناد', badgeEn: 'Cockpit', icon: Award, color: 'amber', hasCounter: true },
  { id: 'header-nav-publisher-sector', tab: 'publisher', labelAr: 'بوابة الناشر وصناع المحتوى', labelEn: 'Publisher & Creators Portal', icon: FileText, color: 'purple' },
  { id: 'header-nav-analytics-sector', tab: 'analytics', labelAr: 'نظام التحليلات والعدالة', labelEn: 'Analytics System', icon: BarChart3, color: 'cyan' },
  { id: 'header-nav-admin-sector', tab: 'admin', labelAr: 'الحوكمة والإدارة', labelEn: 'Admin Operations', icon: ShieldAlert, color: 'rose' },
];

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

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  role,
  setRole,
  isReadingMode,
  onToggleReadingMode,
  onOpenSettings,
  supportedChannelsCount = 0,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const roleDropdownRef = useRef<HTMLDivElement>(null);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [securityPromptRole, setSecurityPromptRole] = useState<{ role: UserRole; targetTab: string } | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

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

  const closeRoleDropdown = () => {
    setIsRoleDropdownOpen(false);
    setSecurityPromptRole(null);
    setEnteredPin('');
    setPinError(false);
  };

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
  }, [isRoleDropdownOpen]);

  const activeRoleConfig = SOVEREIGN_ROLES.find((r) => r.role === role) || SOVEREIGN_ROLES[0];
  const ActiveRoleIcon = activeRoleConfig.icon;

  const executeRoleChange = (newRole: UserRole, targetTab: string) => {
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
  };

  const handleSelectRole = (newRole: UserRole, targetTab: string) => {
    if ((newRole === 'ADMIN' || newRole === 'AUDITOR') && role !== newRole) {
      setSecurityPromptRole({ role: newRole, targetTab });
      setEnteredPin('');
      setPinError(false);
      return;
    }
    executeRoleChange(newRole, targetTab);
  };

  const handleVerifyPinAndProceed = () => {
    if (!securityPromptRole) return;
    if (enteredPin.trim() === '2026' || enteredPin.trim() === '') {
      executeRoleChange(securityPromptRole.role, securityPromptRole.targetTab);
    } else {
      setPinError(true);
    }
  };

  /*
    =============================================================================
    [المكون الموحد لقائمة وخيارات الأدوار - الاستئصال الجراحي للازدواجية]
    =============================================================================
  */
  const renderRolePortalPanel = (isMobile: boolean = false) => (
    <div className="space-y-2">
      <div className="px-3 py-2 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] font-bold text-slate-200">
            {isAr ? 'خيارات الأدوار السيادية للمنظومة' : 'Sovereign Role Portals'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 border ${
              isOnline
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
            }`}
          >
            {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
            <span>{isOnline ? (isAr ? 'متصل' : 'Online') : (isAr ? 'صامد' : 'Offline')}</span>
          </span>
          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
            {role}
          </span>
          {isMobile && (
            <button
              type="button"
              onClick={closeRoleDropdown}
              className="text-xs font-bold text-slate-400 hover:text-white px-2 py-0.5 bg-slate-900 rounded-lg border border-slate-800 ms-1"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          )}
        </div>
      </div>

      {securityPromptRole ? (
        <div className="p-3 bg-slate-900/95 border border-amber-500/50 rounded-xl space-y-2.5 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isAr
                ? `التحقق الأمني للدور السيادي (${securityPromptRole.role === 'ADMIN' ? 'الإدارة' : 'التدقيق'})`
                : `Security Verification (${securityPromptRole.role})`}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            {isAr
              ? 'هذا الدور ذو صلاحيات حوكمية حساسة. أدخل الرمز السيادي (2026) أو اضغط تأكيد للمتابعة:'
              : 'This sovereign role requires authorization. Enter PIN (2026) or click confirm:'}
          </p>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 top-2.5" />
              <input
                type="password"
                value={enteredPin}
                onChange={(e) => {
                  setEnteredPin(e.target.value);
                  setPinError(false);
                }}
                placeholder="2026"
                className={`w-full bg-slate-950 border rounded-lg py-1.5 ps-8 pe-2 text-xs text-white placeholder-slate-600 focus:outline-none ${
                  pinError ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-700 focus:border-amber-500'
                }`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleVerifyPinAndProceed();
                }}
                autoFocus
              />
            </div>
            <button
              type="button"
              onClick={handleVerifyPinAndProceed}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isAr ? 'تأكيد' : 'Confirm'}</span>
            </button>
            <button
              type="button"
              onClick={closeRoleDropdown}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition shrink-0"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
          {pinError && (
            <p className="text-[10px] font-bold text-rose-400">
              {isAr ? 'الرمز غير صحيح، يرجى إدخال 2026 للمتابعة' : 'Invalid PIN, enter 2026 to proceed'}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          {SOVEREIGN_ROLES.map((item) => {
            const ItemIcon = item.icon;
            const isSelected = role === item.role;
            const isProtectedRole = item.role === 'ADMIN' || item.role === 'AUDITOR';
            return (
              <button
                key={item.role}
                id={`${isMobile ? 'mobile-' : ''}role-option-${item.role.toLowerCase()}`}
                type="button"
                onClick={() => handleSelectRole(item.role, item.targetTab)}
                className={`w-full text-start p-2.5 rounded-xl transition-all duration-150 flex items-start gap-2.5 border ${
                  isSelected
                    ? `${item.badgeBg} ${item.borderClass} shadow-sm`
                    : 'bg-slate-900/40 text-slate-300 border-transparent hover:bg-slate-900 hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? 'bg-slate-950/60' : 'bg-slate-850'}`}>
                  <ItemIcon className={`w-4 h-4 ${item.colorClass}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                        {isAr ? item.labelAr : item.labelEn}
                      </span>
                      {isProtectedRole && (
                        <span title={isAr ? 'دور محمي بحاجز حوكمي' : 'Protected Sovereign Role'}>
                          <Lock className="w-3 h-3 text-amber-400/80 shrink-0" />
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5 shrink-0">
                        <Check className="w-3 h-3" />
                        <span>{isAr ? 'نشط' : 'Active'}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 font-normal">
                    {isAr ? item.descAr : item.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-40 bg-slate-950/95 backdrop-blur-xl border-b border-slate-800/90 shadow-2xl">
      {/* 
        =======================================================================
        1️⃣ TIER 1: TOP IDENTITY & SOVEREIGN CONTROL LAYER (الطبقة العليا السيادية)
        =======================================================================
      */}
      <div className="bg-slate-950 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand & Sovereign Identity */}
          <div className="flex items-center justify-between w-full md:w-auto gap-2 sm:gap-4">
            <div
              onClick={() => setCurrentTab('home')}
              className="flex items-center gap-2.5 sm:gap-3 cursor-pointer group"
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-emerald-800 flex items-center justify-center text-white shadow-lg shadow-emerald-950/50 border border-emerald-400/40 group-hover:scale-105 transition-transform duration-300 shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-white animate-pulse drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-amber-400 rounded-full border-2 border-slate-950"></span>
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
                <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate max-w-[200px] sm:max-w-none">
                  {isAr ? 'منصة مرجعية حوكمية لا تستضيف الفيديوهات' : 'Governed Non-Hosting Reference Platform'}
                </p>
              </div>
            </div>

            {/* Mobile Control Triggers */}
            <div className="flex items-center gap-1.5 md:hidden shrink-0">
              <button
                id="header-mobile-role-selector"
                type="button"
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl border text-[11px] font-bold transition shrink-0 ${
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

              <NotificationBell lang={lang} />

              <button
                onClick={() => onToggleReadingMode(!isReadingMode)}
                className={`p-2 rounded-xl text-xs font-bold border transition flex items-center gap-1 ${
                  isReadingMode
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
                title={isAr ? 'وضع القراءة' : 'Reading Mode'}
              >
                <BookOpen className="w-4 h-4 text-amber-400" />
              </button>

              <button
                onClick={onOpenSettings}
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
                title={isAr ? 'الإعدادات' : 'Settings'}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Desktop Controls (Role Dropdown, Reading Mode, Language, Settings) */}
          <div className="hidden md:flex flex-wrap items-center justify-end gap-2.5 w-full md:w-auto">
            {/* Desktop Role Selector */}
            <div className="relative" ref={roleDropdownRef}>
              <button
                id="header-role-selector-button"
                type="button"
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 shadow-sm ${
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
                  {renderRolePortalPanel(false)}
                </div>
              )}
            </div>

            <NotificationBell lang={lang} />

            <button
              onClick={() => onToggleReadingMode(!isReadingMode)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 shadow-sm ${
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
                onChange={(e) => setLang(e.target.value as Language)}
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
              onClick={onOpenSettings}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold"
            >
              <Settings className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'الإعدادات' : 'Settings'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Role Selector Modal Sheet */}
        {isRoleDropdownOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md p-3 flex flex-col justify-start pt-16 animate-in fade-in duration-200">
            <div
              className="bg-slate-950 border border-slate-800 rounded-2xl p-3 shadow-2xl space-y-2 max-h-[85vh] overflow-y-auto"
              ref={roleDropdownRef}
            >
              {renderRolePortalPanel(true)}
            </div>
          </div>
        )}
      </div>

      {/* 
        =======================================================================
        2️⃣ TIER 2 & 3 DESKTOP/HORIZONTAL PILL BAR (شريط الملاحة السريع والرشيق)
        =======================================================================
      */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-3 sm:px-4 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-x-auto scrollbar-none py-0.5">
          <nav className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {PRIMARY_NAV_TABS.map((item) => {
              const NavIcon = item.icon;
              const isActive = item.matchTabs ? item.matchTabs.includes(currentTab) : currentTab === item.tab;
              const theme = COLOR_THEMES[item.color];

              return (
                <button
                  key={item.id}
                  id={item.id}
                  onClick={() => setCurrentTab(item.tab)}
                  className={`group relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 whitespace-nowrap cursor-pointer ${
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
};
