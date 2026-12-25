import type { ChannelUpdateProposal, Publisher, SensitiveChannelField } from '../shared/types.ts';
import {
  getCanonicalChannelUrl,
  sanitizeAndVerifyOutboundUrl,
} from '../shared/outboundSecurity.ts';
import {
  checkVersionPrecondition,
  ConcurrencyCheckResult,
  formatETag,
} from './etagConcurrency.ts';
import {
  isGeoHierarchyConsistent,
  isValidContactPhone,
  pickAllowedSafeFields,
  pickAllowedSensitiveFields,
  sanitizeChannelText,
} from './v1ProposalSchemas.ts';

const EMAIL_FORMAT_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PROPOSALS_PER_PUBLISHER = 25;

function verifyEvidenceLinks(
  links: string[],
  fallbackMessage: string
): { ok: true; links: string[] } | { ok: false; message: string } {
  const clean: string[] = [];
  for (const link of links) {
    if (!link) continue;
    const check = sanitizeAndVerifyOutboundUrl(link);
    if (!check.isValid || !check.safeUrl) return { ok: false, message: check.errorAr || fallbackMessage };
    clean.push(check.safeUrl);
  }
  return { ok: true, links: clean };
}

export interface ProposalStateContainer {
  publishers: Record<string, Publisher>;
  proposals: ChannelUpdateProposal[];
  ensurePublisherBaseline: (
    publisherId: string,
    baseline?: Partial<Publisher>,
    ownerIdentityId?: string
  ) => Publisher;
  persist: () => void;
}

