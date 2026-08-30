import React from 'react';
import { Zap } from 'lucide-react';
import { Language, Publisher } from '../../types';

interface FocusedModeCalloutBannerProps {
  lang: Language;
  processedPublishers: Publisher[];
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
}

export const FocusedModeCalloutBanner: React.FC<FocusedModeCalloutBannerProps> = ({
  lang,
  processedPublishers,
  onOpenFocusMode,
}) => {
  if (!onOpenFocusMode || processedPublishers.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/90 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
      <div className="flex items-center gap-3 text-center sm:text-right">
        <div className="w-10 h-10 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 shrink-0">
          <Zap className="w-5 h-5 fill-yellow-400/20" />
        </div>
        <div>
          <h4 className="text-xs sm:text-sm font-bold text-white">
            {lang === 'ar'
              ? 'هل تفضل التصفح الهادئ لهذه القائمة المفلترة؟'
              : 'Prefer quiet focused browsing for this filtered list?'}
          </h4>
          <p className="text-[11px] text-slate-400">
            {lang === 'ar'
              ? `يمكنك تصفح ${processedPublishers.length} بطاقة تباعاً بتركيز كامل ودون مشتتات عبر قمرة التصفح الهادئ.`
              : `Browse these ${processedPublishers.length} cards card-by-card in distraction-free Focused Mode.`}
          </p>
        </div>
      </div>
      <button
        onClick={() => onOpenFocusMode(processedPublishers)}
        className="flex items-center gap-2 bg-slate-950/80 hover:bg-slate-900 border border-cyan-500/50 hover:border-cyan-400 text-cyan-400 hover:text-cyan-300 font-bold px-4 py-2.5 rounded-xl text-xs transition shadow-[0_0_15px_rgba(6,182,212,0.25)] hover:shadow-[0_0_20px_rgba(6,182,212,0.45)] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Zap className="w-4 h-4 text-cyan-400 fill-cyan-400/20 drop-shadow-[0_0_6px_rgba(6,182,212,0.6)]" />
        <span className="text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] font-extrabold tracking-wide">
          {lang === 'ar' ? 'فتح قمرة التصفح الهادئ' : 'Open Focused Mode'}
        </span>
      </button>
    </div>
  );
};
