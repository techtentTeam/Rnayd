import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  canAccessDevSandbox,
  canSimulateTargetRole,
  getDefaultSettingsTab,
  getProfileEditTargetForRole,
  getVisibleSettingsTabs,
  PUB_ACTIVE_CHANNEL_KEY,
  PUB_LOGGED_IN_KEY,
  readDataSaverStorage,
  readNotificationSoundStorage,
  readScopedSettings,
  readSupporterNotifyMinStorage,
  resolveLivePublisherSummary,
  resolveSettingsPersona,
  resolveSettingsStorageScope,
  SETTINGS_SCOPED_PREFIX,
  writeDataSaverStorage,
  writeNotificationSoundStorage,
  writeScopedSettingsPatch,
  writeSupporterNotifyMinStorage,
} from '../appSettingsConfig';
import { getAppSettingsLabels } from '../appSettingsLabels';
import { LANGUAGE_OPTIONS, rawTranslations, SUPPORTED_LANGUAGES } from '../i18n';
import { VALID_USER_ROLES } from '../roleGuard';
import { governanceAuthService } from '../../services/governanceAuthService';
import { initialPublishers } from '../../data/initialData';
import {
  clearContentSupporterChannelsStorage,
  CONTENT_SUPPORTER_PROFILE_KEY,
  CS_CHANNELS_PREFIX,
  hasActiveSponsorSession,
  SUPPORTED_CHANNELS_KEY,
  SUPPORTER_ACTIONS_KEY,
  SUPPORTER_PROFILE_KEY,
} from '../supporterStorageSync';

