import React, { useMemo } from 'react';
import { BookOpen } from 'lucide-react';
import type { Language } from '../../types';
import { BLOG_CATALOG, BlogSlug } from '../../lib/blogAddressUtils';
import { getBlogSwitcherTitles } from '../../lib/blogViewResolver';

interface BlogPortalSwitcherProps {
  activeSlug: BlogSlug;
  onSelectArticle: (slug: BlogSlug) => void;
  lang?: Language;
}

export const BlogPortalSwitcher: React.FC<BlogPortalSwitcherProps> = React.memo(
  ({ activeSlug, onSelectArticle, lang = 'ar' }) => {
    const titleBySlug = useMemo(() => getBlogSwitcherTitles(lang), [lang]);

    return (
      <div
        role="tablist"
        aria-label="Blogs"
        className="flex items-center gap-1.5 px-4 sm:px-6 py-2 bg-[#FAF8F4] dark:bg-slate-950/90 border-b border-stone-200 dark:border-slate-800 overflow-x-auto shrink-0"
      >
        {BLOG_CATALOG.map((entry) => {
          const isSelected = entry.slug === activeSlug;
          const label = titleBySlug[entry.slug];
          return (
            <button
              key={entry.slug}
              id={`blog-switcher-${entry.slug}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onSelectArticle(entry.slug)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border transition cursor-pointer ${
                isSelected
                  ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-stone-200 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500/50'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }
);

BlogPortalSwitcher.displayName = 'BlogPortalSwitcher';
