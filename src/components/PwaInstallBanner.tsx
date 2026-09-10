import React, { useMemo, useState } from 'react';
import {
  Apple,
  BatteryCharging,
  CheckCircle2,
  ChevronRight,
  Download,
  Info,
  Monitor,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

import { Language } from '../types';
import {
  checkIsStandalone,
  detectDeviceOS,
  getSovereignGuidance,
  SupportedOS,
} from '../lib/pwaGuidance';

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
  const isAr = lang === 'ar';
  const initialOS = useMemo(() => detectDeviceOS(), []);
  const [selectedOS, setSelectedOS] = useState<SupportedOS>(initialOS);
  const [isInstalling, setIsInstalling] = useState(false);
  const detectedStandalone = useMemo(() => checkIsStandalone(), []);
  const isStandalone = isStandaloneProp ?? detectedStandalone;

  const guidance = useMemo(() => getSovereignGuidance(selectedOS), [selectedOS]);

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
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-modal-title"
    >
      <div
        id="pwa-install-modal-container"
        className="bg-gradient-to-b from-slate-900 via-slate-900/98 to-slate-950 border border-emerald-500/40 rounded-2xl sm:rounded-3xl max-w-lg w-full p-3.5 sm:p-5 space-y-3.5 shadow-[0_0_50px_rgba(16,185,129,0.15)] relative my-auto transition-all"
      >
        {/* Top Sovereign Accent Strip */}
        <div className="absolute top-0 right-0 left-0 h-[2.5px] rounded-t-3xl bg-gradient-to-r from-emerald-500 via-teal-400 to-sky-500" />

        {/* Modal Header Row */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-sm shrink-0">
              <Download className="w-4.5 h-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 id="pwa-install-modal-title" className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {isAr ? 'تثبيت المنصة وتشغيل قمرة القيادة (PWA)' : 'Sovereign PWA Work Cockpit Setup'}
                </h3>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {isStandalone ? (isAr ? 'مستقل فعال 100%' : 'Standalone Active') : 'Zero-Cost PWA'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isAr
                  ? 'بروتوكول التشغيل الميداني المستقل وخلو التكلفة (PROT-2026-NQL)'
                  : 'Zero SaaS Cost & Full-Screen Edge-to-Edge Operational Protocol'}
              </p>
            </div>
          </div>
          <button
            id="pwa-install-close-top-btn"
            onClick={onClose}
            aria-label={isAr ? 'إغلاق النافذة' : 'Close window'}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* OS Switcher Tabs - Zero Wasted Space */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800/80 text-xs">
          <button
            id="pwa-tab-android-btn"
            type="button"
            onClick={() => setSelectedOS('Android')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg font-semibold transition cursor-pointer ${
              selectedOS === 'Android'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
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
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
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
                ? 'bg-slate-700 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>{isAr ? 'حاسوب' : 'Desktop'}</span>
          </button>
        </div>

        {/* Live Device Guidance Checklist Cards */}
        <div className="space-y-2 max-h-[48vh] overflow-y-auto pr-0.5 custom-scrollbar">
          {guidance.instructions.map((item, idx) => (
            <div
              key={item.id}
              id={`pwa-guide-item-${item.id}`}
              className="bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 rounded-xl p-2.5 sm:p-3 transition-colors flex items-start gap-2.5"
            >
              <div className="mt-0.5 shrink-0">
                {item.actionRequired ? (
                  <div className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 text-[10px] font-bold">
                    {idx + 1}
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 text-[10px]">
                    <Zap className="w-3 h-3 text-amber-400" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-1.5 flex-wrap">
                  <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    {isAr ? item.titleAr : item.titleEn}
                  </h4>
                  <span
                    className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                      item.actionRequired
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {isAr ? item.tagAr : item.tagEn}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {isAr ? item.descAr : item.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Standalone Status or Native 1-Click Install Callout */}
        {isStandalone ? (
          <div className="bg-emerald-950/50 border border-emerald-500/40 rounded-xl p-2.5 flex items-center gap-2 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-semibold leading-relaxed">
              {isAr
                ? 'التطبيق يعمل بنجاح في وضع الشاشة الكاملة المستقلة (Edge-to-Edge Standalone) خالي من الحواف.'
                : 'Running in sovereign standalone edge-to-edge cockpit mode.'}
            </span>
          </div>
        ) : canNativeInstall && onNativeInstall ? (
          <button
            id="pwa-native-install-btn"
            type="button"
            onClick={handleNativeInstallClick}
            disabled={isInstalling}
            className="w-full bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 hover:from-emerald-300 hover:to-teal-300 text-slate-950 font-extrabold py-2.5 sm:py-3 px-4 rounded-xl text-xs sm:text-sm transition shadow-[0_0_20px_rgba(16,185,129,0.35)] border border-emerald-200 active:scale-[0.98] cursor-pointer min-h-[46px] flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-slate-950 animate-pulse" />
            <span>
              {isInstalling
                ? (isAr ? 'جاري فتح نافذة التثبيت الرسمية...' : 'Launching System Prompt...')
                : (isAr ? 'تثبيت فوري مباشر بنقرة واحدة (أمر النظام)' : '1-Click Instant App Install')}
            </span>
            <Download className="w-4 h-4 text-slate-950" />
          </button>
        ) : null}

        {/* Sovereign Protocol Notice */}
        <div className="bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-2 sm:p-2.5 flex items-center gap-2 text-[11px] text-emerald-200/90">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="leading-tight">
            {isAr
              ? 'معالجة البيانات تتم عبر محرك المتصفح المدمج 0KB WASM بدون أي أغلفة ثقيلة أو اشتراكات خوادم.'
              : 'Zero-cost local IndexedDB engine. Fully resilient without native wrappers or SaaS fees.'}
          </span>
        </div>

        {/* Action Buttons with 44px ergonomics */}
        <div className="flex items-center gap-2 pt-1">
          {onInstall && !isStandalone && (
            <button
              id="pwa-install-confirm-btn"
              onClick={onInstall}
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition shadow-lg border border-emerald-400/30 active:scale-95 cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-200" />
              <span>{isAr ? 'تأكيد التثبيت والتشغيل الميداني' : 'Confirm Cockpit Installed'}</span>
            </button>
          )}

          <button
            id="pwa-install-dismiss-btn"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition border border-slate-700 active:scale-95 cursor-pointer min-h-[44px] ${
              isStandalone || !onInstall ? 'w-full' : ''
            }`}
          >
            {isStandalone
              ? (isAr ? 'إغلاق نافذة الإرشاد' : 'Close Guidance')
              : (isAr ? 'المتابعة كمتصفح' : 'Continue in Browser')}
          </button>
        </div>
      </div>
    </div>
  );
};

