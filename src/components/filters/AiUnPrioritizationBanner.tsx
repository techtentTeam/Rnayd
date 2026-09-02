import React from 'react';
import { Check, Zap } from 'lucide-react';

import { Language } from '../../types';

interface AiUnPrioritizationBannerProps {
  lang: Language;
  isAiUnRankingEnabled: boolean;
  onToggleAiUnRanking: () => void;
}

export const AiUnPrioritizationBanner: React.FC<AiUnPrioritizationBannerProps> = ({
  lang,
  isAiUnRankingEnabled,
  onToggleAiUnRanking,
}) => {
  const isAr = lang === 'ar';

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition ${
            isAiUnRankingEnabled
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              id="ai-un-ranking-title"
              className="text-xs font-extrabold text-slate-100 tracking-wide flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>
                {isAr
                  ? 'الترتيب الذكي المعزز بإنذارات المجاعة والطوارئ الصحية (AI UN Grounded)'
                  : 'AI UN Emergency Priority Weighting'}
              </span>
            </span>
            <span
              id="ai-un-ranking-source-badge"
              className="bg-amber-500/15 text-amber-300 text-[10px] font-bold px-2.5 py-0.5 rounded-md border border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.15)] flex items-center gap-1.5 shrink-0"
            >
              <span id="ai-un-ranking-un-icon" className="inline-block text-xs select-none">🇺🇳</span>
              <span id="ai-un-ranking-source-text" className="font-bold tracking-tight">
                {isAr ? 'مستند لبيانات: FAO / WHO / OCHA' : 'Grounded: FAO / WHO / OCHA'}
              </span>
            </span>
          </div>
          <p
            id="ai-un-ranking-description"
            className="text-[11.5px] text-slate-300/95 leading-relaxed mt-0.5 font-normal tracking-normal"
          >
            {isAr
              ? 'مضاعفة أولوية ظهور المبادرات والناشرين الميدانيين العاملين في بؤر المرحلة 5 (مجاعة) وطوارئ الدرجة 3'
              : 'Automatically boosts visibility weight for publishers in IPC Phase 5 & WHO Grade 3 hotzones'}
          </p>
        </div>
      </div>

      <button
        id="ai-un-ranking-toggle-btn"
        type="button"
        role="switch"
        aria-checked={isAiUnRankingEnabled}
        aria-label={
          isAr
            ? 'تبديل الترتيب الذكي المعزز بإنذارات المجاعة والأمم المتحدة'
            : 'Toggle AI UN Emergency Priority Weighting'
        }
        onClick={onToggleAiUnRanking}
        className={`group relative shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-purple-500/50 select-none ${
          isAiUnRankingEnabled
            ? 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-indigo-600 text-purple-100 border-purple-400/80 shadow-[0_0_18px_rgba(168,85,247,0.45)]'
            : 'bg-slate-900/90 text-purple-400 border-purple-900/50 hover:border-purple-600/70 hover:text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.15)]'
        }`}
      >
        {/* Animated Tactile Switch Track & Thumb */}
        <div
          className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 flex items-center ${
            isAiUnRankingEnabled ? 'bg-purple-950/70 justify-end' : 'bg-slate-800 justify-start'
          }`}
        >
          <div
            className={`w-3.5 h-3.5 rounded-full shadow-sm transform transition-all duration-300 flex items-center justify-center ${
              isAiUnRankingEnabled
                ? 'bg-purple-200 text-purple-900 scale-100'
                : 'bg-slate-500 text-transparent scale-90'
            }`}
          >
            {isAiUnRankingEnabled && <Check className="w-2.5 h-2.5 stroke-[3]" />}
          </div>
        </div>

        {/* Text & Status Glow Indicator Dot */}
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              isAiUnRankingEnabled
                ? 'bg-purple-300 shadow-[0_0_8px_rgba(216,180,254,0.9)] animate-pulse'
                : 'bg-purple-700/60'
            }`}
          />
          <span className="font-extrabold tracking-wide text-purple-200 group-hover:text-purple-100 drop-shadow-[0_0_6px_rgba(168,85,247,0.4)]">
            {isAiUnRankingEnabled
              ? isAr
                ? 'نشط ⚡'
                : 'Active ⚡'
              : isAr
              ? 'معطّل'
              : 'Off'}
          </span>
        </div>
      </button>
    </div>
  );
};
