import type { Express, Response } from 'express';
import {
  AuthenticatedRequest,
  requireGovernanceRoles,
} from './governanceAuth.ts';
import type { Publisher, UserRole } from '../shared/types.ts';
import { formatETag, V1SovereignStore } from './v1Store.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';
import { getCurrentFairWeights } from './governanceRoutes.ts';
import { VerificationQueueStore, verificationQueueStore } from './verificationQueueStore.ts';
import { adminConsoleStore } from './adminConsoleStore.ts';
import { sortPublishersByFairness } from '../shared/fairEngine.ts';
import {
  extractSessionOwnerIds,
  governanceStatusUpdateSchema,
  proposalDecisionSchema,
  proposalSubmissionSchema,
  registerPublisherSchema,
  verifyPublisherOwnership,
} from './v1ProposalSchemas.ts';

const PROPOSAL_READ_ROLES: readonly UserRole[] = ['PUBLISHER', 'ADMIN', 'AUDITOR'];
const PROPOSAL_WRITE_ROLES: readonly UserRole[] = ['PUBLISHER', 'ADMIN'];

function isPublisherSuspended(
  role: UserRole,
  ownerIds: string[],
  publisherId?: string,
  publisher?: Publisher | null
): boolean {
  if (role === 'ADMIN') return false;
  if (publisher?.status === 'SUSPENDED') return true;
  if (publisherId && adminConsoleStore.hasActiveRestriction('PUBLISHER', publisherId, 'SUSPEND_ACCOUNT')) return true;
  return ownerIds.some((id) => adminConsoleStore.hasActiveRestriction('PUBLISHER', id, 'SUSPEND_ACCOUNT'));
}

function sendConflict(
  res: Response,
  statusCode: 409 | 412,
  currentVersion: number,
  currentETag: string,
  message: string
) {
  res.setHeader('ETag', currentETag);
  return res.status(statusCode).json({
    error: 'VERSION_CONFLICT',
    message,
    currentVersion,
    currentETag,
    ssotReference: 'SOVP-V1-CONCURRENCY-001',
  });
}

