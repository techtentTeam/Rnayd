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
      className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-6 shadow-2xl transition-all duration-300 relative overflow-hidden"
    >
      {/* Top Decorative Banner */}
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-80" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Header Section & Text Explanation */}
        <div className="space-y-2 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide leading-snug">
            {t.hopeMakersPortalTitle}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-300 leading-relaxed">
            {t.hopeMakersPortalSubtitle}
          </p>
        </div>

        {/* Action Buttons Group */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0 bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800">
          {/* 1. Primary CTA: Register Button */}
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-5 py-3 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-400/50 shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-400/30 transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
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
              className="px-4 py-3 rounded-xl text-xs font-black bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-500/40 transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
              title={pDict.logoutTooltip}
            >
              <LogOut className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{t.logoutBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleLogin}
              className={`px-4 py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95 ${
                authMode === 'LOGIN'
                  ? 'bg-slate-800 text-emerald-300 border border-emerald-500/50 shadow-inner'
                  : 'bg-slate-900 text-slate-200 border border-slate-700/80 hover:text-white hover:border-emerald-500/40 hover:bg-slate-850'
              }`}
              title={pDict.tooltipLoginExisting}
            >
              <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t.loginAccountBtn}</span>
            </button>
          )}

          {/* 3. Tertiary CTA: Dev Owner Login (strictly dual-gated) */}
          {isOwnerDevPortalEnabled() && onOpenOwnerDevModal && (
            <button
              type="button"
              onClick={onOpenOwnerDevModal}
              className="px-3 py-2 rounded-xl text-[11px] font-medium bg-slate-950/90 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation min-h-[38px] active:scale-95"
              title={pDict.tooltipDevTesting}
            >
              <Crown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>{t.devTestingBtn}</span>
              <span className="text-[9px] bg-slate-900 text-slate-400 px-1 py-0.5 rounded font-mono border border-slate-800">
                DEV
              </span>
            </button>
          )}

          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="emerald" />
        </div>
      </div>

      {/* Specialized Guidance Banner: If a weak/vulnerable publisher applies (Selector 4) */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 bg-slate-950/90 rounded-xl p-4 space-y-2 border border-emerald-500/20">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{t.governanceWeakDirectiveTitle}</span>
          </div>
          <HelpTooltip id="cqm-pub-entry-header-btn" helpKey="pubEntryHeader" lang={effectiveLang} accent="emerald" />
        </div>
        <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
          {t.governanceWeakDirectiveDesc}
        </p>
      </div>
    </div>
  );
};
