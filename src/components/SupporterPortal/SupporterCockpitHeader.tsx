import React from 'react';
import {
  Award,
  LayoutDashboard,
  LogOut,
  Plus,
  Snowflake,
  TrendingUp,
  UserCheck,
  UserCog,
} from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { eventBus } from '../../services/eventBus';
import { HelpTooltip } from '../common/HelpTooltip';

export interface SupporterCockpitHeaderProps {
  lang?: Language;
  isAr: boolean;
  isAccountOpened?: boolean;
  supporterProfile: {
    id?: string;
    name?: string;
    email?: string;
    titleRole?: string;
    mainRegion?: string;
    role?: string;
    joinedAt?: string;
    isGuest?: boolean;
  };
  totalSupportedCount: number;
  activeCount: number;
  frozenCount: number;
  dalalCandidatesCount: number;
  raedaSuccessCount: number;
  onNavigateToDirectory: () => void;
  onOpenQuickEdit?: () => void;
  onLogoutAccount?: () => void;
  onFilterDalal: () => void;
  onFilterRaeda: () => void;
}

export const SupporterCockpitHeader: React.FC<SupporterCockpitHeaderProps> = React.memo(({
  lang,
  isAr,
  isAccountOpened: explicitAccountOpened,
  supporterProfile,
  totalSupportedCount,
  activeCount,
  frozenCount,
  dalalCandidatesCount,
  raedaSuccessCount,
  onNavigateToDirectory,
  onOpenQuickEdit,
  onLogoutAccount,
  onFilterDalal,
  onFilterRaeda,
}) => {
  const resolvedLang: Language = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.en;
  const email = (supporterProfile?.email || '').trim().toLowerCase();
  const isAccountOpened =
    typeof explicitAccountOpened === 'boolean'
      ? explicitAccountOpened
      : supporterProfile?.isGuest === false && Boolean(email && email !== 'guest@noor-alamani.org');

  const handleNavigateToAuth = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporterRegister' });
  }, []);

  if (!isAccountOpened) return null;

  const metaParts: string[] = [];
  if (supporterProfile.titleRole) metaParts.push(supporterProfile.titleRole);
  if (supporterProfile.email && supporterProfile.email !== 'guest@noor-alamani.org') {
    metaParts.push(supporterProfile.email);
  }
  if (supporterProfile.mainRegion) metaParts.push(supporterProfile.mainRegion);

  return (
    <div className="mb-3 sm:mb-4 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm dark:shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-teal-100 dark:from-emerald-500/20 dark:to-teal-500/20 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-col gap-0.5 mb-0.5">
              <span className="text-[11px] font-bold tracking-wide text-emerald-700 dark:text-emerald-400">
                {t.csPortalBadge}
              </span>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h1 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white leading-tight">
                  {supporterProfile.name || t.csDefaultSupporterName}
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {t.csVerifiedBadge}
                </span>
              </div>
            </div>
            {metaParts.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
                {metaParts.join(' · ')}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons: Quick Edit, Verified Account, Logout, Add Channel */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap w-full md:w-auto">
          {onOpenQuickEdit && (
            <button
              type="button"
              onClick={onOpenQuickEdit}
              className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[40px] whitespace-nowrap"
              title={t.csEditProfileTitle}
            >
              <UserCog className="w-4 h-4 text-slate-950 shrink-0" />
              <span>{t.csEditProfileBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNavigateToAuth}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm dark:shadow-md min-h-[40px] whitespace-nowrap bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-500/40"
          >
            <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.csVerifiedAccountBtn}</span>
          </button>

          {onLogoutAccount && (
            <button
              type="button"
              onClick={onLogoutAccount}
              className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/70 text-rose-700 dark:text-rose-200 border border-rose-200 dark:border-rose-500/40 text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[40px] whitespace-nowrap"
              title={t.csLogoutTitle}
            >
              <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{t.csLogoutBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNavigateToDirectory}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs sm:text-sm font-black transition-all shadow-lg shadow-[#7030A0]/25 flex items-center justify-center gap-2 cursor-pointer active:scale-95 min-h-[40px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{t.csAddChannelBtn}</span>
          </button>

          <HelpTooltip id="cqm-cs-cockpit-btn" helpKey="csCockpit" lang={resolvedLang} accent="emerald" />
        </div>
      </div>

      {/* Compact Account Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-flow-col lg:auto-cols-fr gap-2 mt-3 pt-3 border-t border-stone-200 dark:border-slate-800/80">
        <div className="bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 rounded-xl p-2 sm:p-2.5 flex flex-col items-center sm:items-start">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold mb-0.5">{t.csStatTotal}</span>
          <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tabular-nums">{totalSupportedCount}</span>
        </div>

        <div className="bg-emerald-50/70 dark:bg-slate-950/70 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-2.5 sm:p-3 flex flex-col items-center sm:items-start">
          <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold mb-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            {t.csStatActive}
          </span>
          <span className="text-xl sm:text-2xl font-black text-emerald-700 dark:text-emerald-300 tabular-nums">{activeCount}</span>
        </div>

        {frozenCount > 0 && (
          <div className="bg-blue-50/70 dark:bg-slate-950/70 border border-blue-200 dark:border-blue-500/20 rounded-xl p-2.5 sm:p-3 flex flex-col items-center sm:items-start">
            <span className="text-[11px] text-blue-700 dark:text-blue-400 font-bold mb-0.5 flex items-center gap-1">
              <Snowflake className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              {t.csStatFrozen}
            </span>
            <span className="text-xl sm:text-2xl font-black text-blue-700 dark:text-blue-300 tabular-nums">{frozenCount}</span>
          </div>
        )}

        {dalalCandidatesCount > 0 && (
          <div
            onClick={onFilterDalal}
            className="bg-amber-50/70 dark:bg-slate-950/70 border border-amber-200 dark:border-amber-500/20 hover:border-amber-400 dark:hover:border-amber-500/50 rounded-xl p-2.5 sm:p-3 flex flex-col items-center sm:items-start cursor-pointer transition active:scale-95"
            title={t.csStatDalalTitle}
          >
            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-bold mb-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              {t.csStatDalal}
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-700 dark:text-amber-300 tabular-nums">{dalalCandidatesCount}</span>
          </div>
        )}

        {raedaSuccessCount > 0 && (
          <div
            onClick={onFilterRaeda}
            className="bg-indigo-50/70 dark:bg-slate-950/70 border border-indigo-200 dark:border-indigo-500/20 hover:border-indigo-400 dark:hover:border-indigo-500/50 rounded-xl p-2.5 sm:p-3 flex flex-col items-center sm:items-start cursor-pointer transition active:scale-95"
            title={t.csStatRaedaTitle}
          >
            <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-bold mb-0.5 flex items-center gap-1">
              <Award className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
              {t.csStatRaeda}
            </span>
            <span className="text-xl sm:text-2xl font-black text-indigo-700 dark:text-indigo-300 tabular-nums">{raedaSuccessCount}</span>
          </div>
        )}
      </div>
    </div>
  );
});

SupporterCockpitHeader.displayName = 'SupporterCockpitHeader';
