import { describe, it, expect, beforeEach } from 'vitest';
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
});
