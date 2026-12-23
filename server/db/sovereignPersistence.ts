import { asc, desc, inArray, sql } from 'drizzle-orm';
import { db, isCloudSqlConfigured } from './index.ts';
import {
  auditLogs,
  channelProposals,
  notifications,
  profiles,
  publishers,
  reports,
  sovereignKvState,
  verificationQueue,
} from './schema.ts';
import type {
  ChannelUpdateProposal,
  Publisher,
  VerificationQueueItem,
} from '../../shared/types.ts';

export interface CloudSqlPersistedSnapshot {
  publishers: Publisher[];
  proposals: ChannelUpdateProposal[];
  profiles: Record<string, Record<string, unknown>>;
  auditLogs: Array<{
    id: string;
    sequenceNumber: number;
    serverTimestamp: string;
    actor: string;
    action: string;
    details: unknown;
    previousHash: string;
    recordHash: string;
  }>;
  reports: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
  verificationQueueItems: Array<{ item: VerificationQueueItem; revision: number }>;
  kvEntries: Record<string, unknown>;
}

export async function persistPublisherRow(pub: Publisher): Promise<void> {
  if (!isCloudSqlConfigured() || !pub?.id) return;
  try {
    await db
      .insert(publishers)
      .values({
        id: pub.id,
        ownerIdentityId: pub.ownerIdentityId ?? null,
        name: pub.name || 'Unnamed Channel',
        platform: pub.platform || 'YouTube',
        externalUrl: pub.externalUrl || '',
        status: pub.status || 'PENDING',
        verificationLevel: pub.verificationLevel || 'BASIC',
        lifecycleStage: pub.lifecycleStage || 'VERIFICATION_PENDING',
        fairScore: Math.round(Number(pub.fairScore) || 50),
        trustScore: Math.round(Number(pub.trustScore) || 50),
        totalVisits: Math.round(Number(pub.totalVisitsFromPlatform) || 0),
        version: Math.round(Number(pub.version) || 1),
        payload: pub as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: publishers.id,
        set: {
          ownerIdentityId: pub.ownerIdentityId ?? null,
          name: pub.name || 'Unnamed Channel',
          platform: pub.platform || 'YouTube',
          externalUrl: pub.externalUrl || '',
          status: pub.status || 'PENDING',
          verificationLevel: pub.verificationLevel || 'BASIC',
          lifecycleStage: pub.lifecycleStage || 'VERIFICATION_PENDING',
          fairScore: Math.round(Number(pub.fairScore) || 50),
          trustScore: Math.round(Number(pub.trustScore) || 50),
          totalVisits: Math.round(Number(pub.totalVisitsFromPlatform) || 0),
          version: Math.round(Number(pub.version) || 1),
          payload: pub as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('[CloudSQL] persistPublisherRow failed:', error);
  }
}

export async function persistPublishersBatch(pubs: Publisher[]): Promise<void> {
  if (!isCloudSqlConfigured() || !Array.isArray(pubs) || pubs.length === 0) return;
  for (const pub of pubs) {
    await persistPublisherRow(pub);
  }
}

export async function persistProposalRow(proposal: ChannelUpdateProposal): Promise<void> {
  if (!isCloudSqlConfigured() || !proposal?.id) return;
  try {
    await db
      .insert(channelProposals)
      .values({
        id: proposal.id,
        publisherId: proposal.publisherId,
        status: proposal.status || 'PENDING',
        payload: proposal as unknown as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: channelProposals.id,
        set: {
          status: proposal.status || 'PENDING',
          payload: proposal as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('[CloudSQL] persistProposalRow failed:', error);
  }
}

export async function persistProfileRow(profile: {
  id: string;
  role: string;
  version: number;
  [key: string]: unknown;
}): Promise<void> {
  if (!isCloudSqlConfigured() || !profile?.id) return;
  try {
    await db
      .insert(profiles)
      .values({
        id: profile.id,
        role: profile.role || 'SUPPORTER',
        version: Math.round(Number(profile.version) || 1),
        payload: profile,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: profiles.id,
        set: {
          role: profile.role || 'SUPPORTER',
          version: Math.round(Number(profile.version) || 1),
          payload: profile,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error('[CloudSQL] persistProfileRow failed:', error);
  }
}

function isSequenceUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const errObj = error as {
    code?: string;
    constraint?: string;
    cause?: { code?: string; constraint?: string };
    message?: string;
  };
  const code = errObj.code ?? errObj.cause?.code;
  const constraint = errObj.constraint ?? errObj.cause?.constraint ?? '';
  if (code !== '23505') return false;
  return !constraint || constraint.includes('sequence_number');
}

export async function getMaxAuditSequenceNumber(): Promise<number> {
  if (!isCloudSqlConfigured()) return 0;
  const rows = await db
    .select({ maxSeq: sql<number>`coalesce(max(${auditLogs.sequenceNumber}), 0)::int` })
    .from(auditLogs);
  return Number(rows[0]?.maxSeq) || 0;
}

export async function persistAuditRecordRow(
  record: {
    id: string;
    sequenceNumber: number;
    serverTimestamp: string;
    actor: string;
    action: string;
    details: unknown;
    previousHash: string;
    recordHash: string;
  },
  onSequenceConflict?: (dbMaxSeq: number) => {
    id: string;
    sequenceNumber: number;
    serverTimestamp: string;
    actor: string;
    action: string;
    details: unknown;
    previousHash: string;
    recordHash: string;
  }
): Promise<void> {
  if (!isCloudSqlConfigured() || !record?.id) return;
  let current = record;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await db
        .insert(auditLogs)
        .values({
          id: current.id,
          sequenceNumber: current.sequenceNumber,
          serverTimestamp: current.serverTimestamp,
          actor: current.actor,
          action: current.action,
          details: (current.details ?? {}) as Record<string, unknown>,
          previousHash: current.previousHash,
          recordHash: current.recordHash,
        })
        .onConflictDoNothing({ target: auditLogs.id });
      return;
    } catch (error) {
      if (attempt === 0 && onSequenceConflict && isSequenceUniqueViolation(error)) {
        try {
          const dbMaxSeq = await getMaxAuditSequenceNumber();
          current = onSequenceConflict(dbMaxSeq);
          continue;
        } catch (retryError) {
          console.error('[CloudSQL] persistAuditRecordRow resync failed:', retryError);
          return;
        }
      }
      console.error('[CloudSQL] persistAuditRecordRow failed:', error);
      return;
    }
  }
}

export async function persistReportRow(report: {
  id: string;
  publisherId: string;
  status: string;
  [key: string]: unknown;
}): Promise<void> {
  if (!isCloudSqlConfigured() || !report?.id) return;
  try {
    await db
      .insert(reports)
      .values({
        id: report.id,
        publisherId: report.publisherId,
        status: report.status || 'OPEN',
        payload: report,
      })
      .onConflictDoUpdate({
        target: reports.id,
        set: {
          status: report.status || 'OPEN',
          payload: report,
        },
      });
  } catch (error) {
    console.error('[CloudSQL] persistReportRow failed:', error);
  }
}

export async function persistNotificationRow(notif: {
  id: string;
  targetRole?: string;
  recipientId?: string;
  [key: string]: unknown;
}): Promise<void> {
  if (!isCloudSqlConfigured() || !notif?.id) return;
  try {
    await db
      .insert(notifications)
      .values({
        id: notif.id,
        targetRole: notif.targetRole || 'ALL',
        recipientId: notif.recipientId ?? null,
        payload: notif,
      })
      .onConflictDoUpdate({
        target: notifications.id,
        set: {
          targetRole: notif.targetRole || 'ALL',
          recipientId: notif.recipientId ?? null,
          payload: notif,
        },
      });
  } catch (error) {
    console.error('[CloudSQL] persistNotificationRow failed:', error);
  }
}

export async function deleteNotificationRows(ids: string[]): Promise<void> {
  if (!isCloudSqlConfigured() || ids.length === 0) return;
  try {
    await db.delete(notifications).where(inArray(notifications.id, ids));
  } catch (error) {
    console.error('[CloudSQL] deleteNotificationRows failed:', error);
  }
}

export async function persistVerificationQueueSnapshot(
  items: VerificationQueueItem[],
  revision: number
): Promise<void> {
  if (!isCloudSqlConfigured()) return;
  try {
    for (const item of items) {
      await db
        .insert(verificationQueue)
        .values({
          id: item.id,
          publisherId: item.publisherId,
          reviewStatus: item.reviewStatus,
          revision,
          payload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: verificationQueue.id,
          set: {
            reviewStatus: item.reviewStatus,
            revision,
            payload: item as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    }
  } catch (error) {
    console.error('[CloudSQL] persistVerificationQueueSnapshot failed:', error);
  }
}

export async function persistKvState(
  key: string,
  category: string,
  payload: unknown
): Promise<void> {
  if (!isCloudSqlConfigured() || !key) return;
  try {
    await db
      .insert(sovereignKvState)
      .values({
        key,
        category,
        payload: (payload ?? {}) as Record<string, unknown>,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: sovereignKvState.key,
        set: {
          category,
          payload: (payload ?? {}) as Record<string, unknown>,
          updatedAt: new Date(),
        },
      });
  } catch (error) {
    console.error(`[CloudSQL] persistKvState(${key}) failed:`, error);
  }
}

export async function loadCloudSqlSnapshot(): Promise<CloudSqlPersistedSnapshot | null> {
  if (!isCloudSqlConfigured()) return null;
  try {
    const [pubRows, propRows, profRows, auditRows, repRows, notifRows, vqRows, kvRows] =
      await Promise.all([
        db.select().from(publishers),
        db.select().from(channelProposals),
        db.select().from(profiles),
        db.select().from(auditLogs).orderBy(asc(auditLogs.sequenceNumber)),
        db.select().from(reports).orderBy(desc(reports.createdAt)),
        db.select().from(notifications).orderBy(desc(notifications.createdAt)),
        db.select().from(verificationQueue),
        db.select().from(sovereignKvState),
      ]);

    const profileMap: Record<string, Record<string, unknown>> = {};
    for (const row of profRows) {
      profileMap[row.id] = row.payload as Record<string, unknown>;
    }
    const kvEntries: Record<string, unknown> = {};
    for (const row of kvRows) {
      kvEntries[row.key] = row.payload;
    }

    return {
      publishers: pubRows.map((r) => r.payload as Publisher),
      proposals: propRows.map((r) => r.payload as ChannelUpdateProposal),
      profiles: profileMap,
      auditLogs: auditRows.map((r) => ({
        id: r.id,
        sequenceNumber: r.sequenceNumber,
        serverTimestamp: r.serverTimestamp,
        actor: r.actor,
        action: r.action,
        details: r.details,
        previousHash: r.previousHash,
        recordHash: r.recordHash,
      })),
      reports: repRows.map((r) => r.payload as Record<string, unknown>),
      notifications: notifRows.map((r) => r.payload as Record<string, unknown>),
      verificationQueueItems: vqRows.map((r) => ({
        item: r.payload as VerificationQueueItem,
        revision: r.revision,
      })),
      kvEntries,
    };
  } catch (error) {
    console.error('[CloudSQL] loadCloudSqlSnapshot failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}
