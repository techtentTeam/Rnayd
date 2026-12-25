import fs from 'fs';
import path from 'path';
import type {
  ChannelUpdateProposal,
  Publisher,
  SensitiveChannelField,
  UserRole,
} from '../shared/types.ts';
import type { StoredProfileRecord } from './ghostModeRedactor.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistV1SnapshotToCloudSql } from './cloudSqlBridge.ts';
import {
  checkVersionPrecondition,
  ConcurrencyCheckResult,
  formatETag,
  isIfNoneMatchSatisfied,
  parseIfMatchHeader,
} from './etagConcurrency.ts';
import {
  executeDecideProposal,
  executeSubmitProposal,
  executeWithdrawProposal,
} from './v1ProposalOps.ts';
import {
  getCanonicalChannelUrl,
  sanitizeAndVerifyOutboundUrl,
} from '../shared/outboundSecurity.ts';
import {
  canonicalizeEmail,
  normalizePhoneDigits,
} from '../shared/identityNormalization.ts';
import {
  buildBaselinePublisherRecord,
  createRegisteredPublisherRecord,
  RegisterPublisherInput,
  sanitizeChannelText,
} from './v1ProposalSchemas.ts';

export { formatETag, isIfNoneMatchSatisfied };
export type { ConcurrencyCheckResult };

export interface V1DatabaseSnapshot {
  schemaVersion: number;
  profiles: Record<string, StoredProfileRecord>;
  publishers: Record<string, Publisher>;
  proposals: ChannelUpdateProposal[];
  visitTimeline?: Record<string, number>;
}

const DEFAULT_DB_FILE = path.resolve(process.cwd(), '.sovereign_v1_db.json');

function emptyDb(): V1DatabaseSnapshot {
  return {
    schemaVersion: 1,
    profiles: {},
    publishers: {},
    proposals: [],
    visitTimeline: {},
  };
}

export class V1SovereignStore {
  private readonly dbFilePath: string;
  private state: V1DatabaseSnapshot;

  constructor(dbFilePath: string = DEFAULT_DB_FILE) {
    this.dbFilePath = dbFilePath;
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): V1DatabaseSnapshot {
    try {
      if (fs.existsSync(this.dbFilePath)) {
        const raw = fs.readFileSync(this.dbFilePath, 'utf-8');
        const parsed = JSON.parse(raw) as Partial<V1DatabaseSnapshot>;
        return {
          schemaVersion: typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1,
          profiles: parsed.profiles && typeof parsed.profiles === 'object' ? parsed.profiles : {},
          publishers: parsed.publishers && typeof parsed.publishers === 'object' ? parsed.publishers : {},
          proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
          visitTimeline: parsed.visitTimeline && typeof parsed.visitTimeline === 'object' ? parsed.visitTimeline : {},
        };
      }
    } catch (err) {
      console.warn('[V1 STORE] Load warning, initializing clean store:', err);
    }
    return emptyDb();
  }

  private persistToDisk(): void {
    try {
      atomicWriteJsonSync(this.dbFilePath, this.state);
      if (this.dbFilePath === DEFAULT_DB_FILE) {
        void persistV1SnapshotToCloudSql(this.state);
      }
    } catch (err) {
      console.error('[V1 STORE] Failed to persist database snapshot:', err);
    }
  }

  public hydrateFromSnapshot(data: {
    publishers?: Record<string, Publisher>;
    proposals?: ChannelUpdateProposal[];
    profiles?: Record<string, StoredProfileRecord>;
    visitTimeline?: Record<string, number>;
  }): void {
    if (data.publishers && Object.keys(data.publishers).length > 0) {
      this.state.publishers = { ...this.state.publishers, ...data.publishers };
    }
    if (Array.isArray(data.proposals) && data.proposals.length > 0) {
      this.state.proposals = data.proposals;
    }
    if (data.profiles && Object.keys(data.profiles).length > 0) {
      this.state.profiles = { ...this.state.profiles, ...data.profiles };
    }
    if (data.visitTimeline && Object.keys(data.visitTimeline).length > 0) {
      this.state.visitTimeline = { ...this.state.visitTimeline, ...data.visitTimeline };
    }
  }

  public getProfile(profileId: string): StoredProfileRecord | null {
    return this.state.profiles[profileId] || null;
  }

