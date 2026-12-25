// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n/translator';
import {
  RECIPROCAL_ATTENTION_BLOG_LOCALES,
  getReciprocalAttentionBlog,
} from '../../data/blogs/reciprocalAttention';
import { BLOG_CANONICAL_SLUG, BLOG_HUMAN_BELONGING_SLUG } from '../../lib/blogAddressUtils';
import { BlogArticleModal } from '../BlogArticleModal';

describe('Reciprocal Attention Economy Blog (15 Approved Locales)', () => {
  afterEach(() => {
    cleanup();
  });

  it('ships complete 15-locale translations with swapped Arabic titles and polished covenant wording', () => {
    const ar = RECIPROCAL_ATTENTION_BLOG_LOCALES.ar;
    expect(ar.title).toBe('البعد الحضاري لنظرية اقتصاد الانتباه التبادلي');
    expect(ar.subtitle).toBe('كيف يمكن للتقنية أن تستعيد دورها الإنساني؟');
    expect(ar.covenantBody).not.toContain('مشروعك');

    for (const lang of SUPPORTED_LANGUAGES) {
      const entry = RECIPROCAL_ATTENTION_BLOG_LOCALES[lang];
      expect(entry, `missing locale ${lang}`).toBeDefined();
      expect(entry.dir).toBe(['ar', 'fa', 'ur'].includes(lang) ? 'rtl' : 'ltr');
      expect(entry.introParagraphs).toHaveLength(2);
      expect(entry.sections).toHaveLength(8);
      expect(entry.covenantTitle.trim().length).toBeGreaterThan(0);
      expect(entry.covenantBody.trim().length).toBeGreaterThan(0);
      expect(entry.summaryTitle.trim().length).toBeGreaterThan(0);
      expect(entry.summaryBody.trim().length).toBeGreaterThan(0);
      if (lang !== 'ar') {
        expect(entry.title).not.toBe(ar.title);
      }
    }
  });

  it('renders localized header, TOC, author, prev/next nav, and body inside BlogArticleModal for non-Arabic locales', () => {
    const onSelectArticle = vi.fn();
    const en = getReciprocalAttentionBlog('en');
    render(
      <BlogArticleModal
        isOpen={true}
        onClose={vi.fn()}
        lang="en"
        articleSlug={BLOG_CANONICAL_SLUG}
        initialSection="sec-title"
        onSelectArticle={onSelectArticle}
      />
    );

    expect(screen.getAllByText(en.title).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(en.subtitle)).toBeInTheDocument();
    expect(screen.getByText(en.covenantTitle)).toBeInTheDocument();
    expect(screen.getByText('Fayez Al-Jebali')).toBeInTheDocument();
    expect(screen.queryByText('فايز الجبالي')).not.toBeInTheDocument();
    const select = document.getElementById('blog-section-select') as HTMLSelectElement;
    expect(select.options).toHaveLength(10);
    expect(select.options[2].textContent).toBe(en.sections[0].heading);

    const nextBtn = document.getElementById('blog-nav-next-btn');
    expect(nextBtn).toBeInTheDocument();
    fireEvent.click(nextBtn as HTMLElement);
    expect(onSelectArticle).toHaveBeenCalledWith(BLOG_HUMAN_BELONGING_SLUG);
  });
});
