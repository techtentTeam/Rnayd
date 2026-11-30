import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Crown,
  FileText,
  Home,
  LogIn,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { UserRole } from '../types';
import { TranslationSchema } from '../lib/i18n/types';

export interface RoleConfigItem {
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

export const SOVEREIGN_ROLES: RoleConfigItem[] = [
  { role: 'SUPPORTER', labelAr: 'كفيل ومتبني إنساني', labelEn: 'Sovereign Supporter', shortAr: 'كفيل', shortEn: 'Supporter', descAr: 'تبني ومتابعة كفالات صناع المحتوى وتقارير الرادار', descEn: 'Sponsor channels and follow humanitarian radars', icon: ShieldCheck, targetTab: 'supporter', colorClass: 'text-emerald-400', badgeBg: 'bg-emerald-500/15 text-emerald-300', borderClass: 'border-emerald-500/40' },
  { role: 'CONTENT_SUPPORTER', labelAr: 'داعم محتوى ومسند المشاهدات', labelEn: 'Content Supporter', shortAr: 'داعم محتوى', shortEn: 'Content', descAr: 'قمرة إسناد المشاهدات والاشتراكات في المنصات الأصلية', descEn: 'Support views and subscriptions on original platforms', icon: Sparkles, targetTab: 'contentSupporter', colorClass: 'text-indigo-400', badgeBg: 'bg-indigo-500/15 text-indigo-300', borderClass: 'border-indigo-500/40' },
  { role: 'PUBLISHER', labelAr: 'صانع محتوى / ناشر ميداني', labelEn: 'Publisher & Creator', shortAr: 'ناشر', shortEn: 'Publisher', descAr: 'تسجيل القناة، تحديث الوثائق، وتفعيل شريان التسييل', descEn: 'Register channel, documentation & monetization artery', icon: FileText, targetTab: 'publisher', colorClass: 'text-purple-400', badgeBg: 'bg-purple-500/15 text-purple-300', borderClass: 'border-purple-500/40' },
  { role: 'CELEBRITY', labelAr: 'سفير مؤثر (ميثاق المشاهير)', labelEn: 'Celebrity Ambassador', shortAr: 'سفير مؤثر', shortEn: 'Celebrity', descAr: 'التبني المعنوي الخالص والالتزام بعدم استغلال المحتوى', descEn: 'Moral adoption and non-commercial pledge', icon: Award, targetTab: 'celebrityCovenant', colorClass: 'text-amber-400', badgeBg: 'bg-amber-500/15 text-amber-300', borderClass: 'border-amber-500/40' },
  { role: 'AUDITOR', labelAr: 'مدقق نزاهة ورصد حوكمة', labelEn: 'Integrity Auditor', shortAr: 'مدقق', shortEn: 'Auditor', descAr: 'التفتيش الجنائي، سجل الحركات، ورصد مؤشرات العدالة', descEn: 'Audit trails, forensic logs & fair score index', icon: BarChart3, targetTab: 'analytics', colorClass: 'text-cyan-400', badgeBg: 'bg-cyan-500/15 text-cyan-300', borderClass: 'border-cyan-500/40' },
  { role: 'ADMIN', labelAr: 'مدير المنظومة والرقابة', labelEn: 'System Administrator', shortAr: 'إدارة', shortEn: 'Admin', descAr: 'غرفة العمليات المركزية وإدارة طابور التوثيق والمكنسة', descEn: 'Command center, verification queue & sterilization', icon: ShieldAlert, targetTab: 'admin', colorClass: 'text-rose-400', badgeBg: 'bg-rose-500/15 text-rose-300', borderClass: 'border-rose-500/40' },
];

export interface NavTabConfig {
  id: string;
  tab: string;
  matchTabs?: string[];
  labelKey: keyof TranslationSchema;
  badgeKey?: keyof TranslationSchema;
  labelAr: string;
  labelEn: string;
  badgeAr?: string;
  badgeEn?: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'emerald' | 'blue' | 'amber' | 'purple' | 'cyan' | 'rose';
  hasCounter?: boolean;
  hasPulse?: boolean;
  requiredRoles?: UserRole[];
}

export interface SecondarySectorMeta {
  tab: string;
  labelKey: keyof TranslationSchema;
  labelAr: string;
  labelEn: string;
  parentTab: 'home' | 'core';
  parentLabelAr: string;
  parentLabelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'emerald' | 'blue' | 'amber' | 'purple' | 'cyan' | 'rose';
}

export interface MobileExtraPortalTab {
  tab: string;
  labelKey?: keyof TranslationSchema;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: 'emerald' | 'blue' | 'amber' | 'purple' | 'cyan' | 'rose';
}

export const COLOR_THEMES = {
  emerald: { bg: 'bg-emerald-500/20', text: 'text-emerald-300', border: 'border-emerald-500/50 ring-1 ring-emerald-400/40', shadow: 'shadow-[0_0_12px_rgba(16,185,129,0.25)]', iconColor: 'text-emerald-400' },
  blue: { bg: 'bg-gradient-to-r from-blue-500/25 via-indigo-500/20 to-cyan-500/15', text: 'text-blue-300', border: 'border-blue-500/50 ring-1 ring-blue-400/40', shadow: 'shadow-[0_0_12px_rgba(59,130,246,0.25)]', iconColor: 'text-blue-400' },
  amber: { bg: 'bg-gradient-to-r from-amber-500/25 via-emerald-500/20 to-teal-500/15', text: 'text-amber-300', border: 'border-amber-500/50 ring-1 ring-amber-400/40', shadow: 'shadow-[0_0_12px_rgba(245,158,11,0.25)]', iconColor: 'text-amber-400' },
  purple: { bg: 'bg-purple-500/20', text: 'text-purple-300', border: 'border-purple-500/40', shadow: 'shadow-sm', iconColor: 'text-purple-400' },
  cyan: { bg: 'bg-cyan-500/20', text: 'text-cyan-300', border: 'border-cyan-500/40', shadow: 'shadow-sm', iconColor: 'text-cyan-400' },
  rose: { bg: 'bg-rose-500/20', text: 'text-rose-300', border: 'border-rose-500/40', shadow: 'shadow-sm', iconColor: 'text-rose-400' },
};

export const SECONDARY_SECTOR_META: Readonly<Record<string, SecondarySectorMeta>> = {
  jasmine: {
    tab: 'jasmine',
    labelKey: 'jasmineSector',
    labelAr: 'قطاع الياسمين',
    labelEn: 'Jasmine Sector',
    parentTab: 'home',
    parentLabelAr: 'الرئيسية',
    parentLabelEn: 'Home',
    icon: Sparkles,
    color: 'amber',
  },
  dalal: {
    tab: 'dalal',
    labelKey: 'dalalSector',
    labelAr: 'قطاع دلال',
    labelEn: 'Dalal Sector',
    parentTab: 'core',
    parentLabelAr: 'المنصة الأساسية',
    parentLabelEn: 'Core Platform',
    icon: BookOpen,
    color: 'emerald',
  },
  raeda: {
    tab: 'raeda',
    labelKey: 'raedaSector',
    labelAr: 'قطاع رائدة',
    labelEn: 'Raeda Sector',
    parentTab: 'core',
    parentLabelAr: 'المنصة الأساسية',
    parentLabelEn: 'Core Platform',
    icon: Award,
    color: 'purple',
  },
  impact: {
    tab: 'impact',
    labelKey: 'analyticsSystem',
    labelAr: 'الأثر الهجين',
    labelEn: 'Hybrid Impact',
    parentTab: 'home',
    parentLabelAr: 'الرئيسية',
    parentLabelEn: 'Home',
    icon: Radio,
    color: 'emerald',
  },
  analytics: {
    tab: 'analytics',
    labelKey: 'analyticsSystem',
    labelAr: 'مؤشرات الأثر والعدالة',
    labelEn: 'Impact Analytics',
    parentTab: 'home',
    parentLabelAr: 'الرئيسية',
    parentLabelEn: 'Home',
    icon: BarChart3,
    color: 'cyan',
  },
};

export const PRIMARY_NAV_TABS: NavTabConfig[] = [
  { id: 'header-nav-home', tab: 'home', labelKey: 'navHome', labelAr: 'الرئيسية', labelEn: 'Home', icon: Home, color: 'emerald' },
  { id: 'header-nav-core-sector', tab: 'core', labelKey: 'navCore', badgeKey: 'navDirectoryBadge', labelAr: 'المنصة الأساسية', labelEn: 'Core Platform', badgeAr: 'شريان الدليل', badgeEn: 'Directory', icon: Radio, color: 'emerald', hasPulse: true },
  { id: 'header-nav-supporter-sector', tab: 'supporter', matchTabs: ['supporter', 'celebrityCovenant', 'celebrity'], labelKey: 'navSponsorship', badgeKey: 'navSponsorshipBadge', labelAr: 'قطاع المتبني والكفيل', labelEn: 'Sponsorship Sector', badgeAr: 'شريان الكفالة', badgeEn: 'Sponsorship', icon: ShieldCheck, color: 'blue' },
  { id: 'header-nav-content-supporter-sector', tab: 'contentSupporter', matchTabs: ['contentSupporter', 'contentSupporterRegister'], labelKey: 'navSupporter', badgeKey: 'navSupporterBadge', labelAr: 'بوابة الداعم الإنساني', labelEn: 'Content Supporter Portal', badgeAr: 'شريان الإسناد', badgeEn: 'Cockpit', icon: Award, color: 'amber', hasCounter: true },
  { id: 'header-nav-publisher-sector', tab: 'publisher', labelKey: 'navPublisher', labelAr: 'بوابة الناشر وصناع المحتوى', labelEn: 'Publisher & Creators Portal', icon: FileText, color: 'purple' },
];

export const RESTRICTED_ADMIN_SECTOR_TABS: readonly NavTabConfig[] = [
  { id: 'admin-sector-errors', tab: 'errors', labelKey: 'navErrors', labelAr: 'قاموس الأخطاء السيادي', labelEn: 'SSOT Error Dictionary', icon: BookOpen, color: 'amber', requiredRoles: ['ADMIN', 'AUDITOR'] },
  { id: 'admin-sector-governance', tab: 'admin', labelKey: 'navAdmin', labelAr: 'الحوكمة والإدارة', labelEn: 'Admin Operations', icon: ShieldAlert, color: 'rose', requiredRoles: ['ADMIN'] },
];

export const MOBILE_EXTRA_PORTAL_TABS: readonly MobileExtraPortalTab[] = [
  {
    tab: 'contentSupporterRegister',
    labelAr: 'دخول / فتح حساب داعم',
    labelEn: 'Supporter Login / Register',
    icon: LogIn,
    color: 'amber',
  },
  {
    tab: 'celebrityCovenant',
    labelAr: 'ميثاق الكفيل والمتبني',
    labelEn: 'Sovereign Covenant',
    icon: Crown,
    color: 'amber',
  },
];
