// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { activateOwnerDevSectorAccess } from '../publisherDevProfiles';
import { eventBus } from '../eventBus';
import { governanceAuthService } from '../governanceAuthService';
import {
  isContentSupporterAccountOpened,
  readContentSupporterProfileFromDisk,
  readSupporterProfileFromDisk,
} from '../../lib/supporterStorageSync';

describe('activateOwnerDevSectorAccess — Fail-Closed Owner Dev Gate Service', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('activates ADOPTER sector only after receiving a valid server scoped token', async () => {
    const ensureSpy = vi
      .spyOn(governanceAuthService, 'ensureScopedSession')
      .mockResolvedValueOnce('SOV-HMAC-v1.sp-owner-dev');
    const events: unknown[] = [];
    const unsub = eventBus.subscribe('OWNER_DEV_NAVIGATE', (evt) => events.push(evt.payload));

    const result = await activateOwnerDevSectorAccess('ADOPTER', { isAr: true });
    unsub();

    expect(ensureSpy).toHaveBeenCalledWith('CELEBRITY', 'sp-owner-dev');
    expect(result).toEqual({ targetTab: 'supporter', targetRole: 'CELEBRITY' });
    expect(window.sessionStorage.getItem('noor_supporter_logged_in')).toBe('true');
    const profile = readSupporterProfileFromDisk();
    expect(profile.role).toBe('CELEBRITY');
    expect(profile.isGuest).toBe(false);
    expect(events).toContainEqual({
      targetTab: 'supporter',
      targetRole: 'CELEBRITY',
      context: { fromOwnerDev: true, targetSubTab: 'overview' },
    });
  });

  it('fails closed when server rejects dev sandbox session (DEV_SANDBOX_DISABLED)', async () => {
    vi.spyOn(governanceAuthService, 'ensureScopedSession').mockResolvedValueOnce(null);
    const events: unknown[] = [];
    const unsub = eventBus.subscribe('OWNER_DEV_NAVIGATE', (evt) => events.push(evt.payload));

    await expect(activateOwnerDevSectorAccess('ADOPTER', { isAr: true })).rejects.toThrow(
      'DEV_SANDBOX_DISABLED'
    );
    unsub();

    expect(window.sessionStorage.getItem('noor_supporter_logged_in')).toBeNull();
    expect(events).toHaveLength(0);
  });

  it('activates CONTENT_SUPPORTER sector after receiving server token', async () => {
    const ensureSpy = vi
      .spyOn(governanceAuthService, 'ensureScopedSession')
      .mockResolvedValueOnce('SOV-HMAC-v1.cs-owner-dev');
    const events: unknown[] = [];
    const unsub = eventBus.subscribe('OWNER_DEV_NAVIGATE', (evt) => events.push(evt.payload));

    const result = await activateOwnerDevSectorAccess('CONTENT_SUPPORTER', { isAr: true });
    unsub();

    expect(ensureSpy).toHaveBeenCalledWith('CONTENT_SUPPORTER', 'cs-owner-dev');
    expect(result).toEqual({ targetTab: 'contentSupporter', targetRole: 'CONTENT_SUPPORTER' });
    const profile = readContentSupporterProfileFromDisk();
    expect(isContentSupporterAccountOpened(profile)).toBe(true);
    expect(events).toContainEqual({
      targetTab: 'contentSupporter',
      targetRole: 'CONTENT_SUPPORTER',
      context: { fromOwnerDev: true },
    });
  });

  it('activates PUBLISHER sector after receiving server token and publishes OWNER_DEV_NAVIGATE', async () => {
    const ensureSpy = vi
      .spyOn(governanceAuthService, 'ensureScopedSession')
      .mockResolvedValueOnce('SOV-HMAC-v1.pub-owner-dev');
    const events: unknown[] = [];
    const unsub = eventBus.subscribe('OWNER_DEV_NAVIGATE', (evt) => events.push(evt.payload));

    const result = await activateOwnerDevSectorAccess('PUBLISHER', {
      isAr: true,
      publisherId: 'pub-owner-dev-1',
    });
    unsub();

    expect(ensureSpy).toHaveBeenCalledWith('PUBLISHER', 'pub-owner-dev-1');
    expect(result).toEqual({ targetTab: 'publisher', targetRole: 'PUBLISHER' });
    expect(events).toContainEqual({
      targetTab: 'publisher',
      targetRole: 'PUBLISHER',
      context: { fromOwnerDev: true },
    });
  });

  it('routes ADMIN sector cleanly to AdminGatekeeper without PIN/OTP bypass or fake local auth', async () => {
    const mfaSpy = vi.spyOn(governanceAuthService, 'requestMfaChallenge');
    const recordSpy = vi.spyOn(governanceAuthService, 'recordGovernanceSession');

    const events: unknown[] = [];
    const unsub = eventBus.subscribe('OWNER_DEV_NAVIGATE', (evt) => events.push(evt.payload));

    const result = await activateOwnerDevSectorAccess('ADMIN', { isAr: true });
    unsub();

    expect(result).toEqual({ targetTab: 'admin', targetRole: 'ADMIN' });
    expect(mfaSpy).not.toHaveBeenCalled();
    expect(recordSpy).not.toHaveBeenCalled();
    expect(window.localStorage.getItem('noor_admin_logged_in')).toBeNull();
    expect(governanceAuthService.isAuthorizedSession('ADMIN')).toBe(false);
    expect(governanceAuthService.getAuthToken('ADMIN')).toBeNull();
    expect(events).toContainEqual({
      targetTab: 'admin',
      targetRole: 'ADMIN',
      context: { fromOwnerDev: true },
    });
  });
});
