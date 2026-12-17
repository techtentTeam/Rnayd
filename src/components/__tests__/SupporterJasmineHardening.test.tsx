// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SupporterPortalView } from '../SupporterPortalView';
import { JasmineSectorView } from '../JasmineSectorView';
import { JasmineMediaCard } from '../JasmineMediaCard';
import { getJasmineSupportedCountries } from '../../lib/geoData';
import { defaultFairEngineWeights } from '../../lib/fairEngine';
import { generateImpactReportContent, generateVaultArchiveContent } from '../../services/vaultExportService';
import type { JasmineCelebrity } from '../../types';

describe('Supporter Metrics, Jasmine Filters (15 Locales), & Zero Stock Placeholder Safeguards', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('renders strictly 0 hours, 0 visits, and 0% autonomy growth when authenticated supporter has zero sponsored channels', () => {
    window.sessionStorage.setItem('noor_supporter_logged_in', 'true');
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <SupporterPortalView
        supporterActions={[]}
        publishers={[]}
        setPublishers={vi.fn()}
        weights={defaultFairEngineWeights}
        lang="en"
        onRecordAction={vi.fn()}
      />
    );

    const text = document.body.textContent || '';
    expect(text).not.toContain('1240');
    expect(text).not.toContain('3850');
    expect(text).not.toContain('1420');
    expect(text).not.toContain('78%');
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(2);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('uses real dynamic counts and server HMAC seals in vaultExportService without hardcoded demo figures', () => {
    const report = generateImpactReportContent(
      false,
      false,
      'Sponsor Alpha',
      'NA-SEAL-ABCDEF',
      0,
      '2026-12-08T22:00:00Z',
      {
        engagementHours: 0,
        outboundVisits: 0,
        autonomyGrowthPercent: 0,
        purityPercent: 0,
        hmacSignature: 'HMAC-SHA256:ABCDEF012345',
      }
    );
    expect(report).not.toContain('1240');
    expect(report).not.toContain('3850');
    expect(report).not.toContain('78%');
    expect(report).toContain('HMAC-SHA256:ABCDEF012345');

    const archive = generateVaultArchiveContent(
      [],
      [],
      true,
      'NA-ARCHIVE-999',
      'HMAC-SHA256:999888'
    );
    expect(archive).not.toContain('SHA256-SOVEREIGN-VERIFIED');
    expect(archive).toContain('HMAC-SHA256:999888');
  });

  it('localizes getJasmineSupportedCountries across non-Arabic/non-English locales without falling back to English', () => {
    const frList = getJasmineSupportedCountries('fr', true);
    const jaList = getJasmineSupportedCountries('ja', true);
    const frIntl = frList.find((c) => c.code === 'دولية');
    const jaIntl = jaList.find((c) => c.code === 'دولية');
    const jaEgypt = jaList.find((c) => c.code === 'مصر');

    expect(frIntl?.label).toContain('International');
    expect(jaIntl?.label).toContain('国際');
    expect(jaEgypt?.label).not.toContain('Egypt');
  });

  it('filters JasmineSectorView across locales using canonical domain keys and renders JasmineMediaCard with zero Unsplash fallbacks', () => {
    const celebs: JasmineCelebrity[] = [
      {
        id: 'jas-t1',
        celebrityName: 'Dr. Amani Gaza',
        titleRole: 'Goodwill Ambassador',
        avatar: '',
        videoThumbnail: '',
        videoUrl: 'https://www.instagram.com/reel/Cxyz123/',
        humanitarianStatement: 'Verified support statement',
        verifiedBadge: true,
        sharedReferenceBioLink: 'https://noor-al-amani.org/ref/jas-t1',
        endorsedCampaign: 'Medical Relief Gaza',
        date: '2026-04-01',
        country: 'فلسطين',
        countryCode: 'فلسطين',
        category: 'إنساني وإغاثي',
        categoryKey: 'إنساني وإغاثي',
        supporterTypeKey: 'سفير إنساني',
        platform: 'Instagram',
      },
      {
        id: 'jas-t2',
        celebrityName: 'Omar Media Host',
        titleRole: 'Broadcast Journalist',
        avatar: '',
        videoThumbnail: '',
        videoUrl: 'https://vimeo.com/1234567',
        humanitarianStatement: 'Press transparency drive',
        verifiedBadge: true,
        sharedReferenceBioLink: 'https://noor-al-amani.org/ref/jas-t2',
        endorsedCampaign: 'Press Access Initiative',
        date: '2026-04-02',
        country: 'دولية',
        countryCode: 'دولية',
        category: 'إعلام وصحافة',
        categoryKey: 'إعلام وصحافة',
        supporterTypeKey: 'شخصية عامة',
      },
    ];

    render(<JasmineSectorView celebrities={celebs} lang="fr" />);
    expect(screen.getByText('Dr. Amani Gaza')).toBeInTheDocument();
    expect(screen.getByText('Omar Media Host')).toBeInTheDocument();

    // Open card modal and verify zero fake Unsplash stock images or empty img src
    fireEvent.click(screen.getByText('Dr. Amani Gaza'));
    const imgs = document.querySelectorAll('img');
    imgs.forEach((img) => {
      expect(img.getAttribute('src') || '').not.toContain('unsplash.com');
      expect(img.getAttribute('src') || '').not.toBe('');
    });

    // Standalone JasmineMediaCard without avatar or YouTube ID renders clean non-Unsplash DOM
    cleanup();
    render(
      <JasmineMediaCard
        item={celebs[1]}
        lang="en"
      />
    );
    document.querySelectorAll('img').forEach((img) => {
      expect(img.getAttribute('src') || '').not.toContain('unsplash.com');
    });
  });
});
