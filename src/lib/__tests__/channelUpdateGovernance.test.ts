import { describe, it, expect } from 'vitest';
import { initialPublishers } from '../../data/initialData';
import {
  applyChannelProposalDecision,
  buildChannelUpdateProposal,
  buildDraftFromPublisher,
  validateChannelEditDraft,
} from '../channelUpdateGovernance';

describe('channelUpdateGovernance (Phase 2 Publisher Edit Governance)', () => {
  const samplePub = initialPublishers[0];

  it('allows immediate safe-field updates without requiring governance justification', () => {
    const draft = buildDraftFromPublisher(samplePub);
    draft.description = 'وصف ميداني محدث لقناة إنسانية موثقة ومستقلة في الميدان.';
    draft.location = 'غزة - حي الشجاعية الميداني';

    const result = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    expect(result.success).toBe(true);
    expect(result.diff?.hasSafeChanges).toBe(true);
    expect(result.diff?.hasSensitiveChanges).toBe(false);
    expect(result.diff?.safePatch.location).toBe('غزة - حي الشجاعية الميداني');
  });

  it('requires justification and enforces HTTPS/platform domain security on sensitive edits', () => {
    const draft = buildDraftFromPublisher(samplePub);
    draft.name = 'اسم قناة محدث وموثق';
    draft.justification = '';

    const missingJust = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    expect(missingJust.success).toBe(false);
    expect(missingJust.fieldErrors.justification).toBeTruthy();

    draft.externalUrl = 'https://bit.ly/tampered-link';
    draft.justification = 'تحديث الرابط الرسمي للقناة';
    const badUrl = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    expect(badUrl.success).toBe(false);
    expect(badUrl.fieldErrors.externalUrl).toBeTruthy();

    draft.externalUrl = samplePub.externalUrl;
    const validSensitive = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    expect(validSensitive.success).toBe(true);
    expect(validSensitive.diff?.hasSensitiveChanges).toBe(true);
    expect(validSensitive.diff?.changedSensitiveFields).toContain('name');
  });

  it('applies approved ChannelUpdateProposal to publisher, bumps version, and blocks rejection without reason', () => {
    const draft = buildDraftFromPublisher(samplePub);
    draft.name = 'الاسم المعتمد الجديد للقناة';
    draft.justification = 'توحيد اسم القناة مع الهوية الإعلامية الجديدة';

    const validated = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    expect(validated.success).toBe(true);

    const proposal = buildChannelUpdateProposal(
      samplePub,
      validated.diff!,
      validated.cleanedDraft!.justification,
      samplePub.contactEmail
    );
    expect(proposal.status).toBe('PENDING');
    expect(proposal.currentSnapshot.name).toBe(samplePub.name);
    expect(proposal.proposedChanges.name).toBe('الاسم المعتمد الجديد للقناة');

    // Reject without reason fails
    const badReject = applyChannelProposalDecision(
      [proposal],
      initialPublishers,
      proposal.id,
      'REJECTED',
      ''
    );
    expect(badReject.error).toBe('REJECTION_REASON_REQUIRED');

    // Approve applies sensitive changes and emits SECURITY audit log
    const approved = applyChannelProposalDecision(
      [proposal],
      initialPublishers,
      proposal.id,
      'APPROVED',
      'تمت المطابقة الميدانية واعتماد الاسم الجديد'
    );
    expect(approved.error).toBeUndefined();
    expect(approved.updatedProposals[0].status).toBe('APPROVED');
    const updatedPub = approved.updatedPublishers.find((p) => p.id === samplePub.id);
    expect(updatedPub?.name).toBe('الاسم المعتمد الجديد للقناة');
    expect(updatedPub?.version).toBe((samplePub.version || 1) + 1);
    expect(approved.auditLog?.targetType).toBe('CHANNEL_UPDATE_PROPOSAL');
    expect(approved.auditLog?.category).toBe('SECURITY');
  });

  it('blocks approval if a stored proposal externalUrl fails outbound security re-verification', () => {
    const draft = buildDraftFromPublisher(samplePub);
    draft.name = 'اسم محدث';
    draft.justification = 'مبرر نظامي صالح للاختبار';
    const validated = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    const proposal = buildChannelUpdateProposal(
      samplePub,
      validated.diff!,
      validated.cleanedDraft!.justification,
      samplePub.contactEmail
    );
    // Simulate tampered proposal URL in storage
    proposal.proposedChanges.externalUrl = 'http://evil-redirect.example/phish';

    const blocked = applyChannelProposalDecision(
      [proposal],
      initialPublishers,
      proposal.id,
      'APPROVED',
      'محاولة اعتماد'
    );
    expect(blocked.error).toBe('PROPOSED_URL_FAILED_SECURITY_CHECK');
  });

  it('ignores tampered privileged fields in stored proposedChanges during approval (Wave 2 whitelist)', () => {
    const draft = buildDraftFromPublisher(samplePub);
    draft.name = 'اسم قناة معتمد بعد المراجعة';
    draft.justification = 'تحديث الاسم الرسمي وفق الهوية الميدانية';
    const validated = validateChannelEditDraft(draft, samplePub, initialPublishers, true);
    const proposal = buildChannelUpdateProposal(
      samplePub,
      validated.diff!,
      validated.cleanedDraft!.justification,
      samplePub.contactEmail
    );

    // Inject unauthorized privileged overrides into stored proposal payload
    const tamperedProposal = {
      ...proposal,
      proposedChanges: {
        ...proposal.proposedChanges,
        verificationLevel: 'PLATINUM',
        trustScore: 999,
        fairScore: 999,
        ownerIdentityId: 'attacker-hijack',
      } as typeof proposal.proposedChanges,
    };

    const res = applyChannelProposalDecision(
      [tamperedProposal],
      initialPublishers,
      tamperedProposal.id,
      'APPROVED',
      'اعتماد الاسم المسموح به فقط'
    );
    expect(res.error).toBeUndefined();
    const updatedPub = res.updatedPublishers.find((p) => p.id === samplePub.id);
    expect(updatedPub?.name).toBe('اسم قناة معتمد بعد المراجعة');
    expect(updatedPub?.verificationLevel).toBe(samplePub.verificationLevel);
    expect(updatedPub?.trustScore).toBe(samplePub.trustScore);
    expect(updatedPub?.ownerIdentityId).toBe(samplePub.ownerIdentityId);
  });
});
