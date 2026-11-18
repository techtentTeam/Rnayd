import { describe, it, expect } from 'vitest';
import { PRIMARY_NAV_TABS } from '../../config/headerNavConfig';
import {
  stripForeignSectorQueryParams,
  getVisiblePrimaryNavTabs,
  isPrimaryNavTabActive,
  resolveSecondarySectorContext,
} from '../headerNavigationUtils';

describe('headerNavigationUtils (CMD-2026-1118-HEADER-ARTERIAL-NAV-212)', () => {
  describe('stripForeignSectorQueryParams', () => {
    it('strips core filter query parameters when navigating from core to home', () => {
      const cleaned = stripForeignSectorQueryParams(
        'https://noor.example/?tab=home&q=gaza&cat=RELIEF_AND_MEDICAL&cont=ME&ai=0',
        'home'
      );
      expect(cleaned).toBe('https://noor.example/?tab=home');
    });

    it('preserves core filter query parameters when staying on core and strips foreign errors params', () => {
      const cleaned = stripForeignSectorQueryParams(
        'https://noor.example/?tab=core&q=gaza&sov_sector=ADMIN&sov_q=403',
        'core'
      );
      expect(cleaned).toBe('https://noor.example/?tab=core&q=gaza');
    });

    it('returns null when no foreign parameters exist', () => {
      expect(
        stripForeignSectorQueryParams('https://noor.example/?tab=supporter', 'supporter')
      ).toBeNull();
    });
  });

  describe('getVisiblePrimaryNavTabs', () => {
    it('keeps open onboarding tabs visible for visitors/supporters while hiding restricted tabs', () => {
      const tabs = getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, 'SUPPORTER').map((t) => t.tab);
      expect(tabs).toEqual(['home', 'core', 'supporter', 'contentSupporter', 'publisher']);
    });

    it('allows errors for AUDITOR without exposing admin', () => {
      const tabs = getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, 'AUDITOR').map((t) => t.tab);
      expect(tabs).toContain('errors');
      expect(tabs).not.toContain('admin');
    });

    it('exposes all tabs including errors and admin for ADMIN', () => {
      const tabs = getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, 'ADMIN').map((t) => t.tab);
      expect(tabs).toContain('errors');
      expect(tabs).toContain('admin');
    });
  });

  describe('isPrimaryNavTabActive', () => {
    it('keeps sponsorship tab highlighted for celebrityCovenant and celebrity routes', () => {
      const sponsorshipTab = PRIMARY_NAV_TABS.find((t) => t.tab === 'supporter')!;
      expect(isPrimaryNavTabActive(sponsorshipTab, 'supporter')).toBe(true);
      expect(isPrimaryNavTabActive(sponsorshipTab, 'celebrityCovenant')).toBe(true);
      expect(isPrimaryNavTabActive(sponsorshipTab, 'celebrity')).toBe(true);
      expect(isPrimaryNavTabActive(sponsorshipTab, 'publisher')).toBe(false);
    });

    it('keeps content supporter tab highlighted during contentSupporterRegister flow', () => {
      const supporterPortalTab = PRIMARY_NAV_TABS.find((t) => t.tab === 'contentSupporter')!;
      expect(isPrimaryNavTabActive(supporterPortalTab, 'contentSupporterRegister')).toBe(true);
    });
  });

  describe('resolveSecondarySectorContext', () => {
    it('resolves contextual badge and parent return target for secondary sectors', () => {
      expect(resolveSecondarySectorContext('jasmine', 'SUPPORTER')?.parentTab).toBe('home');
      expect(resolveSecondarySectorContext('dalal', 'SUPPORTER')?.parentTab).toBe('core');
      expect(resolveSecondarySectorContext('raeda', 'SUPPORTER')?.parentTab).toBe('core');
      expect(resolveSecondarySectorContext('analytics', 'AUDITOR')?.parentTab).toBe('home');
    });

    it('returns null for primary tabs', () => {
      expect(resolveSecondarySectorContext('home', 'SUPPORTER')).toBeNull();
      expect(resolveSecondarySectorContext('core', 'SUPPORTER')).toBeNull();
    });
  });
});
