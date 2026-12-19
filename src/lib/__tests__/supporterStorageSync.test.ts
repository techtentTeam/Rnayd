import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '../../services/eventBus';
import {
  normalizeChannelId,
  normalizeChannelIdList,
  mergeSupporterProfileOnDisk,
  isContentSupporterAccountOpened,
  readContentSupporterProfileFromDisk,
  mergeContentSupporterProfileOnDisk,
  clearContentSupporterAccountOnDisk,
  readContentSupporterChannelsStorage,
  writeContentSupporterChannelsStorage,
  readContentSupporterFrozenStorage,
  writeContentSupporterFrozenStorage,
  syncSupportedChannelsStorage,
  clearSupporterCacheStorage,
  readGhostModeStorage,
  writeGhostModeStorage,
  markKnownContentSupporterAccount,
  readKnownContentSupporterAccount,
  markKnownSupporterAccount,
  readKnownSupporterAccount,
  SUPPORTER_PROFILE_KEY,
  CONTENT_SUPPORTER_PROFILE_KEY,
  CONTENT_SUPPORTER_KNOWN_ACCOUNT_KEY,
  CS_CHANNELS_PREFIX,
  CS_FROZEN_PREFIX,
  SUPPORTED_CHANNELS_KEY,
  SUPPORTER_ACTIONS_KEY,
  SUPPORTER_GHOST_MODE_KEY,
} from '../supporterStorageSync';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

