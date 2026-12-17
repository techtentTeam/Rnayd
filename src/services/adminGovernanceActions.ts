import {
  AuditLog,
  Publisher,
  RubricScores,
  VerificationQueueItem,
  VerificationTier,
} from '../types';
import { transitionPublisherState } from '../lib/publisherStateMachine';
import { apiAdapter } from './apiAdapter';

export interface GovernanceSyncResult {
  ok: boolean;
  error?: string;
  conflict?: boolean;
  items?: VerificationQueueItem[];
  publisher?: Publisher;
}

export function buildApprovedPublisherSnapshot(
  publisher: Publisher,
  approvedTier: VerificationTier,
  totalRubric?: number,
  rubricScores?: RubricScores
): Publisher {
  const transition = transitionPublisherState(publisher, 'VERIFIED', {
    actorRole: 'REVIEWER',
    reason: 'اعتماد رسمي صادر من لجنة التحقق والحوكمة',
  });

  const baseUpdated =
    transition.isLegal && transition.updatedPublisher ? transition.updatedPublisher : publisher;

  return {
    ...baseUpdated,
    status: 'VERIFIED',
    verificationLevel: approvedTier,
    lifecycleStage: 'ACTIVE_SUPPORT',
    dormantReason: undefined,
    trustScore: totalRubric !== undefined ? totalRubric : publisher.trustScore || 85,
    rubricScores: rubricScores || publisher.rubricScores,
  };
}

export function buildReactivatedPublisherSnapshot(
  publisher: Publisher,
  reactivatedAt: string
): { isLegal: boolean; updatedPublisher?: Publisher; error?: string } {
  const transition = transitionPublisherState(publisher, 'VERIFIED', {
    actorRole: 'ADMIN',
    reason: 'إعادة تنشيط يدوية للقناة الخاملة من غرفة العمليات',
  });

  if (!transition.isLegal || !transition.updatedPublisher) {
    return {
      isLegal: false,
      error: transition.error || 'ILLEGAL_REACTIVATION_TRANSITION',
    };
  }

  return {
    isLegal: true,
    updatedPublisher: {
      ...transition.updatedPublisher,
      dormantReason: undefined,
      lastPublishDate: reactivatedAt,
    },
  };
}

export async function persistVerificationApprovalToServer(params: {
  item: VerificationQueueItem;
  updatedQueue: VerificationQueueItem[];
  approvedTier: VerificationTier;
  reviewerNotes?: string;
  totalRubric?: number;
  rubricScores?: RubricScores;
}): Promise<GovernanceSyncResult> {
  const decidedItem = params.updatedQueue.find((q) => q.id === params.item.id);
  const res = await apiAdapter.decideVerificationQueueItem({
    itemId: params.item.id,
    decision: 'APPROVED',
    reviewerNotes: params.reviewerNotes || decidedItem?.reviewerNotes,
    approvedTier: params.approvedTier,
    totalRubricScore: params.totalRubric,
    rubricScores: params.rubricScores,
  });

  if (!res.success) {
    return {
      ok: false,
      conflict: res.conflict,
      items: res.items,
      error: res.error || 'VERIFICATION_QUEUE_DECISION_FAILED',
    };
  }
  return {
    ok: true,
    items: res.items,
    publisher: res.publisher,
  };
}

export async function persistReactivationToServer(
  publisherId: string,
  reactivatedAt: string,
  auditLog: AuditLog
): Promise<GovernanceSyncResult> {
  const res = await apiAdapter.syncPublisherGovernanceStatus(publisherId, {
    status: 'VERIFIED',
    dormantReason: null,
    lastPublishDate: reactivatedAt,
  });

  if (!res.success) {
    return { ok: false, error: res.error || 'REACTIVATION_SYNC_FAILED' };
  }

  await apiAdapter.syncAuditLog(auditLog).catch((err) => {
    console.error('Error in Noor Al-Amani Module:', err);
  });
  return { ok: true };
}

export async function syncDormantTransitionsToServer(
  previousPublishers: Publisher[],
  nextPublishers: Publisher[]
): Promise<{ syncedCount: number; failedIds: string[] }> {
  const previousById = new Map(previousPublishers.map((p) => [p.id, p]));
  const changed = nextPublishers.filter((nextPub) => {
    const prevPub = previousById.get(nextPub.id);
    return prevPub && prevPub.status !== nextPub.status && (nextPub.status === 'DORMANT_CHANNEL' || nextPub.status === 'VERIFIED');
  });

  if (changed.length === 0) {
    return { syncedCount: 0, failedIds: [] };
  }

  const results = await Promise.all(
    changed.map(async (pub) => {
      const res = await apiAdapter.syncPublisherGovernanceStatus(pub.id, {
        status: pub.status,
        dormantReason: pub.status === 'DORMANT_CHANNEL' ? pub.dormantReason || 'تجاوز عتبة الخمول (45 يوماً)' : null,
        ...(pub.lastPublishDate ? { lastPublishDate: pub.lastPublishDate } : {}),
      });
      return { id: pub.id, ok: res.success };
    })
  );

  return {
    syncedCount: results.filter((r) => r.ok).length,
    failedIds: results.filter((r) => !r.ok).map((r) => r.id),
  };
}
