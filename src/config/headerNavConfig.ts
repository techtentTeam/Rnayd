import React from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  Crown,
  HeartHandshake,
  Home,
  LineChart,
  LogIn,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  Video,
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
  { role: 'SUPPORTER', labelAr: 'كفيل ومتبني إنساني', labelEn: 'Sovereign Supporter', shortAr: 'كفيل', shortEn: 'Supporter', descAr: 'تبني ومتابعة كفالات صناع المحتوى وتقارير الرادار', descEn: 'Sponsor channels and follow humanitarian radars', icon: ShieldCheck, targetTab: 'supporter', colorClass: 'text-emerald-700 dark:text-emerald-400', badgeBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300', borderClass: 'border-emerald-200 dark:border-emerald-500/40' },
  { role: 'CONTENT_SUPPORTER', labelAr: 'داعم محتوى ومسند المشاهدات', labelEn: 'Content Supporter', shortAr: 'داعم محتوى', shortEn: 'Content', descAr: 'قمرة إسناد المشاهدات والاشتراكات في المنصات الأصلية', descEn: 'Support views and subscriptions on original platforms', icon: HeartHandshake, targetTab: 'contentSupporter', colorClass: 'text-indigo-700 dark:text-indigo-400', badgeBg: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300', borderClass: 'border-indigo-200 dark:border-indigo-500/40' },
  { role: 'PUBLISHER', labelAr: 'صانع محتوى / ناشر ميداني', labelEn: 'Publisher & Creator', shortAr: 'ناشر', shortEn: 'Publisher', descAr: 'تسجيل القناة، تحديث الوثائق، وتفعيل شريان التسييل', descEn: 'Register channel, documentation & monetization artery', icon: Video, targetTab: 'publisher', colorClass: 'text-purple-700 dark:text-purple-400', badgeBg: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300', borderClass: 'border-purple-200 dark:border-purple-500/40' },
  { role: 'CELEBRITY', labelAr: 'سفير مؤثر (ميثاق المشاهير)', labelEn: 'Celebrity Ambassador', shortAr: 'سفير مؤثر', shortEn: 'Celebrity', descAr: 'التبني المعنوي الخالص والالتزام بعدم استغلال المحتوى', descEn: 'Moral adoption and non-commercial pledge', icon: Award, targetTab: 'celebrityCovenant', colorClass: 'text-amber-700 dark:text-amber-400', badgeBg: 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300', borderClass: 'border-amber-200 dark:border-amber-500/40' },
  { role: 'AUDITOR', labelAr: 'مدقق نزاهة ورصد حوكمة', labelEn: 'Integrity Auditor', shortAr: 'مدقق', shortEn: 'Auditor', descAr: 'التفتيش الجنائي، سجل الحركات، ورصد مؤشرات العدالة', descEn: 'Audit trails, forensic logs & fair score index', icon: BarChart3, targetTab: 'analytics', colorClass: 'text-cyan-700 dark:text-cyan-400', badgeBg: 'bg-cyan-50 text-cyan-800 dark:bg-cyan-500/15 dark:text-cyan-300', borderClass: 'border-cyan-200 dark:border-cyan-500/40' },
  { role: 'ADMIN', labelAr: 'مدير المنظومة والرقابة', labelEn: 'System Administrator', shortAr: 'إدارة', shortEn: 'Admin', descAr: 'غرفة العمليات المركزية وإدارة طابور التوثيق والمكنسة', descEn: 'Command center, verification queue & sterilization', icon: ShieldAlert, targetTab: 'admin', colorClass: 'text-rose-700 dark:text-rose-400', badgeBg: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300', borderClass: 'border-rose-200 dark:border-rose-500/40' },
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
  parentLabelKey: 'navHome' | 'navCore';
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
  emerald: { bg: 'bg-emerald-50 dark:bg-emerald-500/20', text: 'text-emerald-800 dark:text-emerald-300', border: 'border-emerald-300 dark:border-emerald-500/50 ring-1 ring-emerald-500/20 dark:ring-emerald-400/40', shadow: 'shadow-sm dark:shadow-[0_0_12px_rgba(16,185,129,0.25)]', iconColor: 'text-emerald-600 dark:text-emerald-400' },
  blue: { bg: 'bg-gradient-to-r from-sky-50 via-blue-50 to-indigo-50 dark:from-blue-500/25 dark:via-indigo-500/20 dark:to-cyan-500/15', text: 'text-sky-800 dark:text-blue-300', border: 'border-sky-300 dark:border-blue-500/50 ring-1 ring-sky-500/20 dark:ring-blue-400/40', shadow: 'shadow-sm dark:shadow-[0_0_12px_rgba(59,130,246,0.25)]', iconColor: 'text-sky-600 dark:text-blue-400' },
  amber: { bg: 'bg-gradient-to-r from-amber-50 via-orange-50/70 to-emerald-50 dark:from-amber-500/25 dark:via-emerald-500/20 dark:to-teal-500/15', text: 'text-amber-900 dark:text-amber-300', border: 'border-amber-300 dark:border-amber-500/50 ring-1 ring-amber-500/25 dark:ring-amber-400/40', shadow: 'shadow-sm dark:shadow-[0_0_12px_rgba(245,158,11,0.25)]', iconColor: 'text-amber-600 dark:text-amber-400' },
  purple: { bg: 'bg-purple-50 dark:bg-purple-500/20', text: 'text-purple-800 dark:text-purple-300', border: 'border-purple-300 dark:border-purple-500/40', shadow: 'shadow-sm', iconColor: 'text-purple-600 dark:text-purple-400' },
  cyan: { bg: 'bg-cyan-50 dark:bg-cyan-500/20', text: 'text-cyan-800 dark:text-cyan-300', border: 'border-cyan-300 dark:border-cyan-500/40', shadow: 'shadow-sm', iconColor: 'text-cyan-600 dark:text-cyan-400' },
  rose: { bg: 'bg-rose-50 dark:bg-rose-500/20', text: 'text-rose-800 dark:text-rose-300', border: 'border-rose-300 dark:border-rose-500/40', shadow: 'shadow-sm', iconColor: 'text-rose-600 dark:text-rose-400' },
};

export const SECONDARY_SECTOR_META: Readonly<Record<string, SecondarySectorMeta>> = {
  jasmine: {
    tab: 'jasmine',
    labelKey: 'jasmineSector',
    labelAr: 'قطاع الياسمين',
    labelEn: 'Jasmine Sector',
    parentTab: 'home',
    parentLabelKey: 'navHome',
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
    parentLabelKey: 'navCore',
    parentLabelAr: 'المنصة الأساسية',
    parentLabelEn: 'Core Platform',
    icon: TrendingUp,
    color: 'emerald',
  },
  raeda: {
    tab: 'raeda',
    labelKey: 'raedaSector',
    labelAr: 'قطاع رائدة',
    labelEn: 'Raeda Sector',
    parentTab: 'core',
    parentLabelKey: 'navCore',
    parentLabelAr: 'المنصة الأساسية',
    parentLabelEn: 'Core Platform',
    icon: Trophy,
    color: 'purple',
  },
  impact: {
    tab: 'impact',
    labelKey: 'analyticsSystem',
    labelAr: 'الأثر الهجين',
    labelEn: 'Hybrid Impact',
    parentTab: 'home',
    parentLabelKey: 'navHome',
    parentLabelAr: 'الرئيسية',
    parentLabelEn: 'Home',
    icon: LineChart,
    color: 'emerald',
  },
  analytics: {
    tab: 'analytics',
    labelKey: 'analyticsSystem',
    labelAr: 'مؤشرات الأثر والعدالة',
    labelEn: 'Impact Analytics',
    parentTab: 'home',
    parentLabelKey: 'navHome',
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
  { id: 'header-nav-content-supporter-sector', tab: 'contentSupporter', matchTabs: ['contentSupporter', 'contentSupporterRegister'], labelKey: 'navSupporter', badgeKey: 'navSupporterBadge', labelAr: 'بوابة الداعم الإنساني', labelEn: 'Content Supporter Portal', badgeAr: 'شريان الإسناد', badgeEn: 'Cockpit', icon: HeartHandshake, color: 'amber', hasCounter: true },
  { id: 'header-nav-publisher-sector', tab: 'publisher', labelKey: 'navPublisher', labelAr: 'بوابة الناشر وصناع المحتوى', labelEn: 'Publisher & Creators Portal', icon: Video, color: 'purple' },
];

export const RESTRICTED_ADMIN_SECTOR_TABS: readonly NavTabConfig[] = [
  { id: 'admin-sector-errors', tab: 'errors', labelKey: 'navErrors', labelAr: 'قاموس الأخطاء السيادي', labelEn: 'SSOT Error Dictionary', icon: BookOpen, color: 'amber', requiredRoles: ['ADMIN', 'AUDITOR'] },
  { id: 'admin-sector-governance', tab: 'admin', labelKey: 'navAdmin', labelAr: 'الحوكمة والإدارة', labelEn: 'Admin Operations', icon: ShieldAlert, color: 'rose', requiredRoles: ['ADMIN'] },
];

export const MOBILE_EXTRA_PORTAL_TABS: readonly MobileExtraPortalTab[] = [
  {
    tab: 'contentSupporterRegister',
    labelKey: 'navPortalExtraRegister',
    labelAr: 'دخول / فتح حساب داعم',
    labelEn: 'Supporter Login / Register',
    icon: LogIn,
    color: 'amber',
  },
  {
    tab: 'celebrityCovenant',
    labelKey: 'navPortalExtraCovenant',
    labelAr: 'ميثاق الكفيل والمتبني',
    labelEn: 'Sovereign Covenant',
    icon: Crown,
    color: 'amber',
  },
];
