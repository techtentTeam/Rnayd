import type {
  DalalTransitionChannel,
  Publisher,
  RaedaSuccessArchive,
} from '../types';
import { governanceAuthService } from './governanceAuthService';

function getLifecycleAdminToken(): string | null {
  return (
    governanceAuthService.getAuthToken('ADMIN') ||
    governanceAuthService.getAuthToken('AUDITOR')
  );
}

export interface FetchDalalResult {
  status: 'ok' | 'error' | 'offline';
  channels: DalalTransitionChannel[];
}

export interface FetchRaedaResult {
  status: 'ok' | 'error' | 'offline';
  archive: RaedaSuccessArchive[];
}

export interface SyncRaedaResult {
  success: boolean;
  migratedCount: number;
  dalalAddedCount: number;
  skippedDuplicates: number;
  graduatedPublisherIds: string[];
  archive?: RaedaSuccessArchive[];
  dalalChannels?: DalalTransitionChannel[];
  error?: string;
}

export const sectorLifecycleApi = {
  async fetchDalalChannelsV1(): Promise<FetchDalalResult> {
    try {
      const res = await fetch('/api/v1/sectors/dalal');
      if (!res.ok) {
        return { status: 'error', channels: [] };
      }
      const data = await res.json();
      return {
        status: 'ok',
        channels: Array.isArray(data.channels) ? data.channels : [],
      };
    } catch {
      return { status: 'offline', channels: [] };
    }
  },

  async fetchRaedaArchiveV1(): Promise<FetchRaedaResult> {
    try {
      const res = await fetch('/api/v1/sectors/raeda');
      if (!res.ok) {
        return { status: 'error', archive: [] };
      }
      const data = await res.json();
      return {
        status: 'ok',
        archive: Array.isArray(data.archive) ? data.archive : [],
      };
    } catch {
      return { status: 'offline', archive: [] };
    }
  },

  async upsertDalalChannelV1(
    channel: Omit<DalalTransitionChannel, 'id'> & { id?: string }
  ): Promise<{
    success: boolean;
    channel?: DalalTransitionChannel;
    channels?: DalalTransitionChannel[];
    error?: string;
  }> {
    try {
      const token = getLifecycleAdminToken();
      if (!token) {
        return { success: false, error: 'NO_GOVERNANCE_SESSION' };
      }
      const res = await fetch('/api/v1/sectors/dalal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(channel),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        channel: data.channel,
        channels: Array.isArray(data.channels) ? data.channels : undefined,
      };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async syncRaedaArchiveV1(publishers?: Publisher[]): Promise<SyncRaedaResult> {
    try {
      const token = getLifecycleAdminToken();
      if (!token) {
        return {
          success: false,
          migratedCount: 0,
          dalalAddedCount: 0,
          skippedDuplicates: 0,
          graduatedPublisherIds: [],
          error: 'NO_GOVERNANCE_SESSION',
        };
      }
      const res = await fetch('/api/v1/sectors/raeda/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...(Array.isArray(publishers) ? { publishers } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          migratedCount: 0,
          dalalAddedCount: 0,
          skippedDuplicates: 0,
          graduatedPublisherIds: [],
          error: data.error || `HTTP_${res.status}`,
        };
      }
      return {
        success: true,
        migratedCount: Number(data.migratedCount || 0),
        dalalAddedCount: Number(data.dalalAddedCount || 0),
        skippedDuplicates: Number(data.skippedDuplicates || 0),
        graduatedPublisherIds: Array.isArray(data.graduatedPublisherIds)
          ? data.graduatedPublisherIds
          : [],
        archive: Array.isArray(data.archive) ? data.archive : undefined,
        dalalChannels: Array.isArray(data.dalalChannels) ? data.dalalChannels : undefined,
      };
    } catch {
      return {
        success: false,
        migratedCount: 0,
        dalalAddedCount: 0,
        skippedDuplicates: 0,
        graduatedPublisherIds: [],
        error: 'NETWORK_ERROR',
      };
    }
  },
};
