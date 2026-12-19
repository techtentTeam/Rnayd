import { describe, it, expect, vi } from 'vitest';
import { PRIMARY_NAV_TABS, RESTRICTED_ADMIN_SECTOR_TABS } from '../../config/headerNavConfig';
import {
  stripForeignSectorQueryParams,
  getVisiblePrimaryNavTabs,
  isPrimaryNavTabActive,
  resolveSecondarySectorContext,
  getVisiblePortalSheetItems,
  getContextualMoreSheetItems,
  isGeneralMobileMoreTabActive,
  dispatchBottomNavTabChange,
  getVisibleFooterSectorLinks,
  dispatchFooterTabNavigation,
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
    it('keeps open onboarding tabs visible for visitors/supporters while excluding admin/errors', () => {
      const tabs = getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, 'SUPPORTER').map((t) => t.tab);
      expect(tabs).toEqual(['home', 'core', 'supporter', 'contentSupporter', 'publisher']);
    });

    it('never exposes errors or admin in the top header even for AUDITOR or ADMIN', () => {
      const combinedTabs = [...PRIMARY_NAV_TABS, ...RESTRICTED_ADMIN_SECTOR_TABS];

      const auditorTabs = getVisiblePrimaryNavTabs(combinedTabs, 'AUDITOR').map((t) => t.tab);
      expect(auditorTabs).toEqual(['home', 'core', 'supporter', 'contentSupporter', 'publisher']);
      expect(auditorTabs).not.toContain('errors');
      expect(auditorTabs).not.toContain('admin');

      const adminTabs = getVisiblePrimaryNavTabs(combinedTabs, 'ADMIN').map((t) => t.tab);
      expect(adminTabs).toEqual(['home', 'core', 'supporter', 'contentSupporter', 'publisher']);
      expect(adminTabs).not.toContain('errors');
      expect(adminTabs).not.toContain('admin');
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

  describe('getVisiblePortalSheetItems', () => {
    it('consolidates portals with deduplicated routes and enforces role isolation', () => {
      const supporterTabs = getVisiblePortalSheetItems('SUPPORTER').map((i) => i.tab);
      expect(supporterTabs).toContain('home');
      expect(supporterTabs).toContain('jasmine');
      expect(supporterTabs).toContain('contentSupporterRegister');
      expect(supporterTabs).toContain('celebrityCovenant');
      expect(supporterTabs).not.toContain('admin');
      expect(supporterTabs).not.toContain('errors');
      expect(new Set(supporterTabs).size).toBe(supporterTabs.length);

      const adminTabs = getVisiblePortalSheetItems('ADMIN').map((i) => i.tab);
      expect(adminTabs).toContain('admin');
      expect(adminTabs).toContain('errors');
    });
  });

  describe('getContextualMoreSheetItems', () => {
    it('excludes primary bottom bar tabs, active tab, and duplicate supporter auth entry with unique icons', () => {
      const coreMore = getContextualMoreSheetItems('SUPPORTER', 'core');
      const coreMoreTabs = coreMore.map((i) => i.tab);
      expect(coreMoreTabs).not.toContain('home');
      expect(coreMoreTabs).not.toContain('core');
      expect(coreMoreTabs).not.toContain('jasmine');
      expect(coreMoreTabs).not.toContain('dalal');
      expect(coreMoreTabs).not.toContain('contentSupporterRegister');
      expect(coreMoreTabs).toContain('supporter');
      expect(coreMoreTabs).toContain('contentSupporter');
      expect(coreMoreTabs).toContain('publisher');
      expect(coreMoreTabs).toContain('raeda');
      expect(coreMoreTabs).toContain('analytics');
      expect(coreMoreTabs).toContain('celebrityCovenant');

      const icons = coreMore.map((i) => i.icon);
      expect(new Set(icons).size).toBe(icons.length);
    });

    it('tailors exclusions for publisher and admin mobile navbars', () => {
      const publisherMoreTabs = getContextualMoreSheetItems('SUPPORTER', 'publisher').map((i) => i.tab);
      expect(publisherMoreTabs).not.toContain('home');
      expect(publisherMoreTabs).not.toContain('core');
      expect(publisherMoreTabs).not.toContain('publisher');
      expect(publisherMoreTabs).toContain('jasmine');
      expect(publisherMoreTabs).toContain('dalal');

      const adminMoreTabs = getContextualMoreSheetItems('ADMIN', 'admin').map((i) => i.tab);
      expect(adminMoreTabs).not.toContain('admin');
      expect(adminMoreTabs).toContain('errors');
    });
  });

  describe('isGeneralMobileMoreTabActive', () => {
    it('highlights More button for secondary and cockpit routes while excluding primary four', () => {
      expect(isGeneralMobileMoreTabActive('home', 'SUPPORTER')).toBe(false);
      expect(isGeneralMobileMoreTabActive('jasmine', 'SUPPORTER')).toBe(false);
      expect(isGeneralMobileMoreTabActive('contentSupporter', 'SUPPORTER')).toBe(true);
      expect(isGeneralMobileMoreTabActive('contentSupporterRegister', 'SUPPORTER')).toBe(true);
      expect(isGeneralMobileMoreTabActive('celebrityCovenant', 'SUPPORTER')).toBe(true);
      expect(isGeneralMobileMoreTabActive('impact', 'SUPPORTER')).toBe(true);
      expect(isGeneralMobileMoreTabActive('admin', 'SUPPORTER')).toBe(false);
      expect(isGeneralMobileMoreTabActive('admin', 'ADMIN')).toBe(true);
    });
  });

  describe('dispatchBottomNavTabChange', () => {
    it('blocks restricted navigation for unauthorized roles and allows authorized navigation with context', () => {
      const onNavigate = vi.fn();
      expect(dispatchBottomNavTabChange('admin', 'SUPPORTER', onNavigate)).toBe(false);
      expect(onNavigate).not.toHaveBeenCalled();

      expect(
        dispatchBottomNavTabChange('admin', 'ADMIN', onNavigate, { targetAdminTab: 'REPORTS' })
      ).toBe(true);
      expect(onNavigate).toHaveBeenCalledWith('admin', { targetAdminTab: 'REPORTS' });
    });
  });

  describe('getVisibleFooterSectorLinks & dispatchFooterTabNavigation (CMD-2026-1121-FOOTER-SECTORS-CONSOLIDATION-216)', () => {
    it('enforces role visibility in footer quick links for SUPPORTER, AUDITOR, and ADMIN', () => {
      const supporterTabs = getVisibleFooterSectorLinks('SUPPORTER').map((i) => i.tab);
      expect(supporterTabs).toEqual(['core', 'jasmine', 'dalal', 'raeda', 'analytics']);

      const auditorTabs = getVisibleFooterSectorLinks('AUDITOR').map((i) => i.tab);
      expect(auditorTabs).toEqual(['core', 'jasmine', 'dalal', 'raeda', 'analytics', 'errors']);

      const adminItems = getVisibleFooterSectorLinks('ADMIN');
      expect(adminItems.map((i) => i.tab)).toEqual([
        'core',
        'jasmine',
        'dalal',
        'raeda',
        'analytics',
        'errors',
        'admin',
      ]);
      adminItems.forEach((item) => {
        expect(item.icon).toBeDefined();
        expect(item.labelKey).toBeTruthy();
      });
    });

    it('guards unauthorized footer navigation and scrolls smoothly to top on authorized navigation', () => {
      const onNavigate = vi.fn();
      const scrollSpy = vi.fn();
      const originalWindow = globalThis.window;
      vi.stubGlobal('window', {
        location: { href: 'https://noor.example/?tab=core&q=gaza' },
        history: { state: { tab: 'core' }, replaceState: vi.fn() },
        scrollTo: scrollSpy,
      });

      try {
        expect(dispatchFooterTabNavigation('admin', 'SUPPORTER', onNavigate)).toBe(false);
        expect(onNavigate).not.toHaveBeenCalled();
        expect(scrollSpy).not.toHaveBeenCalled();

        expect(dispatchFooterTabNavigation('analytics', 'SUPPORTER', onNavigate)).toBe(true);
        expect(onNavigate).toHaveBeenCalledWith('analytics', undefined);
        expect(scrollSpy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
      } finally {
        vi.stubGlobal('window', originalWindow);
      }
    });
  });
});
