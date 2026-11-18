import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '../../services/eventBus';
import {
  normalizeChannelId,
  normalizeChannelIdList,
  mergeSupporterProfileOnDisk,
  syncSupportedChannelsStorage,
  clearSupporterCacheStorage,
  readGhostModeStorage,
  writeGhostModeStorage,
  SUPPORTER_PROFILE_KEY,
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
      expect.objectContaining({ payload: { channelIds: [] } })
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
});
