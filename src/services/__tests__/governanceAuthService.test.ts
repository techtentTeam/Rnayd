import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { governanceAuthService } from '../governanceAuthService';

describe('governanceAuthService', () => {
  const mockStorage: Record<string, string> = {};

  beforeEach(() => {
    // Mock sessionStorage in environment
    Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
    (globalThis as any).sessionStorage = {
      getItem: (key: string) => mockStorage[key] || null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        Object.keys(mockStorage).forEach((k) => delete mockStorage[k]);
      },
    };
    governanceAuthService.clearGovernanceSession();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('correctly identifies protected administrative roles', () => {
    expect(governanceAuthService.isProtectedRole('ADMIN')).toBe(true);
    expect(governanceAuthService.isProtectedRole('AUDITOR')).toBe(true);
    expect(governanceAuthService.isProtectedRole('SUPPORTER')).toBe(false);
    expect(governanceAuthService.isProtectedRole('PUBLISHER')).toBe(false);
    expect(governanceAuthService.isProtectedRole('CONTENT_SUPPORTER')).toBe(false);
    expect(governanceAuthService.isProtectedRole('CELEBRITY')).toBe(false);
  });

  it('strictly rejects empty or whitespace PINs (eliminating bypass vulnerability)', () => {
    expect(governanceAuthService.verifyGovernancePin('ADMIN', '')).toBe(false);
    expect(governanceAuthService.verifyGovernancePin('ADMIN', '   ')).toBe(false);
    expect(governanceAuthService.verifyGovernancePin('AUDITOR', '')).toBe(false);
    expect(governanceAuthService.verifyGovernancePin('AUDITOR', '  \t ')).toBe(false);
  });

  it('rejects incorrect PINs and accepts valid sovereign PIN (2026)', () => {
    expect(governanceAuthService.verifyGovernancePin('ADMIN', '0000')).toBe(false);
    expect(governanceAuthService.verifyGovernancePin('ADMIN', '1234')).toBe(false);
    expect(governanceAuthService.verifyGovernancePin('ADMIN', '2026')).toBe(true);
    expect(governanceAuthService.verifyGovernancePin('AUDITOR', ' 2026 ')).toBe(true);
  });

  it('maintains active authorized session for verified role', () => {
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(false);
    governanceAuthService.verifyGovernancePin('ADMIN', '2026');
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(true);
    expect(governanceAuthService.isAuthorizedSession('AUDITOR')).toBe(false);
  });

  it('clearGovernanceSession(role) revokes scoped in-memory token via /api/auth/logout while preserving ADMIN session', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({
        token: 'SOV-HMAC-v1.publisher-scoped-tok',
        expiresAt: Date.now() + 60_000,
        profile: {
          id: 'pub-1',
          name: 'Publisher One',
          email: 'pub@noor-alamani.org',
          role: 'PUBLISHER',
          isGuest: false,
          covenantAccepted: true,
          emailVerified: true,
        },
      }),
    } as Response);

    const loginRes = await governanceAuthService.loginAccount({
      role: 'PUBLISHER',
      email: 'pub@noor-alamani.org',
      password: 'Password!2026',
    });
    expect(loginRes.success).toBe(true);
    expect(governanceAuthService.getAuthToken('PUBLISHER')).toBe('SOV-HMAC-v1.publisher-scoped-tok');

    // Active ADMIN session stored in sessionStorage
    mockStorage['noor_governance_session_token'] = JSON.stringify({
      role: 'ADMIN',
      timestamp: Date.now(),
      token: 'SOV-HMAC-v1.admin-session-tok',
      serverVerified: true,
      mfaVerified: true,
    });

    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ status: 'LOGGED_OUT', revoked: true }),
    } as Response);

    governanceAuthService.clearGovernanceSession('PUBLISHER');

    expect(governanceAuthService.getAuthToken('PUBLISHER')).toBeNull();
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(true);
    expect(fetchSpy).toHaveBeenLastCalledWith(
      '/api/auth/logout',
      expect.objectContaining({
        method: 'POST',
        headers: { Authorization: 'Bearer SOV-HMAC-v1.publisher-scoped-tok' },
      })
    );
  });

  it('verifyActiveSessionOnServer clears local session when server responds 401', async () => {
    mockStorage['noor_governance_session_token'] = JSON.stringify({
      role: 'ADMIN',
      timestamp: Date.now(),
      token: 'SOV-HMAC-v1.revoked-admin-tok',
      serverVerified: true,
      mfaVerified: true,
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ authenticated: false, error: 'SESSION_REVOKED' }),
    } as Response);

    const check = await governanceAuthService.verifyActiveSessionOnServer('ADMIN');
    expect(check.authenticated).toBe(false);
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(false);
  });
});