  public getOrInitProfile(profileId: string, role: UserRole): StoredProfileRecord {
    const existing = this.state.profiles[profileId];
    if (existing) return existing;

    const now = new Date().toISOString();
    const created: StoredProfileRecord = {
      id: profileId,
      role,
      name: '',
      email: '',
      sponsoredPublisherIds: [],
      isGhostMode: false,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };
    this.state.profiles[profileId] = created;
    this.persistToDisk();
    return created;
  }

  public listAllProfiles(): StoredProfileRecord[] {
    return Object.values(this.state.profiles);
  }

  public updateProfileWithLock(
    profileId: string,
    role: UserRole,
    patch: Partial<StoredProfileRecord>,
    lockOptions: { ifMatchHeader?: string; expectedVersion?: unknown }
  ): { ok: true; profile: StoredProfileRecord } | { ok: false; conflict: ConcurrencyCheckResult } {
    const existing = this.state.profiles[profileId];
    const currentVersion = existing ? existing.version : 0;

    if (existing) {
      const check = checkVersionPrecondition(currentVersion, lockOptions);
      if (!check.ok) {
        return { ok: false, conflict: check };
      }
    } else if (
      (lockOptions.ifMatchHeader && lockOptions.ifMatchHeader.trim() !== '*' && parseIfMatchHeader(lockOptions.ifMatchHeader) !== 0) ||
      (lockOptions.expectedVersion !== undefined && Number(lockOptions.expectedVersion) !== 0)
    ) {
      return {
        ok: false,
        conflict: checkVersionPrecondition(0, lockOptions),
      };
    }

    const now = new Date().toISOString();
    const nextVersion = existing ? existing.version + 1 : 1;
    const nextRecord: StoredProfileRecord = {
      ...(existing || {
        id: profileId,
        role,
        name: '',
        email: '',
        sponsoredPublisherIds: [],
        isGhostMode: false,
        createdAt: now,
      }),
      ...patch,
      id: profileId,
      role: existing?.role || role,
      version: nextVersion,
      updatedAt: now,
    };

    this.state.profiles[profileId] = nextRecord;
    this.persistToDisk();
    return { ok: true, profile: nextRecord };
  }

  public setGhostModeWithLock(
    profileId: string,
    role: UserRole,
    isGhostMode: boolean,
    aliasName: string | undefined,
    lockOptions: { ifMatchHeader?: string; expectedVersion?: unknown }
  ): { ok: true; profile: StoredProfileRecord } | { ok: false; conflict: ConcurrencyCheckResult } {
    const current = this.getOrInitProfile(profileId, role);
    const check = checkVersionPrecondition(current.version, lockOptions);
    if (!check.ok) {
      return { ok: false, conflict: check };
    }

    const cleanAlias =
      typeof aliasName === 'string' ? aliasName.replace(/[<>]/g, '').trim().slice(0, 60) : current.aliasName;
    const updated: StoredProfileRecord = {
      ...current,
      isGhostMode: Boolean(isGhostMode),
      aliasName: cleanAlias,
      version: current.version + 1,
      updatedAt: new Date().toISOString(),
    };
    this.state.profiles[profileId] = updated;
    this.persistToDisk();
    return { ok: true, profile: updated };
  }

  public getPublisher(publisherId: string): Publisher | null {
    return this.state.publishers[publisherId] || null;
  }

  private redactPublicPublisher(
    pub: Publisher
  ): Omit<Publisher, 'contactEmail' | 'contactPhone' | 'evidenceLinks' | 'ownerIdentityId'> {
    const {
      contactEmail: _contactEmail,
      contactPhone: _contactPhone,
      evidenceLinks: _evidenceLinks,
      ownerIdentityId: _ownerIdentityId,
      ...publicFields
    } = pub;
    return publicFields;
  }

  public seedPublishersIfEmpty(seeds: Publisher[]): number {
    if (Object.keys(this.state.publishers).length > 0 || !Array.isArray(seeds) || seeds.length === 0) {
      return 0;
    }
    const now = new Date().toISOString();
    let count = 0;
    for (const seed of seeds) {
      if (!seed || !seed.id) continue;
      this.state.publishers[seed.id] = {
        ...seed,
        version: seed.version ?? 1,
        updatedAt: seed.updatedAt || seed.joinedDate || now,
      };
      count++;
    }
    if (count > 0) {
      this.persistToDisk();
    }
    return count;
  }

