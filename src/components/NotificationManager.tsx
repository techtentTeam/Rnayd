import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { PlusSquare, Share, Smartphone, X } from 'lucide-react';
import { Language } from '../types';
import { getNotificationCenterLabels } from '../lib/notificationRoleUtils';

export interface NotificationManagerProps {
  lang: Language;
  permission: NotificationPermission;
  onRequestPermission: () => Promise<NotificationPermission>;
  notificationError?: string | null;
  onDismissError?: () => void;
}

/**
 * Sovereign Push Permission Trigger & iOS A2HS Guide (Pure Dumb UI)
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 */
export const NotificationManager: React.FC<NotificationManagerProps> = React.memo(({
  lang,
  permission,
  onRequestPermission,
  notificationError,
  onDismissError,
}) => {
  const labels = useMemo(() => getNotificationCenterLabels(lang), [lang]);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const ua = navigator.userAgent || '';
    const isIosDevice =
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    const standaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      ('standalone' in navigator && (navigator as Navigator & { standalone?: boolean }).standalone === true);

    setIsIOS(isIosDevice);
    setIsStandalone(standaloneMode);
  }, []);

  const handleEnableClick = useCallback(async () => {
    if (isIOS && !isStandalone) {
      setShowIosGuide(true);
      return;
    }
    await onRequestPermission();
  }, [isIOS, isStandalone, onRequestPermission]);

  if (permission === 'granted') {
    return null;
  }

  return (
    <>
      <div className="inline-flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={handleEnableClick}
          className="px-3 py-1.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] border border-[#7030A0] dark:border-[#8A44BE]/60 text-white font-bold text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{labels.enablePushBtn}</span>
        </button>

        {notificationError && (
          <div className="flex items-center gap-1.5 text-[10px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-500/30 rounded-lg px-2 py-0.5">
            <span>{notificationError}</span>
            {onDismissError && (
              <button
                type="button"
                onClick={onDismissError}
                aria-label={labels.closeLabel}
                className="text-amber-700 hover:text-amber-950 dark:text-amber-200 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {showIosGuide && (
        <div
          dir={labels.isRtl ? 'rtl' : 'ltr'}
          className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/40 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl text-slate-800 dark:text-slate-200">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-500/30">
                  <Smartphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">{labels.iosModalTitle}</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">{labels.iosModalSubtitle}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                aria-label={labels.closeLabel}
                className="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{labels.iosModalIntro}</p>

            <div className="space-y-2.5 bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-500/30">
                  1
                </div>
                <span>
                  {labels.iosStep1Prefix}{' '}
                  <Share className="w-3.5 h-3.5 inline-block text-emerald-600 dark:text-emerald-400 mx-1" />{' '}
                  {labels.iosStep1Suffix}
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-500/30">
                  2
                </div>
                <span>
                  {labels.iosStep2Prefix}{' '}
                  <PlusSquare className="w-3.5 h-3.5 inline-block text-emerald-600 dark:text-emerald-400 mx-1" />
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200">
                <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0 border border-emerald-200 dark:border-emerald-500/30">
                  3
                </div>
                <span>{labels.iosStep3Text}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="w-full py-2.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition cursor-pointer shadow-lg"
            >
              {labels.iosGotItBtn}
            </button>
          </div>
        </div>
      )}
    </>
  );
});

NotificationManager.displayName = 'NotificationManager';
