import React from 'react';
import { LucideIcon, Inbox, Sparkles } from 'lucide-react';

import { Language } from '../../types';
import { resolveAccordionEmptyCopy } from '../../lib/i18n/bundles/bundle3a/emptyStateResolver';

export interface AccordionEmptyStateProps {
  title?: string;
  titleAr?: string;
  titleEn?: string;
  description?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  actionLabelAr?: string;
  actionLabelEn?: string;
  onAction?: () => void;
  badgeText?: string;
  badgeTextAr?: string;
  badgeTextEn?: string;
  lang: Language;
}

export const AccordionEmptyState: React.FC<AccordionEmptyStateProps> = React.memo(({
  title,
  titleAr,
  titleEn,
  description,
  descriptionAr,
  descriptionEn,
  icon: Icon = Inbox,
  actionLabel,
  actionLabelAr,
  actionLabelEn,
  onAction,
  badgeText,
  badgeTextAr,
  badgeTextEn,
  lang,
}) => {
  const copy = resolveAccordionEmptyCopy({
    lang,
    title,
    titleAr,
    titleEn,
    description,
    descriptionAr,
    descriptionEn,
    actionLabel,
    actionLabelAr,
    actionLabelEn,
    badgeText,
    badgeTextAr,
    badgeTextEn,
  });

  return (
    <div className="w-full p-6 sm:p-8 text-center bg-[#FAF8F4] dark:bg-slate-950/80 rounded-2xl border border-stone-200 dark:border-slate-800/90 space-y-4 shadow-inner relative overflow-hidden group">
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-400/15 dark:bg-amber-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-amber-400/25 dark:group-hover:bg-amber-500/10 transition-all duration-500" />

      <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-slate-800 text-amber-600 dark:text-amber-400 shadow-sm dark:shadow-xl group-hover:scale-105 group-hover:border-amber-400 dark:group-hover:border-amber-500/40 transition-transform duration-300">
        <Icon className="w-7 h-7 text-amber-600 dark:text-amber-400" />
      </div>

      {copy.badgeText && (
        <div className="flex justify-center">
          <span className="px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold border border-amber-200 dark:border-amber-500/20">
            {copy.badgeText}
          </span>
        </div>
      )}

      <div className="space-y-1.5 max-w-lg mx-auto">
        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
          {copy.title}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-medium">
          {copy.description}
        </p>
      </div>

      {copy.actionLabel && onAction && (
        <div className="pt-2 flex justify-center">
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 bg-white hover:bg-amber-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-amber-700 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-300 text-xs font-extrabold px-5 py-2.5 rounded-xl border border-amber-300 dark:border-amber-500/30 hover:border-amber-500 dark:hover:border-amber-500/60 transition cursor-pointer min-h-[44px] touch-manipulation active:scale-95 shadow-sm dark:shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{copy.actionLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
});
