// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { HeaderCurtainDrawer } from '../header/HeaderCurtainDrawer';
import { getHeaderCurtainLabels } from '../../lib/i18n/bundles/bundle3a/headerNavLabels';

const TestHarness: React.FC<{ lang?: 'ar' | 'en' }> = ({ lang = 'ar' }) => {
  const [expanded, setExpanded] = useState(false);
  const labels = getHeaderCurtainLabels(lang);
  return (
    <HeaderCurtainDrawer
      isExpanded={expanded}
      onToggle={() => setExpanded((prev) => !prev)}
      labels={labels}
    />
  );
};

describe('HeaderCurtainDrawer — Theatrical Sliding Sub-Header', () => {
  afterEach(() => {
    cleanup();
  });

  it('starts collapsed with peeking lip and centered downward arrow, then drops top-to-bottom on click', async () => {
    render(<TestHarness lang="ar" />);
    const arLabels = getHeaderCurtainLabels('ar');

    const toggleBtn = document.getElementById('header-curtain-toggle-btn');
    expect(toggleBtn).toBeInTheDocument();
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    expect(toggleBtn).toHaveAttribute('aria-label', arLabels.openAria);
    expect(document.getElementById('header-curtain-panel')).not.toBeInTheDocument();

    // Open curtain
    fireEvent.click(toggleBtn!);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    expect(toggleBtn).toHaveAttribute('aria-label', arLabels.closeAria);

    const panel = document.getElementById('header-curtain-panel');
    expect(panel).toBeInTheDocument();
    expect(screen.getByText(arLabels.hintTitle)).toBeInTheDocument();

    // Retract curtain back behind primary header
    fireEvent.click(toggleBtn!);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => {
      expect(document.getElementById('header-curtain-panel')).not.toBeInTheDocument();
    });
  });

  it('resolves English labels cleanly across toggle states', () => {
    render(<TestHarness lang="en" />);
    const enLabels = getHeaderCurtainLabels('en');
    const toggleBtn = document.getElementById('header-curtain-toggle-btn')!;

    expect(toggleBtn).toHaveAttribute('aria-label', enLabels.openAria);
    fireEvent.click(toggleBtn);
    expect(screen.getByText(enLabels.hintTitle)).toBeInTheDocument();
    expect(toggleBtn).toHaveAttribute('aria-label', enLabels.closeAria);
  });
});
