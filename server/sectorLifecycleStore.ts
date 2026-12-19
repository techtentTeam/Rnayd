import path from 'path';
import type {
  DalalTransitionChannel,
  PlatformType,
  Publisher,
  RaedaSuccessArchive,
} from '../shared/types.ts';
import { atomicWriteJsonSync, readJsonFileSync } from './atomicFileStore.ts';
import { persistKvState } from './db/sovereignPersistence.ts';
import {
  getCanonicalChannelUrl,
  sanitizeAndVerifyOutboundUrl,
} from '../shared/outboundSecurity.ts';

export interface SectorLifecycleSnapshot {
  schemaVersion: number;
  dalalChannels: DalalTransitionChannel[];
  raedaArchive: RaedaSuccessArchive[];
  updatedAt: string;
}

export interface ServerArchiveSyncResult {
  dalalChannels: DalalTransitionChannel[];
  raedaArchive: RaedaSuccessArchive[];
  migratedCount: number;
  dalalAddedCount: number;
  skippedDuplicates: number;
  graduatedPublisherIds: string[];
  timestamp: string;
}

const DEFAULT_SECTORS_FILE = path.resolve(process.cwd(), '.sovereign_sectors_db.json');

function sanitizeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function emptySnapshot(): SectorLifecycleSnapshot {
  return {
    schemaVersion: 1,
    dalalChannels: [],
    raedaArchive: [],
    updatedAt: new Date().toISOString(),
  };
}

export class SectorLifecycleStore {
  private filePath: string | null;
  private state: SectorLifecycleSnapshot;

  constructor(filePath: string | null = DEFAULT_SECTORS_FILE) {
    this.filePath = filePath;
    this.state = emptySnapshot();
    this.loadFromDisk();
  }

  public configureFilePath(nextPath: string | null): void {
    this.filePath = nextPath;
    this.state = emptySnapshot();
    this.loadFromDisk();
  }

  public resetForTests(): void {
    this.state = emptySnapshot();
    this.persist();
  }

  private loadFromDisk(): void {
    if (!this.filePath) return;
    const loaded = readJsonFileSync<Partial<SectorLifecycleSnapshot>>(this.filePath, emptySnapshot());
    this.state = {
      schemaVersion: typeof loaded.schemaVersion === 'number' ? loaded.schemaVersion : 1,
      dalalChannels: Array.isArray(loaded.dalalChannels) ? loaded.dalalChannels : [],
      raedaArchive: Array.isArray(loaded.raedaArchive) ? loaded.raedaArchive : [],
      updatedAt: typeof loaded.updatedAt === 'string' ? loaded.updatedAt : new Date().toISOString(),
    };
  }

  private persist(): void {
    if (!this.filePath) return;
    this.state.updatedAt = new Date().toISOString();
    atomicWriteJsonSync(this.filePath, this.state);
    if (this.filePath === DEFAULT_SECTORS_FILE) {
      void persistKvState('sector_lifecycle', 'SECTORS', this.state);
    }
  }

  public seedIfEmpty(
    dalalSeeds: DalalTransitionChannel[],
    raedaSeeds: RaedaSuccessArchive[]
  ): { dalalSeeded: number; raedaSeeded: number } {
    let dalalSeeded = 0;
    let raedaSeeded = 0;

    if (this.state.dalalChannels.length === 0 && Array.isArray(dalalSeeds) && dalalSeeds.length > 0) {
      this.state.dalalChannels = dalalSeeds.map((ch) => ({ ...ch }));
      dalalSeeded = dalalSeeds.length;
    }

    if (this.state.raedaArchive.length === 0 && Array.isArray(raedaSeeds) && raedaSeeds.length > 0) {
      this.state.raedaArchive = raedaSeeds.map((item) => ({ ...item }));
      raedaSeeded = raedaSeeds.length;
    }

    if (dalalSeeded > 0 || raedaSeeded > 0) {
      this.persist();
    }

    return { dalalSeeded, raedaSeeded };
  }

  public listDalalChannels(): DalalTransitionChannel[] {
    return this.state.dalalChannels.map((ch) => ({ ...ch }));
  }

