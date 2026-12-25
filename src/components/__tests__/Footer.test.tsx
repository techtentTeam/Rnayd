// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Footer } from '../Footer';
import { translations } from '../../lib/i18n';

describe('Footer Blogs Consolidation & Philosophy Placement', () => {
  afterEach(() => {
    cleanup();
  });

  it('displays improved philosophy text and separated titled blogs instead of platform sectors on Home screen', () => {
    const onOpenBlogModal = vi.fn();
    const t = translations.ar;

    render(<Footer lang="ar" currentTab="home" onOpenBlogModal={onOpenBlogModal} />);

    // 1. Platform explanation text is rendered
    expect(screen.getByText(t.footerPhilosophyDesc)).toBeInTheDocument();

    // 2. Platform sectors are removed from the footer
    expect(screen.queryByText(t.footerSectorsTitle || 'قطاعات المنصة')).not.toBeInTheDocument();
    expect(document.getElementById('footer-core-sector-link')).not.toBeInTheDocument();

    // 3. Blogs section replaces sectors with each blog separated under its own title
    expect(screen.getByText(t.homeBlogsSectionPill)).toBeInTheDocument();

    const blogTargets = [
      { title: t.homeBlog1Title, sectionId: 'sec-title' },
      { title: t.homeBlog2Title, sectionId: 'sec-1' },
      { title: t.homeBlog3Title, sectionId: 'sec-3' },
      { title: t.homeBlog4Title, sectionId: 'sec-8' },
    ];

    for (const item of blogTargets) {
      const btn = screen.getByRole('button', { name: item.title });
      expect(btn).toBeInTheDocument();
      fireEvent.click(btn);
      expect(onOpenBlogModal).toHaveBeenCalledWith(item.sectionId);
    }
    expect(onOpenBlogModal).toHaveBeenCalledTimes(4);
  });

  it('follows the same visibility rule by hiding the blogs section on non-Home screens', () => {
    const t = translations.ar;

    render(<Footer lang="ar" currentTab="dalal" onOpenBlogModal={vi.fn()} />);

    expect(screen.queryByText(t.homeBlogsSectionPill)).not.toBeInTheDocument();
    expect(screen.queryByText(t.footerPhilosophyDesc)).not.toBeInTheDocument();
    expect(screen.getByText(/© 2026/)).toBeInTheDocument();
  });

  it('clearly separates Blog #1 shortcuts from the 4 other independent articles and localizes bottom bar links', () => {
    render(<Footer lang="ar" currentTab="home" onOpenBlogModal={vi.fn()} onOpenAdminLogin={vi.fn()} />);
    expect(screen.getByText('اختصارات أقسام: البعد الحضاري')).toBeInTheDocument();
    expect(screen.getByText('المدونات والأوراق المستقلة (4)')).toBeInTheDocument();
    cleanup();

    render(<Footer lang="en" currentTab="home" onOpenBlogModal={vi.fn()} onOpenAdminLogin={vi.fn()} />);
    expect(screen.getByText('Section shortcuts: Civilizational Dimension')).toBeInTheDocument();
    expect(screen.getByText('Independent Articles & Papers (4)')).toBeInTheDocument();
    expect(screen.getByText('Admin & Supervisors')).toBeInTheDocument();
  });
});
