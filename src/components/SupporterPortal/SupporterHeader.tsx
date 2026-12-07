import React from 'react';
import {
  Crown,
  Eye,
  EyeOff,
  FileCheck2,
  LogOut,
  ShieldCheck,
} from 'lucide-react';

import { SupporterProfileData } from './supporterMockData';
import { Language, Publisher, isGodfatherSponsorship } from '../../types';
import { eventBus } from '../../services/eventBus';
import { HelpTooltip } from '../common/HelpTooltip';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterHeaderProps {
  supporterProfile: SupporterProfileData;
  sponsoredPublishers?: Publisher[];
  isGhostMode: boolean;
  isLoggedIn: boolean;
  isAr: boolean;
  lang?: Language;
  onToggleGhostMode: () => void;
  onToggleLogin: () => void;
  onLogout?: () => void;
  onOpenConceptGuide?: () => void;
}

export const SupporterHeader: React.FC<SupporterHeaderProps> = React.memo(({
  supporterProfile,
  sponsoredPublishers = [],
  isGhostMode,
  isLoggedIn,
  isAr,
  lang,
  onToggleGhostMode,
  onToggleLogin,
  onLogout,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  const totalSponsoredCount =
    sponsoredPublishers.length || supporterProfile.sponsoredPublisherIds.length;

  const godFatherCount =
    sponsoredPublishers.length > 0
      ? sponsoredPublishers.filter(isGodfatherSponsorship).length
      : supporterProfile.sponsoredPublisherIds.length > 0
      ? 1
      : 0;
  const guidanceCount = Math.max(0, totalSponsoredCount - godFatherCount);

  return (
    <section
      id="supporter-header-card"
      aria-labelledby="supporter-portal-main-title"
      dir={rtl ? 'rtl' : 'ltr'}
      className="supporter-dashboard-header w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 shadow-sm dark:shadow-xl relative overflow-hidden transition-all text-start"
    >
      <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-amber-500/80 via-emerald-500/80 to-amber-500/80" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 lg:gap-6 w-full">
        {/* Identity, Primary Heading & Clean Typographic Metadata */}
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="relative shrink-0">
            <img
              src={supporterProfile.avatar}
              alt={supporterProfile.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl object-cover border border-amber-400 dark:border-amber-500/50 shadow-sm shrink-0"
            />
            <span className="absolute -bottom-1 -end-1 bg-white dark:bg-slate-950 p-0.5 rounded-md border border-amber-400 dark:border-amber-500/50">
              <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            </span>
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400/90 truncate">
              {s.hdPortalEyebrow}
            </p>

            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
              <h1
                id="supporter-portal-main-title"
                className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white tracking-tight truncate max-w-full"
              >
                {supporterProfile.name}
              </h1>
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                {supporterProfile.verifiedTier}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[220px] sm:max-w-xs">
                {supporterProfile.titleRole}
              </span>
              <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
                ·
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold whitespace-nowrap">
                {formatI18nTemplate(s.hdActiveTpl, { count: totalSponsoredCount })}
              </span>
              <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
                ·
              </span>
              <span className="text-amber-700 dark:text-amber-300/90 font-semibold whitespace-nowrap">
                {formatI18nTemplate(s.hdGodfatherTpl, { count: godFatherCount })}
              </span>
              <span aria-hidden="true" className="text-stone-400 dark:text-slate-600">
                ·
              </span>
              <span className="text-slate-700 dark:text-slate-300 font-medium whitespace-nowrap">
                {formatI18nTemplate(s.hdGuidanceTpl, { count: guidanceCount })}
              </span>
            </div>
          </div>
        </div>

        {/* Organized Single-Level Action Controls */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-2 pt-2.5 lg:pt-0 border-t lg:border-t-0 border-stone-200 dark:border-slate-800/80 shrink-0">
          {/* Ghost Mode Switch */}
          <div
            id="supporter-ghost-mode-card"
            className="flex items-center justify-between gap-2.5 px-3 py-1.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 min-h-[40px] flex-1 sm:flex-initial"
          >
            <div className="flex items-center gap-2 min-w-0">
              {isGhostMode ? (
                <EyeOff className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              ) : (
                <Eye className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <div className="min-w-0 leading-tight">
                <span className="text-xs font-bold text-slate-900 dark:text-white block whitespace-nowrap">
                  {s.hdGhostTitle}
                </span>
                <span className="text-[10px] text-slate-600 dark:text-slate-400 block whitespace-nowrap">
                  {isGhostMode ? s.hdGhostHidden : s.hdGhostPublic}
                </span>
              </div>
            </div>

            <button
              id="supporter-ghost-mode-toggle-btn"
              type="button"
              role="switch"
              aria-checked={isGhostMode}
              onClick={onToggleGhostMode}
              className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                isGhostMode ? 'bg-purple-600' : 'bg-stone-300 dark:bg-slate-700'
              }`}
              title={s.hdGhostToggleTitle}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
                  isGhostMode ? (rtl ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <button
            id="supporter-covenant-btn"
            type="button"
            onClick={() =>
              eventBus.publish('SECTOR_TAB_CHANGED', { to: 'celebrityCovenant' })
            }
            className="px-3.5 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 active:scale-95"
            title={s.hdCovenantTitle}
          >
            <FileCheck2 className="w-3.5 h-3.5 text-slate-950 shrink-0" />
            <span>{s.hdCovenantBtn}</span>
          </button>

          <button
            id="supporter-auth-toggle-btn"
            type="button"
            onClick={isLoggedIn ? onLogout || onToggleLogin : onToggleLogin}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] whitespace-nowrap shrink-0 active:scale-95 ${
              isLoggedIn
                ? 'bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/70 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-500/40'
                : 'bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/40'
            }`}
            title={isLoggedIn ? s.hdSignOutTitle : s.hdSignInTitle}
          >
            {isLoggedIn ? (
              <>
                <LogOut className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                <span>{s.hdSignOutBtn}</span>
              </>
            ) : (
              <>
                <Crown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{s.hdSignInBtn}</span>
              </>
            )}
          </button>

          <HelpTooltip
            id="cqm-sup-header-card-btn"
            helpKey="supHeaderCard"
            lang={resolvedLang}
            accent="amber"
          />
        </div>
      </div>
    </section>
  );
});

SupporterHeader.displayName = 'SupporterHeader';
