import React, { useMemo } from 'react';
import { ShieldCheck } from 'lucide-react';
import type { Language } from '../../types';
import { getConceptPaperBlog, type ConceptPaperSection } from '../../data/blogs/conceptPaper';
import { BlogArticleHero, BlogArticleHeroLabels } from './BlogArticleHero';

export type ConceptPaperBlogLabels = BlogArticleHeroLabels;

interface ConceptPaperBlogBodyProps {
  fontClass: string;
  labels: ConceptPaperBlogLabels;
  lang?: Language;
}

const ACCENT_BADGE_CLASSES: Record<ConceptPaperSection['accent'], string> = {
  emerald: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
  amber: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400',
  indigo: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400',
  teal: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/30 text-teal-700 dark:text-teal-400',
};

export const ConceptPaperBlogBody: React.FC<ConceptPaperBlogBodyProps> = React.memo(
  ({ fontClass, labels, lang = 'ar' }) => {
    const content = useMemo(() => getConceptPaperBlog(lang), [lang]);
    const heroLabels = useMemo(
      () => ({
        ...labels,
        categoryBadge: content.paperTypeBadge,
        originalNotice: content.noticeBadge,
      }),
      [labels, content.paperTypeBadge, content.noticeBadge]
    );

    return (
      <>
        <BlogArticleHero
          id="cp-sec-title"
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
                  if (isHighlighted && section.highlightVariant === 'rights') {
                    return (
                      <div
                        key={pIdx}
                        className="leading-relaxed font-semibold text-amber-900 dark:text-amber-200 bg-gradient-to-r from-amber-50 via-[#FAF8F4] to-white dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-950 border-s-4 border-amber-500 p-5 sm:p-6 rounded-2xl border border-amber-200 dark:border-amber-500/30 shadow-sm flex items-start gap-3"
                      >
                        <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-1" />
                        <p>{paragraph}</p>
                      </div>
                    );
                  }
                  const cls = isHighlighted
                    ? 'leading-relaxed font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/40'
                    : 'leading-relaxed';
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
            <span className="font-bold text-amber-700 dark:text-amber-400">
              {content.paperTypeBadge} — {content.title}
            </span>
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

ConceptPaperBlogBody.displayName = 'ConceptPaperBlogBody';
