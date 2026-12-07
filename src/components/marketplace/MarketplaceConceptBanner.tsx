import React, { useState, useRef, useEffect } from 'react';
import { Award, HelpCircle, Info, ShieldCheck, X, Zap } from 'lucide-react';

import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { eventBus } from '../../services/eventBus';

interface MarketplaceConceptBannerProps {
  lang: Language;
}

export const MarketplaceConceptBanner: React.FC<MarketplaceConceptBannerProps> = React.memo(({ lang }) => {
  const t = translations[lang];
  const rtl = isRTL(lang);
  const [showInfoPopup, setShowInfoPopup] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowInfoPopup(false);
      }
    };
    if (showInfoPopup) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showInfoPopup]);

  return (
    <div className="bg-gradient-to-r from-white via-emerald-50/35 to-amber-50/40 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-md dark:shadow-xl relative overflow-visible">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 rounded-t-2xl"></div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 text-xs font-semibold border dark:border-emerald-500/20 shrink-0 w-fit">
            <Zap className="w-3.5 h-3.5" />
            <span>{t.fairEngineTitle}</span>
          </div>

          <div className="relative flex items-center gap-2" ref={popupRef}>
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white tracking-wide flex items-center gap-2">
              <span>{t.publishersDirectoryTitle}</span>
            </h2>

            {/* Question Mark Popover Trigger Button */}
            <button
              type="button"
              id="fair-engine-help-popover-btn"
              onClick={() => setShowInfoPopup((prev) => !prev)}
              aria-label={t.mktFairHelpAria}
              className={`p-1 rounded-full border transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7030A0]/50 ${
                showInfoPopup
                  ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-[0_0_12px_rgba(112,48,160,0.45)] scale-110'
                  : 'bg-[#70AD47] text-slate-950 border-[#5E9639]/60 hover:bg-[#5E9639] dark:border-[#7FBC56]/50 dark:hover:bg-[#7FBC56]'
              }`}
              title={t.mktFairHelpTitle}
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Popover Card */}
            {showInfoPopup && (
              <div
                id="fair-engine-explanation-popover"
                className={`absolute top-full mt-2.5 z-50 w-72 sm:w-88 md:w-96 p-4 rounded-2xl bg-white dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/40 shadow-2xl backdrop-blur-xl animate-fadeIn ${
                  rtl ? 'right-0 text-right' : 'left-0 text-left'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-stone-200 dark:border-slate-800/80">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                    <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{t.fairEngineTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInfoPopup(false)}
                    className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed font-normal">
                  {t.fairEngineDesc}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Arterial Cross-Sector Quick Jumps */}
        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 w-full sm:w-auto justify-end flex-wrap">
          <button
            type="button"
            onClick={() => eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporter' })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 dark:text-amber-300 border dark:border-amber-500/30 dark:hover:border-amber-500/50 text-xs font-bold transition shadow-sm cursor-pointer"
            title={t.mktGoSupporterTitle}
          >
            <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{t.mktGoSupporterBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => eventBus.publish('SECTOR_TAB_CHANGED', { to: 'supporter' })}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-300 dark:bg-blue-500/10 dark:hover:bg-blue-500/20 dark:text-blue-300 border dark:border-blue-500/30 dark:hover:border-blue-500/50 text-xs font-bold transition shadow-sm cursor-pointer"
            title={t.mktGoSponsorshipTitle}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-blue-400" />
            <span>{t.mktGoSponsorshipBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
});

MarketplaceConceptBanner.displayName = 'MarketplaceConceptBanner';
