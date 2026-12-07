import React, { useState } from 'react';
import { CheckCircle2, Crown, HeartHandshake, HelpCircle, Info, ShieldCheck, X } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface PortalEntryGuideProps {
  isAr: boolean;
  lang?: Language;
  isOpen?: boolean;
  onClose?: () => void;
  onSelectSponsorMode?: () => void;
  onSelectSupporterMode?: () => void;
  currentMode?: 'SPONSOR' | 'GUEST_SUPPORTER' | 'SUPPORTER';
}

export const PortalEntryGuide: React.FC<PortalEntryGuideProps> = ({
  isAr,
  lang,
  isOpen = false,
  onClose,
  onSelectSponsorMode,
  onSelectSupporterMode,
}) => {
  const [activeTab, setActiveTab] = useState<'COMPARISON' | 'SPONSOR' | 'SUPPORTER'>('COMPARISON');

  if (!isOpen) return null;

  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-500/40 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden my-auto text-start"
        dir={rtl ? 'rtl' : 'ltr'}
      >
        {/* Top Gold Sovereign Accent Header */}
        <div className="bg-gradient-to-r from-amber-50 via-[#FAF8F4] to-amber-50 dark:from-amber-950 dark:via-slate-900 dark:to-amber-950 p-4 sm:p-6 border-b border-amber-200 dark:border-amber-500/30 relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-700 dark:text-amber-400 shrink-0">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-xl font-black text-slate-900 dark:text-white">
                    {s.pgTitle}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30">
                    {s.pgBadge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {s.pgSubtitle}
                </p>
              </div>
            </div>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
                aria-label={s.moCloseBtn}
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Quick Tab Switcher inside Modal */}
          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-amber-200 dark:border-amber-500/20 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('COMPARISON')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer min-h-[38px] flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'COMPARISON'
                  ? 'bg-amber-500 text-white dark:text-slate-950 font-black shadow'
                  : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              <Info className={`w-3.5 h-3.5 ${activeTab === 'COMPARISON' ? '' : 'text-slate-950'}`} />
              <span>{s.pgTabComparison}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('SPONSOR')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer min-h-[38px] flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'SPONSOR'
                  ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 font-black'
                  : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              <Crown className={`w-3.5 h-3.5 ${activeTab === 'SPONSOR' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-950'}`} />
              <span>{s.pgTabSponsor}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('SUPPORTER')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer min-h-[38px] flex items-center gap-1.5 whitespace-nowrap ${
                activeTab === 'SUPPORTER'
                  ? 'bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300 border border-blue-300 dark:border-blue-500/40 font-black'
                  : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              <HeartHandshake className={`w-3.5 h-3.5 ${activeTab === 'SUPPORTER' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-950'}`} />
              <span>{s.pgTabSupporter}</span>
            </button>
          </div>
        </div>

        {/* Modal Body Content */}
        <div className="p-4 sm:p-6 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-thin">
          {/* TAB 1: COMPARISON GRID */}
          {activeTab === 'COMPARISON' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* ROLE 1: SPONSOR COCKPIT */}
                <div className="bg-gradient-to-b from-amber-50/70 to-white dark:from-amber-950/30 dark:to-slate-900 border-2 border-amber-300 dark:border-amber-500/40 rounded-2xl p-4 sm:p-5 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-400">
                        <Crown className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-black text-amber-800 dark:text-amber-300">
                          {s.pgSponsorTitle}
                        </h4>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          {s.pgSponsorSubtitle}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-500/10 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 shrink-0">
                      {s.pgSponsorBadge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {s.pgSponsorDesc}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-amber-200 dark:border-amber-500/20 text-xs">
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{s.pgSponsorF1}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{s.pgSponsorF2}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <span>{s.pgSponsorF3}</span>
                    </div>
                  </div>

                  {onSelectSponsorMode && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSponsorMode();
                        if (onClose) onClose();
                      }}
                      className="w-full mt-3 py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white dark:text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-[44px]"
                    >
                      <Crown className="w-4 h-4" />
                      <span>{s.pgEnterCockpitBtn}</span>
                    </button>
                  )}
                </div>

                {/* ROLE 2: GENERAL VISITOR / SUPPORTER */}
                <div className="bg-gradient-to-b from-[#FAF8F4] to-white dark:from-slate-900 dark:to-slate-950 border-2 border-stone-200 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-500/20 border border-blue-300 dark:border-blue-500/40 text-blue-700 dark:text-blue-400">
                        <HeartHandshake className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm sm:text-base font-black text-blue-800 dark:text-blue-300">
                          {s.pgPublicTitle}
                        </h4>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                          {s.pgPublicSubtitle}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#F4EFE6] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-700 shrink-0">
                      {s.pgPublicBadge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {s.pgPublicDesc}
                  </p>

                  <div className="space-y-2 pt-2 border-t border-stone-200 dark:border-slate-800 text-xs">
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{s.pgPublicF1}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{s.pgPublicF2}</span>
                    </div>
                    <div className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      <span>{s.pgPublicF3}</span>
                    </div>
                  </div>

                  {onSelectSupporterMode && (
                    <button
                      type="button"
                      onClick={() => {
                        onSelectSupporterMode();
                        if (onClose) onClose();
                      }}
                      className="w-full mt-3 py-2.5 px-4 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer border border-[#5E9639]/60 dark:border-[#7FBC56]/50 min-h-[44px]"
                    >
                      <HeartHandshake className="w-4 h-4 text-slate-950" />
                      <span>{s.pgRegisterBtn}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Sovereign Philosophy Notice Card */}
              <div className="p-3.5 rounded-2xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong className="text-slate-900 dark:text-white block mb-0.5">
                    {s.pgMandateTitle}
                  </strong>
                  {s.pgMandateDesc}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: DETAILED SPONSOR INFO */}
          {activeTab === 'SPONSOR' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/40 space-y-3">
                <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-black text-sm">
                  <Crown className="w-5 h-5" />
                  <span>{s.pgSponsorDetailTitle}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {s.pgSponsorDetailDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-amber-700 dark:text-amber-400 block">{s.pgGuidanceDetailTitle}</span>
                  <p className="text-slate-600 dark:text-slate-400">{s.pgGuidanceDetailDesc}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-amber-700 dark:text-amber-400 block">{s.pgGhostDetailTitle}</span>
                  <p className="text-slate-600 dark:text-slate-400">{s.pgGhostDetailDesc}</p>
                </div>
              </div>

              {onSelectSponsorMode && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectSponsorMode();
                    if (onClose) onClose();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-white dark:text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md min-h-[44px]"
                >
                  <Crown className="w-4 h-4" />
                  <span>{s.pgSelectSponsorNowBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* TAB 3: DETAILED SUPPORTER INFO */}
          {activeTab === 'SUPPORTER' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/40 space-y-3">
                <div className="flex items-center gap-2 text-blue-800 dark:text-blue-300 font-black text-sm">
                  <HeartHandshake className="w-5 h-5" />
                  <span>{s.pgSupporterDetailTitle}</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {s.pgSupporterDetailDesc}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-blue-700 dark:text-blue-400 block">{s.pgExploreDetailTitle}</span>
                  <p className="text-slate-600 dark:text-slate-400">{s.pgExploreDetailDesc}</p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700/80 space-y-1">
                  <span className="font-bold text-blue-700 dark:text-blue-400 block">{s.pgReportsDetailTitle}</span>
                  <p className="text-slate-600 dark:text-slate-400">{s.pgReportsDetailDesc}</p>
                </div>
              </div>

              {onSelectSupporterMode && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectSupporterMode();
                    if (onClose) onClose();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-md min-h-[44px]"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>{s.pgSelectSupporterNowBtn}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#FAF8F4] dark:bg-slate-950 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 font-mono">
            {s.pgFooterOrder}
          </p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold transition cursor-pointer min-h-[44px]"
            >
              {s.pgCloseGuideBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
