import React, { useMemo } from 'react';
import type { Language } from '../../types';
import { getHumanBelongingBlog, type HumanBelongingSection } from '../../data/blogs/humanBelonging';
import { BlogArticleHero, BlogArticleHeroLabels } from './BlogArticleHero';

export type HumanBelongingBlogLabels = BlogArticleHeroLabels;

interface HumanBelongingBlogBodyProps {
  fontClass: string;
  labels: HumanBelongingBlogLabels;
  lang?: Language;
}

const ACCENT_BADGE_CLASSES: Record<HumanBelongingSection['accent'], string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
  amber: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400',
  teal: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/30 text-teal-700 dark:text-teal-400',
  indigo: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400',
  cyan: 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400',
  purple: 'bg-purple-50 dark:bg-purple-500/15 border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-400',
  rose: 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400',
  sky: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-400',
};

export const HumanBelongingBlogBody: React.FC<HumanBelongingBlogBodyProps> = React.memo(
  ({ fontClass, labels, lang = 'ar' }) => {
    const content = useMemo(() => getHumanBelongingBlog(lang), [lang]);
    const heroLabels = useMemo(
      () => ({
        ...labels,
        originalNotice: content.noticeBadge,
      }),
      [labels, content.noticeBadge]
    );

    return (
      <>
        <BlogArticleHero
          id="hb-sec-title"
          title={content.title}
          subtitle={content.subtitle}
          authorLine={content.authorLine}
          labels={heroLabels}
          dir={content.dir}
        />

        <article dir={content.dir} className={`space-y-8 text-slate-700 dark:text-slate-300 font-sans ${fontClass}`}>
          {content.sections.map((section, sectionIdx) => {
            const isLastSection = sectionIdx === content.sections.length - 1;
            return (
              <section
                key={section.id}
                id={section.id}
                className={
                  isLastSection
                    ? 'space-y-4 pb-4'
                    : 'space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8'
                }
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-sm shrink-0 ${ACCENT_BADGE_CLASSES[section.accent]}`}
                  >
                    {section.number}
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                    {section.heading}
                  </h2>
                </div>

                {section.paragraphs.map((paragraph, pIdx) => {
                  const isHighlighted =
                    Boolean(section.highlightLast) && pIdx === section.paragraphs.length - 1;
                  let cls = 'leading-relaxed';
                  if (isHighlighted && section.highlightVariant === 'covenant') {
                    cls =
                      'leading-relaxed font-semibold text-emerald-800 dark:text-emerald-300 bg-gradient-to-r from-emerald-50 via-[#FAF8F4] to-white dark:from-emerald-950/70 dark:via-slate-900 dark:to-slate-950 border-s-4 border-emerald-500 p-5 sm:p-6 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 shadow-sm';
                  } else if (isHighlighted && section.highlightVariant === 'soft') {
                    cls =
                      'leading-relaxed font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/40';
                  } else if (isHighlighted) {
                    cls = 'leading-relaxed font-semibold text-teal-800 dark:text-teal-300';
                  }
                  return (
                    <p key={pIdx} className={cls}>
                      {paragraph}
                    </p>
                  );
                })}
              </section>
            );
          })}
        </article>

        <div dir={content.dir} className="bg-[#FAF8F4] dark:bg-slate-950 p-6 rounded-2xl border border-stone-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80 pb-3">
            <span className="font-bold text-emerald-700 dark:text-emerald-400">{content.title}</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">{content.authorLine}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
            {content.subtitle}
          </p>
        </div>
      </>
    );
  }
);

HumanBelongingBlogBody.displayName = 'HumanBelongingBlogBody';
