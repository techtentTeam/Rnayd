import React from 'react';
import { ArrowLeftRight, Award, CheckCircle2, Info, Tv, Users, Zap } from 'lucide-react';
import type { TranslationSchema } from '../../lib/i18n';
import type { Bundle3bJasmineSchema } from '../../lib/i18n/bundles/bundle3b';
import { CognitiveHelpButton, type CognitiveHelpLabels } from '../common/CognitiveHelpButton';

interface JasmineHonorBannerProps {
  rtl: boolean;
  t: TranslationSchema;
  j: Bundle3bJasmineSchema;
  cqmLabels: CognitiveHelpLabels;
  totalCampaigns: number;
  adoptedCreatorsCount: number;
  onNavigateToSupporterPortal?: () => void;
}

export const JasmineHonorBanner: React.FC<JasmineHonorBannerProps> = React.memo(({
  rtl,
  t,
  j,
  cqmLabels,
  totalCampaigns,
  adoptedCreatorsCount,
  onNavigateToSupporterPortal,
}) => {
  return (
    <div className="bg-gradient-to-r from-amber-50 via-white to-emerald-50/70 dark:from-amber-950/80 dark:via-slate-900 dark:to-amber-950/60 border border-amber-300/80 dark:border-amber-500/40 rounded-3xl p-5 md:p-7 shadow-lg relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 via-emerald-500 to-amber-500"></div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-500/30 shadow-xs">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{j.svBannerPill}</span>
            </div>
            <CognitiveHelpButton
              id="cqm-jasmine-banner-btn"
              accent="amber"
              isRtl={rtl}
              title={t.cqmJasmineBannerTitle}
              purpose={t.cqmJasmineBannerPurpose}
              controls={t.cqmJasmineBannerControls}
              instructions={t.cqmJasmineBannerInstructions}
              labels={cqmLabels}
            />
          </div>

          <h2 className="text-lg md:text-2xl font-black text-slate-900 dark:text-white tracking-wide leading-tight">
            {j.svBannerTitle}
          </h2>
        </div>

        {onNavigateToSupporterPortal && (
          <button
            type="button"
            onClick={onNavigateToSupporterPortal}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-black text-xs md:text-sm shadow-lg shadow-amber-500/20 transition cursor-pointer active:scale-95 shrink-0 min-h-[44px]"
          >
            <ArrowLeftRight className="w-4 h-4 text-white dark:text-slate-950" />
            <span>{j.svGotoSupporterBtn}</span>
          </button>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-500/20 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
        <div className="p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-slate-950/80 border border-amber-200 dark:border-amber-500/25 flex items-center justify-center gap-1.5 sm:gap-2.5 backdrop-blur-md shadow-xs">
          <div className="p-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
            <Tv className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-start min-w-0">
            <span className="block text-[9px] sm:text-xs text-amber-800 dark:text-amber-300/80 font-extrabold truncate leading-tight">
              {j.svStatTotalChannels}
            </span>
            <span className="text-xs sm:text-base md:text-lg font-black text-amber-700 dark:text-amber-400 leading-none">
              {totalCampaigns}
            </span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-slate-950/80 border border-emerald-200 dark:border-emerald-500/25 flex items-center justify-center gap-1.5 sm:gap-2.5 backdrop-blur-md shadow-xs">
          <div className="p-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-start min-w-0">
            <span className="block text-[9px] sm:text-xs text-emerald-800 dark:text-emerald-300/80 font-extrabold truncate leading-tight">
              {j.svStatAdoptedCreators}
            </span>
            <span className="text-xs sm:text-base md:text-lg font-black text-emerald-700 dark:text-emerald-400 leading-none">
              {adoptedCreatorsCount}
            </span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-slate-950/80 border border-teal-200 dark:border-teal-500/25 flex items-center justify-center gap-1.5 sm:gap-2.5 backdrop-blur-md shadow-xs">
          <div className="p-1.5 rounded-xl bg-teal-50 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-start min-w-0">
            <span className="block text-[9px] sm:text-xs text-teal-800 dark:text-teal-300/80 font-extrabold truncate leading-tight">
              {j.svStatSelfSufficient}
            </span>
            <span className="text-xs sm:text-base md:text-lg font-black text-teal-700 dark:text-teal-400 leading-none">
              {Math.max(3, Math.floor(adoptedCreatorsCount * 0.4))}
            </span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-slate-950/80 border border-cyan-200 dark:border-cyan-500/25 flex items-center justify-center gap-1.5 sm:gap-2.5 backdrop-blur-md shadow-xs">
          <div className="p-1.5 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 shrink-0">
            <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-start min-w-0">
            <span className="block text-[9px] sm:text-xs text-cyan-800 dark:text-cyan-300/80 font-extrabold truncate leading-tight">
              {j.svStatResponseSpeed}
            </span>
            <span className="text-xs sm:text-base md:text-lg font-black text-cyan-700 dark:text-cyan-400 leading-none">
              100%
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2 flex items-center gap-2 text-[11px] text-amber-800 dark:text-amber-300 font-semibold">
        <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
        <span>{j.svPolicyNotice}</span>
      </div>
    </div>
  );
});

JasmineHonorBanner.displayName = 'JasmineHonorBanner';
