import React from 'react';
import { Crown, LogIn, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';
import { HelpTooltip } from '../common/HelpTooltip';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';
import { isOwnerDevPortalEnabled } from '../../lib/devSandboxGate';

interface PublisherHeaderEntryCardProps {
  isAr: boolean;
  lang?: Language;
  authMode: 'OVERVIEW' | 'LOGIN' | 'REGISTER';
  isLoggedIn?: boolean;
  onOpenOwnerDevModal?: () => void;
  onToggleLogin: () => void;
  onOpenRegister: () => void;
  onLogout?: () => void;
  onBackToHome?: () => void;
}

export const PublisherHeaderEntryCard: React.FC<PublisherHeaderEntryCardProps> = ({
  isAr,
  lang,
  authMode,
  isLoggedIn = false,
  onOpenOwnerDevModal,
  onToggleLogin,
  onOpenRegister,
  onLogout,
  onBackToHome,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const pDict = getPublisherDictionary(effectiveLang, isAr);

  return (
    <div
      id="publisher-portal-entry-card"
      className="w-full min-w-0 bg-gradient-to-r from-white via-[#FAF8F4] to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 rounded-2xl p-3.5 sm:p-5 shadow-md dark:shadow-2xl transition-all duration-300 relative overflow-hidden"
    >
      {/* Top Decorative Banner */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-80" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10 min-w-0">
        {/* Header Section & Text Explanation */}
        <div className="space-y-2 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-wide leading-snug">
            {t.hopeMakersPortalTitle}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.hopeMakersPortalSubtitle}
          </p>
        </div>

        {/* Action Buttons Group */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0 bg-[#FAF8F4] dark:bg-slate-950/80 p-2.5 rounded-2xl border border-stone-200 dark:border-slate-800">
          {/* 1. Primary CTA: Register Button */}
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-5 py-3 rounded-xl text-xs font-black bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white border border-[#7030A0] dark:border-[#8A44BE] shadow-md dark:shadow-lg dark:shadow-[#7030A0]/30 ring-1 ring-[#8A44BE]/30 transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
            title={pDict.tooltipRegisterNew}
          >
            <UserPlus className="w-4 h-4 text-white shrink-0" />
            <span>{t.registerNewAccountBtn}</span>
          </button>

          {/* 2. Secondary CTA: Logout when logged in, otherwise Login */}
          {isLoggedIn && onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-3 rounded-xl text-xs font-black bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:hover:bg-rose-900/70 dark:text-rose-200 dark:border-rose-500/40 transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
              title={pDict.logoutTooltip}
            >
              <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{t.logoutBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleLogin}
              className={`px-4 py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95 ${
                authMode === 'LOGIN'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-400 dark:bg-slate-800 dark:text-emerald-300 dark:border-emerald-500/50 shadow-inner'
                  : 'bg-white text-slate-700 border border-stone-200 hover:text-slate-900 hover:border-emerald-400 hover:bg-[#F4EFE6] dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700/80 dark:hover:text-white dark:hover:border-emerald-500/40 dark:hover:bg-slate-800'
              }`}
              title={pDict.tooltipLoginExisting}
            >
              <LogIn className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.loginAccountBtn}</span>
            </button>
          )}

          {/* 3. Tertiary CTA: Dev Owner Login (strictly dual-gated) */}
          {isOwnerDevPortalEnabled() && onOpenOwnerDevModal && (
            <button
              type="button"
              onClick={onOpenOwnerDevModal}
              className="px-3 py-2 rounded-xl text-[11px] font-medium bg-white hover:bg-[#F4EFE6] border border-stone-200 hover:border-stone-300 text-slate-600 hover:text-slate-900 dark:bg-slate-950/90 dark:hover:bg-slate-900 dark:border-slate-800/80 dark:hover:border-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation min-h-[38px] active:scale-95"
              title={pDict.tooltipDevTesting}
            >
              <Crown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>{t.devTestingBtn}</span>
              <span className="text-[9px] bg-[#F4EFE6] dark:bg-slate-900 text-slate-600 dark:text-slate-400 px-1 py-0.5 rounded font-mono border border-stone-200 dark:border-slate-800">
                DEV
              </span>
            </button>
          )}

          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="emerald" />
        </div>
      </div>

      {/* Specialized Guidance Banner: If a weak/vulnerable publisher applies (Selector 4) */}
      <div className="mt-5 pt-4 border-t border-stone-200 dark:border-slate-800/80 bg-[#FAF8F4] dark:bg-slate-950/90 rounded-xl p-4 space-y-2 border border-emerald-200 dark:border-emerald-500/20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{t.governanceWeakDirectiveTitle}</span>
          </div>
          <HelpTooltip id="cqm-pub-entry-header-btn" helpKey="pubEntryHeader" lang={effectiveLang} accent="emerald" />
        </div>
        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.governanceWeakDirectiveDesc}
        </p>
      </div>
    </div>
  );
};