  public listPublicPublishers(): Array<
    Omit<Publisher, 'contactEmail' | 'contactPhone' | 'evidenceLinks' | 'ownerIdentityId'>
  > {
    return Object.values(this.state.publishers)
      .filter((pub) => pub.status !== 'SUSPENDED')
      .map((pub) => this.redactPublicPublisher(pub));
  }

  public listAllPublishers(): Publisher[] {
    return Object.values(this.state.publishers);
  }

  public recordVerifiedVisit(publisherId: string): {
    found: boolean;
    publisher?: Omit<Publisher, 'contactEmail' | 'contactPhone' | 'evidenceLinks' | 'ownerIdentityId'>;
  } {
    const existing = this.state.publishers[publisherId];
    if (!existing) {
      return { found: false };
    }
    const now = new Date().toISOString();
    const monthKey = now.slice(0, 7);
    if (!this.state.visitTimeline) {
      this.state.visitTimeline = {};
    }
    this.state.visitTimeline[monthKey] = (this.state.visitTimeline[monthKey] || 0) + 1;
    const timelineKeys = Object.keys(this.state.visitTimeline).sort();
    if (timelineKeys.length > 24) {
      for (const oldKey of timelineKeys.slice(0, timelineKeys.length - 24)) {
        delete this.state.visitTimeline[oldKey];
      }
    }

    const updated: Publisher = {
      ...existing,
      totalVisitsFromPlatform: (existing.totalVisitsFromPlatform || 0) + 1,
      lastImpressionTime: now,
      updatedAt: now,
      version: (existing.version || 1) + 1,
    };
    this.state.publishers[publisherId] = updated;
    this.persistToDisk();
    return { found: true, publisher: this.redactPublicPublisher(updated) };
  }

  public getVisitTimelineSummary(): Array<{ month: string; visits: number }> {
    const timeline = this.state.visitTimeline || {};
    return Object.keys(timeline)
      .sort()
      .map((month) => ({ month, visits: Number(timeline[month]) || 0 }));
  }

  public recordStopwatchSession(
    profileId: string,
    role: UserRole,
    session: {
      sessionMinutes: number;
      targetPublisherId?: string;
      targetPublisherName?: string;
      targetPublisherPlatform?: string;
    }
  ): NonNullable<StoredProfileRecord['stopwatchStats']> {
    const current = this.getOrInitProfile(profileId, role);
    const prev = current.stopwatchStats;
    const mins = Math.max(1, Math.min(240, Math.round(Number(session.sessionMinutes) || 0)));
    const now = new Date().toISOString();
    const nextStats: NonNullable<StoredProfileRecord['stopwatchStats']> = {
      completedSessions: (prev?.completedSessions || 0) + 1,
      totalDonatedMinutes: (prev?.totalDonatedMinutes || 0) + mins,
      lastDonatedDate: now.slice(0, 10),
      lastCompletedAt: now,
      targetPublisherId: session.targetPublisherId || prev?.targetPublisherId,
      targetPublisherName: session.targetPublisherName || prev?.targetPublisherName,
      targetPublisherPlatform: session.targetPublisherPlatform || prev?.targetPublisherPlatform,
    };
    this.state.profiles[profileId] = {
      ...current,
      stopwatchStats: nextStats,
      version: current.version + 1,
      updatedAt: now,
    };
    this.persistToDisk();
    return nextStats;
  }

  public updatePublisherGovernanceStatus(params: {
    publisherId: string;
    status: Publisher['status'];
    verificationLevel?: Publisher['verificationLevel'];
    lifecycleStage?: Publisher['lifecycleStage'];
    trustScore?: number;
    rubricScores?: Publisher['rubricScores'];
    dormantReason?: string | null;
    lastPublishDate?: string;
  }):
    | { ok: true; publisher: Omit<Publisher, 'contactEmail' | 'contactPhone' | 'evidenceLinks' | 'ownerIdentityId'> }
    | { ok: false; statusCode: 404; error: string; message: string } {
    const existing = this.state.publishers[params.publisherId];
    if (!existing) {
      return {
        ok: false,
        statusCode: 404,
        error: 'PUBLISHER_NOT_FOUND',
        message: 'Publisher record not found in server directory.',
      };
    }
    const now = new Date().toISOString();
    let nextDormantReason: string | undefined = existing.dormantReason;
    if (params.dormantReason === null) {
      nextDormantReason = undefined;
    } else if (typeof params.dormantReason === 'string') {
      nextDormantReason = params.dormantReason;
    } else if (params.status === 'VERIFIED') {
      nextDormantReason = undefined;
    }

    const updated: Publisher = {
      ...existing,
      status: params.status,
      ...(params.verificationLevel ? { verificationLevel: params.verificationLevel } : {}),
      ...(params.lifecycleStage ? { lifecycleStage: params.lifecycleStage } : {}),
      ...(typeof params.trustScore === 'number' && Number.isFinite(params.trustScore)
        ? { trustScore: Math.max(0, Math.min(100, Math.round(params.trustScore))) }
        : {}),
      ...(params.rubricScores ? { rubricScores: params.rubricScores } : {}),
      dormantReason: nextDormantReason,
      ...(params.lastPublishDate ? { lastPublishDate: params.lastPublishDate } : {}),
      updatedAt: now,
      version: (existing.version || 1) + 1,
    };
    this.state.publishers[params.publisherId] = updated;
    this.persistToDisk();
    return { ok: true, publisher: this.redactPublicPublisher(updated) };
  }