describe('supporterStorageSync (CMD-2026-1118-ARTERY-3-SSOT-SYNC-213)', () => {
  beforeEach(() => {
    const storage = createMemoryStorage();
    vi.stubGlobal('window', { localStorage: storage });
  });

  it('normalizes legacy single-digit pub IDs cleanly and deduplicates lists', () => {
    expect(normalizeChannelId('pub-1')).toBe('pub-001');
    expect(normalizeChannelId('pub-002')).toBe('pub-002');
    expect(normalizeChannelIdList(['pub-1', 'pub-001', 'pub-2', ''])).toEqual([
      'pub-001',
      'pub-002',
    ]);
  });

  it('merges supporter profile fields without wiping sponsoredPublisherIds or prior attributes', () => {
    syncSupportedChannelsStorage(['pub-1', 'pub-3']);
    mergeSupporterProfileOnDisk({
      name: 'سلمان الإنساني',
      email: 'salman@noor.org',
      role: 'CONTENT_SUPPORTER',
    });

    const raw = window.localStorage.getItem(SUPPORTER_PROFILE_KEY);
    const parsed = JSON.parse(raw!);
    expect(parsed.name).toBe('سلمان الإنساني');
    expect(parsed.email).toBe('salman@noor.org');
    expect(parsed.sponsoredPublisherIds).toEqual(['pub-001', 'pub-003']);
  });

  it('clears cache deterministically with empty arrays and emits SSOT events', () => {
    syncSupportedChannelsStorage(['pub-1', 'pub-2']);
    window.localStorage.setItem(SUPPORTER_ACTIONS_KEY, JSON.stringify([{ id: 'act-1' }]));

    const cacheClearedSpy = vi.fn();
    const channelsUpdatedSpy = vi.fn();
    const unsub1 = eventBus.subscribe('SUPPORTER_CACHE_CLEARED', cacheClearedSpy);
    const unsub2 = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', channelsUpdatedSpy);

    clearSupporterCacheStorage();

    expect(window.localStorage.getItem(SUPPORTED_CHANNELS_KEY)).toBe('[]');
    expect(window.localStorage.getItem(SUPPORTER_ACTIONS_KEY)).toBe('[]');
    expect(JSON.parse(window.localStorage.getItem(SUPPORTER_PROFILE_KEY)!).sponsoredPublisherIds).toEqual([]);
    expect(cacheClearedSpy).toHaveBeenCalledTimes(1);
    expect(channelsUpdatedSpy).toHaveBeenCalledWith(
      expect.objectContaining({ payload: { channelIds: [], sectorRole: 'SPONSOR' } })
    );

    unsub1();
    unsub2();
  });

  it('reads and writes unified ghost mode storage key and publishes GHOST_MODE_UPDATED', () => {
    const ghostSpy = vi.fn();
    const unsub = eventBus.subscribe('GHOST_MODE_UPDATED', ghostSpy);

    writeGhostModeStorage(true);
    expect(window.localStorage.getItem(SUPPORTER_GHOST_MODE_KEY)).toBe('true');
    expect(readGhostModeStorage()).toBe(true);
    expect(ghostSpy).toHaveBeenCalledWith(
      expect.objectContaining({ payload: { isGhostMode: true } })
    );

    unsub();
  });

  it('persists all 11 supporter media fields without dropping details', () => {
    mergeSupporterProfileOnDisk({
      name: 'د. سلمان',
      email: 'salman@noor.org',
      titleRole: 'سفير إنساني',
      publicChannelName: 'منبر الأمل',
      platform: 'YouTube',
      contentCategory: 'صحفي ميداني',
      introVideoUrl: 'https://youtube.com/watch?v=abc123',
      videoUrl: 'https://youtube.com/watch?v=abc123',
      mainRegion: 'الشرق الأوسط',
      targetTerritory: 'قطاع غزة والقدس الشريف',
      statement: 'دعم إنساني مباشر ومحايد.',
    });

    const parsed = JSON.parse(window.localStorage.getItem(SUPPORTER_PROFILE_KEY)!);
    expect(parsed.publicChannelName).toBe('منبر الأمل');
    expect(parsed.platform).toBe('YouTube');
    expect(parsed.contentCategory).toBe('صحفي ميداني');
    expect(parsed.introVideoUrl).toBe('https://youtube.com/watch?v=abc123');
    expect(parsed.mainRegion).toBe('الشرق الأوسط');
    expect(parsed.targetTerritory).toBe('قطاع غزة والقدس الشريف');
    expect(parsed.statement).toBe('دعم إنساني مباشر ومحايد.');
  });

  it('prevents Sponsorship/Celebrity profiles from spoofing Content Supporter identity', () => {
    mergeSupporterProfileOnDisk({
      id: 'sp-001',
      name: 'د. سلمان الكواري',
      email: 'salman.alkuwari@sovereign-humanitarian.org',
      role: 'CELEBRITY',
    });

    expect(readContentSupporterProfileFromDisk()).toEqual({});

    mergeContentSupporterProfileOnDisk({
      name: 'أحمد داعم المحتوى',
      email: 'ahmad@supporter.org',
    });

    const contentProfile = readContentSupporterProfileFromDisk();
    expect(contentProfile.name).toBe('أحمد داعم المحتوى');
    expect(contentProfile.role).toBe('CONTENT_SUPPORTER');
    expect(window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY)).toContain('أحمد داعم المحتوى');

    // Sponsorship profile must remain intact on its own storage key
    const legacyProfile = JSON.parse(window.localStorage.getItem(SUPPORTER_PROFILE_KEY)!);
    expect(legacyProfile.name).toBe('د. سلمان الكواري');
    expect(legacyProfile.role).toBe('CELEBRITY');
  });

  it('distinguishes unopened/guest supporter sessions from opened registered accounts', () => {
    expect(isContentSupporterAccountOpened(null)).toBe(false);
    expect(isContentSupporterAccountOpened({ isGuest: true, email: '' })).toBe(false);
    expect(
      isContentSupporterAccountOpened({ isGuest: true, email: 'guest@noor-alamani.org' })
    ).toBe(false);
    expect(
      isContentSupporterAccountOpened({ isGuest: false, email: 'guest@noor-alamani.org' })
    ).toBe(false);
    expect(isContentSupporterAccountOpened({ isGuest: false, email: '  ' })).toBe(false);
    expect(
      isContentSupporterAccountOpened({ isGuest: false, email: 'supporter@noor-alamani.org' })
    ).toBe(true);
  });

  it('auto-purges contaminated sp-001 Sponsorship records even if tagged with CONTENT_SUPPORTER role', () => {
    const poisoned = {
      id: 'sp-001',
      name: 'داعم زائر فوري',
      email: 'guest@noor-alamani.org',
      titleRole: 'سفير إنساني وكفيل مؤسسي معتمد',
      mainRegion: 'الشرق الأوسط',
      role: 'CONTENT_SUPPORTER',
      isGuest: true,
    };
    window.localStorage.setItem(SUPPORTER_PROFILE_KEY, JSON.stringify(poisoned));
    window.localStorage.setItem(CONTENT_SUPPORTER_PROFILE_KEY, JSON.stringify(poisoned));

    expect(readContentSupporterProfileFromDisk()).toEqual({});
    expect(window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY)).toBeNull();
  });

  it('clears only Content Supporter account storage on logout without touching Sponsorship records', () => {
    mergeSupporterProfileOnDisk({
      id: 'sp-real',
      name: 'كفيل مؤسسي',
      role: 'CELEBRITY',
    });
    mergeContentSupporterProfileOnDisk({
      id: 'cs-101',
      name: 'أحمد داعم المحتوى',
      email: 'ahmad@supporter.org',
      isGuest: false,
    });

    clearContentSupporterAccountOnDisk();

    expect(readContentSupporterProfileFromDisk()).toEqual({});
    expect(window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY)).toBeNull();
    const sponsorRaw = window.localStorage.getItem(SUPPORTER_PROFILE_KEY);
    expect(JSON.parse(sponsorRaw!).role).toBe('CELEBRITY');
  });

  it('isolates scoped channel and frozen lists per subjectId and clears only active account scope', () => {
    writeContentSupporterChannelsStorage(['pub-1', 'pub-2'], 'cs-user-1');
    writeContentSupporterFrozenStorage(['pub-2'], 'cs-user-1');
    writeContentSupporterChannelsStorage(['pub-3'], 'cs-user-2');

    expect(readContentSupporterChannelsStorage('cs-user-1')).toEqual(['pub-001', 'pub-002']);
    expect(readContentSupporterFrozenStorage('cs-user-1')).toEqual(['pub-002']);
    expect(readContentSupporterChannelsStorage('cs-user-2')).toEqual(['pub-003']);
    expect(window.localStorage.getItem(`${CS_CHANNELS_PREFIX}cs-user-1`)).toBe('["pub-001","pub-002"]');
    expect(window.localStorage.getItem(`${CS_FROZEN_PREFIX}cs-user-1`)).toBe('["pub-002"]');

    clearContentSupporterAccountOnDisk('cs-user-1');
    expect(window.localStorage.getItem(`${CS_CHANNELS_PREFIX}cs-user-1`)).toBeNull();
    expect(window.localStorage.getItem(`${CS_FROZEN_PREFIX}cs-user-1`)).toBeNull();
    expect(readContentSupporterChannelsStorage('cs-user-2')).toEqual(['pub-003']);
  });

  it('tracks known accounts cleanly across logout while rejecting guest or contaminated emails', () => {
    markKnownContentSupporterAccount('guest@noor-alamani.org', 'زائر');
    expect(readKnownContentSupporterAccount()).toBeNull();

    markKnownContentSupporterAccount('salman.alkuwari@sovereign-humanitarian.org', 'سلمان');
    expect(readKnownContentSupporterAccount()).toBeNull();

    markKnownContentSupporterAccount('ahmad@noor-alamani.org', 'أحمد');
    mergeContentSupporterProfileOnDisk({
      id: 'cs-ahmad',
      name: 'أحمد',
      email: 'ahmad@noor-alamani.org',
      isGuest: false,
    });

    clearContentSupporterAccountOnDisk('cs-ahmad');

    expect(readContentSupporterProfileFromDisk()).toEqual({});
    expect(window.localStorage.getItem(CONTENT_SUPPORTER_KNOWN_ACCOUNT_KEY)).toBeTruthy();
    expect(readKnownContentSupporterAccount()).toEqual(
      expect.objectContaining({
        email: 'ahmad@noor-alamani.org',
        name: 'أحمد',
      })
    );

    markKnownSupporterAccount('sponsor@noor-alamani.org', 'كفيل');
    expect(readKnownSupporterAccount()).toEqual(
      expect.objectContaining({
        email: 'sponsor@noor-alamani.org',
        name: 'كفيل',
      })
    );
  });
});
