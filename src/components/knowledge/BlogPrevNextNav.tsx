import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BlogSlug } from '../../lib/blogAddressUtils';
import type { AdjacentBlogLink } from '../../lib/blogViewResolver';

interface BlogPrevNextNavProps {
  prev: AdjacentBlogLink | null;
  next: AdjacentBlogLink | null;
  prevLabel: string;
  nextLabel: string;
  rtl: boolean;
  onSelectArticle: (slug: BlogSlug) => void;
}

export const BlogPrevNextNav: React.FC<BlogPrevNextNavProps> = React.memo(
  ({ prev, next, prevLabel, nextLabel, rtl, onSelectArticle }) => {
    if (!prev && !next) return null;
    const PrevIcon = rtl ? ChevronRight : ChevronLeft;
    const NextIcon = rtl ? ChevronLeft : ChevronRight;

    return (
      <nav
        aria-label={`${prevLabel} / ${nextLabel}`}
        className="pt-4 border-t border-stone-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
      >
        {prev ? (
          <button
            id="blog-nav-prev-btn"
            type="button"
            onClick={() => onSelectArticle(prev.slug)}
            className="w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border border-stone-200 dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950/70 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition text-start flex items-center gap-2.5 cursor-pointer"
          >
            <PrevIcon className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span className="min-w-0">
              <span className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                {prevLabel}
              </span>
              <span className="block text-xs font-semibold text-slate-900 dark:text-white truncate">
                {prev.title}
              </span>
            </span>
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}

        {next && (
          <button
            id="blog-nav-next-btn"
            type="button"
            onClick={() => onSelectArticle(next.slug)}
            className="w-full min-h-[52px] px-3.5 py-2.5 rounded-2xl border border-stone-200 dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950/70 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition text-end flex items-center justify-end gap-2.5 cursor-pointer"
          >
            <span className="min-w-0">
              <span className="block text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                {nextLabel}
              </span>
              <span className="block text-xs font-semibold text-slate-900 dark:text-white truncate">
                {next.title}
              </span>
            </span>
            <NextIcon className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
          </button>
        )}
      </nav>
    );
  }
);

BlogPrevNextNav.displayName = 'BlogPrevNextNav';