export function registerV1ProposalRoutes(
  app: Express,
  store: V1SovereignStore,
  queueStore: VerificationQueueStore = verificationQueueStore
): void {
  app.get('/api/v1/publishers', (_req, res) => {
    const fairWeights = getCurrentFairWeights();
    const hiddenIds = adminConsoleStore.getHiddenPublisherIds();
    const visiblePublishers = (store.listPublicPublishers() as Publisher[]).filter(
      (pub) => !hiddenIds.has(pub.id)
    );
    const publishers = sortPublishersByFairness(visiblePublishers, fairWeights);
    res.setHeader('Cache-Control', 'public, no-cache');
    return res.json({
      status: 'ok',
      total: publishers.length,
      publishers,
      visitTimeline: store.getVisitTimelineSummary(),
      fairWeights,
      rankingAuthority: 'SERVER_FAIR_ENGINE',
      authoritySource: 'SOURCE_OF_TRUTH',
      timestamp: new Date().toISOString(),
    });
  });

  app.get(
    '/api/v1/publishers/mine',
    requireGovernanceRoles(PROPOSAL_READ_ROLES, { ssotReference: 'SOVP-V1-PUBLISHER-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const ownerIds = extractSessionOwnerIds(session);
      const publishers = store.listPublishersByOwner(ownerIds);
      return res.json({
        status: 'ok',
        total: publishers.length,
        publishers,
      });
    }
  );

  app.post(
    '/api/v1/publishers',
    requireGovernanceRoles(PROPOSAL_WRITE_ROLES, { ssotReference: 'SOVP-V1-PUBLISHER-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = registerPublisherSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_PUBLISHER_REGISTRATION',
          message: parsed.error.issues[0]?.message || 'Invalid publisher registration payload.',
        });
      }

      const session = req.authSession!;
      const ownerIds = extractSessionOwnerIds(session);
      const ownerIdentityId = ownerIds[0];
      if (!ownerIdentityId) {
        return res.status(403).json({
          error: 'FORBIDDEN_CHANNEL_OWNERSHIP',
          message: 'Authenticated publisher owner identity is required.',
          ssotReference: 'SOVP-SEC-IDOR-001',
        });
      }

      if (isPublisherSuspended(session.role, ownerIds)) {
        return res.status(403).json({
          error: 'PUBLISHER_ACCOUNT_SUSPENDED',
          message: 'تم تعليق صلاحية النشر لهذا الحساب بموجب قيد إداري نشط.',
        });
      }

      const result = store.registerPublisherForOwner({
        ownerIdentityId,
        payload: parsed.data,
      });
      if (!result.ok) {
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const version = result.publisher.version || 1;
      const etag = formatETag(version);
      res.setHeader('ETag', etag);
      const emailVerifiedFromSession = Array.isArray(session.amr) && session.amr.includes('email_verified');
      const enqueued = queueStore.enqueuePublisher(result.publisher, { emailVerifiedFromSession });

      appendSovereignAuditRecord(`${session.role}:${session.sub}`, 'PUBLISHER_CHANNEL_REGISTERED', {
        publisherId: result.publisher.id,
        platform: result.publisher.platform,
        ownerIdentityId,
        verificationQueueId: enqueued.item.id,
      });

      return res.status(201).json({
        status: 'created',
        publisher: result.publisher,
        verificationQueueItem: enqueued.item,
        verificationQueueRevision: enqueued.revision,
        version,
        etag,
      });
    }
  );

  app.patch(
    '/api/v1/publishers/:id/governance-status',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = governanceStatusUpdateSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_GOVERNANCE_STATUS_PAYLOAD',
          message: parsed.error.issues[0]?.message || 'Invalid publisher governance status payload.',
        });
      }

      if (
        parsed.data.verificationLevel &&
        adminConsoleStore.hasActiveRestriction('PUBLISHER', req.params.id, 'FREEZE_TIER_UPGRADE')
      ) {
        return res.status(409).json({
          error: 'TIER_UPGRADE_FROZEN',
          message: 'Publisher verification tier changes are frozen by an active governance restriction.',
          ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001',
        });
      }

      const result = store.updatePublisherGovernanceStatus({
        publisherId: req.params.id,
        ...parsed.data,
      });

      if (!result.ok) {
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const version = result.publisher.version || 1;
      const etag = formatETag(version);
      res.setHeader('ETag', etag);

      const session = req.authSession!;
      appendSovereignAuditRecord(
        `${session.role}_AUTHORITY:${session.sub}`,
        'PUBLISHER_GOVERNANCE_STATUS_UPDATED',
        {
          publisherId: req.params.id,
          status: parsed.data.status,
          verificationLevel: parsed.data.verificationLevel,
          lifecycleStage: parsed.data.lifecycleStage,
          trustScore: parsed.data.trustScore,
        }
      );

      return res.json({
        status: 'updated',
        publisher: result.publisher,
        version,
        etag,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.get(
    '/api/v1/publishers/:id/proposals',
    requireGovernanceRoles(PROPOSAL_READ_ROLES, { ssotReference: 'SOVP-V1-PROPOSAL-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const publisherId = req.params.id;
      const publisher = store.getPublisher(publisherId);
      const ownership = verifyPublisherOwnership(session, publisherId, publisher, { readOnly: true });
      if (!ownership.ok) {
        return res.status(403).json({
          error: 'FORBIDDEN_CHANNEL_OWNERSHIP',
          message: 'You do not have ownership permission for this channel.',
          ssotReference: 'SOVP-SEC-IDOR-001',
        });
      }

      const proposals = store.getPublisherProposals(publisherId);
      const version = publisher?.version || 1;
      const etag = formatETag(version);
      res.setHeader('ETag', etag);
      return res.json({
        status: 'ok',
        publisherId,
        publisherVersion: version,
        etag,
        total: proposals.length,
        proposals,
      });
    }
  );

  app.post(
    '/api/v1/publishers/:id/proposals',
    requireGovernanceRoles(PROPOSAL_WRITE_ROLES, { ssotReference: 'SOVP-V1-PROPOSAL-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const publisherId = req.params.id;
      const existingPublisher = store.getPublisher(publisherId);
      const ownership = verifyPublisherOwnership(session, publisherId, existingPublisher);
      if (!ownership.ok) {
        return res.status(403).json({
          error: 'FORBIDDEN_CHANNEL_OWNERSHIP',
          message: 'You do not have ownership permission to modify this channel.',
          ssotReference: 'SOVP-SEC-IDOR-001',
        });
      }
      if (isPublisherSuspended(session.role, extractSessionOwnerIds(session), publisherId, existingPublisher)) {
        return res.status(403).json({
          error: 'PUBLISHER_ACCOUNT_SUSPENDED',
          message: 'تم تعليق تعديل هذه القناة بموجب قيد إداري نشط.',
        });
      }

      const parsed = proposalSubmissionSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_PROPOSAL_PAYLOAD',
          message: parsed.error.issues[0]?.message || 'Invalid proposal payload.',
        });
      }

      const result = store.submitPublisherUpdateOrProposal({
        publisherId,
        ownerIdentityId: ownership.ownerId,
        baselinePublisher: parsed.data.baselinePublisher as Record<string, never> | undefined,
        safePatch: parsed.data.safePatch as Record<string, never> | undefined,
        changedFields: parsed.data.changedFields,
        currentSnapshot: parsed.data.currentSnapshot as Record<string, never>,
        proposedChanges: parsed.data.proposedChanges as Record<string, never>,
        justification: parsed.data.justification,
        submittedBy: session.recipientId || session.sub,
        ifMatchHeader: req.header('if-match'),
        expectedVersion: parsed.data.expectedVersion,
      });

      if (!result.ok) {
        if (result.conflict) {
          return sendConflict(
            res,
            result.conflict.statusCode || 412,
            result.conflict.currentVersion,
            result.conflict.currentETag,
            result.message
          );
        }
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const version = result.publisher.version || 1;
      const etag = formatETag(version);
      res.setHeader('ETag', etag);

      appendSovereignAuditRecord(
        `${session.role}:${session.sub}`,
        result.proposal ? 'CHANNEL_UPDATE_PROPOSAL_SUBMITTED' : 'CHANNEL_SAFE_FIELDS_UPDATED',
        {
          publisherId,
          proposalId: result.proposal?.id,
          changedFields: result.proposal?.changedFields || [],
          publisherVersion: version,
        }
      );

      return res.status(result.proposal ? 201 : 200).json({
        status: result.proposal ? 'created' : 'updated',
        publisher: result.publisher,
        proposal: result.proposal,
        version,
        etag,
      });
    }
  );

  app.delete(
    '/api/v1/publishers/:id/proposals/:proposalId',
    requireGovernanceRoles(PROPOSAL_WRITE_ROLES, { ssotReference: 'SOVP-V1-PROPOSAL-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const publisherId = req.params.id;
      const existingPublisher = store.getPublisher(publisherId);
      const ownership = verifyPublisherOwnership(session, publisherId, existingPublisher);
      if (!ownership.ok) {
        return res.status(403).json({
          error: 'FORBIDDEN_CHANNEL_OWNERSHIP',
          message: 'You do not have ownership permission to withdraw proposals for this channel.',
          ssotReference: 'SOVP-SEC-IDOR-001',
        });
      }
      if (isPublisherSuspended(session.role, extractSessionOwnerIds(session), publisherId, existingPublisher)) {
        return res.status(403).json({
          error: 'PUBLISHER_ACCOUNT_SUSPENDED',
          message: 'تم تعليق سحب المقترحات لهذه القناة بموجب قيد إداري نشط.',
        });
      }

      const result = store.withdrawProposal({
        publisherId,
        proposalId: req.params.proposalId,
        ifMatchHeader: req.header('if-match'),
        expectedVersion: req.query.expectedVersion,
      });
      if (!result.ok) {
        if (result.conflict) {
          return sendConflict(
            res,
            result.conflict.statusCode || 412,
            result.conflict.currentVersion,
            result.conflict.currentETag,
            result.message
          );
        }
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const etag = formatETag(result.publisherVersion);
      res.setHeader('ETag', etag);

      appendSovereignAuditRecord(
        `${session.role}:${session.sub}`,
        'CHANNEL_UPDATE_PROPOSAL_WITHDRAWN',
        {
          publisherId,
          proposalId: req.params.proposalId,
          publisherVersion: result.publisherVersion,
        }
      );

      return res.json({
        status: 'withdrawn',
        withdrawnProposalId: result.withdrawnProposal.id,
        publisherVersion: result.publisherVersion,
        etag,
      });
    }
  );

  app.get(
    '/api/v1/proposals',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { requireMfa: true, ssotReference: 'SOVP-SEC-MFA-001' }),
    (_req, res) => {
      const proposals = store.listAllProposals();
      return res.json({
        status: 'ok',
        total: proposals.length,
        proposals,
      });
    }
  );

  app.patch(
    '/api/v1/publishers/:id/proposals/:proposalId',
    requireGovernanceRoles(['ADMIN'], { requireMfa: true, ssotReference: 'SOVP-SEC-MFA-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = proposalDecisionSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_DECISION_PAYLOAD',
          message: parsed.error.issues[0]?.message || 'Decision must be APPROVED or REJECTED.',
        });
      }

      const session = req.authSession!;
      const actor = `${session.role}_MFA:${session.sub}`;
      const existingPub = store.getPublisher(req.params.id);
      const isTargetSuspended = isPublisherSuspended('PUBLISHER', [], req.params.id, existingPub);
      const result = store.decideProposal({
        publisherId: req.params.id,
        proposalId: req.params.proposalId,
        decision: parsed.data.decision,
        reviewerNotes: parsed.data.reviewerNotes,
        reviewerActor: actor,
        ifMatchHeader: req.header('if-match'),
        expectedVersion: parsed.data.expectedVersion,
        isTargetSuspended,
      });

      if (!result.ok) {
        if (result.conflict) {
          return sendConflict(
            res,
            result.conflict.statusCode || 412,
            result.conflict.currentVersion,
            result.conflict.currentETag,
            result.message
          );
        }
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const version = result.publisher?.version || 1;
      const etag = formatETag(version);
      res.setHeader('ETag', etag);

      appendSovereignAuditRecord(actor, `CHANNEL_UPDATE_PROPOSAL_${parsed.data.decision}`, {
        publisherId: req.params.id,
        proposalId: req.params.proposalId,
        reviewerNotes: result.proposal.reviewerNotes,
        publisherVersion: version,
      });

      return res.json({
        status: 'decided',
        proposal: result.proposal,
        publisher: result.publisher,
        version,
        etag,
      });
    }
  );
}