  public listRaedaArchive(): RaedaSuccessArchive[] {
    return this.state.raedaArchive.map((item) => ({ ...item }));
  }

  public upsertDalalChannel(
    input: Omit<DalalTransitionChannel, 'id'> & { id?: string }
  ):
    | { ok: true; channel: DalalTransitionChannel; channels: DalalTransitionChannel[] }
    | { ok: false; statusCode: 400; error: string; message: string } {
    const urlCheck = sanitizeAndVerifyOutboundUrl(input.externalUrl, input.platform as PlatformType);
    if (!urlCheck.isValid || !urlCheck.safeUrl) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CHANNEL_URL',
        message: urlCheck.errorAr || 'Channel URL failed HTTPS or platform verification.',
      };
    }

    const publisherId = sanitizeText(input.publisherId, 80);
    const channelId = sanitizeText(input.id, 80) || `dal-${publisherId || Date.now().toString(36)}`;
    const incomingCanonical =
      urlCheck.canonicalUrl || getCanonicalChannelUrl(urlCheck.safeUrl, input.platform as PlatformType);

    const nextRecord: DalalTransitionChannel = {
      id: channelId,
      publisherId: publisherId || channelId,
      publisherName: sanitizeText(input.publisherName, 160),
      avatar: sanitizeText(input.avatar, 500),
      category: input.category,
      transitionDate: sanitizeText(input.transitionDate, 32) || new Date().toISOString().split('T')[0],
      growthTargetVisits: Math.max(1, Math.round(Number(input.growthTargetVisits) || 1000)),
      currentVisitsAchieved: Math.max(0, Math.round(Number(input.currentVisitsAchieved) || 0)),
      supportNeedsDescription: sanitizeText(input.supportNeedsDescription, 600),
      externalUrl: urlCheck.safeUrl,
      platform: input.platform,
      ...(input.location ? { location: sanitizeText(input.location, 120) } : {}),
    };

    const existingIdx = this.state.dalalChannels.findIndex(
      (c) =>
        c.id === nextRecord.id ||
        (publisherId && c.publisherId === publisherId) ||
        getCanonicalChannelUrl(c.externalUrl, c.platform) === incomingCanonical
    );

    if (existingIdx >= 0) {
      this.state.dalalChannels[existingIdx] = {
        ...this.state.dalalChannels[existingIdx],
        ...nextRecord,
        id: this.state.dalalChannels[existingIdx].id,
      };
    } else {
      this.state.dalalChannels.push(nextRecord);
    }

    this.persist();
    return {
      ok: true,
      channel: existingIdx >= 0 ? { ...this.state.dalalChannels[existingIdx] } : nextRecord,
      channels: this.listDalalChannels(),
    };
  }

  public recordDalalVisit(publisherOrChannelId: string): boolean {
    const key = sanitizeText(publisherOrChannelId, 80);
    if (!key) return false;
    let updated = false;
    this.state.dalalChannels = this.state.dalalChannels.map((ch) => {
      if (ch.publisherId === key || ch.id === key) {
        updated = true;
        return {
          ...ch,
          currentVisitsAchieved: (ch.currentVisitsAchieved || 0) + 1,
        };
      }
      return ch;
    });
    if (updated) {
      this.persist();
    }
    return updated;
  }

  public syncLifecycleFromPublishers(publishers: Publisher[]): ServerArchiveSyncResult {
    const timestamp = new Date().toISOString();
    const todayDate = timestamp.split('T')[0];
    let migratedCount = 0;
    let dalalAddedCount = 0;
    let skippedDuplicates = 0;
    const graduatedPublisherIds: string[] = [];

    const existingArchiveUrls = new Set(
      this.state.raedaArchive
        .map((item) => getCanonicalChannelUrl(item.externalUrl, item.platform))
        .filter(Boolean)
    );
    const existingDalalUrls = new Set(
      this.state.dalalChannels
        .map((item) => getCanonicalChannelUrl(item.externalUrl, item.platform))
        .filter(Boolean)
    );

    for (const pub of publishers || []) {
      if (!pub || !pub.id) continue;
      const canonicalUrl = pub.externalUrl
        ? getCanonicalChannelUrl(pub.externalUrl, pub.platform)
        : '';

      if (pub.lifecycleStage === 'RAEDA_SUCCESS' || pub.lifecycleStage === 'GRADUATED') {
        const isDup =
          this.state.raedaArchive.some((item) => item.publisherId === pub.id) ||
          (canonicalUrl !== '' && existingArchiveUrls.has(canonicalUrl));

        if (isDup) {
          skippedDuplicates++;
          continue;
        }

        const urlCheck = sanitizeAndVerifyOutboundUrl(pub.externalUrl || '', pub.platform);
        const safeUrl = urlCheck.isValid && urlCheck.safeUrl ? urlCheck.safeUrl : '';

        const entry: RaedaSuccessArchive = {
          id: `rae-srv-${pub.id}`,
          publisherId: pub.id,
          publisherName: sanitizeText(pub.name, 160),
          avatar: sanitizeText(pub.avatar, 500),
          graduationDate: todayDate,
          totalOutboundVisitsAchieved: Math.max(0, Math.round(Number(pub.totalVisitsFromPlatform) || 0)),
          successStorySummary: sanitizeText(
            pub.description ||
              `Graduated channel: ${pub.name} after reaching self-sufficiency under FairEngine.`,
            600
          ),
          sustainabilitySource: sanitizeText(
            pub.monetizationNeedsNote || 'Self-Sufficiency — Sovereign Archive Sync',
            240
          ),
          externalUrl: safeUrl,
          platform: pub.platform || 'YouTube',
          ...(pub.location ? { location: sanitizeText(pub.location, 120) } : {}),
        };

        this.state.raedaArchive.push(entry);
        if (canonicalUrl) existingArchiveUrls.add(canonicalUrl);
        graduatedPublisherIds.push(pub.id);
        migratedCount++;

        // Remove graduated channel from Dalal if it transitioned onward
        this.state.dalalChannels = this.state.dalalChannels.filter(
          (ch) => ch.publisherId !== pub.id && ch.id !== pub.id
        );
      } else if (pub.lifecycleStage === 'DALAL_TRANSITION') {
        const inDalal =
          this.state.dalalChannels.some((ch) => ch.publisherId === pub.id || ch.id === pub.id) ||
          (canonicalUrl !== '' && existingDalalUrls.has(canonicalUrl));

        if (!inDalal) {
          const urlCheck = sanitizeAndVerifyOutboundUrl(pub.externalUrl || '', pub.platform);
          if (urlCheck.isValid && urlCheck.safeUrl) {
            this.state.dalalChannels.push({
              id: `dal-${pub.id}`,
              publisherId: pub.id,
              publisherName: sanitizeText(pub.name, 160),
              avatar: sanitizeText(pub.avatar, 500),
              category: pub.category,
              transitionDate: todayDate,
              growthTargetVisits: Math.max(1000, (pub.totalVisitsFromPlatform || 0) + 1500),
              currentVisitsAchieved: Math.max(0, Math.round(Number(pub.totalVisitsFromPlatform) || 0)),
              supportNeedsDescription: sanitizeText(
                pub.monetizationNeedsNote || pub.description,
                600
              ),
              externalUrl: urlCheck.safeUrl,
              platform: pub.platform || 'YouTube',
              ...(pub.location ? { location: sanitizeText(pub.location, 120) } : {}),
            });
            if (canonicalUrl) existingDalalUrls.add(canonicalUrl);
            dalalAddedCount++;
          }
        }
      }
    }

    if (migratedCount > 0 || dalalAddedCount > 0) {
      this.persist();
    }

    return {
      dalalChannels: this.listDalalChannels(),
      raedaArchive: this.listRaedaArchive(),
      migratedCount,
      dalalAddedCount,
      skippedDuplicates,
      graduatedPublisherIds,
      timestamp,
    };
  }
}

export const sectorLifecycleStore = new SectorLifecycleStore();
