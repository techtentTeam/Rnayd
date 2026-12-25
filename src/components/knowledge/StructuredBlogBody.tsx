import React, { useMemo } from 'react';
import type { StructuredBlogContent, StructuredBlogAccent } from '../../data/blogs/structuredTypes';
import { BlogArticleHero, BlogArticleHeroLabels } from './BlogArticleHero';

interface StructuredBlogBodyProps {
  heroId: string;
  content: StructuredBlogContent;
  fontClass: string;
  labels: BlogArticleHeroLabels;
}

const ACCENT_BADGE_CLASSES: Record<StructuredBlogAccent, string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
  amber: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400',
  teal: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/30 text-teal-700 dark:text-teal-400',
  indigo: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400',
  cyan: 'bg-cyan-50 dark:bg-cyan-500/15 border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400',
  purple: 'bg-purple-50 dark:bg-purple-500/15 border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-400',
  rose: 'bg-rose-50 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-400',
  sky: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-400',
};

export const StructuredBlogBody: React.FC<StructuredBlogBodyProps> = React.memo(
  ({ heroId, content, fontClass, labels }) => {
    const heroLabels = useMemo(
      () => ({
        ...labels,
        categoryBadge: content.categoryBadge,
        originalNotice: content.noticeBadge,
      }),
      [labels, content.categoryBadge, content.noticeBadge]
    );

    return (
      <>
        <BlogArticleHero
          id={heroId}
          title={content.title}
          subtitle={content.subtitle}
          authorLine={content.authorLine}
          labels={heroLabels}
          dir={content.dir}
        />

        <article dir={content.dir} className={`space-y-8 text-slate-700 dark:text-slate-300 font-sans ${fontClass}`}>
          {content.sections.map((section, sectionIdx) => {
            const isLastSection = sectionIdx === content.sections.length - 1;
            const hasBullets = Boolean(section.bullets && section.bullets.length > 0);
            const firstParagraph = section.paragraphs[0];
            const remainingParagraphs = hasBullets ? section.paragraphs.slice(1) : section.paragraphs;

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

                {hasBullets && firstParagraph && (
                  <p className="leading-relaxed">{firstParagraph}</p>
                )}

                {hasBullets && section.bullets && (
                  <ul className="space-y-2 ps-5 list-disc marker:text-emerald-600 dark:marker:text-emerald-400">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx} className="leading-relaxed font-medium text-slate-800 dark:text-slate-200">
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}

                {remainingParagraphs.map((paragraph, pIdx) => {
                  const isHighlighted =
                    Boolean(section.highlightLast) && pIdx === remainingParagraphs.length - 1;
                  let cls = 'leading-relaxed';
                  if (isHighlighted && section.highlightVariant === 'covenant') {
                    cls =
                      'leading-relaxed font-semibold text-indigo-900 dark:text-indigo-200 bg-gradient-to-r from-indigo-50 via-[#FAF8F4] to-white dark:from-indigo-950/60 dark:via-slate-900 dark:to-slate-950 border-s-4 border-indigo-500 p-5 sm:p-6 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 shadow-sm';
                  } else if (isHighlighted && section.highlightVariant === 'soft') {
                    cls =
                      'leading-relaxed font-semibold text-cyan-900 dark:text-cyan-200 bg-cyan-50 dark:bg-cyan-950/30 p-4 rounded-xl border border-cyan-200 dark:border-cyan-800/40';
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
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80 pb-3">
            <span className="font-bold text-teal-700 dark:text-teal-400">{content.title}</span>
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

StructuredBlogBody.displayName = 'StructuredBlogBody';
