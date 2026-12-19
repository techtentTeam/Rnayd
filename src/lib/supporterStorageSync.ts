import { eventBus } from '../services/eventBus';

/**
 * Sovereign Supporter & Channel Storage SSOT Synchronizer
 * [CMD-2026-1118-ARTERY-3-SSOT-SYNC-213]
 * Eliminates write races across useAppState, useSupporterProfileState,
 * useContentSupporterAccount, ContentSupporterRegistrationView, and AppSettingsModal.
 */

export const SUPPORTER_PROFILE_KEY = 'noor_supporter_profile';
export const CONTENT_SUPPORTER_PROFILE_KEY = 'noor_content_supporter_profile';
export const CONTENT_SUPPORTER_KNOWN_ACCOUNT_KEY = 'noor_cs_known_account';
export const SUPPORTER_KNOWN_ACCOUNT_KEY = 'noor_supporter_known_account';
export const SUPPORTED_CHANNELS_KEY = 'noor_supported_channels';
export const FROZEN_CHANNELS_KEY = 'noor_frozen_channels';
export const CS_CHANNELS_PREFIX = 'noor_cs_channels::';
export const CS_FROZEN_PREFIX = 'noor_cs_frozen::';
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

const CONTAMINATED_SPONSOR_TITLE_MARKERS = [
  'سفير إنساني وكفيل مؤسسي',
  'Humanitarian Ambassador & Verified Sponsor',
] as const;

const CONTAMINATED_SPONSOR_FIELDS = [
  'verifiedTier',
  'covenantHash',
  'sponsorType',
  'publicChannelName',
  'supporterCategory',
] as const;

const ALLOWED_CONTENT_SUPPORTER_FIELDS = [
  'id',
  'name',
  'email',
  'titleRole',
  'mainRegion',
  'isGuest',
  'covenantAccepted',
  'role',
  'timestamp',
  'updatedAt',
] as const;

export function isContaminatedSponsorProfile(record: unknown): boolean {
  if (!record || typeof record !== 'object') return false;
  const obj = record as Record<string, unknown>;
  if (obj.id === 'sp-001') return true;
  if (
    typeof obj.email === 'string' &&
    obj.email.trim().toLowerCase() === 'salman.alkuwari@sovereign-humanitarian.org'
  ) {
    return true;
  }
  if (typeof obj.titleRole === 'string') {
    const title = obj.titleRole;
    if (CONTAMINATED_SPONSOR_TITLE_MARKERS.some((marker) => title.includes(marker))) {
      return true;
    }
  }
  return CONTAMINATED_SPONSOR_FIELDS.some((field) => obj[field] !== undefined && obj[field] !== '');
}

export function sanitizeContentSupporterProfile(record: unknown): Record<string, unknown> {
  if (!record || typeof record !== 'object') return {};
  if (isContaminatedSponsorProfile(record)) return {};
  const obj = record as Record<string, unknown>;
  if (obj.role && obj.role !== 'CONTENT_SUPPORTER') return {};
  const clean: Record<string, unknown> = {};
  for (const key of ALLOWED_CONTENT_SUPPORTER_FIELDS) {
    if (obj[key] !== undefined) {
      clean[key] = obj[key];
    }
  }
  return clean;
}

/**
 * Isolated reader for CONTENT_SUPPORTER portal so Sponsorship/Celebrity mock
 * or patron identities stored in noor_supporter_profile cannot spoof it, and
 * any previously contaminated records are self-healed on read.
 */
export function readContentSupporterProfileFromDisk(): Record<string, unknown> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const rawScoped = window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY);
    if (rawScoped) {
      const parsed = JSON.parse(rawScoped);
      if (isContaminatedSponsorProfile(parsed)) {
        window.localStorage.removeItem(CONTENT_SUPPORTER_PROFILE_KEY);
        return {};
      }
      const cleanScoped = sanitizeContentSupporterProfile(parsed);
      if (Object.keys(cleanScoped).length > 0) {
        return cleanScoped;
      }
    }
    const legacy = readSupporterProfileFromDisk();
    if (legacy.role === 'CONTENT_SUPPORTER' && !isContaminatedSponsorProfile(legacy)) {
      return sanitizeContentSupporterProfile(legacy);
    }
    return {};
  } catch (err) {
    console.error('[SupporterSSOT] Failed to parse content supporter profile:', err);
    return {};
  }
}

/**
 * SSOT Account Gate: Returns true ONLY when the supporter has actually
 * opened/logged into a real account (not a guest/unregistered visitor).
 */
