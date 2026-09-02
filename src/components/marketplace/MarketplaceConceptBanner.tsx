import React, { useState, useRef, useEffect } from 'react';
import { HelpCircle, Info, X, Zap } from 'lucide-react';

import { Language } from '../../types';
import { translations } from '../../lib/i18n';

interface MarketplaceConceptBannerProps {
  lang: Language;
}

export const MarketplaceConceptBanner: React.FC<MarketplaceConceptBannerProps> = ({ lang }) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const [showInfoPopup, setShowInfoPopup] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside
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
    <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-visible">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 rounded-t-2xl"></div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 w-full">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 shrink-0 w-fit">
            <Zap className="w-3.5 h-3.5" />
            <span>{t.fairEngineTitle}</span>
          </div>

          <div className="relative flex items-center gap-2" ref={popupRef}>
            <h2 className="text-base sm:text-lg md:text-xl font-bold text-white tracking-wide flex items-center gap-2">
              <span>{t.publishersDirectoryTitle}</span>
            </h2>

            {/* Question Mark Popover Trigger Button */}
            <button
              type="button"
              id="fair-engine-help-popover-btn"
              onClick={() => setShowInfoPopup((prev) => !prev)}
              aria-label={isAr ? 'شرح محرك العدالة والترتيب' : 'Explain Fair Engine & Ranking'}
              className={`p-1 rounded-full border transition-all duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
                showInfoPopup
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)] scale-110'
                  : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-slate-800'
              }`}
              title={isAr ? 'انقر لعرض آلية ومبادئ محرك العدالة' : 'Click to view Fair Engine details'}
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Popover Card */}
            {showInfoPopup && (
              <div
                id="fair-engine-explanation-popover"
                className={`absolute top-full mt-2.5 z-50 w-72 sm:w-88 md:w-96 p-4 rounded-2xl bg-slate-950 border border-emerald-500/40 shadow-2xl backdrop-blur-xl animate-fadeIn ${
                  isAr ? 'right-0 text-right' : 'left-0 text-left'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800/80">
                  <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                    <Info className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{t.fairEngineTitle}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowInfoPopup(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed font-normal">
                  {t.fairEngineDesc}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
