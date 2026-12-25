// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { BlogArticleModal } from '../BlogArticleModal';
import { Footer } from '../Footer';
import {
  BLOG_CATALOG,
  BLOG_HUMAN_AI_SLUG,
  BLOG_VALUE_LAYER_SLUG,
  parseBlogRouteFromSearch,
  sanitizeBlogSection,
} from '../../lib/blogAddressUtils';

describe('4th and 5th Independent Blog Entities (Value Layer & Human-AI Integration)', () => {
  afterEach(() => {
    cleanup();
  });

  it('registers all 5 independent blogs in BLOG_CATALOG with isolated routing', () => {
    expect(BLOG_CATALOG).toHaveLength(5);
    expect(BLOG_CATALOG.some((e) => e.slug === BLOG_VALUE_LAYER_SLUG)).toBe(true);
    expect(BLOG_CATALOG.some((e) => e.slug === BLOG_HUMAN_AI_SLUG)).toBe(true);

    const vlRoute = parseBlogRouteFromSearch(`?blog=${BLOG_VALUE_LAYER_SLUG}&section=vl-sec-7`);
    expect(vlRoute.isOpen).toBe(true);
    expect(vlRoute.slug).toBe(BLOG_VALUE_LAYER_SLUG);
    expect(vlRoute.sectionId).toBe('vl-sec-7');
    expect(sanitizeBlogSection('hai-sec-1', BLOG_VALUE_LAYER_SLUG)).toBe('vl-sec-title');

    const haiRoute = parseBlogRouteFromSearch(`?blog=${BLOG_HUMAN_AI_SLUG}&section=hai-sec-3`);
    expect(haiRoute.isOpen).toBe(true);
    expect(haiRoute.slug).toBe(BLOG_HUMAN_AI_SLUG);
    expect(haiRoute.sectionId).toBe('hai-sec-3');
    expect(sanitizeBlogSection('vl-sec-1', BLOG_HUMAN_AI_SLUG)).toBe('hai-sec-title');
  });

  it('renders the 4th blog verbatim with standardized byline and without the accidental middle note', () => {
    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="ar"
        articleSlug={BLOG_VALUE_LAYER_SLUG}
        initialSection="vl-sec-title"
        onSelectArticle={vi.fn()}
      />
    );

    expect(
      screen.getAllByText('اقتصاد الانتباه: طبقة اقتصادية جديدة تعيد توزيع القيمة الرقمية').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('بقلم: فايز الجبالي').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('الإنسان... السلعة الاقتصادية التي لا يملكها أحد').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('اقتصاد لا يقوم على الإحسان').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('نحو إعادة تعريف الثروة الرقمية').length).toBeGreaterThanOrEqual(1);

    // Confirm accidental drafting note and trailing dots were removed
    expect(screen.queryByText(/أرى أن هذه الفكرة تستحق أن تُصاغ لاحقًا/)).not.toBeInTheDocument();
    expect(screen.queryByText('بقلم فايز الجبالي ...')).not.toBeInTheDocument();
  });

  it('renders the 5th blog verbatim including its 4 integrated cycle bullet points', () => {
    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="ar"
        articleSlug={BLOG_HUMAN_AI_SLUG}
        initialSection="hai-sec-title"
        onSelectArticle={vi.fn()}
      />
    );

    expect(
      screen.getAllByText('البعد الخامس: اقتصاد التكامل بين الإنسان والذكاء الاصطناعي').length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText('نحو دورة اقتصادية جديدة في عصر الإنتاج الذكي').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('دورة اقتصادية تكاملية').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/الإنسان بوصفه مصدر الانتباه وصاحب القرار/)).toBeInTheDocument();
    expect(screen.getByText(/المعلنون والاقتصاد الرقمي بوصفهم مصدر التدفقات المالية/)).toBeInTheDocument();
    expect(screen.getAllByText('نحو اقتصاد تعاوني بين الإنسان والآلة').length).toBeGreaterThanOrEqual(1);
  });

  it('renders independent Footer buttons for both new blogs', () => {
    const onOpenBlogModal = vi.fn();
    render(<Footer lang="ar" currentTab="home" onOpenBlogModal={onOpenBlogModal} />);

    const vlBtn = document.getElementById('footer-blog-value-layer-link');
    const haiBtn = document.getElementById('footer-blog-human-ai-link');
    expect(vlBtn).toBeInTheDocument();
    expect(haiBtn).toBeInTheDocument();

    fireEvent.click(vlBtn as HTMLElement);
    expect(onOpenBlogModal).toHaveBeenCalledWith('vl-sec-title', BLOG_VALUE_LAYER_SLUG);

    fireEvent.click(haiBtn as HTMLElement);
    expect(onOpenBlogModal).toHaveBeenCalledWith('hai-sec-title', BLOG_HUMAN_AI_SLUG);
  });

  it('provides complete localized translations across all 15 approved languages for the 4th blog', async () => {
    const { SUPPORTED_LANGUAGES } = await import('../../lib/i18n/translator');
    const { VALUE_LAYER_BLOG_LOCALES, getValueLayerBlog } = await import(
      '../../data/blogs/valueLayer'
    );
    const rtlLangs = new Set(['ar', 'fa', 'ur']);

    expect(Object.keys(VALUE_LAYER_BLOG_LOCALES).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = getValueLayerBlog(lang);
      expect(entry.lang).toBe(lang);
      expect(entry.dir).toBe(rtlLangs.has(lang) ? 'rtl' : 'ltr');
      expect(entry.title.trim().length).toBeGreaterThan(5);
      expect(entry.subtitle.trim().length).toBeGreaterThan(10);
      expect(entry.sections).toHaveLength(9);
      expect(entry.sections.map((s) => s.paragraphs.length)).toEqual([2, 3, 5, 4, 5, 5, 7, 5, 5]);
    }

    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="en"
        articleSlug={BLOG_VALUE_LAYER_SLUG}
        initialSection="vl-sec-title"
        onSelectArticle={vi.fn()}
      />
    );
    expect(
      screen.getAllByText('The Attention Economy: A New Economic Layer Redistributing Digital Value').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('An Economy Not Built on Charity').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Toward Redefining Digital Wealth').length).toBeGreaterThanOrEqual(1);
  });

  it('provides complete localized translations across all 15 approved languages for the 5th blog', async () => {
    const { SUPPORTED_LANGUAGES } = await import('../../lib/i18n/translator');
    const { HUMAN_AI_BLOG_LOCALES, getHumanAiIntegrationBlog } = await import(
      '../../data/blogs/humanAiIntegration'
    );
    const rtlLangs = new Set(['ar', 'fa', 'ur']);

    expect(Object.keys(HUMAN_AI_BLOG_LOCALES).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = getHumanAiIntegrationBlog(lang);
      expect(entry.lang).toBe(lang);
      expect(entry.dir).toBe(rtlLangs.has(lang) ? 'rtl' : 'ltr');
      expect(entry.title.trim().length).toBeGreaterThan(5);
      expect(entry.subtitle.trim().length).toBeGreaterThan(10);
      expect(entry.sections).toHaveLength(6);
      expect(entry.sections.map((s) => s.paragraphs.length)).toEqual([3, 3, 4, 2, 3, 3]);
      expect(entry.sections[3].bullets).toHaveLength(4);
    }

    render(
      <BlogArticleModal
        isOpen
        onClose={vi.fn()}
        lang="en"
        articleSlug={BLOG_HUMAN_AI_SLUG}
        initialSection="hai-sec-title"
        onSelectArticle={vi.fn()}
      />
    );
    expect(
      screen.getAllByText('The Fifth Dimension: The Economy of Human–AI Integration').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('An Integrated Economic Cycle').length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/The human being as the source of attention and decision-maker/)
    ).toBeInTheDocument();
  });
});