export function isContentSupporterAccountOpened(
  profile?: { isGuest?: unknown; email?: unknown } | null
): boolean {
  if (!profile || typeof profile !== 'object') return false;
  if (isContaminatedSponsorProfile(profile)) return false;
  if (profile.isGuest !== false) return false;
  if (typeof profile.email !== 'string') return false;
  const email = profile.email.trim().toLowerCase();
  return Boolean(email && email !== 'guest@noor-alamani.org');
}

function isValidNonMockSupporterEmail(email: unknown): email is string {
  if (typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();
  return Boolean(
    clean &&
      clean.includes('@') &&
      clean !== 'guest@noor-alamani.org' &&
      clean !== 'salman.alkuwari@sovereign-humanitarian.org'
  );
}

function writeKnownAccountRecord(storageKey: string, email: string, name?: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  if (!isValidNonMockSupporterEmail(email)) return;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify({
        email: email.trim().toLowerCase(),
        name: typeof name === 'string' ? name.trim() : '',
        recordedAt: new Date().toISOString(),
      })
    );
  } catch (err) {
    console.error('[SupporterSSOT] Failed to persist known account marker:', err);
  }
}

function readKnownAccountRecord(storageKey: string): { email: string; name?: string } | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { email?: unknown; name?: unknown };
    if (!isValidNonMockSupporterEmail(parsed?.email)) return null;
    return {
      email: parsed.email.trim().toLowerCase(),
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim() : undefined,
    };
  } catch {
    return null;
  }
}

export function markKnownContentSupporterAccount(email: string, name?: string): void {
  writeKnownAccountRecord(CONTENT_SUPPORTER_KNOWN_ACCOUNT_KEY, email, name);
}

export function readKnownContentSupporterAccount(): { email: string; name?: string } | null {
  return readKnownAccountRecord(CONTENT_SUPPORTER_KNOWN_ACCOUNT_KEY);
}

export function markKnownSupporterAccount(email: string, name?: string): void {
  writeKnownAccountRecord(SUPPORTER_KNOWN_ACCOUNT_KEY, email, name);
}

export function readKnownSupporterAccount(): { email: string; name?: string } | null {
  return readKnownAccountRecord(SUPPORTER_KNOWN_ACCOUNT_KEY);
}

export function mergeContentSupporterProfileOnDisk(
  patch: Record<string, unknown>,
  options: { silent?: boolean } = {}
): Record<string, unknown> {
  const existing = readContentSupporterProfileFromDisk();
  const cleanPatch = sanitizeContentSupporterProfile({ ...patch, role: 'CONTENT_SUPPORTER' });
  const merged: Record<string, unknown> = {
    ...existing,
    ...cleanPatch,
    role: 'CONTENT_SUPPORTER',
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(CONTENT_SUPPORTER_PROFILE_KEY, JSON.stringify(merged));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write content supporter profile:', err);
    }
  }

  if (!options.silent) {
    eventBus.publish('SUPPORTER_PROFILE_UPDATED', {
      profile: merged,
      sectorRole: 'CONTENT_SUPPORTER',
    });
  }
  return merged;
}

function resolveCsScopeId(subjectId?: string): string | null {
  if (typeof subjectId === 'string') {
    const clean = subjectId.trim();
    if (clean && clean !== 'sup-guest') return clean;
  }
  const disk = readContentSupporterProfileFromDisk();
  if (isContentSupporterAccountOpened(disk) && typeof disk.id === 'string' && disk.id.trim()) {
    return disk.id.trim();
  }
  return null;
}

export function readContentSupporterChannelsStorage(subjectId?: string): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  const scopeId = resolveCsScopeId(subjectId);
  if (!scopeId) return [];
  try {
    const raw = window.localStorage.getItem(`${CS_CHANNELS_PREFIX}${scopeId}`);
    if (!raw) return [];
    return normalizeChannelIdList(JSON.parse(raw));
  } catch (err) {
    console.error('[SupporterSSOT] Failed to read scoped CS channels:', err);
    return [];
  }
}

export function writeContentSupporterChannelsStorage(channelIds: string[], subjectId?: string): string[] {
  const normalized = normalizeChannelIdList(channelIds);
  const scopeId = resolveCsScopeId(subjectId);
  if (scopeId && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(`${CS_CHANNELS_PREFIX}${scopeId}`, JSON.stringify(normalized));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write scoped CS channels:', err);
    }
  }
  return normalized;
}

export function readContentSupporterFrozenStorage(subjectId?: string): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  const scopeId = resolveCsScopeId(subjectId);
  if (!scopeId) return [];
  try {
    const raw = window.localStorage.getItem(`${CS_FROZEN_PREFIX}${scopeId}`);
    if (!raw) return [];
    return normalizeChannelIdList(JSON.parse(raw));
  } catch (err) {
    console.error('[SupporterSSOT] Failed to read scoped CS frozen channels:', err);
    return [];
  }
}

