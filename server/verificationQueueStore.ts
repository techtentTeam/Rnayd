import fs from 'fs';
import path from 'path';
import type { Publisher, RubricScores, VerificationQueueItem } from '../shared/types.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { parseIfMatchHeader } from './etagConcurrency.ts';
import { persistVerificationQueueSnapshot } from './db/sovereignPersistence.ts';

export interface StoredVerificationQueueState {
  revision: number;
  updatedAt: string;
  items: VerificationQueueItem[];
}

export type VerificationDecisionType = 'APPROVED' | 'REJECTED' | 'NEEDS_INFO';

const DEFAULT_VERIFICATION_QUEUE_FILE = path.resolve(
  process.cwd(),
  '.sovereign_verification_queue.json'
);

export function computeServerCompletenessScore(publisher: Publisher): number {
  if (
    typeof publisher.dataCompletenessScore === 'number' &&
    Number.isFinite(publisher.dataCompletenessScore)
  ) {
    return Math.max(0, Math.min(100, Math.round(publisher.dataCompletenessScore)));
  }
  let score = 40;
  if (publisher.location && publisher.location.trim().length > 0) score += 15;
  if (publisher.contactEmail && publisher.contactEmail.trim().length > 0) score += 15;
  if (publisher.contactPhone && publisher.contactPhone.trim().length > 0) score += 10;
  if (publisher.description && publisher.description.trim().length > 15) score += 10;
  if (Array.isArray(publisher.evidenceLinks) && publisher.evidenceLinks.length > 0) score += 10;
  return Math.min(100, score);
}

export function buildQueueItemFromPublisher(
  publisher: Publisher,
  options?: { emailVerifiedFromSession?: boolean }
): VerificationQueueItem {
  const email = (publisher.contactEmail || '').trim();
  const url = (publisher.externalUrl || '').trim();

  return {
    id: `vq-${publisher.id}`,
    publisherId: publisher.id,
    publisherName: publisher.name,
    phoneVerified: false,
    emailVerified: Boolean(options?.emailVerifiedFromSession && email.includes('@')),
    channelUrlValid: url.startsWith('https://'),
    dataCompletenessScore: computeServerCompletenessScore(publisher),
    reviewStatus: 'PENDING',
    submittedAt: publisher.joinedDate || publisher.updatedAt || new Date().toISOString(),
    evidenceLinks: Array.isArray(publisher.evidenceLinks) && publisher.evidenceLinks.length > 0
      ? [...publisher.evidenceLinks]
      : undefined,
    fieldProofType: publisher.fieldProofType,
    evidenceNotes: publisher.evidenceNotes,
  };
}

function resolveRequestedRevision(lockOptions?: {
  ifMatchHeader?: string;
  expectedRevision?: unknown;
}): number | null {
  if (!lockOptions) return null;
  if (lockOptions.ifMatchHeader) {
    const trimmed = lockOptions.ifMatchHeader.trim();
    if (trimmed && trimmed !== '*') {
      const parsed = parseIfMatchHeader(trimmed);
      if (typeof parsed === 'number') return parsed;
    }
  }
  if (lockOptions.expectedRevision !== undefined && lockOptions.expectedRevision !== null) {
    const num = Number(lockOptions.expectedRevision);
    if (Number.isFinite(num) && num >= 0) return Math.floor(num);
  }
  return null;
}

export class VerificationQueueStore {
  private readonly filePath: string;
  private state: StoredVerificationQueueState;
  private readonly existedOnBoot: boolean;

