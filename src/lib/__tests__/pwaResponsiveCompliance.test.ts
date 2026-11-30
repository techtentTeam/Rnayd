import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('Zero-Wasted-Pixel & Standalone PWA Compliance', () => {
  it('enforces standalone display and universal orientation in public/manifest.json', () => {
    const raw = readFileSync(resolve(process.cwd(), 'public/manifest.json'), 'utf8');
    const manifest = JSON.parse(raw) as {
      id?: string;
      short_name?: string;
      start_url?: string;
      scope?: string;
      display?: string;
      orientation?: string;
      icons?: Array<{ sizes?: string; purpose?: string }>;
    };

    expect(manifest.id).toBe('/');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.orientation).toBe('any');
    expect((manifest.short_name || '').length).toBeLessThanOrEqual(12);

    const anySizes = (manifest.icons || [])
      .filter((icon) => icon.purpose === 'any')
      .map((icon) => icon.sizes);
    expect(anySizes).toContain('192x192');
    expect(anySizes).toContain('512x512');
    expect(manifest.icons?.some((icon) => icon.purpose === 'any maskable')).toBe(false);
  });

  it('configures edge-to-edge viewport-fit=cover and Apple/Android standalone meta tags in index.html', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');
    expect(html).toContain('viewport-fit=cover');
    expect(html).toContain('name="mobile-web-app-capable" content="yes"');
    expect(html).toContain('name="apple-mobile-web-app-capable" content="yes"');
    expect(html).toContain('name="apple-mobile-web-app-status-bar-style" content="black-translucent"');
    expect(html).toContain('href="/apple-touch-icon.png"');
  });

  it('enforces 100dvh and safe-area edge utilities in src/index.css', () => {
    const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
    expect(css).toContain('min-height: 100dvh;');
    expect(css).toContain('.pt-safe-edge');
    expect(css).toContain('.px-safe-edge');
    expect(css).toContain('env(safe-area-inset-top');
    expect(css).toContain('env(safe-area-inset-bottom');
  });
});
