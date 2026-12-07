import React from 'react';
import { Language } from '../../types';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterSkeletonProps {
  isAr?: boolean;
  lang?: Language;
}

export const SupporterSkeleton: React.FC<SupporterSkeletonProps> = React.memo(({ isAr = true, lang }) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div
      className="space-y-8 animate-pulse"
      aria-busy="true"
      aria-label={s.skLoadingAria}
    >
      {/* Header Skeleton - Fixed Dimensions for Zero CLS */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm dark:shadow-2xl space-y-6 min-h-[180px]">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-stone-200 dark:bg-slate-800 shrink-0" />
            <div className="space-y-2">
              <div className="h-6 w-48 bg-stone-200 dark:bg-slate-800 rounded-lg" />
              <div className="h-4 w-64 bg-stone-100 dark:bg-slate-800/70 rounded-lg" />
              <div className="h-3 w-36 bg-stone-100 dark:bg-slate-800/50 rounded-lg" />
            </div>
          </div>
          <div className="h-12 w-48 bg-stone-200 dark:bg-slate-800 rounded-2xl shrink-0" />
        </div>
        <div className="flex items-center gap-2 pt-4 border-t border-stone-200 dark:border-slate-800/80 overflow-x-auto">
          <div className="h-10 w-36 bg-stone-200 dark:bg-slate-800 rounded-xl shrink-0" />
          <div className="h-10 w-36 bg-stone-100 dark:bg-slate-800/70 rounded-xl shrink-0" />
          <div className="h-10 w-36 bg-stone-100 dark:bg-slate-800/70 rounded-xl shrink-0" />
          <div className="h-10 w-36 bg-stone-100 dark:bg-slate-800/70 rounded-xl shrink-0" />
        </div>
      </div>

      {/* Metrics Skeleton */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm dark:shadow-2xl space-y-6 min-h-[160px]">
        <div className="h-6 w-56 bg-stone-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="h-24 bg-[#FAF8F4] dark:bg-slate-800/60 rounded-2xl p-4 space-y-2">
            <div className="h-3 w-16 bg-stone-200 dark:bg-slate-700/50 rounded" />
            <div className="h-8 w-24 bg-stone-300/70 dark:bg-slate-700/80 rounded" />
          </div>
          <div className="h-24 bg-[#FAF8F4] dark:bg-slate-800/60 rounded-2xl p-4 space-y-2">
            <div className="h-3 w-16 bg-stone-200 dark:bg-slate-700/50 rounded" />
            <div className="h-8 w-24 bg-stone-300/70 dark:bg-slate-700/80 rounded" />
          </div>
          <div className="h-24 bg-[#FAF8F4] dark:bg-slate-800/60 rounded-2xl p-4 space-y-2">
            <div className="h-3 w-16 bg-stone-200 dark:bg-slate-700/50 rounded" />
            <div className="h-8 w-24 bg-stone-300/70 dark:bg-slate-700/80 rounded" />
          </div>
          <div className="h-24 bg-[#FAF8F4] dark:bg-slate-800/60 rounded-2xl p-4 space-y-2">
            <div className="h-3 w-16 bg-stone-200 dark:bg-slate-700/50 rounded" />
            <div className="h-8 w-24 bg-stone-300/70 dark:bg-slate-700/80 rounded" />
          </div>
        </div>
      </div>

      {/* Vault / Radar Skeleton */}
      <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm dark:shadow-2xl space-y-4 min-h-[140px]">
        <div className="h-6 w-64 bg-stone-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-32 bg-[#FAF8F4] dark:bg-slate-800/40 rounded-2xl" />
      </div>
    </div>
  );
});

SupporterSkeleton.displayName = 'SupporterSkeleton';
