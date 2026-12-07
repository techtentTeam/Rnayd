import React, { useMemo, useState } from 'react';
import {
  Apple,
  CheckCircle2,
  Download,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { Language } from '../types';
import { isRTL } from '../lib/i18n';
import {
  checkIsStandalone,
  detectDeviceOS,
  getSovereignGuidance,
  SupportedOS,
} from '../lib/pwaGuidance';
import {
  getBundle3cCore,
  getLocalizedPwaGuidance,
} from '../lib/i18n/bundles/bundle3c/coreResolvers';

interface PwaInstallBannerProps {
  isOpen: boolean;
  onClose: () => void;
  onInstall?: () => void;
  canNativeInstall?: boolean;
  onNativeInstall?: () => void | Promise<void>;
  isStandalone?: boolean;
  lang: Language;
}

export const PwaInstallBanner: React.FC<PwaInstallBannerProps> = ({
  isOpen,
  onClose,
  onInstall,
  canNativeInstall = false,
  onNativeInstall,
  isStandalone: isStandaloneProp,
  lang,
}) => {
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);
  const initialOS = useMemo(() => detectDeviceOS(), []);
  const [selectedOS, setSelectedOS] = useState<SupportedOS>(initialOS);
  const [isInstalling, setIsInstalling] = useState(false);
  const detectedStandalone = useMemo(() => checkIsStandalone(), []);
  const isStandalone = isStandaloneProp ?? detectedStandalone;

  const localizedGuidance = useMemo(() => {
    const base = getSovereignGuidance(selectedOS);
    return getLocalizedPwaGuidance(selectedOS, base, lang);
  }, [selectedOS, lang]);

  const handleNativeInstallClick = async () => {
    if (!onNativeInstall) return;
    setIsInstalling(true);
    try {
      await onNativeInstall();
    } finally {
      setIsInstalling(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="pwa-install-modal-backdrop"
      dir={rtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-1.5 sm:p-4 overflow-y-auto text-start"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-modal-title"
    >
      <div
        id="pwa-install-modal-container"
        className="bg-gradient-to-b from-white via-[#FAF8F4] to-[#F4EFE6] dark:from-slate-900 dark:via-slate-900/98 dark:to-slate-950 border border-emerald-300 dark:border-emerald-500/40 rounded-xl sm:rounded-3xl max-w-lg w-full p-3 sm:p-5 space-y-3 shadow-2xl dark:shadow-[0_0_50px_rgba(16,185,129,0.15)] relative my-auto max-h-[96dvh] overflow-y-auto pb-safe transition-all"
      >
        <div className="absolute top-0 inset-x-0 h-[2.5px] rounded-t-3xl bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500" />

        {/* Modal Header Row */}
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shadow-sm shrink-0">
              <Download className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 id="pwa-install-modal-title" className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  {c.pwaTitle}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30">
                  {isStandalone ? c.pwaStandaloneBadge : c.pwaZeroCostBadge}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{c.pwaSubtitle}</p>
            </div>
          </div>
          <button
            id="pwa-install-close-top-btn"
            type="button"
            onClick={onClose}
            aria-label={c.pwaCloseAria}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-stone-200/70 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* OS Switcher Tabs */}
        <div className="grid grid-cols-3 gap-1 bg-stone-100 dark:bg-slate-950 p-1 rounded-xl border border-stone-200 dark:border-slate-800/80 text-xs">
          <button
            id="pwa-tab-android-btn"
            type="button"
            onClick={() => setSelectedOS('Android')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
              selectedOS === 'Android'
                ? 'bg-[#7030A0] text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>
          <button
            id="pwa-tab-ios-btn"
            type="button"
            onClick={() => setSelectedOS('iOS')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
              selectedOS === 'iOS'
                ? 'bg-sky-600 text-white shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900'
            }`}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>Apple iOS</span>
          </button>
          <button
            id="pwa-tab-desktop-btn"
            type="button"
            onClick={() => setSelectedOS('Desktop')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
              selectedOS === 'Desktop'
                ? 'bg-[#70AD47] text-slate-950 shadow-md'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{c.pwaTabDesktop}</span>
          </button>
        </div>

        {/* Live Device Guidance Checklist Cards */}
        <div className="space-y-2 max-h-[48vh] overflow-y-auto pe-0.5 custom-scrollbar">
          {localizedGuidance.map((item, idx) => (
            <div
              key={item.id}
              id={`pwa-guide-item-${item.id}`}
              className="bg-white dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800/90 hover:border-emerald-300 dark:hover:border-slate-700 rounded-xl p-2.5 sm:p-3 transition-colors flex items-start gap-2.5"
            >
              <div className="mt-0.5 shrink-0">
                {item.actionRequired ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                    {idx + 1}
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-amber-50 dark:bg-slate-800 border border-amber-200 dark:border-slate-700 flex items-center justify-center text-amber-600 dark:text-slate-400 text-[10px]">
                    <Zap className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    {item.title}
                  </h4>
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                      item.actionRequired
                        ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-stone-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-stone-200 dark:border-slate-700'
                    }`}
                  >
                    {item.tag}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Standalone Status or Native 1-Click Install Callout */}
        {isStandalone ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-500/40 rounded-xl p-2.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="font-semibold leading-relaxed">{c.pwaStandaloneMsg}</span>
          </div>
        ) : canNativeInstall && onNativeInstall ? (
          <button
            id="pwa-native-install-btn"
            type="button"
            onClick={handleNativeInstallClick}
            disabled={isInstalling}
            className="w-full bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-extrabold py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm transition shadow-lg dark:shadow-[0_0_20px_rgba(112,48,160,0.35)] border border-[#7030A0] dark:border-[#8A44BE] active:scale-[0.98] cursor-pointer min-h-[46px] flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-white animate-pulse" />
            <span>{isInstalling ? c.pwaLaunching : c.pwaInstantInstallBtn}</span>
            <Download className="w-4 h-4 text-white" />
          </button>
        ) : null}

        {/* Sovereign Protocol Notice */}
        <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/20 rounded-xl p-2 sm:p-2.5 flex items-center gap-2 text-[11px] text-emerald-800 dark:text-emerald-200/90">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="leading-tight">{c.pwaProtocolNotice}</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {onInstall && !isStandalone && (
            <button
              id="pwa-install-confirm-btn"
              type="button"
              onClick={onInstall}
              className="flex-1 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold py-2.5 px-3 rounded-xl text-xs transition shadow-lg border border-[#8A44BE]/40 active:scale-95 cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>{c.pwaConfirmBtn}</span>
            </button>
          )}

          <button
            id="pwa-install-dismiss-btn"
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold text-xs transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 active:scale-95 cursor-pointer min-h-[44px] ${
              isStandalone || !onInstall ? 'w-full' : ''
            }`}
          >
            {isStandalone ? c.pwaCloseGuidance : c.pwaContinueBrowser}
          </button>
        </div>
      </div>
    </div>
  );
};