export function writeContentSupporterFrozenStorage(channelIds: string[], subjectId?: string): string[] {
  const normalized = normalizeChannelIdList(channelIds);
  const scopeId = resolveCsScopeId(subjectId);
  if (scopeId && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(`${CS_FROZEN_PREFIX}${scopeId}`, JSON.stringify(normalized));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write scoped CS frozen channels:', err);
    }
  }
  return normalized;
}

export function clearContentSupporterAccountOnDisk(subjectId?: string): void {
  const currentDisk = readContentSupporterProfileFromDisk();
  const targetId =
    (typeof subjectId === 'string' && subjectId.trim()) ||
    (typeof currentDisk.id === 'string' && currentDisk.id.trim()) ||
    '';
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(CONTENT_SUPPORTER_PROFILE_KEY);
      if (targetId && targetId !== 'sup-guest') {
        window.localStorage.removeItem(`${CS_CHANNELS_PREFIX}${targetId}`);
        window.localStorage.removeItem(`${CS_FROZEN_PREFIX}${targetId}`);
      }
      const legacy = readSupporterProfileFromDisk();
      if (legacy.role === 'CONTENT_SUPPORTER') {
        window.localStorage.removeItem(SUPPORTER_PROFILE_KEY);
      }
    } catch (err) {
      console.error('[SupporterSSOT] Failed to clear content supporter profile:', err);
    }
  }
  eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: [], sectorRole: 'CONTENT_SUPPORTER' });
  eventBus.publish('SUPPORTER_PROFILE_UPDATED', {
    profile: {
      id: 'sup-guest',
      name: '',
      titleRole: '',
      email: '',
      role: 'CONTENT_SUPPORTER',
      isGuest: true,
    },
    sectorRole: 'CONTENT_SUPPORTER',
  });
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

export function readFrozenChannelsStorage(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(FROZEN_CHANNELS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return normalizeChannelIdList(parsed);
  } catch (err) {
    console.error('[SupporterSSOT] Failed to read frozen channels:', err);
    return [];
  }
}

export function writeFrozenChannelsStorage(channelIds: string[]): string[] {
  const normalized = normalizeChannelIdList(channelIds);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(FROZEN_CHANNELS_KEY, JSON.stringify(normalized));
    } catch (err) {
      console.error('[SupporterSSOT] Failed to write frozen channels:', err);
    }
  }
  return normalized;
}

export function clearContentSupporterChannelsStorage(subjectId?: string): void {
  const scopeId = resolveCsScopeId(subjectId);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      if (scopeId) {
        window.localStorage.setItem(`${CS_CHANNELS_PREFIX}${scopeId}`, '[]');
        window.localStorage.setItem(`${CS_FROZEN_PREFIX}${scopeId}`, '[]');
      }
    } catch (err) {
      console.error('[SupporterSSOT] Failed to clear scoped CS channels cache:', err);
    }
  }
  eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: [], sectorRole: 'CONTENT_SUPPORTER' });
  eventBus.publish('SUPPORTER_CACHE_CLEARED', { timestamp: Date.now(), sectorRole: 'CONTENT_SUPPORTER' });
}

export function hasActiveSponsorSession(): boolean {
  if (typeof window === 'undefined') return false;
  const profile = readSupporterProfileFromDisk();
  if (profile.role === 'CONTENT_SUPPORTER' || isContaminatedSponsorProfile(profile)) {
    return false;
  }
  try {
    if (window.sessionStorage?.getItem('noor_supporter_logged_in') === 'true') {
      return true;
    }
  } catch {
    // Ignore sessionStorage read errors
  }
  const hasCovenantHash =
    profile.covenantAccepted === true &&
    typeof profile.covenantHash === 'string' &&
    profile.covenantHash.trim().length > 0;
  return Boolean(
    profile.isGuest === false &&
      (isValidNonMockSupporterEmail(profile.email) || hasCovenantHash)
  );
}

export function clearSupporterCacheStorage(): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(SUPPORTED_CHANNELS_KEY, '[]');
      window.localStorage.setItem(FROZEN_CHANNELS_KEY, '[]');
      window.localStorage.setItem(SUPPORTER_ACTIONS_KEY, '[]');
    } catch (err) {
      console.error('[SupporterSSOT] Failed to clear supporter cache:', err);
    }
  }
  mergeSupporterProfileOnDisk({ sponsoredPublisherIds: [] });
  eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: [], sectorRole: 'SPONSOR' });
  eventBus.publish('SUPPORTER_CACHE_CLEARED', { timestamp: Date.now(), sectorRole: 'SPONSOR' });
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