  public listPublishersByOwner(ownerIds: string[]): Publisher[] {
    const allowed = new Set(ownerIds.filter(Boolean));
    if (allowed.size === 0) return [];
    return Object.values(this.state.publishers).filter(
      (p) => (p.ownerIdentityId && allowed.has(p.ownerIdentityId)) || allowed.has(p.id)
    );
  }

  public registerPublisherForOwner(params: {
    ownerIdentityId: string;
    payload: RegisterPublisherInput;
  }):
    | { ok: true; publisher: Publisher }
    | { ok: false; statusCode: 400 | 403 | 409; error: string; message: string } {
    const ownerId = sanitizeChannelText(params.ownerIdentityId, 80);
    const { payload } = params;
    const urlCheck = sanitizeAndVerifyOutboundUrl(payload.externalUrl, payload.platform);
    if (!urlCheck.isValid || !urlCheck.safeUrl) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CHANNEL_URL',
        message: urlCheck.errorAr || 'Channel URL failed HTTPS or platform verification.',
      };
    }

    const incomingCanonicalUrl =
      urlCheck.canonicalUrl || getCanonicalChannelUrl(urlCheck.safeUrl, payload.platform);
    const duplicate = Object.values(this.state.publishers).some(
      (p) => getCanonicalChannelUrl(p.externalUrl, p.platform) === incomingCanonicalUrl
    );
    if (duplicate) {
      return {
        ok: false,
        statusCode: 409,
        error: 'DUPLICATE_CHANNEL_URL',
        message: 'This channel URL is already registered.',
      };
    }

    const ownerChannels = this.listPublishersByOwner([ownerId]);
    const candidateEmails = new Set<string>();
    const candidatePhones = new Set<string>();
    const incomingCanonicalEmail = canonicalizeEmail(payload.contactEmail);
    const incomingPhoneDigits = normalizePhoneDigits(payload.contactPhone);
    if (incomingCanonicalEmail) candidateEmails.add(incomingCanonicalEmail);
    if (incomingPhoneDigits) candidatePhones.add(incomingPhoneDigits);
    for (const owned of ownerChannels) {
      const ownedEmail = canonicalizeEmail(owned.contactEmail);
      const ownedPhone = normalizePhoneDigits(owned.contactPhone);
      if (ownedEmail) candidateEmails.add(ownedEmail);
      if (ownedPhone) candidatePhones.add(ownedPhone);
    }

    const quotaMatches = Object.values(this.state.publishers).filter((p) => {
      if ((p.ownerIdentityId && p.ownerIdentityId === ownerId) || p.id === ownerId) {
        return true;
      }
      const pEmail = canonicalizeEmail(p.contactEmail);
      if (pEmail && candidateEmails.has(pEmail)) {
        return true;
      }
      const pPhone = normalizePhoneDigits(p.contactPhone);
      if (pPhone && candidatePhones.has(pPhone)) {
        return true;
      }
      return false;
    });

    if (quotaMatches.length >= 3) {
      return {
        ok: false,
        statusCode: 403,
        error: 'CHANNEL_QUOTA_EXCEEDED',
        message: 'Maximum 3 registered channels allowed per publisher owner.',
      };
    }

    const cleanEvidenceLinks: string[] = [];
    for (const rawEv of payload.evidenceLinks || []) {
      if (!rawEv) continue;
      const evCheck = sanitizeAndVerifyOutboundUrl(rawEv);
      if (!evCheck.isValid || !evCheck.safeUrl) {
        return {
          ok: false,
          statusCode: 400,
          error: 'INVALID_EVIDENCE_URL',
          message: evCheck.errorAr || 'Evidence URL failed HTTPS verification.',
        };
      }
      cleanEvidenceLinks.push(evCheck.safeUrl);
    }

    const now = new Date().toISOString();
    const id = `pub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const record = createRegisteredPublisherRecord({
      id,
      ownerId,
      safeUrl: urlCheck.safeUrl,
      cleanEvidenceLinks,
      payload,
      now,
    });
    this.state.publishers[id] = record;
    this.persistToDisk();
    return { ok: true, publisher: record };
  }

  public ensurePublisherBaseline(
    publisherId: string,
    baseline?: Partial<Publisher>,
    ownerIdentityId?: string
  ): Publisher {
    const existing = this.state.publishers[publisherId];
    if (existing) {
      if (ownerIdentityId && !existing.ownerIdentityId) {
        existing.ownerIdentityId = ownerIdentityId;
        this.persistToDisk();
      }
      return existing;
    }

    const now = new Date().toISOString();
    const urlCheck = baseline?.externalUrl
      ? sanitizeAndVerifyOutboundUrl(baseline.externalUrl, baseline.platform)
      : { isValid: false, safeUrl: undefined };
    const safeUrl = urlCheck.isValid && urlCheck.safeUrl ? urlCheck.safeUrl : '';
    const cleanEvidenceLinks = Array.isArray(baseline?.evidenceLinks)
      ? baseline.evidenceLinks
          .map((l) => sanitizeAndVerifyOutboundUrl(String(l)))
          .filter((r) => r.isValid && r.safeUrl)
          .map((r) => r.safeUrl!)
      : [];

    const record = buildBaselinePublisherRecord({
      publisherId,
      safeUrl,
      cleanEvidenceLinks,
      baseline,
      ownerIdentityId,
      now,
    });
    this.state.publishers[publisherId] = record;
    this.persistToDisk();
    return record;
  }

  public getPublisherProposals(publisherId: string): ChannelUpdateProposal[] {
    return this.state.proposals.filter((p) => p.publisherId === publisherId);
  }

  public listAllProposals(): ChannelUpdateProposal[] {
    return [...this.state.proposals];
  }

  public submitPublisherUpdateOrProposal(params: {
    publisherId: string;
    ownerIdentityId?: string;
    baselinePublisher?: Partial<Publisher>;
    safePatch?: Partial<Publisher>;
    changedFields?: SensitiveChannelField[];
    currentSnapshot?: Partial<Pick<Publisher, SensitiveChannelField>>;
    proposedChanges?: Partial<Pick<Publisher, SensitiveChannelField>>;
    justification?: string;
    submittedBy: string;
    ifMatchHeader?: string;
    expectedVersion?: unknown;
  }) {
    return executeSubmitProposal(
      {
        publishers: this.state.publishers,
        proposals: this.state.proposals,
        ensurePublisherBaseline: (id, base, ownerId) => this.ensurePublisherBaseline(id, base, ownerId),
        persist: () => this.persistToDisk(),
      },
      params
    );
  }

  public withdrawProposal(params: {
    publisherId: string;
    proposalId: string;
    ifMatchHeader?: string;
    expectedVersion?: unknown;
  }) {
    return executeWithdrawProposal(
      {
        publishers: this.state.publishers,
        proposals: this.state.proposals,
        ensurePublisherBaseline: (id, base, ownerId) => this.ensurePublisherBaseline(id, base, ownerId),
        persist: () => this.persistToDisk(),
      },
      params
    );
  }

  public decideProposal(params: {
    publisherId: string;
    proposalId: string;
    decision: 'APPROVED' | 'REJECTED';
    reviewerNotes: string;
    reviewerActor: string;
    ifMatchHeader?: string;
    expectedVersion?: unknown;
    isTargetSuspended?: boolean;
  }) {
    return executeDecideProposal(
      {
        publishers: this.state.publishers,
        proposals: this.state.proposals,
        ensurePublisherBaseline: (id, base, ownerId) => this.ensurePublisherBaseline(id, base, ownerId),
        persist: () => this.persistToDisk(),
      },
      params
    );
  }
}

export const v1Store = new V1SovereignStore();
