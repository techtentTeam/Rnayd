// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { BlogArticleModal } from '../BlogArticleModal';
import { Footer } from '../Footer';
import {
  BLOG_CATALOG,
  BLOG_CONCEPT_PAPER_SLUG,
  parseBlogRouteFromSearch,
  sanitizeBlogSection,
} from '../../lib/blogAddressUtils';

describe('Independent Concept Paper Blog Entity', () => {
  afterEach(() => {
    cleanup();
  });

  it('registers the concept paper as an independent third entry in BLOG_CATALOG', () => {
    expect(BLOG_CATALOG.some((entry) => entry.slug === BLOG_CONCEPT_PAPER_SLUG)).toBe(true);
    const parsed = parseBlogRouteFromSearch(`?blog=${BLOG_CONCEPT_PAPER_SLUG}&section=cp-sec-rights`);
    expect(parsed.isOpen).toBe(true);
    expect(parsed.slug).toBe(BLOG_CONCEPT_PAPER_SLUG);
    expect(parsed.sectionId).toBe('cp-sec-rights');
    expect(sanitizeBlogSection('sec-1', BLOG_CONCEPT_PAPER_SLUG)).toBe('cp-sec-title');
  });

  it('renders verbatim concept paper content without the accidental trailing drafting note', () => {
    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="ar"
        articleSlug={BLOG_CONCEPT_PAPER_SLUG}
        initialSection="cp-sec-title"
        onSelectArticle={vi.fn()}
      />
    );

    expect(screen.getAllByText('نظرية اقتصاد الانتباه التبادلي').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('نحو طبقة اقتصادية جديدة لإعادة توزيع القيمة الرقمية عالميًا').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('إعداد: فايز الجبالي').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('الملخص').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('حقوق الفكرة والنظرية').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/بوصفه طبقة مضافة إلى الاقتصاد الرقمي/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/مع احترام حقوق الملكية الفكرية للمؤلف/)
    ).toBeInTheDocument();

    // Ensure the accidental drafting note was completely removed
    expect(
      screen.queryByText(/هذه الصياغة تمنح الورقة طابعًا أكاديميًا ومهنيًا/)
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/الاستشهاد الأكاديمي باسم فايز الجبالي/)).not.toBeInTheDocument();
  });

  it('renders an independent Footer button that opens the concept paper directly', () => {
    const onOpenBlogModal = vi.fn();
    render(<Footer lang="ar" currentTab="home" onOpenBlogModal={onOpenBlogModal} />);

    const btn = document.getElementById('footer-blog-concept-paper-link');
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn as HTMLElement);
    expect(onOpenBlogModal).toHaveBeenCalledWith('cp-sec-title', BLOG_CONCEPT_PAPER_SLUG);
  });

  it('provides complete localized translations across all 15 approved platform languages', async () => {
    const { SUPPORTED_LANGUAGES } = await import('../../lib/i18n/translator');
    const { CONCEPT_PAPER_BLOG_LOCALES, getConceptPaperBlog } = await import(
      '../../data/blogs/conceptPaper'
    );
    const rtlLangs = new Set(['ar', 'fa', 'ur']);

    expect(Object.keys(CONCEPT_PAPER_BLOG_LOCALES).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = getConceptPaperBlog(lang);
      expect(entry.lang).toBe(lang);
      expect(entry.dir).toBe(rtlLangs.has(lang) ? 'rtl' : 'ltr');
      expect(entry.paperTypeBadge.trim().length).toBeGreaterThan(2);
      expect(entry.title.trim().length).toBeGreaterThan(5);
      expect(entry.subtitle.trim().length).toBeGreaterThan(10);
      expect(entry.sections).toHaveLength(2);
      expect(entry.sections[0].paragraphs).toHaveLength(6);
      expect(entry.sections[1].paragraphs).toHaveLength(1);
    }

    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="en"
        articleSlug={BLOG_CONCEPT_PAPER_SLUG}
        initialSection="cp-sec-title"
        onSelectArticle={vi.fn()}
      />
    );
    expect(screen.getAllByText('Theory of the Reciprocal Attention Economy').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Abstract').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Intellectual & Theoretical Rights').length).toBeGreaterThanOrEqual(1);
  });
});
