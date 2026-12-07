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
  readSupporterNotifyMinStorage,
  resolveLivePublisherSummary,
  writeDataSaverStorage,
  writeNotificationSoundStorage,
  writeSupporterNotifyMinStorage,
} from '../appSettingsConfig';
import { getAppSettingsLabels } from '../appSettingsLabels';
import { LANGUAGE_OPTIONS, rawTranslations, SUPPORTED_LANGUAGES } from '../i18n';
import { VALID_USER_ROLES } from '../roleGuard';
import { governanceAuthService } from '../../services/governanceAuthService';
import { initialPublishers } from '../../data/initialData';

describe('appSettingsConfig & Hybrid Header Settings (CMD-2026-1121-HEADER-SETTINGS-HYBRID-217)', () => {
  beforeEach(() => {
    const store: Record<string, string> = {};
    const sessionStore: Record<string, string> = {};

    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => (k in store ? store[k] : null),
        setItem: (k: string, v: string) => {
          store[k] = String(v);
        },
        removeItem: (k: string) => {
          delete store[k];
        },
      },
      sessionStorage: {
        getItem: (k: string) => (k in sessionStore ? sessionStore[k] : null),
        setItem: (k: string, v: string) => {
          sessionStore[k] = String(v);
        },
        removeItem: (k: string) => {
          delete sessionStore[k];
        },
      },
    });
    vi.stubGlobal('sessionStorage', (globalThis.window as unknown as { sessionStorage: Storage }).sessionStorage);
    vi.stubGlobal('localStorage', (globalThis.window as unknown as { localStorage: Storage }).localStorage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('enforces Hybrid Core + Isolated Role Wings and blocks DEV Sandbox without verified session', () => {
    expect(getVisibleSettingsTabs('SUPPORTER')).toEqual(['GENERAL', 'SUPPORTER']);
    expect(getVisibleSettingsTabs('CONTENT_SUPPORTER')).toEqual(['GENERAL', 'SUPPORTER']);
    expect(getVisibleSettingsTabs('PUBLISHER')).toEqual(['GENERAL', 'PUBLISHER']);
    expect(getVisibleSettingsTabs('CELEBRITY')).toEqual(['GENERAL', 'SPONSOR']);

    // Spoofed local role without governance session cannot unlock DEV sandbox
    expect(canAccessDevSandbox('ADMIN')).toBe(false);
    expect(canAccessDevSandbox('AUDITOR')).toBe(false);
    expect(getVisibleSettingsTabs('AUDITOR')).toEqual(['GENERAL', 'AUDITOR']);
    expect(getVisibleSettingsTabs('ADMIN')).toEqual(['GENERAL', 'AUDITOR']);
    expect(getDefaultSettingsTab('AUDITOR')).toBe('AUDITOR');
  });

  it('prevents AUDITOR from escalating to ADMIN in DEV Sandbox while permitting verified ADMIN', () => {
    governanceAuthService.recordGovernanceSession('AUDITOR');
    expect(canAccessDevSandbox('AUDITOR')).toBe(true);
    expect(getVisibleSettingsTabs('AUDITOR')).toEqual(['GENERAL', 'AUDITOR', 'DEV']);
    expect(canSimulateTargetRole('AUDITOR', 'SUPPORTER')).toBe(true);
    expect(canSimulateTargetRole('AUDITOR', 'ADMIN')).toBe(false);

    governanceAuthService.recordGovernanceSession('ADMIN');
    expect(canAccessDevSandbox('ADMIN')).toBe(true);
    expect(canSimulateTargetRole('ADMIN', 'AUDITOR')).toBe(true);
    expect(canSimulateTargetRole('ADMIN', 'ADMIN')).toBe(true);
  });

  it('persists Data Saver, Supporter Milestone Notify, and Notification Sound preferences reliably', () => {
    expect(readDataSaverStorage()).toBe(false);
    writeDataSaverStorage(true);
    expect(readDataSaverStorage()).toBe(true);

    expect(readSupporterNotifyMinStorage()).toBe(true);
    writeSupporterNotifyMinStorage(false);
    expect(readSupporterNotifyMinStorage()).toBe(false);

    expect(readNotificationSoundStorage()).toBe(true);
    writeNotificationSoundStorage(false);
    expect(readNotificationSoundStorage()).toBe(false);
  });

  it('resolves live publisher status honestly without hardcoded 94.5% fallback', () => {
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

  it('provides non-empty headerSettings and AppSettingsLabels across all 15 platform locales', () => {
    SUPPORTED_LANGUAGES.forEach((lang) => {
      expect(rawTranslations[lang].headerSettings?.trim().length).toBeGreaterThan(0);
      const labels = getAppSettingsLabels(lang);
      expect(labels.modalTitle.trim().length).toBeGreaterThan(0);
      expect(labels.tabGeneral.trim().length).toBeGreaterThan(0);
      expect(labels.pwaTitle.trim().length).toBeGreaterThan(0);
      expect(labels.editProfileTitle.trim().length).toBeGreaterThan(0);
      expect(labels.editProfileBtn.trim().length).toBeGreaterThan(0);
      expect(labels.saveCloseBtn.trim().length).toBeGreaterThan(0);
    });
  });

  it('resolves role-aware Edit My Profile navigation targets accurately', () => {
    expect(getProfileEditTargetForRole('SUPPORTER')).toEqual({
      supported: true,
      targetTab: 'supporter',
      navigationContext: { targetSubTab: 'my_media', source: 'settings_edit_profile' },
    });
    expect(getProfileEditTargetForRole('CELEBRITY')).toEqual({
      supported: true,
      targetTab: 'supporter',
      navigationContext: { targetSubTab: 'my_media', source: 'settings_edit_profile' },
    });
    expect(getProfileEditTargetForRole('CONTENT_SUPPORTER')).toEqual({
      supported: true,
      targetTab: 'contentSupporter',
      navigationContext: { openQuickEdit: true, source: 'settings_edit_profile' },
    });
    expect(getProfileEditTargetForRole('PUBLISHER')).toEqual({
      supported: true,
      targetTab: 'publisher',
      navigationContext: { source: 'settings_edit_profile' },
    });
    expect(getProfileEditTargetForRole('ADMIN').supported).toBe(false);
    expect(getProfileEditTargetForRole('AUDITOR').supported).toBe(false);
  });

  it('maintains SSOT LANGUAGE_OPTIONS matching SUPPORTED_LANGUAGES exact order with 15 unique codes', () => {
    expect(LANGUAGE_OPTIONS.map((o) => o.code)).toEqual([...SUPPORTED_LANGUAGES]);
    expect(new Set(LANGUAGE_OPTIONS.map((o) => o.code)).size).toBe(15);
    expect(LANGUAGE_OPTIONS.every((o) => o.fullLabel.includes(`(${o.shortCode})`))).toBe(true);
  });

  it('stashes and restores verified DEV Sandbox origin without allowing unverified or escalated restore', () => {
    // Unverified role cannot stash sandbox origin
    expect(governanceAuthService.stashSandboxOrigin('AUDITOR')).toBe(false);
    expect(governanceAuthService.getSandboxOriginRole()).toBeNull();

    // Verified ADMIN can stash, simulate non-admin, and restore ADMIN session
    governanceAuthService.recordGovernanceSession('ADMIN');
    expect(governanceAuthService.stashSandboxOrigin('ADMIN')).toBe(true);
    expect(governanceAuthService.getSandboxOriginRole()).toBe('ADMIN');

    governanceAuthService.clearGovernanceSession({ preserveSandboxOrigin: true });
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(false);
    expect(governanceAuthService.restoreSandboxOrigin()).toBe('ADMIN');
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(true);
    expect(governanceAuthService.getSandboxOriginRole()).toBeNull();

    // AUDITOR filtered sandbox roles strictly exclude ADMIN
    governanceAuthService.recordGovernanceSession('AUDITOR');
    const auditorSandbox = VALID_USER_ROLES.filter(
      (target) => canSimulateTargetRole('AUDITOR', target) || target === 'AUDITOR'
    );
    expect(auditorSandbox).not.toContain('ADMIN');
    expect(auditorSandbox).toContain('SUPPORTER');
  });
});
