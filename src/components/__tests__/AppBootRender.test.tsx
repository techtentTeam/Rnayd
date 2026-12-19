// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import App from '../../App';

describe('App Boot & Render Integrity', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          status: 'ok',
          success: true,
          publishers: [],
          channels: [],
          archive: [],
          notifications: [],
        }),
      })
    );

    if (!window.matchMedia) {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: vi.fn().mockImplementation((query: string) => ({
          matches: false,
          media: query,
          onchange: null,
          addListener: vi.fn(),
          removeListener: vi.fn(),
          addEventListener: vi.fn(),
          removeEventListener: vi.fn(),
          dispatchEvent: vi.fn(),
        })),
      });
    }
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('mounts cleanly on the default home screen without crashing or looping API requests', async () => {
    render(<App />);

    expect(document.getElementById('main-hero-title')).toBeInTheDocument();
    expect(document.getElementById('header-curtain-toggle-btn')).toBeInTheDocument();
    expect(screen.getByText(/© 2026/)).toBeInTheDocument();

    await waitFor(() => {
      const fetchMock = globalThis.fetch as unknown as ReturnType<typeof vi.fn>;
      expect(fetchMock.mock.calls.length).toBeLessThanOrEqual(8);
    });
  });

  it('lazy-loads off-screen portals and modals so preview dev boot avoids 429 module-burst errors', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');

    const lazyTargets = [
      'CorePlatformView',
      'JasmineSectorView',
      'DalalSectorView',
      'RaedaSectorView',
      'PublisherPortalView',
      'SupporterPortalView',
      'AdminPortalView',
      'AnalyticsView',
      'AIAssistantDrawer',
      'AppSettingsModal',
      'BlogArticleModal',
    ];

    for (const target of lazyTargets) {
      expect(appSrc).toContain(`const ${target} = React.lazy(`);
    }
    expect(appSrc).toContain('{isAiDrawerOpen && (');
    expect(appSrc).toContain('{isSettingsOpen && (');
    expect(appSrc).toContain('{isBlogModalOpen && (');
  });
});
