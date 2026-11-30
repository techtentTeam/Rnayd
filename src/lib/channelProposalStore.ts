import {
  AuditLog,
  ChannelUpdateProposal,
  PlatformType,
  Publisher,
  SensitiveChannelField,
} from '../types';
import { sanitizeAndVerifyOutboundUrl } from './outboundSecurity';
import { SENSITIVE_CHANNEL_FIELDS, sanitizeChannelText } from './channelFieldConstants';

export const CHANNEL_PROPOSALS_STORAGE_KEY = 'noor_channel_update_proposals';

export interface ProposalDiffInput {
  changedSensitiveFields: SensitiveChannelField[];
  currentSnapshot: Partial<Pick<Publisher, SensitiveChannelField>>;
  proposedSensitiveChanges: Partial<Pick<Publisher, SensitiveChannelField>>;
}

export function buildChannelUpdateProposal(
  current: Publisher,
  diff: ProposalDiffInput,
  justification: string,
  submittedBy: string
): ChannelUpdateProposal {
  const targetPlatform = (diff.proposedSensitiveChanges.platform || current.platform) as PlatformType;
  const targetUrl = diff.proposedSensitiveChanges.externalUrl || current.externalUrl;
  const urlCheck = sanitizeAndVerifyOutboundUrl(targetUrl, targetPlatform);

  return {
    id: `prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    publisherId: current.id,
    publisherName: current.name,
    publisherPlatform: current.platform,
    entityType: current.entityType,
    changedFields: diff.changedSensitiveFields,
    currentSnapshot: diff.currentSnapshot,
    proposedChanges: diff.proposedSensitiveChanges,
    justification: sanitizeChannelText(justification),
    status: 'PENDING',
    urlSecurityVerified: urlCheck.isValid,
    submittedAt: new Date().toISOString(),
    submittedBy: sanitizeChannelText(submittedBy) || current.contactEmail || current.id,
  };
}

export function applyChannelProposalDecision(
  proposals: ChannelUpdateProposal[],
  publishers: Publisher[],
  proposalId: string,
  decision: 'APPROVED' | 'REJECTED',
  reviewerNotes: string,
  reviewerActor = 'مدير النظام ولجنة الحوكمة (Admin)'
): {
  updatedProposals: ChannelUpdateProposal[];
  updatedPublishers: Publisher[];
  auditLog: AuditLog | null;
  error?: string;
} {
  const targetProposal = proposals.find((p) => p.id === proposalId);
  if (!targetProposal) {
    return {
      updatedProposals: proposals,
      updatedPublishers: publishers,
      auditLog: null,
      error: 'PROPOSAL_NOT_FOUND',
    };
  }

  const cleanNotes = sanitizeChannelText(reviewerNotes);
  if (decision === 'REJECTED' && cleanNotes.length < 3) {
    return {
      updatedProposals: proposals,
      updatedPublishers: publishers,
      auditLog: null,
      error: 'REJECTION_REASON_REQUIRED',
    };
  }

  let updatedPublishers = publishers;
  if (decision === 'APPROVED') {
    const currentPub = publishers.find((p) => p.id === targetProposal.publisherId);
    if (currentPub) {
      const nextPlatform = (targetProposal.proposedChanges.platform || currentPub.platform) as PlatformType;
      const nextUrl = targetProposal.proposedChanges.externalUrl || currentPub.externalUrl;
      const securityCheck = sanitizeAndVerifyOutboundUrl(nextUrl, nextPlatform);
      if (!securityCheck.isValid || !securityCheck.safeUrl) {
        return {
          updatedProposals: proposals,
          updatedPublishers: publishers,
          auditLog: null,
          error: 'PROPOSED_URL_FAILED_SECURITY_CHECK',
        };
      }
      const allowedFields = new Set<SensitiveChannelField>(SENSITIVE_CHANNEL_FIELDS);
      const nextPatch: Partial<Pick<Publisher, SensitiveChannelField>> = {};
      for (const [k, v] of Object.entries(targetProposal.proposedChanges || {})) {
        if (allowedFields.has(k as SensitiveChannelField)) {
          (nextPatch as Record<string, unknown>)[k] = v;
        }
      }
      if (nextPatch.externalUrl) {
        nextPatch.externalUrl = securityCheck.safeUrl;
      }
      updatedPublishers = publishers.map((p) =>
        p.id === currentPub.id
          ? {
              ...p,
              ...nextPatch,
              id: p.id,
              version: (p.version || 1) + 1,
              updatedAt: new Date().toISOString(),
            }
          : p
      );
    }
  }

  const nowIso = new Date().toISOString();
  const updatedProposals = proposals.map((p) =>
    p.id === proposalId
      ? {
          ...p,
          status: decision,
          reviewedAt: nowIso,
          reviewedBy: reviewerActor,
          reviewerNotes:
            cleanNotes || (decision === 'APPROVED' ? 'تم اعتماد التعديل الحساس وتطبيقه رسمياً.' : ''),
        }
      : p
  );

  const auditLog: AuditLog = {
    id: `aud-prop-${Date.now()}`,
    timestamp: nowIso,
    actor: reviewerActor,
    role: 'ADMIN',
    action:
      decision === 'APPROVED'
        ? `اعتماد مقترح تعديل حساس للقناة (${targetProposal.publisherName})`
        : `رفض مقترح تعديل حساس للقناة (${targetProposal.publisherName})`,
    details: `الحقول المشمولة: [${targetProposal.changedFields.join(', ')}]. ملاحظات المراجع: ${cleanNotes || 'اعتماد قياسي'}.`,
    category: 'SECURITY',
    targetId: targetProposal.publisherId,
    targetType: 'CHANNEL_UPDATE_PROPOSAL',
  };

  return { updatedProposals, updatedPublishers, auditLog };
}

export function readChannelUpdateProposals(): ChannelUpdateProposal[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(CHANNEL_PROPOSALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChannelUpdateProposal[]) : [];
  } catch {
    return [];
  }
}

export function writeChannelUpdateProposals(proposals: ChannelUpdateProposal[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(CHANNEL_PROPOSALS_STORAGE_KEY, JSON.stringify(proposals.slice(0, 100)));
  } catch {
    // Guard against restricted storage or QuotaExceededError
  }
}
