import { ChannelUpdateProposal, Language, Publisher, SensitiveChannelField, UserRole } from '../types';
import { governanceAuthService } from './governanceAuthService';
import {
  buildSafeProposalBaseline,
  createPublisherV1Api,
  type RegisterPublisherV1Payload,
} from './publisherV1Api';

export type { RegisterPublisherV1Payload };

/**
 * Sovereign V1 API Client (Profiles, Ghost Mode, Optimistic Concurrency ETag, & Proposals)
 */

const profileETagCache = new Map<string, string>();
const publisherETagCache = new Map<string, string>();

async function resolveRoleToken(role: UserRole, subjectId?: string): Promise<string | null> {
  if (governanceAuthService.isProtectedRole(role) || role === 'PUBLISHER') {
    return governanceAuthService.getAuthToken(role);
  }
  return governanceAuthService.ensureScopedSession(role, subjectId);
}

export interface ProfileSyncResult {
  success: boolean;
  conflict?: boolean;
  version?: number;
  etag?: string;
  error?: string;
}

export const v1ApiClient = {
  async syncProfileV1(
    role: UserRole,
    profile: Record<string, unknown>,
    options: { subjectId?: string; mode?: 'full_media' | 'quick_edit'; isGhostMode?: boolean; lang?: Language } = {}
  ): Promise<ProfileSyncResult> {
    try {
      const token = await resolveRoleToken(role, options.subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };

      const cacheKey = `${role}:${options.subjectId || 'default'}`;
      const knownETag = profileETagCache.get(cacheKey);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      if (knownETag) {
        headers['If-Match'] = knownETag;
      }

      const res = await fetch('/api/v1/profile/me', {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          ...profile,
          mode: options.mode || 'full_media',
          isGhostMode: options.isGhostMode,
          lang: options.lang || 'ar',
        }),
      });

      const data = await res.json().catch(() => ({}));
      const nextEtag = res.headers.get('ETag') || data.etag;
      if (nextEtag) {
        profileETagCache.set(cacheKey, nextEtag);
      }

      if (res.status === 412 || res.status === 409) {
        return {
          success: false,
          conflict: true,
          version: data.currentVersion,
          etag: data.currentETag,
          error: data.message || 'VERSION_CONFLICT',
        };
      }

      if (!res.ok) {
        return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
      }

      return {
        success: true,
        version: data.version,
        etag: nextEtag || undefined,
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  async toggleGhostModeV1(
    role: UserRole,
    isGhostMode: boolean,
    options: { subjectId?: string; aliasName?: string } = {}
  ): Promise<ProfileSyncResult & { isGhostMode?: boolean }> {
    try {
      const token = await resolveRoleToken(role, options.subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };

      const cacheKey = `${role}:${options.subjectId || 'default'}`;
      const knownETag = profileETagCache.get(cacheKey);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      if (knownETag) {
        headers['If-Match'] = knownETag;
      }

      const res = await fetch('/api/v1/profile/ghost-mode', {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ isGhostMode, aliasName: options.aliasName }),
      });

      const data = await res.json().catch(() => ({}));
      const nextEtag = res.headers.get('ETag') || data.etag;
      if (nextEtag) {
        profileETagCache.set(cacheKey, nextEtag);
      }

      if (res.status === 412 || res.status === 409) {
        return {
          success: false,
          conflict: true,
          version: data.currentVersion,
          etag: data.currentETag,
          error: data.message,
        };
      }

      if (!res.ok) {
        return { success: false, error: data.message || `HTTP_${res.status}` };
      }

      return {
        success: true,
        isGhostMode: data.isGhostMode,
        version: data.version,
        etag: nextEtag || undefined,
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  async submitChannelProposalV1(
    publisher: Publisher,
    payload: {
      safePatch?: Partial<Publisher>;
      changedFields?: SensitiveChannelField[];
      currentSnapshot?: Partial<Pick<Publisher, SensitiveChannelField>>;
      proposedChanges?: Partial<Pick<Publisher, SensitiveChannelField>>;
      justification?: string;
    }
  ): Promise<{
    success: boolean;
    conflict?: boolean;
    proposal?: ChannelUpdateProposal;
    version?: number;
    error?: string;
    errorCode?: string;
  }> {
    try {
      const token = await resolveRoleToken('PUBLISHER', publisher.id);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN', errorCode: 'NO_SESSION_TOKEN' };

      const knownETag =
        publisherETagCache.get(publisher.id) ||
        (publisher.version ? `W/"v${publisher.version}"` : undefined);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      if (knownETag) {
        headers['If-Match'] = knownETag;
      }

      const res = await fetch(`/api/v1/publishers/${encodeURIComponent(publisher.id)}/proposals`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          baselinePublisher: buildSafeProposalBaseline(publisher),
          safePatch: payload.safePatch,
          changedFields: payload.changedFields || [],
          currentSnapshot: payload.currentSnapshot || {},
          proposedChanges: payload.proposedChanges || {},
          justification: payload.justification || '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      const nextEtag = res.headers.get('ETag') || data.etag;
      if (nextEtag) {
        publisherETagCache.set(publisher.id, nextEtag);
      }

      if (res.status === 412 || res.status === 409) {
        return {
          success: false,
          conflict: true,
          version: data.currentVersion,
          error: data.message || 'VERSION_CONFLICT',
          errorCode: data.error,
        };
      }

      if (!res.ok) {
        return {
          success: false,
          error: data.message || data.error || `HTTP_${res.status}`,
          errorCode: data.error,
        };
      }

      return {
        success: true,
        proposal: data.proposal || undefined,
        version: data.version,
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK', errorCode: 'NETWORK_FALLBACK' };
    }
  },

  async decideChannelProposalV1(
    publisherId: string,
    proposalId: string,
    decision: 'APPROVED' | 'REJECTED',
    reviewerNotes: string
  ): Promise<{ success: boolean; conflict?: boolean; error?: string }> {
    try {
      const token =
        governanceAuthService.getAuthToken('ADMIN') ||
        governanceAuthService.getAuthToken('AUDITOR');
      if (!token) return { success: false, error: 'ADMIN_MFA_SESSION_REQUIRED' };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      };
      const knownETag = publisherETagCache.get(publisherId);
      if (knownETag) {
        headers['If-Match'] = knownETag;
      }

      const res = await fetch(
        `/api/v1/publishers/${encodeURIComponent(publisherId)}/proposals/${encodeURIComponent(proposalId)}`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ decision, reviewerNotes }),
        }
      );

      const data = await res.json().catch(() => ({}));
      const nextEtag = res.headers.get('ETag') || data.etag;
      if (nextEtag) {
        publisherETagCache.set(publisherId, nextEtag);
      }

      if (res.status === 412 || res.status === 409) {
        return { success: false, conflict: true, error: data.message || 'VERSION_CONFLICT' };
      }
      if (!res.ok) {
        return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
      }

      return { success: true };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  async fetchProfileV1(
    role: UserRole,
    options: { subjectId?: string; lang?: Language } = {}
  ): Promise<{
    success: boolean;
    notModified?: boolean;
    profile?: Record<string, unknown>;
    version?: number;
    etag?: string;
    error?: string;
  }> {
    try {
      const token = await resolveRoleToken(role, options.subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };

      const cacheKey = `${role}:${options.subjectId || 'default'}`;
      const knownETag = profileETagCache.get(cacheKey);
      const headers: Record<string, string> = {
        Authorization: `Bearer ${token}`,
      };
      if (knownETag) {
        headers['If-None-Match'] = knownETag;
      }

      const query = options.lang ? `?lang=${encodeURIComponent(options.lang)}` : '';
      const res = await fetch(`/api/v1/profile/me${query}`, { method: 'GET', headers });
      const nextEtag = res.headers.get('ETag') || undefined;
      if (nextEtag) {
        profileETagCache.set(cacheKey, nextEtag);
      }

      if (res.status === 304) {
        return { success: true, notModified: true, etag: knownETag || nextEtag };
      }

      const data = await res.json().catch(() => ({}));
      if (data.etag) {
        profileETagCache.set(cacheKey, String(data.etag));
      }
      if (!res.ok) {
        return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
      }

      return {
        success: true,
        profile: data.profile,
        version: data.version,
        etag: nextEtag || data.etag,
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  async fetchChannelProposalsV1(
    publisherId: string
  ): Promise<{
    success: boolean;
    proposals?: ChannelUpdateProposal[];
    publisherVersion?: number;
    etag?: string;
    error?: string;
  }> {
    try {
      const token = await resolveRoleToken('PUBLISHER', publisherId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };

      const res = await fetch(`/api/v1/publishers/${encodeURIComponent(publisherId)}/proposals`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      const nextEtag = res.headers.get('ETag') || data.etag;
      if (nextEtag) {
        publisherETagCache.set(publisherId, String(nextEtag));
      }
      if (!res.ok) {
        return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        proposals: Array.isArray(data.proposals) ? data.proposals : [],
        publisherVersion: data.publisherVersion,
        etag: nextEtag || undefined,
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  async fetchAllProposalsV1(): Promise<{
    success: boolean;
    proposals?: ChannelUpdateProposal[];
    error?: string;
  }> {
    try {
      const token =
        governanceAuthService.getAuthToken('ADMIN') ||
        governanceAuthService.getAuthToken('AUDITOR');
      if (!token) return { success: false, error: 'ADMIN_MFA_SESSION_REQUIRED' };

      const res = await fetch('/api/v1/proposals', {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        proposals: Array.isArray(data.proposals) ? data.proposals : [],
      };
    } catch {
      return { success: false, error: 'NETWORK_FALLBACK' };
    }
  },

  ...createPublisherV1Api(publisherETagCache),
};