describe('appSettingsConfig & Forensic Persona/Account Isolation (CMD-2026-1218-SETTINGS-FORENSIC-ISOLATION-257)', () => {
  let store: Record<string, string>;
  let sessionStore: Record<string, string>;

  beforeEach(() => {
    store = {};
    sessionStore = {};

    const localMock = {
      get length() {
        return Object.keys(store).length;
      },
      key: (i: number) => Object.keys(store)[i] ?? null,
      getItem: (k: string) => (k in store ? store[k] : null),
      setItem: (k: string, v: string) => {
        store[k] = String(v);
      },
      removeItem: (k: string) => {
        delete store[k];
      },
    };
    const sessionMock = {
      get length() {
        return Object.keys(sessionStore).length;
      },
      key: (i: number) => Object.keys(sessionStore)[i] ?? null,
      getItem: (k: string) => (k in sessionStore ? sessionStore[k] : null),
      setItem: (k: string, v: string) => {
        sessionStore[k] = String(v);
      },
      removeItem: (k: string) => {
        delete sessionStore[k];
      },
    };

    vi.stubGlobal('window', {
      localStorage: localMock,
      sessionStorage: sessionMock,
    });
    vi.stubGlobal('sessionStorage', sessionMock);
    vi.stubGlobal('localStorage', localMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('enforces fail-closed VISITOR boundary and isolates Visitor, Content Supporter, Publisher, Sponsor, Auditor, and Admin wings', () => {
    // Unauthenticated roles ALWAYS resolve strictly to VISITOR -> ONLY ['GENERAL']
    expect(resolveSettingsPersona('SUPPORTER', { hasSponsorSession: false })).toBe('VISITOR');
    expect(resolveSettingsPersona('CELEBRITY', { hasSponsorSession: false })).toBe('VISITOR');
    expect(resolveSettingsPersona('CONTENT_SUPPORTER', { hasContentSupporterAccount: false })).toBe('VISITOR');
    expect(resolveSettingsPersona('PUBLISHER', { hasPublisherSession: false })).toBe('VISITOR');
    expect(resolveSettingsPersona('AUDITOR', { hasAuditorSession: false })).toBe('VISITOR');
    expect(resolveSettingsPersona('ADMIN', { hasAdminSession: false })).toBe('VISITOR');

    expect(getVisibleSettingsTabs('SUPPORTER', { hasSponsorSession: false })).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('CELEBRITY', { hasSponsorSession: false })).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('CONTENT_SUPPORTER', { hasContentSupporterAccount: false })).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('PUBLISHER', { hasPublisherSession: false })).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('AUDITOR', { hasAuditorSession: false })).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('ADMIN', { hasAdminSession: false })).toEqual(['GENERAL']);
    expect(getDefaultSettingsTab('SUPPORTER', { hasSponsorSession: false })).toBe('GENERAL');

    // Active Sponsor or Celebrity sees GENERAL + SPONSOR
    expect(resolveSettingsPersona('SUPPORTER', { hasSponsorSession: true })).toBe('SPONSOR');
    expect(getVisibleSettingsTabs('SUPPORTER', { hasSponsorSession: true })).toEqual(['GENERAL', 'SPONSOR']);
    expect(getVisibleSettingsTabs('CELEBRITY', { hasSponsorSession: true })).toEqual(['GENERAL', 'SPONSOR']);
    expect(getDefaultSettingsTab('SUPPORTER', { hasSponsorSession: true })).toBe('SPONSOR');

    // Opened Content Supporter gets its own isolated tab (never SPONSOR)
    expect(getVisibleSettingsTabs('CONTENT_SUPPORTER', { hasContentSupporterAccount: true })).toEqual([
      'GENERAL',
      'CONTENT_SUPPORTER',
    ]);
    expect(getDefaultSettingsTab('CONTENT_SUPPORTER', { hasContentSupporterAccount: true })).toBe(
      'CONTENT_SUPPORTER'
    );

    // Verified Publisher gets GENERAL + PUBLISHER
    expect(getVisibleSettingsTabs('PUBLISHER', { hasPublisherSession: true })).toEqual([
      'GENERAL',
      'PUBLISHER',
    ]);
    expect(getDefaultSettingsTab('PUBLISHER', { hasPublisherSession: true })).toBe('PUBLISHER');

    // Spoofed local role without governance session cannot unlock DEV sandbox or Admin/Auditor tabs
    expect(canAccessDevSandbox('ADMIN')).toBe(false);
    expect(canAccessDevSandbox('AUDITOR')).toBe(false);
    expect(getVisibleSettingsTabs('AUDITOR')).toEqual(['GENERAL']);
    expect(getVisibleSettingsTabs('ADMIN')).toEqual(['GENERAL']);

    // Verified ADMIN vs AUDITOR have separate dedicated tabs
    expect(getVisibleSettingsTabs('AUDITOR', { hasAuditorSession: true })).toEqual(['GENERAL', 'AUDITOR']);
    expect(getDefaultSettingsTab('AUDITOR', { hasAuditorSession: true })).toBe('AUDITOR');
    expect(getVisibleSettingsTabs('ADMIN', { hasAdminSession: true })).toEqual(['GENERAL', 'ADMIN']);
    expect(getDefaultSettingsTab('ADMIN', { hasAdminSession: true })).toBe('ADMIN');
  });

  it('prevents AUDITOR from escalating to ADMIN in DEV Sandbox while permitting verified ADMIN', () => {
    governanceAuthService.recordGovernanceSession('AUDITOR');
    expect(canAccessDevSandbox('AUDITOR')).toBe(true);
    expect(getVisibleSettingsTabs('AUDITOR')).toEqual(['GENERAL', 'AUDITOR', 'DEV']);
    expect(canSimulateTargetRole('AUDITOR', 'SUPPORTER')).toBe(true);
    expect(canSimulateTargetRole('AUDITOR', 'ADMIN')).toBe(false);

    governanceAuthService.recordGovernanceSession('ADMIN');
    expect(canAccessDevSandbox('ADMIN')).toBe(true);
    expect(getVisibleSettingsTabs('ADMIN')).toEqual(['GENERAL', 'ADMIN', 'DEV']);
    expect(canSimulateTargetRole('ADMIN', 'AUDITOR')).toBe(true);
    expect(canSimulateTargetRole('ADMIN', 'ADMIN')).toBe(true);
  });

  it('isolates scoped preferences cleanly across visitor and individual accounts without cross-leakage', () => {
    const visitorScope = resolveSettingsStorageScope('VISITOR');
    const sponsorScope = resolveSettingsStorageScope('SPONSOR', { sponsorAccountId: 'sp-99' });
    const csScopeA = resolveSettingsStorageScope('CONTENT_SUPPORTER', { contentSupporterAccountId: 'cs-1' });
    const csScopeB = resolveSettingsStorageScope('CONTENT_SUPPORTER', { contentSupporterAccountId: 'cs-2' });

    expect(visitorScope).toBe('visitor');
    expect(sponsorScope).toBe('sponsor:sp-99');
    expect(csScopeA).toBe('cs:cs-1');
    expect(csScopeB).toBe('cs:cs-2');

    writeDataSaverStorage(true, visitorScope);
    writeNotificationSoundStorage(false, visitorScope);
    writeScopedSettingsPatch(visitorScope, { lang: 'en', isDarkMode: true, isReadingMode: true });

    writeSupporterNotifyMinStorage(false, csScopeA);
    writeScopedSettingsPatch(sponsorScope, { lang: 'fr', isDarkMode: false });

    expect(readDataSaverStorage(visitorScope)).toBe(true);
    expect(readDataSaverStorage(sponsorScope)).toBe(false);
    expect(readNotificationSoundStorage(visitorScope)).toBe(false);
    expect(readNotificationSoundStorage(sponsorScope)).toBe(true);
    expect(readSupporterNotifyMinStorage(csScopeA)).toBe(false);
    expect(readSupporterNotifyMinStorage(csScopeB)).toBe(true);
    expect(readScopedSettings(visitorScope).lang).toBe('en');
    expect(readScopedSettings(sponsorScope).lang).toBe('fr');
    expect(localStorage.getItem(`${SETTINGS_SCOPED_PREFIX}${visitorScope}`)).toBeTruthy();
  });

  it('rejects mock sp-001 and bare stubs in hasActiveSponsorSession', () => {
    expect(hasActiveSponsorSession()).toBe(false);

    localStorage.setItem(
      SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'sp-001',
        name: 'د. سلمان الكواري',
        email: 'salman.alkuwari@sovereign-humanitarian.org',
        isGuest: false,
        role: 'CELEBRITY',
      })
    );
    expect(hasActiveSponsorSession()).toBe(false);

    localStorage.setItem(
      SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'sp-77',
        name: 'كفيل معتمد',
        email: 'patron@noor-alamani.org',
        isGuest: false,
        role: 'SUPPORTER',
      })
    );
    expect(hasActiveSponsorSession()).toBe(true);
  });

  it('resolves live publisher status honestly without hardcoded fallback', () => {
    expect(resolveLivePublisherSummary(initialPublishers)).toEqual({ hasSession: false });

    const sample = initialPublishers[0];
    sessionStorage.setItem(PUB_LOGGED_IN_KEY, 'true');
    sessionStorage.setItem(PUB_ACTIVE_CHANNEL_KEY, JSON.stringify(sample.id));
    expect(resolveLivePublisherSummary(initialPublishers)).toEqual({ hasSession: false });

    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub');
    const summary = resolveLivePublisherSummary(initialPublishers);
    expect(summary.hasSession).toBe(true);
    expect(summary.channelName).toBe(sample.name);
    expect(summary.verificationLevel).toBe(sample.verificationLevel);
    expect(typeof summary.fairScore).toBe('number');
  });

  it('provides non-empty persona labels, battery badge without 0KB deception, and settings copy across all 15 locales', () => {
    SUPPORTED_LANGUAGES.forEach((lang) => {
      expect(rawTranslations[lang].headerSettings?.trim().length).toBeGreaterThan(0);
      const labels = getAppSettingsLabels(lang);
      expect(labels.modalTitle.trim().length).toBeGreaterThan(0);
      expect(labels.tabGeneral.trim().length).toBeGreaterThan(0);
      expect(labels.tabContentSupporter.trim().length).toBeGreaterThan(0);
      expect(labels.tabSponsor.trim().length).toBeGreaterThan(0);
      expect(labels.tabAdmin.trim().length).toBeGreaterThan(0);
      expect(labels.dataSaverBatteryBadge.trim().length).toBeGreaterThan(0);
      expect(labels.dataSaverBatteryBadge).not.toContain('0KB');
      expect(labels.pwaAccountRequiredNotice.trim().length).toBeGreaterThan(0);
      expect(labels.personaLabels.VISITOR.trim().length).toBeGreaterThan(0);
      expect(labels.personaLabels.SPONSOR.trim().length).toBeGreaterThan(0);
      expect(labels.personaLabels.ADMIN.trim().length).toBeGreaterThan(0);
    });
  });

  it('gates Edit My Profile strictly to roles with an active account, session, and publisher channel', () => {
    expect(getProfileEditTargetForRole('SUPPORTER', { hasSponsorSession: false }).supported).toBe(false);
    expect(
      getProfileEditTargetForRole('CONTENT_SUPPORTER', { hasContentSupporterAccount: false }).supported
    ).toBe(false);
    expect(getProfileEditTargetForRole('PUBLISHER', { hasPublisherSession: false }).supported).toBe(false);
    expect(
      getProfileEditTargetForRole('PUBLISHER', { hasPublisherSession: true, hasPublisherChannel: false }).supported
    ).toBe(false);
    expect(getProfileEditTargetForRole('CELEBRITY', { hasSponsorSession: false }).supported).toBe(false);
    expect(getProfileEditTargetForRole('ADMIN', { hasAdminSession: true }).supported).toBe(false);
    expect(getProfileEditTargetForRole('AUDITOR', { hasAuditorSession: true }).supported).toBe(false);

    expect(getProfileEditTargetForRole('SUPPORTER', { hasSponsorSession: true })).toEqual({
      supported: true,
      targetTab: 'supporter',
      navigationContext: { targetSubTab: 'my_media', source: 'settings_edit_profile' },
    });
    expect(
      getProfileEditTargetForRole('CONTENT_SUPPORTER', { hasContentSupporterAccount: true })
    ).toEqual({
      supported: true,
      targetTab: 'contentSupporter',
      navigationContext: { openQuickEdit: true, source: 'settings_edit_profile' },
    });
    expect(
      getProfileEditTargetForRole('PUBLISHER', { hasPublisherSession: true, hasPublisherChannel: true })
    ).toEqual({
      supported: true,
      targetTab: 'publisher',
      navigationContext: { source: 'settings_edit_profile' },
    });
  });

  it('scopes clearContentSupporterChannelsStorage strictly without wiping Sponsor keys or global SUPPORTER_ACTIONS_KEY', () => {
    localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({ id: 'cs-101', email: 'cs@noor.org', isGuest: false, role: 'CONTENT_SUPPORTER' })
    );
    localStorage.setItem(`${CS_CHANNELS_PREFIX}cs-101`, JSON.stringify(['pub-001']));
    localStorage.setItem(
      SUPPORTER_PROFILE_KEY,
      JSON.stringify({ id: 'sp-99', email: 'sponsor@noor.org', isGuest: false, role: 'SUPPORTER' })
    );
    localStorage.setItem(SUPPORTED_CHANNELS_KEY, JSON.stringify(['pub-002']));
    localStorage.setItem(SUPPORTER_ACTIONS_KEY, JSON.stringify([{ id: 'act-1' }]));

    clearContentSupporterChannelsStorage();

    expect(localStorage.getItem(`${CS_CHANNELS_PREFIX}cs-101`)).toBe('[]');
    expect(localStorage.getItem(SUPPORTER_PROFILE_KEY)).toBeTruthy();
    expect(localStorage.getItem(SUPPORTED_CHANNELS_KEY)).toBe(JSON.stringify(['pub-002']));
    expect(localStorage.getItem(SUPPORTER_ACTIONS_KEY)).toBe(JSON.stringify([{ id: 'act-1' }]));
  });

  it('maintains SSOT LANGUAGE_OPTIONS matching SUPPORTED_LANGUAGES exact order with 15 unique codes', () => {
    expect(LANGUAGE_OPTIONS.map((o) => o.code)).toEqual([...SUPPORTED_LANGUAGES]);
    expect(new Set(LANGUAGE_OPTIONS.map((o) => o.code)).size).toBe(15);
    expect(LANGUAGE_OPTIONS.every((o) => o.fullLabel.includes(`(${o.shortCode})`))).toBe(true);
  });

  it('stashes and restores verified DEV Sandbox origin without allowing unverified or escalated restore', () => {
    expect(governanceAuthService.stashSandboxOrigin('AUDITOR')).toBe(false);
    expect(governanceAuthService.getSandboxOriginRole()).toBeNull();

    governanceAuthService.recordGovernanceSession('ADMIN');
    expect(governanceAuthService.stashSandboxOrigin('ADMIN')).toBe(true);
    expect(governanceAuthService.getSandboxOriginRole()).toBe('ADMIN');

    governanceAuthService.clearGovernanceSession({ preserveSandboxOrigin: true });
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(false);
    expect(governanceAuthService.restoreSandboxOrigin()).toBe('ADMIN');
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(true);
    expect(governanceAuthService.getSandboxOriginRole()).toBeNull();

    governanceAuthService.recordGovernanceSession('AUDITOR');
    const auditorSandbox = VALID_USER_ROLES.filter(
      (target) => canSimulateTargetRole('AUDITOR', target) || target === 'AUDITOR'
    );
    expect(auditorSandbox).not.toContain('ADMIN');
    expect(auditorSandbox).toContain('SUPPORTER');
  });
});
