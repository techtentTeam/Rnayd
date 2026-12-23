import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { z } from 'zod';
import { AuthenticatedRequest, requireGovernanceRoles } from './governanceAuth.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistKvState } from './db/sovereignPersistence.ts';
import { formatETag } from './etagConcurrency.ts';
import { VerificationQueueStore, verificationQueueStore } from './verificationQueueStore.ts';
import { SupervisorLinksStore, supervisorLinksStore } from './supervisorLinksStore.ts';
import { V1SovereignStore, v1Store } from './v1Store.ts';
import { adminConsoleStore } from './adminConsoleStore.ts';
import type { UserRole, VerificationQueueItem, VerificationTier } from '../shared/types.ts';

export interface FairWeightsRecord {
  visitsWeight: number;
  verificationWeight: number;
  trustScoreWeight: number;
  reportPenaltyWeight: number;
  recencyWeight: number;
  lifecycleStageWeight: number;
}

const FAIR_WEIGHTS_FILE = path.resolve(process.cwd(), '.sovereign_fair_weights.json');

const DEFAULT_WEIGHTS: FairWeightsRecord = {
  visitsWeight: 30,
  verificationWeight: 20,
  trustScoreWeight: 15,
  reportPenaltyWeight: 15,
  recencyWeight: 10,
  lifecycleStageWeight: 10,
};

const WEIGHT_KEYS: readonly (keyof FairWeightsRecord)[] = [
  'visitsWeight',
  'verificationWeight',
  'trustScoreWeight',
  'reportPenaltyWeight',
  'recencyWeight',
  'lifecycleStageWeight',
];

const VALID_REVIEW_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED', 'NEEDS_INFO']);
const NOMINATION_ROLES: readonly UserRole[] = [
  'SUPPORTER',
  'CONTENT_SUPPORTER',
  'CELEBRITY',
  'PUBLISHER',
  'ADMIN',
  'AUDITOR',
];

let currentFairWeights: FairWeightsRecord = { ...DEFAULT_WEIGHTS };
try {
  if (fs.existsSync(FAIR_WEIGHTS_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(FAIR_WEIGHTS_FILE, 'utf-8'));
    if (parsed && typeof parsed === 'object') {
      currentFairWeights = { ...DEFAULT_WEIGHTS, ...parsed };
    }
  }
} catch (err) {
  console.warn('[FAIR ENGINE] Weights load fallback:', err);
}

export function getCurrentFairWeights(): FairWeightsRecord {
  return { ...currentFairWeights };
}

export function hydrateFairWeightsFromCloudSql(weights: Partial<FairWeightsRecord>): void {
  if (weights && typeof weights === 'object') {
    currentFairWeights = { ...DEFAULT_WEIGHTS, ...weights };
  }
}

function validateWeightsPayload(raw: unknown): FairWeightsRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const next: FairWeightsRecord = { ...currentFairWeights };
  for (const key of WEIGHT_KEYS) {
    if (candidate[key] !== undefined) {
      const val = Number(candidate[key]);
      if (!Number.isFinite(val) || val < 0 || val > 100) {
        return null;
      }
      next[key] = Math.round(val);
    }
  }
  return next;
}

function validateQueueItems(raw: unknown): VerificationQueueItem[] | null {
  const list = Array.isArray(raw)
    ? raw
    : raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items)
      ? (raw as { items: unknown[] }).items
      : null;
  if (!list) return null;
  for (const item of list) {
    if (!item || typeof item !== 'object') return null;
    const rec = item as Record<string, unknown>;
    if (typeof rec.id !== 'string' || !rec.id.trim()) return null;
    if (typeof rec.reviewStatus !== 'string' || !VALID_REVIEW_STATUSES.has(rec.reviewStatus)) return null;
  }
  return list as VerificationQueueItem[];
}

const verificationDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED', 'NEEDS_INFO']),
  reviewerNotes: z.string().max(600).optional(),
  approvedTier: z.enum(['BASIC', 'GOLD', 'PLATINUM']).optional(),
  totalRubricScore: z.number().min(0).max(100).optional(),
  rubricScores: z
    .object({
      identityAuthenticity: z.number().min(0).max(25),
      fieldPresenceProof: z.number().min(0).max(25),
      channelIntegrity: z.number().min(0).max(25),
      humanitarianAlignment: z.number().min(0).max(25),
    })
    .optional(),
  expectedRevision: z.union([z.number(), z.string()]).optional(),
});

const supervisorNominationSchema = z.object({
  supporterId: z.string().max(80).optional().default('SUP-AUTH'),
  supporterName: z.string().min(1).max(100),
  nomineeName: z.string().min(1).max(100),
  targetUrl: z.string().min(8).max(300),
  notes: z.string().max(400).optional().default(''),
});

const supervisorLinkDecisionSchema = z.object({
  decision: z.enum(['APPROVE', 'REJECT']),
});

export interface GovernanceRoutesOptions {
  queueStore?: VerificationQueueStore;
  linksStore?: SupervisorLinksStore;
  publisherStore?: V1SovereignStore;
}

export function registerGovernanceRoutes(
  app: Express,
  options: GovernanceRoutesOptions = {}
): void {
  const queueStore = options.queueStore || verificationQueueStore;
  const linksStore = options.linksStore || supervisorLinksStore;
  const publisherStore = options.publisherStore || v1Store;

  app.get('/api/governance/fair-weights', (_req, res) => {
    res.json({
      status: 'ok',
      weights: currentFairWeights,
      authoritySource: 'SOURCE_OF_TRUTH',
      timestamp: new Date().toISOString(),
    });
  });

  app.put(
    '/api/governance/fair-weights',
    requireGovernanceRoles(['ADMIN'], { allowCron: true, ssotReference: 'SOVP-INT-FAIRSCORE-001' }),
    (req: AuthenticatedRequest, res) => {
      const { newWeights, oldWeights, reason } = req.body || {};
      if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
        return res.status(400).json({
          error: 'JUSTIFICATION_REQUIRED',
          message: 'A detailed justification reason (minimum 5 characters) is mandatory to modify algorithmic fairness weights.',
        });
      }

      const validatedWeights = validateWeightsPayload(newWeights);
      if (!validatedWeights) {
        return res.status(400).json({
          error: 'INVALID_WEIGHTS_PAYLOAD',
          message: 'All FairEngine weights must be finite numbers between 0 and 100.',
        });
      }

      const actor = req.isCronAuth
        ? 'SYSTEM_SUPERVISOR'
        : `ADMIN_AUTHORITY:${req.authSession?.sub || 'ADMIN'}`;

      const logItem = appendSovereignAuditRecord(actor, 'FAIR_ENGINE_WEIGHTS_MODIFIED', {
        actionType: 'FAIR_ENGINE_WEIGHTS_MODIFIED',
        oldWeights: oldWeights || currentFairWeights,
        newWeights: validatedWeights,
        reason: reason.trim(),
        clientIp: req.ip || 'internal',
      });

      currentFairWeights = validatedWeights;
      try {
        atomicWriteJsonSync(FAIR_WEIGHTS_FILE, currentFairWeights);
        void persistKvState('fair_weights', 'GOVERNANCE', currentFairWeights);
      } catch (err) {
        console.error('[FAIR ENGINE] Failed to persist weights:', err);
      }

      return res.json({
        status: 'WEIGHTS_UPDATED_AND_AUDITED',
        weights: currentFairWeights,
        auditRecordId: logItem.id,
        sequenceNumber: logItem.sequenceNumber,
        recordHash: logItem.recordHash,
        serverTimestamp: logItem.serverTimestamp,
        authoritySource: 'SOURCE_OF_TRUTH',
        ssotReference: 'SOVP-INT-FAIRSCORE-001',
      });
    }
  );

  app.get(
    '/api/verification/queue',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (_req, res) => {
      const state = queueStore.syncMissingPendingPublishers(publisherStore.listAllPublishers());
      const etag = formatETag(state.revision);
      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-cache');
      res.json({
        status: 'ok',
        revision: state.revision,
        etag,
        updatedAt: state.updatedAt,
        count: state.items.length,
        items: state.items,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.put(
    '/api/verification/queue',
    requireGovernanceRoles(['ADMIN'], { allowCron: true, ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const validatedItems = validateQueueItems(req.body);
      if (!validatedItems) {
        return res.status(400).json({
          error: 'INVALID_VERIFICATION_QUEUE',
          message: 'Verification queue payload must be an array of valid queue items.',
        });
      }

      const expectedRevision =
        req.body && !Array.isArray(req.body) && typeof req.body === 'object'
          ? (req.body as { expectedRevision?: unknown }).expectedRevision
          : undefined;

      const replaceRes = queueStore.replaceQueue(validatedItems, {
        ifMatchHeader: req.header('if-match'),
        expectedRevision,
      });

      if (!replaceRes.ok) {
        const conflictETag = formatETag(replaceRes.currentRevision);
        res.setHeader('ETag', conflictETag);
        return res.status(412).json({
          error: 'VERSION_CONFLICT',
          message: 'Verification queue revision mismatch. Refresh latest queue before syncing.',
          currentRevision: replaceRes.currentRevision,
          currentETag: conflictETag,
          items: replaceRes.items,
          ssotReference: 'SOVP-V1-CONCURRENCY-001',
        });
      }

      const actor = req.isCronAuth
        ? 'SYSTEM_SUPERVISOR'
        : `${req.authSession?.role || 'ADMIN'}_AUTHORITY:${req.authSession?.sub || 'UNKNOWN'}`;
      appendSovereignAuditRecord(actor, 'VERIFICATION_QUEUE_SYNCED', {
        revision: replaceRes.state.revision,
        count: replaceRes.state.items.length,
      });

      const etag = formatETag(replaceRes.state.revision);
      res.setHeader('ETag', etag);
      return res.json({
        status: 'synced',
        count: replaceRes.state.items.length,
        revision: replaceRes.state.revision,
        etag,
        items: replaceRes.state.items,
        authoritySource: 'SOURCE_OF_TRUTH',
        timestamp: replaceRes.state.updatedAt,
      });
    }
  );

  app.patch(
    '/api/verification/queue/:id/decision',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = verificationDecisionSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_VERIFICATION_DECISION',
          message: parsed.error.issues[0]?.message || 'Invalid verification decision payload.',
        });
      }

      const targetId = req.params.id;
      const currentState = queueStore.syncMissingPendingPublishers(publisherStore.listAllPublishers());
      const existingItem = currentState.items.find(
        (it) => it.id === targetId || it.publisherId === targetId
      );
      const inferredPublisherId = existingItem?.publisherId || targetId.replace(/^vq-/, '');
      if (
        parsed.data.decision === 'APPROVED' &&
        adminConsoleStore.hasActiveRestriction('PUBLISHER', inferredPublisherId, 'FREEZE_TIER_UPGRADE')
      ) {
        return res.status(409).json({
          error: 'TIER_UPGRADE_FROZEN',
          message: 'Verification tier upgrade is currently frozen by an active governance restriction.',
          ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001',
        });
      }
      const fallbackPublisher = publisherStore.getPublisher(inferredPublisherId);

      const decideRes = queueStore.decideItem({
        itemIdOrPublisherId: targetId,
        decision: parsed.data.decision,
        reviewerNotes: parsed.data.reviewerNotes,
        rubricScores: parsed.data.rubricScores,
        totalRubricScore: parsed.data.totalRubricScore,
        fallbackPublisher,
        lockOptions: {
          ifMatchHeader: req.header('if-match'),
          expectedRevision: parsed.data.expectedRevision,
        },
      });

      if (!decideRes.ok) {
        const conflictETag = formatETag(decideRes.currentRevision);
        res.setHeader('ETag', conflictETag);
        return res.status(decideRes.statusCode).json({
          error: decideRes.error,
          message: decideRes.message,
          currentRevision: decideRes.currentRevision,
          currentETag: conflictETag,
          items: decideRes.items,
        });
      }

      let updatedPublisher: ReturnType<V1SovereignStore['updatePublisherGovernanceStatus']> | null = null;
      if (parsed.data.decision === 'APPROVED') {
        let resolvedTier: VerificationTier = parsed.data.approvedTier || 'GOLD';
        if (typeof parsed.data.totalRubricScore === 'number') {
          if (parsed.data.totalRubricScore >= 90) resolvedTier = 'PLATINUM';
          else if (parsed.data.totalRubricScore >= 70) resolvedTier = 'GOLD';
          else resolvedTier = 'BASIC';
        }
        updatedPublisher = publisherStore.updatePublisherGovernanceStatus({
          publisherId: decideRes.item.publisherId,
          status: 'VERIFIED',
          verificationLevel: resolvedTier,
          lifecycleStage: 'ACTIVE_SUPPORT',
          dormantReason: null,
          ...(typeof parsed.data.totalRubricScore === 'number'
            ? { trustScore: parsed.data.totalRubricScore }
            : {}),
          ...(parsed.data.rubricScores ? { rubricScores: parsed.data.rubricScores } : {}),
        });
      }

      const session = req.authSession!;
      appendSovereignAuditRecord(`${session.role}_AUTHORITY:${session.sub}`, 'VERIFICATION_QUEUE_DECIDED', {
        queueItemId: decideRes.item.id,
        publisherId: decideRes.item.publisherId,
        decision: parsed.data.decision,
        revision: decideRes.state.revision,
        publisherSynced: Boolean(updatedPublisher && updatedPublisher.ok),
      });

      const etag = formatETag(decideRes.state.revision);
      res.setHeader('ETag', etag);
      return res.json({
        status: 'ok',
        item: decideRes.item,
        publisher: updatedPublisher && updatedPublisher.ok ? updatedPublisher.publisher : undefined,
        revision: decideRes.state.revision,
        etag,
        items: decideRes.state.items,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.get(
    '/api/supervisor/links',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (_req, res) => {
      const directoryUrls = publisherStore.listPublicPublishers().map((p) => p.externalUrl);
      const links = linksStore.listPendingLinks(directoryUrls);
      return res.json({
        status: 'ok',
        count: links.length,
        links,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.post(
    '/api/supervisor/links',
    requireGovernanceRoles(NOMINATION_ROLES, { ssotReference: 'SOVP-SUPERVISOR-LINKS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = supervisorNominationSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_SUPERVISOR_NOMINATION',
          message: parsed.error.issues[0]?.message || 'Invalid link nomination payload.',
        });
      }
      const session = req.authSession!;
      const result = linksStore.submitNomination({
        supporterId: session.recipientId || session.sub || parsed.data.supporterId,
        supporterName: parsed.data.supporterName,
        nomineeName: parsed.data.nomineeName,
        targetUrl: parsed.data.targetUrl,
        notes: parsed.data.notes,
      });
      if (!result.ok) {
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }
      return res.status(201).json({
        status: 'created',
        link: result.link,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.post(
    '/api/supervisor/links/:id/decision',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = supervisorLinkDecisionSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_SUPERVISOR_LINK_DECISION',
          message: 'Decision must be APPROVE or REJECT.',
        });
      }
      const result = linksStore.decideLink(req.params.id, parsed.data.decision);
      if (!result.ok) {
        return res.status(result.statusCode).json({ error: result.error });
      }
      const session = req.authSession!;
      appendSovereignAuditRecord(`${session.role}_AUTHORITY:${session.sub}`, 'SUPERVISOR_LINK_DECIDED', {
        linkId: result.link.id,
        decision: parsed.data.decision,
        targetUrl: result.link.targetUrl,
      });
      return res.json({
        status: 'ok',
        link: result.link,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );
}