  constructor(filePath: string = DEFAULT_VERIFICATION_QUEUE_FILE) {
    this.filePath = filePath;
    this.existedOnBoot = fs.existsSync(this.filePath);
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): StoredVerificationQueueState {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as Partial<StoredVerificationQueueState>;
        if (parsed && typeof parsed.revision === 'number' && Array.isArray(parsed.items)) {
          return {
            revision: parsed.revision,
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
            items: parsed.items as VerificationQueueItem[],
          };
        }
      }
    } catch (err) {
      console.warn('[VERIFICATION QUEUE] Queue load fallback:', err);
    }
    return {
      revision: 1,
      updatedAt: new Date().toISOString(),
      items: [],
    };
  }

  private persist(): void {
    try {
      atomicWriteJsonSync(this.filePath, this.state);
      if (this.filePath === DEFAULT_VERIFICATION_QUEUE_FILE) {
        void persistVerificationQueueSnapshot(this.state.items, this.state.revision);
      }
    } catch (err) {
      console.error('[VERIFICATION QUEUE] Failed to persist queue:', err);
    }
  }

  public getState(): StoredVerificationQueueState {
    return {
      revision: this.state.revision,
      updatedAt: this.state.updatedAt,
      items: this.state.items.map((item) => ({ ...item })),
    };
  }

  public seedIfEmpty(seeds: VerificationQueueItem[]): number {
    if (this.existedOnBoot || this.state.items.length > 0 || !Array.isArray(seeds) || seeds.length === 0) {
      return 0;
    }
    this.state = {
      revision: this.state.revision,
      updatedAt: new Date().toISOString(),
      items: seeds.map((s) => ({ ...s })),
    };
    this.persist();
    return seeds.length;
  }

  public enqueuePublisher(
    publisher: Publisher,
    options?: { emailVerifiedFromSession?: boolean }
  ): { item: VerificationQueueItem; revision: number } {
    const existingIdx = this.state.items.findIndex(
      (it) => it.publisherId === publisher.id || it.id === `vq-${publisher.id}`
    );
    const derived = buildQueueItemFromPublisher(publisher, options);

    if (existingIdx >= 0) {
      const current = this.state.items[existingIdx];
      const merged: VerificationQueueItem = {
        ...current,
        publisherName: derived.publisherName || current.publisherName,
        phoneVerified: Boolean(current.phoneVerified),
        emailVerified: Boolean(current.emailVerified || derived.emailVerified),
        channelUrlValid: current.channelUrlValid || derived.channelUrlValid,
        dataCompletenessScore: Math.max(current.dataCompletenessScore || 0, derived.dataCompletenessScore),
        evidenceLinks: current.evidenceLinks?.length ? current.evidenceLinks : derived.evidenceLinks,
        fieldProofType: current.fieldProofType || derived.fieldProofType,
        evidenceNotes: current.evidenceNotes || derived.evidenceNotes,
      };
      this.state.items[existingIdx] = merged;
      this.state.revision += 1;
      this.state.updatedAt = new Date().toISOString();
      this.persist();
      return { item: { ...merged }, revision: this.state.revision };
    }

    this.state.items = [derived, ...this.state.items];
    this.state.revision += 1;
    this.state.updatedAt = new Date().toISOString();
    this.persist();
    return { item: { ...derived }, revision: this.state.revision };
  }

  public syncMissingPendingPublishers(publishers: Publisher[]): StoredVerificationQueueState {
    if (!Array.isArray(publishers) || publishers.length === 0) {
      return this.getState();
    }
    const existingPublisherIds = new Set(this.state.items.map((item) => item.publisherId));
    const missing: VerificationQueueItem[] = [];

    for (const pub of publishers) {
      if (!pub || !pub.id || pub.status !== 'PENDING') continue;
      if (existingPublisherIds.has(pub.id)) continue;
      existingPublisherIds.add(pub.id);
      missing.push(buildQueueItemFromPublisher(pub));
    }

    if (missing.length > 0) {
      this.state = {
        revision: this.state.revision + 1,
        updatedAt: new Date().toISOString(),
        items: [...missing, ...this.state.items],
      };
      this.persist();
    }
    return this.getState();
  }

  public replaceQueue(
    items: VerificationQueueItem[],
    lockOptions?: { ifMatchHeader?: string; expectedRevision?: unknown }
  ):
    | { ok: true; state: StoredVerificationQueueState }
    | { ok: false; statusCode: 412; currentRevision: number; items: VerificationQueueItem[] } {
    const requestedRevision = resolveRequestedRevision(lockOptions);
    if (requestedRevision !== null && requestedRevision !== this.state.revision) {
      return {
        ok: false,
        statusCode: 412,
        currentRevision: this.state.revision,
        items: this.getState().items,
      };
    }

    this.state = {
      revision: this.state.revision + 1,
      updatedAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item })),
    };
    this.persist();
    return { ok: true, state: this.getState() };
  }

  public decideItem(params: {
    itemIdOrPublisherId: string;
    decision: VerificationDecisionType;
    reviewerNotes?: string;
    rubricScores?: RubricScores;
    totalRubricScore?: number;
    fallbackPublisher?: Publisher | null;
    lockOptions?: { ifMatchHeader?: string; expectedRevision?: unknown };
  }):
    | { ok: true; item: VerificationQueueItem; state: StoredVerificationQueueState }
    | {
        ok: false;
        statusCode: 404 | 412;
        error: string;
        message: string;
        currentRevision: number;
        items: VerificationQueueItem[];
      } {
    const requestedRevision = resolveRequestedRevision(params.lockOptions);
    if (requestedRevision !== null && requestedRevision !== this.state.revision) {
      return {
        ok: false,
        statusCode: 412,
        error: 'VERSION_CONFLICT',
        message: 'Verification queue revision mismatch. Refresh latest queue before deciding.',
        currentRevision: this.state.revision,
        items: this.getState().items,
      };
    }

    let idx = this.state.items.findIndex(
      (item) =>
        item.id === params.itemIdOrPublisherId ||
        item.publisherId === params.itemIdOrPublisherId
    );

    if (idx < 0 && params.fallbackPublisher) {
      const created = buildQueueItemFromPublisher(params.fallbackPublisher);
      this.state.items = [created, ...this.state.items];
      idx = 0;
    }

    if (idx < 0) {
      return {
        ok: false,
        statusCode: 404,
        error: 'QUEUE_ITEM_NOT_FOUND',
        message: 'Verification queue item not found.',
        currentRevision: this.state.revision,
        items: this.getState().items,
      };
    }

    const existing = this.state.items[idx];
    const updatedItem: VerificationQueueItem = {
      ...existing,
      reviewStatus: params.decision,
      ...(typeof params.reviewerNotes === 'string' && params.reviewerNotes.trim()
        ? { reviewerNotes: params.reviewerNotes.trim() }
        : {}),
      ...(params.rubricScores ? { rubricScores: params.rubricScores } : {}),
      ...(typeof params.totalRubricScore === 'number'
        ? { totalRubricScore: params.totalRubricScore }
        : {}),
    };

    const nextItems = [...this.state.items];
    nextItems[idx] = updatedItem;

    this.state = {
      revision: this.state.revision + 1,
      updatedAt: new Date().toISOString(),
      items: nextItems,
    };
    this.persist();

    return {
      ok: true,
      item: { ...updatedItem },
      state: this.getState(),
    };
  }
}

export const verificationQueueStore = new VerificationQueueStore();
