// @vitest-environment jsdom
import React from 'react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { render, renderHook, waitFor, cleanup } from '@testing-library/react';
import { useSupportStopwatch } from '../useSupportStopwatch';
import { apiAdapter } from '../../services/apiAdapter';
import { PublisherWeeklyGrowthChart } from '../../components/PublisherWeeklyGrowthChart';
import { UnIntelligenceBriefModal } from '../../components/UnIntelligenceBriefModal';

describe('useSupportStopwatch zero-baseline & UI growth/radar hardening', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('initializes useSupportStopwatch at 0 sessions and 0 minutes instead of 3/30, and hydrates from server stats', async () => {
    vi.spyOn(apiAdapter, 'fetchStopwatchStats').mockResolvedValueOnce({
      success: false,
      stats: undefined,
    });

    const { result } = renderHook(() => useSupportStopwatch(null));
    expect(result.current.completedSessions).toBe(0);
    expect(result.current.totalDonatedMinutes).toBe(0);

    cleanup();
    localStorage.clear();

    vi.spyOn(apiAdapter, 'fetchStopwatchStats').mockResolvedValueOnce({
      success: true,
      stats: {
        completedSessions: 4,
        totalDonatedMinutes: 55,
      },
    });

    const { result: hydrated } = renderHook(() => useSupportStopwatch(null));
    await waitFor(() => {
      expect(hydrated.current.completedSessions).toBe(4);
      expect(hydrated.current.totalDonatedMinutes).toBe(55);
    });
  });

  it('renders +0% instead of -100% in PublisherWeeklyGrowthChart when publishers list is empty', () => {
    const { container } = render(
      React.createElement(PublisherWeeklyGrowthChart, {
        publishers: [],
        lang: 'en',
      })
    );
    expect(container.textContent).toContain('+0%');
    expect(container.textContent).not.toContain('-100%');
  });

  it('displays LIVE_RELIEFWEB vs VERIFIED_SNAPSHOT status badge inside UnIntelligenceBriefModal', () => {
    const { getByTestId, rerender } = render(
      React.createElement(UnIntelligenceBriefModal, {
        isOpen: true,
        onClose: () => {},
        lang: 'en',
        alerts: [],
        countryProfile: null,
        selectedCountry: 'ALL',
        sourceMode: 'LIVE_RELIEFWEB',
        lastSyncedAt: '2026-12-09T12:00:00Z',
        onApplyHotspotFilter: () => {},
      })
    );
    expect(getByTestId('un-radar-source-badge').textContent).toContain('Live Sync: ReliefWeb v2');

    rerender(
      React.createElement(UnIntelligenceBriefModal, {
        isOpen: true,
        onClose: () => {},
        lang: 'en',
        alerts: [],
        countryProfile: null,
        selectedCountry: 'ALL',
        sourceMode: 'VERIFIED_SNAPSHOT',
        lastSyncedAt: '2026-08-28T00:00:00Z',
        onApplyHotspotFilter: () => {},
      })
    );
    expect(getByTestId('un-radar-source-badge').textContent).toContain('Verified Snapshot');
  });
});
