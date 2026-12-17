import { useEffect } from 'react';
import type React from 'react';
import type {
  DalalTransitionChannel,
  FairEngineWeights,
  Publisher,
  RaedaSuccessArchive,
} from '../types';
import { apiAdapter } from '../services/apiAdapter';
import { sectorLifecycleApi } from '../services/sectorLifecycleApi';

interface UseServerDirectorySyncParams {
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setFairEngineWeights: React.Dispatch<React.SetStateAction<FairEngineWeights>>;
  setDalalChannels?: React.Dispatch<React.SetStateAction<DalalTransitionChannel[]>>;
  setRaedaArchive?: React.Dispatch<React.SetStateAction<RaedaSuccessArchive[]>>;
}

export function mergeServerPublishersWithLocal(
  localList: Publisher[],
  serverList: Publisher[]
): Publisher[] {
  if (!Array.isArray(serverList) || serverList.length === 0) {
    return localList;
  }
  const localById = new Map<string, Publisher>();
  for (const item of localList) {
    if (item?.id) localById.set(item.id, item);
  }

  const merged: Publisher[] = [];
  for (const srv of serverList) {
    if (!srv?.id) continue;
    const local = localById.get(srv.id);
    merged.push({
      ...srv,
      contactEmail: local?.contactEmail || srv.contactEmail || '',
      contactPhone: local?.contactPhone || srv.contactPhone || '',
      totalVisitsFromPlatform:
        typeof srv.totalVisitsFromPlatform === 'number' ? srv.totalVisitsFromPlatform : 0,
    });
  }

  return merged;
}

/**
 * Hydrates public publishers directory, FairEngine weights, Dalal channels & Raeda archive from server SSOT on mount,
 * resolving client-server Split-Brain while keeping useAppState within Software Boundary line limits.
 */
export function useServerDirectorySync({
  setPublishers,
  setFairEngineWeights,
  setDalalChannels,
  setRaedaArchive,
}: UseServerDirectorySyncParams): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof fetch !== 'function') {
      return;
    }

    let cancelled = false;

    const hydrate = async () => {
      const [dirRes, weightsRes, dalalRes, raedaRes] = await Promise.all([
        apiAdapter.fetchPublicPublishers(),
        apiAdapter.fetchFairEngineWeights(),
        setDalalChannels ? sectorLifecycleApi.fetchDalalChannelsV1() : Promise.resolve(null),
        setRaedaArchive ? sectorLifecycleApi.fetchRaedaArchiveV1() : Promise.resolve(null),
      ]);

      if (cancelled) return;

      if (dirRes.status === 'ok' && Array.isArray(dirRes.publishers) && dirRes.publishers.length > 0) {
        const authoritativeList = dirRes.publishers;
        setPublishers((prev) => mergeServerPublishersWithLocal(prev, authoritativeList));
      }

      if (weightsRes.status === 'ok' && weightsRes.weights) {
        setFairEngineWeights(weightsRes.weights);
      } else if (dirRes.status === 'ok' && dirRes.fairWeights) {
        setFairEngineWeights(dirRes.fairWeights);
      }

      if (dalalRes && dalalRes.status === 'ok' && setDalalChannels) {
        setDalalChannels(dalalRes.channels);
      }

      if (raedaRes && raedaRes.status === 'ok' && setRaedaArchive) {
        setRaedaArchive(raedaRes.archive);
      }
    };

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, [setPublishers, setFairEngineWeights, setDalalChannels, setRaedaArchive]);
}
