// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import {
  BLOG_CANONICAL_SLUG,
  BLOG_HUMAN_BELONGING_SLUG,
  HUMAN_BELONGING_BLOG_SECTIONS,
  buildCanonicalBlogShareUrl,
  parseBlogRouteFromSearch,
  sanitizeBlogSection,
  sanitizeBlogSlug,
} from '../../lib/blogAddressUtils';
import { HumanBelongingBlogBody } from '../knowledge/HumanBelongingBlogBody';
import { BlogArticleModal } from '../BlogArticleModal';
import { Footer } from '../Footer';

const SAMPLE_LABELS = {
  categoryBadge: 'مدونة فكرية وحضارية',
  rightsBadge: 'حقوق النشر محفوظة',
  originalNotice: 'النص المرجعي الأصلي باللغة العربية',
  readTime: 'زمن القراءة: 5 دقائق',
  certifiedBadge: 'مقال مرجعي معتمد',
};

describe('Independent Human Belonging Blog Entity', () => {
  afterEach(() => {
    cleanup();
  });

  it('isolates slugs, sections, route parsing, and canonical share URLs per blog entity', () => {
    expect(HUMAN_BELONGING_BLOG_SECTIONS).toHaveLength(9);
    expect(sanitizeBlogSlug(BLOG_HUMAN_BELONGING_SLUG)).toBe(BLOG_HUMAN_BELONGING_SLUG);
    expect(sanitizeBlogSlug('unknown-slug')).toBe(BLOG_CANONICAL_SLUG);

    // Cross-article section isolation
    expect(sanitizeBlogSection('hb-sec-3', BLOG_HUMAN_BELONGING_SLUG)).toBe('hb-sec-3');
    expect(sanitizeBlogSection('sec-3', BLOG_HUMAN_BELONGING_SLUG)).toBe('hb-sec-title');
    expect(sanitizeBlogSection('hb-sec-3', BLOG_CANONICAL_SLUG)).toBe('sec-title');

    expect(
      parseBlogRouteFromSearch(`?tab=home&blog=${BLOG_HUMAN_BELONGING_SLUG}&section=hb-sec-5`)
    ).toEqual({
      isOpen: true,
      slug: BLOG_HUMAN_BELONGING_SLUG,
      sectionId: 'hb-sec-5',
    });

    const shareUrl = buildCanonicalBlogShareUrl('hb-sec-8', BLOG_HUMAN_BELONGING_SLUG);
    expect(shareUrl).toContain(`blog=${BLOG_HUMAN_BELONGING_SLUG}`);
    expect(shareUrl).toContain('section=hb-sec-8');
  });

  it('renders the complete verbatim Human Belonging article with all 8 sections', () => {
    render(<HumanBelongingBlogBody fontClass="text-base" labels={SAMPLE_LABELS} />);

    expect(screen.getAllByText('اقتصاد الانتباه... والانتماء الإنساني').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('عندما يتحول الخير من شعور إلى ممارسة').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('بقلم: فايز الجبالي').length).toBeGreaterThanOrEqual(1);

    const sectionHeadings = [
      'أولًا: الوجدان... الثروة الإنسانية المشتركة',
      'ثانيًا: الخير... سلوك قبل أن يكون عطاء',
      'ثالثًا: العدالة تبدأ بإتاحة الفرصة',
      'رابعًا: من التعاطف إلى المشاركة',
      'خامسًا: بناء ثقافة إنسانية جديدة',
      'سادسًا: الإنسان والكوكب... مسؤولية واحدة',
      'سابعًا: التقنية في خدمة الوجدان',
      'ثامنًا: غاية النظرية',
    ];
    for (const heading of sectionHeadings) {
      expect(screen.getByRole('heading', { level: 2, name: heading })).toBeInTheDocument();
    }

    expect(
      screen.getByText(/أعظم الثروات التي يمتلكها الإنسان ليست ما في يده، بل ما في وجدانه/)
    ).toBeInTheDocument();
  });

  it('displays its own table of contents and switcher inside BlogArticleModal', () => {
    const onSelectArticle = vi.fn();
    render(
      <BlogArticleModal
        isOpen={true}
        onClose={vi.fn()}
        lang="ar"
        articleSlug={BLOG_HUMAN_BELONGING_SLUG}
        initialSection="hb-sec-title"
        onSelectArticle={onSelectArticle}
      />
    );

    const select = document.getElementById('blog-section-select') as HTMLSelectElement;
    expect(select).toBeInTheDocument();
    expect(select.options).toHaveLength(9);
    expect(select.options[1].textContent).toBe('أولًا: الوجدان... الثروة الإنسانية المشتركة');
    expect(select.options[8].textContent).toBe('ثامنًا: غاية النظرية');

    const otherTab = document.getElementById(`blog-switcher-${BLOG_CANONICAL_SLUG}`);
    expect(otherTab).toBeInTheDocument();
    fireEvent.click(otherTab!);
    expect(onSelectArticle).toHaveBeenCalledWith(BLOG_CANONICAL_SLUG);
  });

  it('exposes an independent Footer link for the Human Belonging blog', () => {
    const onOpenBlogModal = vi.fn();
    render(<Footer lang="ar" currentTab="home" onOpenBlogModal={onOpenBlogModal} />);

    const link = document.getElementById('footer-blog-human-belonging-link');
    expect(link).toBeInTheDocument();
    fireEvent.click(link!);
    expect(onOpenBlogModal).toHaveBeenCalledWith('hb-sec-title', BLOG_HUMAN_BELONGING_SLUG);
  });

  it('ships complete 15-locale translations with accurate RTL/LTR direction', async () => {
    const { SUPPORTED_LANGUAGES } = await import('../../lib/i18n/translator');
    const { HUMAN_BELONGING_BLOG_LOCALES, getHumanBelongingBlog } = await import(
      '../../data/blogs/humanBelonging'
    );

    const arContent = HUMAN_BELONGING_BLOG_LOCALES.ar;
    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = HUMAN_BELONGING_BLOG_LOCALES[lang];
      expect(entry, `missing locale ${lang}`).toBeDefined();
      expect(entry.sections).toHaveLength(8);
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.subtitle.trim().length).toBeGreaterThan(0);
      expect(entry.authorLine.trim().length).toBeGreaterThan(0);
      expect(entry.dir).toBe(['ar', 'fa', 'ur'].includes(lang) ? 'rtl' : 'ltr');
      if (lang !== 'ar') {
        expect(entry.title).not.toBe(arContent.title);
      }
      entry.sections.forEach((sec) => {
        expect(sec.heading.trim().length).toBeGreaterThan(0);
        expect(sec.paragraphs.length).toBeGreaterThanOrEqual(3);
      });
    }

    render(
      <BlogArticleModal
        isOpen={true}
        onClose={vi.fn()}
        lang="fr"
        articleSlug={BLOG_HUMAN_BELONGING_SLUG}
        initialSection="hb-sec-title"
      />
    );
    expect(screen.getAllByText(getHumanBelongingBlog('fr').title).length).toBeGreaterThanOrEqual(1);
    const select = document.getElementById('blog-section-select') as HTMLSelectElement;
    expect(select.options[1].textContent).toBe(getHumanBelongingBlog('fr').sections[0].heading);
  });
});
