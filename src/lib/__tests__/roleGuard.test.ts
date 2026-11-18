import { describe, expect, it } from 'vitest';
import {
  canAccessTab,
  enforceTabRole,
  isValidUserRole,
  RESTRICTED_TAB_ROLES,
  VALID_USER_ROLES,
} from '../roleGuard';

describe('roleGuard — Sovereign Role & Tab Policy (Law 99 & Phase 2)', () => {
  it('recognizes all 6 valid UserRole values and rejects tampered strings', () => {
    for (const role of VALID_USER_ROLES) {
      expect(isValidUserRole(role)).toBe(true);
    }
    expect(isValidUserRole('SUPERADMIN')).toBe(false);
    expect(isValidUserRole('')).toBe(false);
    expect(isValidUserRole(null)).toBe(false);
    expect(isValidUserRole(undefined)).toBe(false);
  });

  it('keeps visitor & onboarding portals open while restricting admin and errors', () => {
    expect(RESTRICTED_TAB_ROLES.admin).toEqual(['ADMIN']);
    expect(RESTRICTED_TAB_ROLES.errors).toEqual(['ADMIN', 'AUDITOR']);

    const openTabs = ['home', 'core', 'supporter', 'contentSupporter', 'publisher', 'analytics'];
    for (const tab of openTabs) {
      for (const role of VALID_USER_ROLES) {
        expect(canAccessTab(tab, role)).toBe(true);
      }
    }
  });

  it('allows admin tab ONLY for ADMIN role', () => {
    expect(canAccessTab('admin', 'ADMIN')).toBe(true);
    expect(canAccessTab('admin', 'AUDITOR')).toBe(false);
    expect(canAccessTab('admin', 'SUPPORTER')).toBe(false);
    expect(canAccessTab('admin', 'CONTENT_SUPPORTER')).toBe(false);
    expect(canAccessTab('admin', 'PUBLISHER')).toBe(false);
    expect(canAccessTab('admin', 'CELEBRITY')).toBe(false);
  });

  it('allows errors tab ONLY for ADMIN and AUDITOR roles', () => {
    expect(canAccessTab('errors', 'ADMIN')).toBe(true);
    expect(canAccessTab('errors', 'AUDITOR')).toBe(true);
    expect(canAccessTab('errors', 'SUPPORTER')).toBe(false);
    expect(canAccessTab('errors', 'CONTENT_SUPPORTER')).toBe(false);
    expect(canAccessTab('errors', 'PUBLISHER')).toBe(false);
    expect(canAccessTab('errors', 'CELEBRITY')).toBe(false);
  });

  it('enforces fallback to home for unauthorized, unknown, or empty tabs', () => {
    const validTabs = ['home', 'core', 'supporter', 'contentSupporter', 'publisher', 'analytics', 'errors', 'admin'];
    expect(enforceTabRole('admin', 'SUPPORTER', validTabs)).toBe('home');
    expect(enforceTabRole('errors', 'PUBLISHER', validTabs)).toBe('home');
    expect(enforceTabRole('admin', 'ADMIN', validTabs)).toBe('admin');
    expect(enforceTabRole('errors', 'AUDITOR', validTabs)).toBe('errors');
    expect(enforceTabRole('nonexistent', 'ADMIN', validTabs)).toBe('home');
    expect(enforceTabRole(null, 'ADMIN', validTabs)).toBe('home');
  });
});
