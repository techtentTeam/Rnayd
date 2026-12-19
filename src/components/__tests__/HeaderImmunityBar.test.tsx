// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { HeaderImmunityBar } from '../header/HeaderImmunityBar';
import { getHeaderImmunityLabels } from '../../lib/i18n/bundles/bundle3a/headerImmunityLabels';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n/translator';
import { useHeaderDropdown } from '../../hooks/useHeaderDropdown';
import { apiAdapter } from '../../services/apiAdapter';
import { cronSterilizationService } from '../../services/cronSterilizationService';
import type { Language } from '../../types';

const HookHarness: React.FC<{ isExpanded: boolean }> = ({ isExpanded }) => {
  const { immunitySummary, verifyImmunityNow } = useHeaderDropdown({ isCurtainExpanded: isExpanded });
  const labels = getHeaderImmunityLabels('ar');
  return <HeaderImmunityBar summary={immunitySummary} labels={labels} onRecheck={verifyImmunityNow} />;
};

describe('HeaderImmunityBar & Lazy Live Immunity Verification (CMD-258)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(window.navigator, 'onLine', { value: true, configurable: true });
  });

  afterEach(() => {
    cleanup();
  });

  it('maintains 15-locale parity with zero AR/EN leakage and zero fake 100% static strings', () => {
    const ar = getHeaderImmunityLabels('ar');
    const en = getHeaderImmunityLabels('en');
    const keys = Object.keys(ar) as Array<keyof typeof ar>;
    const nonCore = SUPPORTED_LANGUAGES.filter((l): l is Exclude<Language, 'ar' | 'en'> => l !== 'ar' && l !== 'en');

    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = getHeaderImmunityLabels(lang);
      for (const k of keys) {
        expect(dict[k].trim().length, `${lang}.${k} empty`).toBeGreaterThan(0);
        expect(dict[k], `${lang}.${k} contains fake 100%`).not.toContain('100%');
      }
    }

    for (const lang of nonCore) {
      const dict = getHeaderImmunityLabels(lang);
      for (const k of keys) {
        expect(dict[k], `${lang}.${k} leaked AR`).not.toBe(ar[k]);
        expect(dict[k], `${lang}.${k} leaked EN`).not.toBe(en[k]);
      }
    }
  });

  it('does NOT probe /api/health while curtain is collapsed and probes lazily when expanded', async () => {
    const postureSpy = vi.spyOn(apiAdapter, 'fetchSecurityPosture').mockResolvedValue({
      httpsActive: true,
      protocol: 'HTTPS / TLS',
      sessionSigningConfigured: true,
      mfaRequiredForGovernance: true,
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      sweeperScheduleMode: 'node-cron',
      checkedAt: new Date().toISOString(),
      authoritySource: 'SOURCE_OF_TRUTH',
      reachable: true,
    });
    vi.spyOn(apiAdapter, 'getOfflineQueueCount').mockReturnValue(0);
    vi.spyOn(cronSterilizationService, 'getLastReport').mockReturnValue(null);

    const { rerender } = render(<HookHarness isExpanded={false} />);
    expect(postureSpy).not.toHaveBeenCalled();

    rerender(<HookHarness isExpanded={true} />);
    await waitFor(() => {
      expect(postureSpy).toHaveBeenCalledTimes(1);
    });

    const ar = getHeaderImmunityLabels('ar');
    expect(screen.queryByTestId('lower-header-immunity-status')).not.toBeInTheDocument();
    expect(screen.queryByText(ar.sweeperReady)).not.toBeInTheDocument();
    expect(screen.queryByText(ar.sweeperCleaned)).not.toBeInTheDocument();
    expect(screen.getByTestId('lower-header-connection-status').textContent).toContain(ar.connectionActive);

    // Manual recheck triggers fresh diagnostic pass
    fireEvent.click(document.getElementById('header-immunity-recheck-btn')!);
    await waitFor(() => {
      expect(postureSpy).toHaveBeenCalledTimes(2);
    });
  });

  it('reports connection degraded truthfully even when browser navigator.onLine is true', async () => {
    vi.spyOn(apiAdapter, 'fetchSecurityPosture').mockResolvedValue({
      httpsActive: false,
      protocol: 'HTTP',
      sessionSigningConfigured: false,
      mfaRequiredForGovernance: true,
      xContentTypeOptions: 'unknown',
      referrerPolicy: 'unknown',
      sweeperScheduleMode: 'unknown',
      checkedAt: new Date().toISOString(),
      authoritySource: 'BROWSER_RUNTIME_FALLBACK',
      reachable: false,
    });
    vi.spyOn(apiAdapter, 'getOfflineQueueCount').mockReturnValue(0);

    render(<HookHarness isExpanded={true} />);
    const ar = getHeaderImmunityLabels('ar');

    await waitFor(() => {
      expect(screen.getByTestId('lower-header-connection-status').textContent).toBe(ar.connectionDegraded);
    });
  });

  it('keeps amber warning styling when offline requests are awaiting replay', async () => {
    vi.spyOn(apiAdapter, 'fetchSecurityPosture').mockResolvedValue({
      httpsActive: true,
      protocol: 'HTTPS',
      sessionSigningConfigured: true,
      mfaRequiredForGovernance: true,
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      sweeperScheduleMode: 'node-cron',
      checkedAt: new Date().toISOString(),
      authoritySource: 'SOURCE_OF_TRUTH',
      reachable: true,
    });
    vi.spyOn(apiAdapter, 'getOfflineQueueCount').mockReturnValue(3);

    render(<HookHarness isExpanded={true} />);
    const ar = getHeaderImmunityLabels('ar');

    await waitFor(() => {
      expect(screen.getByTestId('lower-header-connection-status').textContent).toContain(ar.connectionActive);
    });
    expect(document.getElementById('lower-header-immunity-bar')).toHaveClass('bg-amber-50/90');
  });
});
