import React from 'react';
import { Zap, Check } from 'lucide-react';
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
        className={`group relative shrink-0 flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-300 border focus:outline-none focus:ring-2 focus:ring-amber-500/50 select-none ${
          isAiUnRankingEnabled
            ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 border-amber-300 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
            : 'bg-slate-900/90 text-slate-400 border-slate-700/80 hover:border-slate-600 hover:text-slate-200'
        }`}
      >
        {/* Animated Tactile Switch Track & Thumb */}
        <div
          className={`w-8 h-4.5 rounded-full p-0.5 transition-colors duration-300 flex items-center ${
            isAiUnRankingEnabled ? 'bg-slate-950/40 justify-end' : 'bg-slate-800 justify-start'
          }`}
        >
          <div
            className={`w-3.5 h-3.5 rounded-full shadow-sm transform transition-all duration-300 flex items-center justify-center ${
              isAiUnRankingEnabled
                ? 'bg-slate-950 text-amber-400 scale-100'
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
                ? 'bg-slate-950 shadow-[0_0_6px_rgba(0,0,0,0.5)] animate-pulse'
                : 'bg-slate-600'
            }`}
          />
          <span className="font-extrabold tracking-wide">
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
