import { eventBus } from '../services/eventBus';

/**
 * Sovereign Supporter & Channel Storage SSOT Synchronizer
 * [CMD-2026-1118-ARTERY-3-SSOT-SYNC-213]
 * Eliminates write races across useAppState, useSupporterProfileState,
 * useContentSupporterAccount, ContentSupporterRegistrationView, and AppSettingsModal.
 */

export const SUPPORTER_PROFILE_KEY = 'noor_supporter_profile';
export const SUPPORTED_CHANNELS_KEY = 'noor_supported_channels';
export const SUPPORTER_ACTIONS_KEY = 'noor_supporter_actions';
export const SUPPORTER_GHOST_MODE_KEY = 'noor_supporter_ghost_mode';

export function normalizeChannelId(id: string): string {
  return id.replace(/^pub-(\d)$/, 'pub-00$1');
}

export function normalizeChannelIdList(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  return Array.from(
    new Set(
      ids
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .map((item) => normalizeChannelId(item.trim()))
    )
  );
}

export function readSupporterProfileFromDisk(): Record<string, unknown> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(SUPPORTER_PROFILE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch (err) {
    console.error('[SupporterSSOT] Failed to parse supporter profile:', err);
    return {};
  }
}

export function mergeSupporterProfileOnDisk(
  patch: Record<string, unknown>,
  options: { silent?: boolean } = {}
): Record<string, unknown> {
  const existing = readSupporterProfileFromDisk();
  const merged: Record<string, unknown> = {
    ...existing,
    ...patch,
  };

  if (patch.sponsoredPublisherIds !== undefined) {
    merged.sponsoredPublisherIds = normalizeChannelIdList(patch.sponsoredPublisherIds);
  } else if (existing.sponsoredPublisherIds !== undefined) {
    merged.sponsoredPublisherIds = normalizeChannelIdList(existing.sponsoredPublisherIds);
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SUPPORTER_PROFILE_KEY, JSON.stringify(merged));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write supporter profile:', err);
    }
  }

  if (!options.silent) {
    eventBus.publish('SUPPORTER_PROFILE_UPDATED', { profile: merged });
  }
  return merged;
}

export function syncSupportedChannelsStorage(channelIds: string[]): string[] {
  const normalized = normalizeChannelIdList(channelIds);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SUPPORTED_CHANNELS_KEY, JSON.stringify(normalized));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write supported channels:', err);
    }
  }
  mergeSupporterProfileOnDisk({ sponsoredPublisherIds: normalized }, { silent: true });
  return normalized;
}

export function clearSupporterCacheStorage(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SUPPORTED_CHANNELS_KEY, '[]');
      window.localStorage.setItem(SUPPORTER_ACTIONS_KEY, '[]');
    } catch (err) {
      console.error('[SupporterSSOT] Failed to clear supporter cache:', err);
    }
  }
  mergeSupporterProfileOnDisk({ sponsoredPublisherIds: [] });
  eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: [] });
  eventBus.publish('SUPPORTER_CACHE_CLEARED', { timestamp: Date.now() });
}

export function readGhostModeStorage(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(SUPPORTER_GHOST_MODE_KEY) === 'true';
  } catch (err) {
    console.error('[SupporterSSOT] Failed to read ghost mode:', err);
    return false;
  }
}

export function writeGhostModeStorage(enabled: boolean): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SUPPORTER_GHOST_MODE_KEY, String(enabled));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write ghost mode:', err);
    }
  }
  eventBus.publish('GHOST_MODE_UPDATED', { isGhostMode: enabled });
}
