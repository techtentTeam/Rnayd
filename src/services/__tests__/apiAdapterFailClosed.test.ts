// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiAdapter } from '../apiAdapter';

describe('apiAdapter — Fail-Closed Audit Verification, Report Submission & Visit Recording', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('fails closed (verified: false) when verifyAuditLedger cannot reach the server', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED')) as unknown as typeof fetch;

    const result = await apiAdapter.verifyAuditLedger();
    expect(result.verified).toBe(false);
    expect(result.chainLength).toBe(0);
    expect(result.error).toBe('NETWORK_ERROR');
  });

  it('returns success: false and incrementCount: false on server rejection or network failure in recordOutboundVisit', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ message: 'Rate limited' }),
    } as Response) as unknown as typeof fetch;

    const throttledRes = await apiAdapter.recordOutboundVisit({
      publisherId: 'pub-001',
      platform: 'YouTube',
      targetUrl: 'https://www.youtube.com/@nooralamani',
    });
    expect(throttledRes.success).toBe(false);
    expect(throttledRes.status).toBe('THROTTLED');
    expect(throttledRes.incrementCount).toBe(false);
    expect(throttledRes.outboundUrl).toBe('https://www.youtube.com/@nooralamani');

    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network offline')) as unknown as typeof fetch;
    const offlineRes = await apiAdapter.recordOutboundVisit({
      publisherId: 'pub-002',
      platform: 'YouTube',
      targetUrl: 'https://www.youtube.com/@gaza-aid',
    });
    expect(offlineRes.success).toBe(false);
    expect(offlineRes.queuedOffline).toBe(true);
    expect(offlineRes.status).toBe('QUEUED_OFFLINE');
    expect(offlineRes.incrementCount).toBe(false);
  });

  it('returns success: false on server error or network outage in submitReport instead of fake success', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: 'INVALID_REPORT', message: 'Missing fields' }),
    } as Response) as unknown as typeof fetch;

    const rejected = await apiAdapter.submitReport({
      publisherId: 'pub-001',
      reason: 'Broken link',
    });
    expect(rejected.success).toBe(false);
    expect(rejected.error).toBe('INVALID_REPORT');

    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network down')) as unknown as typeof fetch;
    const offline = await apiAdapter.submitReport({
      publisherId: 'pub-001',
      reason: 'Broken link',
    });
    expect(offline.success).toBe(false);
    expect(offline.error).toBe('NETWORK_ERROR');
  });
});
