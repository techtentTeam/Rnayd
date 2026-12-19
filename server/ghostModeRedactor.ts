import crypto from 'crypto';
import type { UserRole } from '../shared/types.ts';

export const GHOST_ALIAS_AR = 'مناصر إنساني صامت';
export const GHOST_ALIAS_EN = 'Silent Humanitarian Supporter';

export interface StoredProfileRecord {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  titleRole?: string;
  avatar?: string;
  publicChannelName?: string;
  platform?: string;
  contentCategory?: string;
  introVideoUrl?: string;
  videoUrl?: string;
  mainRegion?: string;
  targetTerritory?: string;
  statement?: string;
  country?: string;
  supporterCategory?: string;
  sponsoredPublisherIds: string[];
  supportedChannelIds?: string[];
  frozenChannelIds?: string[];
  stopwatchStats?: {
    completedSessions: number;
    totalDonatedMinutes: number;
    lastDonatedDate?: string;
    lastCompletedAt?: string;
    targetPublisherId?: string;
    targetPublisherName?: string;
    targetPublisherPlatform?: string;
  };
  isGhostMode: boolean;
  aliasName?: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface RedactedPublicProfile {
  id: string;
  role: UserRole;
  displayName: string;
  name: string;
  titleRole: string;
  isGhostMode: boolean;
  redactedByServer: boolean;
  mainRegion?: string;
  supporterCategory?: string;
  sponsoredCount: number;
  version: number;
  updatedAt: string;
  // Non-ghost optional fields (strictly undefined/omitted when isGhostMode=true)
  avatar?: string | null;
  publicChannelName?: string | null;
  platform?: string;
  contentCategory?: string;
  targetTerritory?: string;
  statement?: string;
  country?: string;
}

function buildOpaqueGhostPublicId(rawId: string): string {
  const hash = crypto.createHash('sha256').update(`ghost:${rawId}`).digest('hex');
  return `ghost-${hash.slice(0, 10)}`;
}

/**
 * Server-Side Ghost Mode Redaction (SSOT)
 * Strictly strips all personal identifiers (email, real name, avatar, channel handles,
 * intro/video links, and personal statements) BEFORE serialization over the wire.
 */
export function redactProfileForPublicViewer(
  profile: StoredProfileRecord,
  options: { lang?: 'ar' | 'en' } = {}
): RedactedPublicProfile {
  const isAr = options.lang !== 'en';

  if (profile.isGhostMode) {
    const safeAlias =
      profile.aliasName && profile.aliasName.trim().length >= 2
        ? profile.aliasName.replace(/[<>]/g, '').trim()
        : isAr
        ? GHOST_ALIAS_AR
        : GHOST_ALIAS_EN;

    return {
      id: buildOpaqueGhostPublicId(profile.id),
      role: profile.role,
      displayName: safeAlias,
      name: safeAlias,
      titleRole: isAr ? 'مشارك بوضع الشبح المحمي' : 'Protected Ghost Participant',
      isGhostMode: true,
      redactedByServer: true,
      mainRegion: profile.mainRegion,
      supporterCategory: profile.supporterCategory,
      sponsoredCount: Array.isArray(profile.sponsoredPublisherIds)
        ? profile.sponsoredPublisherIds.length
        : 0,
      version: profile.version,
      updatedAt: profile.updatedAt,
      avatar: null,
      publicChannelName: null,
    };
  }

  return {
    id: profile.id,
    role: profile.role,
    displayName: profile.name,
    name: profile.name,
    titleRole: profile.titleRole || '',
    isGhostMode: false,
    redactedByServer: false,
    mainRegion: profile.mainRegion,
    supporterCategory: profile.supporterCategory,
    sponsoredCount: Array.isArray(profile.sponsoredPublisherIds)
      ? profile.sponsoredPublisherIds.length
      : 0,
    version: profile.version,
    updatedAt: profile.updatedAt,
    avatar: profile.avatar || null,
    publicChannelName: profile.publicChannelName || null,
    platform: profile.platform,
    contentCategory: profile.contentCategory,
    targetTerritory: profile.targetTerritory,
    statement: profile.statement,
    country: profile.country,
  };
}

export function redactDirectoryProfiles(
  profiles: StoredProfileRecord[],
  options: { lang?: 'ar' | 'en' } = {}
): RedactedPublicProfile[] {
  return profiles.map((p) => redactProfileForPublicViewer(p, options));
}