export function executeSubmitProposal(
  container: ProposalStateContainer,
  params: {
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
  }
):
  | { ok: true; publisher: Publisher; proposal: ChannelUpdateProposal | null }
  | { ok: false; statusCode: 400 | 403 | 409 | 412; error: string; message: string; conflict?: ConcurrencyCheckResult } {
  const safePatch = pickAllowedSafeFields(params.safePatch);
  const changedFields = Array.isArray(params.changedFields) ? params.changedFields : [];
  const proposedChanges = pickAllowedSensitiveFields(params.proposedChanges, changedFields);

  if (changedFields.length > 0 && Object.keys(proposedChanges).length > 0) {
    const targetUrl = proposedChanges.externalUrl || params.baselinePublisher?.externalUrl || container.publishers[params.publisherId]?.externalUrl || '';
    const targetPlatform =
      proposedChanges.platform ||
      container.publishers[params.publisherId]?.platform ||
      params.baselinePublisher?.platform ||
      (typeof params.proposedChanges?.platform === 'string'
        ? (params.proposedChanges.platform as Publisher['platform'])
        : undefined);
    if (proposedChanges.externalUrl || proposedChanges.platform) {
      const urlCheck = sanitizeAndVerifyOutboundUrl(targetUrl, targetPlatform);
      if (!urlCheck.isValid || !urlCheck.safeUrl) {
        return {
          ok: false,
          statusCode: 400,
          error: 'PROPOSED_URL_FAILED_SECURITY_CHECK',
          message: urlCheck.errorAr || 'Proposed externalUrl failed HTTPS/platform security verification.',
        };
      }
      if (proposedChanges.externalUrl) {
        const proposedCanonical =
          urlCheck.canonicalUrl || getCanonicalChannelUrl(urlCheck.safeUrl, targetPlatform);
        const dup = Object.values(container.publishers).some(
          (p) =>
            p.id !== params.publisherId &&
            getCanonicalChannelUrl(p.externalUrl, p.platform) === proposedCanonical
        );
        if (dup) {
          return {
            ok: false,
            statusCode: 409,
            error: 'DUPLICATE_CHANNEL_URL',
            message: 'This channel URL is already registered to another channel.',
          };
        }
        proposedChanges.externalUrl = urlCheck.safeUrl;
      }
    }

    if (Array.isArray(proposedChanges.evidenceLinks)) {
      const ev = verifyEvidenceLinks(proposedChanges.evidenceLinks, 'Proposed evidence link failed HTTPS verification.');
      if (!ev.ok) return { ok: false, statusCode: 400, error: 'PROPOSED_URL_FAILED_SECURITY_CHECK', message: ev.message };
      proposedChanges.evidenceLinks = ev.links;
    }

    if (proposedChanges.contactEmail && !EMAIL_FORMAT_RE.test(proposedChanges.contactEmail)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CONTACT_EMAIL',
        message: 'صيغة البريد الإلكتروني المقترح غير صالحة.',
      };
    }

    if (proposedChanges.contactPhone && !isValidContactPhone(proposedChanges.contactPhone)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CONTACT_PHONE',
        message: 'صيغة رقم الهاتف المقترح غير صالحة.',
      };
    }

    const justificationPrecheck = sanitizeChannelText(params.justification, 500);
    if (justificationPrecheck.length < 5) {
      return {
        ok: false,
        statusCode: 400,
        error: 'JUSTIFICATION_REQUIRED',
        message: 'Modifying sensitive channel fields requires a justification of at least 5 characters.',
      };
    }
  } else if (changedFields.length > 0 && Object.keys(proposedChanges).length === 0) {
    return {
      ok: false,
      statusCode: 400,
      error: 'INVALID_PROPOSAL_PAYLOAD',
      message: 'Proposed sensitive field values are empty or invalid.',
    };
  }

  const existedBefore = Boolean(container.publishers[params.publisherId]);
  if (!existedBefore && params.ownerIdentityId) {
    const ownedCount = Object.values(container.publishers).filter(
      (p) => p.ownerIdentityId === params.ownerIdentityId || p.id === params.ownerIdentityId
    ).length;
    if (ownedCount >= 3) {
      return {
        ok: false,
        statusCode: 403,
        error: 'CHANNEL_QUOTA_EXCEEDED',
        message: 'Maximum 3 registered channels allowed per publisher owner.',
      };
    }
  }

  const current = container.ensurePublisherBaseline(
    params.publisherId,
    params.baselinePublisher,
    params.ownerIdentityId
  );
  const nextContinent = safePatch.continent ?? current.continent;
  const nextRegion = safePatch.geopoliticalRegion ?? current.geopoliticalRegion;
  if (!isGeoHierarchyConsistent(nextContinent, nextRegion)) {
    return {
      ok: false,
      statusCode: 400,
      error: 'INVALID_GEO_HIERARCHY',
      message: 'الإقليم الجيوسياسي لا يطابق القارة المختارة.',
    };
  }
  const currentVersion = current.version || 1;
  const check = checkVersionPrecondition(currentVersion, {
    ifMatchHeader: params.ifMatchHeader,
    expectedVersion: params.expectedVersion,
  });
  if (!check.ok) {
    return {
      ok: false,
      statusCode: check.statusCode || 412,
      error: 'VERSION_CONFLICT',
      message: `Publisher version mismatch. Expected ${formatETag(currentVersion)}.`,
      conflict: check,
    };
  }

  const now = new Date().toISOString();
  let updatedPublisher: Publisher = current;
  if (Object.keys(safePatch).length > 0) {
    updatedPublisher = {
      ...current,
      ...safePatch,
      id: current.id,
      ownerIdentityId: current.ownerIdentityId || params.ownerIdentityId,
      version: currentVersion + 1,
      updatedAt: now,
    };
    container.publishers[current.id] = updatedPublisher;
  }

  let createdProposal: ChannelUpdateProposal | null = null;
  if (changedFields.length > 0 && Object.keys(proposedChanges).length > 0) {
    const justification = sanitizeChannelText(params.justification, 500);
    for (let i = 0; i < container.proposals.length; i += 1) {
      const p = container.proposals[i];
      if (p.publisherId === current.id && p.status === 'PENDING') {
        container.proposals[i] = {
          ...p,
          status: 'REJECTED',
          reviewedBy: 'SYSTEM_SUPERSEDED',
          reviewedAt: now,
          reviewerNotes: 'تم استبدال المقترح بمقترح أحدث من الناشر.',
        };
      }
    }

    const safeSnapshot = pickAllowedSensitiveFields(current, changedFields);
    const newProposal: ChannelUpdateProposal = {
      id: `cup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      publisherId: current.id,
      publisherName: updatedPublisher.name,
      publisherPlatform: updatedPublisher.platform,
      entityType: updatedPublisher.entityType,
      status: 'PENDING',
      changedFields,
      currentSnapshot: safeSnapshot,
      proposedChanges,
      justification,
      urlSecurityVerified: true,
      submittedBy: params.submittedBy,
      submittedAt: now,
    };
    createdProposal = newProposal;
    container.proposals.unshift(newProposal);
    let pubSeen = 0;
    for (let i = 0; i < container.proposals.length; i += 1) {
      if (container.proposals[i].publisherId !== current.id) continue;
      pubSeen += 1;
      if (pubSeen > MAX_PROPOSALS_PER_PUBLISHER && container.proposals[i].status !== 'PENDING') {
        container.proposals.splice(i, 1);
        i -= 1;
      }
    }
  }

  container.persist();
  return { ok: true, publisher: updatedPublisher, proposal: createdProposal };
}

export function executeWithdrawProposal(
  container: ProposalStateContainer,
  params: {
    publisherId: string;
    proposalId: string;
    ifMatchHeader?: string;
    expectedVersion?: unknown;
  }
):
  | { ok: true; withdrawnProposal: ChannelUpdateProposal; publisherVersion: number }
  | { ok: false; statusCode: 404 | 409 | 412; error: string; message: string; conflict?: ConcurrencyCheckResult } {
  const idx = container.proposals.findIndex(
    (p) => p.id === params.proposalId && p.publisherId === params.publisherId
  );
  if (idx === -1) {
    return {
      ok: false,
      statusCode: 404,
      error: 'PROPOSAL_NOT_FOUND',
      message: 'Channel update proposal not found.',
    };
  }

  const target = container.proposals[idx];
  if (target.status !== 'PENDING') {
    return {
      ok: false,
      statusCode: 409,
      error: 'PROPOSAL_ALREADY_DECIDED',
      message: `Cannot withdraw proposal ${target.id} with status ${target.status}.`,
    };
  }

  const pub = container.publishers[params.publisherId] || null;
  const currentVersion = pub?.version || 1;
  if (pub && (params.ifMatchHeader || params.expectedVersion !== undefined)) {
    const check = checkVersionPrecondition(currentVersion, {
      ifMatchHeader: params.ifMatchHeader,
      expectedVersion: params.expectedVersion,
    });
    if (!check.ok) {
      return {
        ok: false,
        statusCode: check.statusCode || 412,
        error: 'VERSION_CONFLICT',
        message: `Publisher version changed concurrently. Current ${check.currentETag}.`,
        conflict: check,
      };
    }
  }

  const [withdrawnProposal] = container.proposals.splice(idx, 1);
  container.persist();
  return { ok: true, withdrawnProposal, publisherVersion: currentVersion };
}

export function executeDecideProposal(
  container: ProposalStateContainer,
  params: {
    publisherId: string;
    proposalId: string;
    decision: 'APPROVED' | 'REJECTED';
    reviewerNotes: string;
    reviewerActor: string;
    ifMatchHeader?: string;
    expectedVersion?: unknown;
    isTargetSuspended?: boolean;
  }
):
  | { ok: true; proposal: ChannelUpdateProposal; publisher: Publisher | null }
  | { ok: false; statusCode: 400 | 403 | 404 | 409 | 412; error: string; message: string; conflict?: ConcurrencyCheckResult } {
  const idx = container.proposals.findIndex(
    (p) => p.id === params.proposalId && p.publisherId === params.publisherId
  );
  if (idx === -1) {
    return {
      ok: false,
      statusCode: 404,
      error: 'PROPOSAL_NOT_FOUND',
      message: 'Channel update proposal not found.',
    };
  }

  const target = container.proposals[idx];
  if (target.status !== 'PENDING') {
    return {
      ok: false,
      statusCode: 409,
      error: 'PROPOSAL_ALREADY_DECIDED',
      message: `Proposal ${target.id} has already been ${target.status}.`,
    };
  }

  const cleanNotes = sanitizeChannelText(params.reviewerNotes, 600);
  if (params.decision === 'REJECTED' && cleanNotes.length < 3) {
    return {
      ok: false,
      statusCode: 400,
      error: 'REJECTION_REASON_REQUIRED',
      message: 'Rejection reason must be at least 3 characters.',
    };
  }

  const pub = container.publishers[params.publisherId] || null;
  if (pub && (params.ifMatchHeader || params.expectedVersion !== undefined)) {
    const check = checkVersionPrecondition(pub.version || 1, {
      ifMatchHeader: params.ifMatchHeader,
      expectedVersion: params.expectedVersion,
    });
    if (!check.ok) {
      return {
        ok: false,
        statusCode: check.statusCode || 412,
        error: 'VERSION_CONFLICT',
        message: `Publisher version changed concurrently. Current ${check.currentETag}.`,
        conflict: check,
      };
    }
  }

  let updatedPub: Publisher | null = pub;
  if (params.decision === 'APPROVED') {
    if (params.isTargetSuspended || pub?.status === 'SUSPENDED') {
      return {
        ok: false,
        statusCode: 403,
        error: 'PUBLISHER_ACCOUNT_SUSPENDED',
        message: 'لا يمكن اعتماد مقترح لقناة موقوفة بموجب قيد إداري نشط.',
      };
    }
    const basePub = pub || container.ensurePublisherBaseline(params.publisherId, target.currentSnapshot);
    const allowedChanges = pickAllowedSensitiveFields(target.proposedChanges, target.changedFields);
    const nextExternalUrl = allowedChanges.externalUrl ?? basePub.externalUrl;
    const nextPlatform = allowedChanges.platform ?? basePub.platform;

    if (allowedChanges.externalUrl || allowedChanges.platform) {
      const urlCheck = sanitizeAndVerifyOutboundUrl(nextExternalUrl, nextPlatform);
      if (!urlCheck.isValid || !urlCheck.safeUrl) {
        return {
          ok: false,
          statusCode: 400,
          error: 'PROPOSED_URL_FAILED_SECURITY_CHECK',
          message: urlCheck.errorAr || 'Proposed URL failed security re-verification on approval.',
        };
      }
      if (allowedChanges.externalUrl) {
        const approvedCanonical =
          urlCheck.canonicalUrl || getCanonicalChannelUrl(urlCheck.safeUrl, nextPlatform);
        const dupOnApprove = Object.values(container.publishers).some(
          (p) =>
            p.id !== params.publisherId &&
            getCanonicalChannelUrl(p.externalUrl, p.platform) === approvedCanonical
        );
        if (dupOnApprove) {
          return {
            ok: false,
            statusCode: 409,
            error: 'DUPLICATE_CHANNEL_URL',
            message: 'This channel URL is already registered to another channel.',
          };
        }
        allowedChanges.externalUrl = urlCheck.safeUrl;
      }
    }

    if (allowedChanges.contactEmail && !EMAIL_FORMAT_RE.test(allowedChanges.contactEmail)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CONTACT_EMAIL',
        message: 'صيغة البريد الإلكتروني المقترح غير صالحة عند الاعتماد.',
      };
    }

    if (allowedChanges.contactPhone && !isValidContactPhone(allowedChanges.contactPhone)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_CONTACT_PHONE',
        message: 'صيغة رقم الهاتف المقترح غير صالحة عند الاعتماد.',
      };
    }

    if (Array.isArray(allowedChanges.evidenceLinks)) {
      const ev = verifyEvidenceLinks(allowedChanges.evidenceLinks, 'Proposed evidence link failed security re-verification on approval.');
      if (!ev.ok) return { ok: false, statusCode: 400, error: 'PROPOSED_URL_FAILED_SECURITY_CHECK', message: ev.message };
      allowedChanges.evidenceLinks = ev.links;
    }

    updatedPub = {
      ...basePub,
      ...allowedChanges,
      id: basePub.id,
      version: (basePub.version || 1) + 1,
      updatedAt: new Date().toISOString(),
    };
    container.publishers[params.publisherId] = updatedPub;
  }

  const updatedProposal: ChannelUpdateProposal = {
    ...target,
    status: params.decision,
    reviewedBy: params.reviewerActor,
    reviewedAt: new Date().toISOString(),
    reviewerNotes: cleanNotes || (params.decision === 'APPROVED' ? 'Approved by Sovereign Governance' : cleanNotes),
  };
  container.proposals[idx] = updatedProposal;
  container.persist();

  return { ok: true, proposal: updatedProposal, publisher: updatedPub };
}
