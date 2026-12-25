import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { issueServerToken, registerAuthRoutes } from '../../../server/governanceAuth';
import { registerV1Routes } from '../../../server/v1Routes';
import { V1SovereignStore } from '../../../server/v1Store';
import {
  executeDecideProposal,
  executeSubmitProposal,
} from '../../../server/v1ProposalOps';
import {
  isGeoHierarchyConsistent,
  isValidContactPhone,
  registerPublisherSchema,
  safePatchSchema,
} from '../../../server/v1ProposalSchemas';
import {
  INITIAL_PUBLISHER_FORM_DATA,
  mapPublisherServerError,
  sanitizeLocalizedServerError,
  validatePublisherForm,
} from '../publisherValidationService';
import type { ChannelUpdateProposal, Publisher } from '../../types';

async function startServer(dbPath: string): Promise<{ baseUrl: string; server: Server; store: V1SovereignStore }> {
  const app = express();
  app.use(express.json());
  const store = new V1SovereignStore(dbPath);
  registerAuthRoutes(app);
  registerV1Routes(app, store);

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ baseUrl: `http://127.0.0.1:${port}`, server, store });
    });
  });
}

function makePublisher(overrides: Partial<Publisher> = {}): Publisher {
  return {
    id: 'pub-267-base',
    name: 'قناة الأمل الميدانية',
    avatar: '',
    platform: 'Telegram',
    externalUrl: 'https://t.me/amal_267_base',
    description: 'وصف قناة إنسانية موثقة لتغطية الميدان.',
    location: 'غزة',
    status: 'PENDING',
    verificationLevel: 'BASIC',
    lifecycleStage: 'VERIFICATION_PENDING',
    category: 'HUMANITARIAN_AID',
    totalVisitsFromPlatform: 0,
    lastImpressionTime: '2026-12-25T00:00:00Z',
    reportsCount: 0,
    trustScore: 70,
    joinedDate: '2026-12-25',
    isGazaPilot: false,
    contactEmail: 'owner267@noor-alamani.org',
    contactPhone: '+970599123456',
    ownerIdentityId: 'owner-267',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    version: 1,
    ...overrides,
  };
}

describe('CMD-267 — Publisher Portal Feedback Hardening (Package 1 + Package 2)', () => {
  let tmpDir = '';
  let server: Server | null = null;
  let baseUrl = '';
  let store: V1SovereignStore;

  beforeEach(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-pub-267-'));
    const started = await startServer(path.join(tmpDir, 'v1_db.json'));
    server = started.server;
    baseUrl = started.baseUrl;
    store = started.store;
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('blocks AUDITOR even with MFA from deciding proposals (ADMIN-only decision route)', async () => {
    const { token: ownerToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'owner-aud-267' });
    const { token: auditorToken } = issueServerToken({ role: 'AUDITOR', sub: 'aud-267', mfaVerified: true, amr: ['pin', 'otp'] });

    const reg = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        name: 'قناة تدقيق 267',
        platform: 'Telegram',
        externalUrl: 'https://t.me/aud_decision_267',
        description: 'وصف قناة إنسانية لاختبار حصر القرار بالمدير.',
        location: 'غزة',
        contactEmail: 'aud267@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(reg.status).toBe(201);
    const channelId = (await reg.json()).publisher.id as string;

    const sub = await fetch(`${baseUrl}/api/v1/publishers/${channelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        changedFields: ['name'],
        proposedChanges: { name: 'اسم جديد مقترح' },
        justification: 'تصحيح اسم القناة الرسمي.',
      }),
    });
    expect(sub.status).toBe(201);
    const proposalId = (await sub.json()).proposal.id as string;

    const decide = await fetch(`${baseUrl}/api/v1/publishers/${channelId}/proposals/${proposalId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auditorToken}` },
      body: JSON.stringify({ decision: 'APPROVED', reviewerNotes: 'محاولة اعتماد مدقق' }),
    });
    expect(decide.status).toBe(403);
  });

  it('derives currentSnapshot authoritatively, marks superseded proposals SYSTEM_SUPERSEDED, prunes >25 history, and blocks approving suspended channels', () => {
    const pub = makePublisher();
    const container = {
      publishers: { [pub.id]: pub },
      proposals: [] as ChannelUpdateProposal[],
      ensurePublisherBaseline: (id: string) => container.publishers[id],
      persist: () => {},
    };

    const p1 = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['name'],
      proposedChanges: { name: 'الاسم الأول' },
      currentSnapshot: { name: 'اسم مزيف من العميل' },
      justification: 'اقتراح أول لاختبار لقطة الخادم المرجعية.',
      submittedBy: 'owner-267',
    });
    expect(p1.ok).toBe(true);
    if (p1.ok && p1.proposal) {
      expect(p1.proposal.currentSnapshot.name).toBe(pub.name);
    }

    const p2 = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['name'],
      proposedChanges: { name: 'الاسم الثاني' },
      justification: 'اقتراح ثانٍ يستبدل الأول.',
      submittedBy: 'owner-267',
    });
    expect(p2.ok).toBe(true);
    const oldP1 = container.proposals.find((x) => p1.ok && x.id === p1.proposal?.id);
    expect(oldP1?.status).toBe('REJECTED');
    expect(oldP1?.reviewedBy).toBe('SYSTEM_SUPERSEDED');

    // Fill 27 decided proposals and verify pruning keeps <= 25 total while preserving PENDING
    for (let i = 0; i < 27; i += 1) {
      container.proposals.push({
        id: `old-${i}`,
        publisherId: pub.id,
        publisherName: pub.name,
        publisherPlatform: pub.platform,
        urlSecurityVerified: true,
        status: 'REJECTED',
        changedFields: ['name'],
        currentSnapshot: { name: pub.name },
        proposedChanges: { name: `قديم ${i}` },
        justification: 'سجل تاريخي',
        submittedAt: `2026-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00Z`,
        submittedBy: 'owner-267',
        reviewedBy: 'ADMIN_MFA:adm-1',
      });
    }
    const p3 = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['name'],
      proposedChanges: { name: 'الاسم الثالث' },
      justification: 'اقتراح جديد يفعّل تنظيف السجل.',
      submittedBy: 'owner-267',
    });
    expect(p3.ok).toBe(true);
    const pubProposals = container.proposals.filter((x) => x.publisherId === pub.id);
    expect(pubProposals.length).toBeLessThanOrEqual(25);
    expect(pubProposals.some((x) => x.status === 'PENDING' && p3.ok && x.id === p3.proposal?.id)).toBe(true);

    if (p3.ok && p3.proposal) {
      const blocked = executeDecideProposal(container, {
        publisherId: pub.id,
        proposalId: p3.proposal.id,
        decision: 'APPROVED',
        reviewerNotes: 'اعتماد',
        reviewerActor: 'ADMIN_MFA:adm-1',
        isTargetSuspended: true,
      });
      expect(blocked.ok).toBe(false);
      if (!blocked.ok) {
        expect(blocked.statusCode).toBe(403);
        expect(blocked.error).toBe('PUBLISHER_ACCOUNT_SUSPENDED');
      }
    }
  });

  it('enforces phone format, geo hierarchy consistency, and blocks >3 baseline channels on proposals', async () => {
    expect(isValidContactPhone('+970 599 123 456')).toBe(true);
    expect(isValidContactPhone('abc')).toBe(false);
    expect(isValidContactPhone('123')).toBe(false);
    expect(isGeoHierarchyConsistent('AFRICA', 'NORTH_AFRICA_NILE')).toBe(true);
    expect(isGeoHierarchyConsistent('AFRICA', 'MIDDLE_EAST_LEVANT')).toBe(false);

    expect(safePatchSchema.safeParse({ continent: 'AFRICA', geopoliticalRegion: 'MIDDLE_EAST_LEVANT' }).success).toBe(false);
    expect(registerPublisherSchema.safeParse({
      name: 'قناة اختبار',
      platform: 'Telegram',
      externalUrl: 'https://t.me/geo_bad_267',
      description: 'وصف قناة إنسانية موثقة لاختبار الجغرافيا.',
      location: 'غزة',
      contactPhone: 'not-a-phone',
      digitalHarmonyAccepted: true,
    }).success).toBe(false);

    const { token: ownerToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'quota-owner-267' });
    let storedOwnerId = '';
    for (let i = 1; i <= 3; i += 1) {
      const r = await fetch(`${baseUrl}/api/v1/publishers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
        body: JSON.stringify({
          name: `قناة سقف ${i}`,
          platform: 'Telegram',
          externalUrl: `https://t.me/quota_267_${i}`,
          description: 'وصف قناة إنسانية موثقة لاختبار سقف المالك.',
          location: 'غزة',
          contactEmail: 'quota267@noor-alamani.org',
          digitalHarmonyAccepted: true,
        }),
      });
      expect(r.status).toBe(201);
      if (i === 1) {
        const body = await r.json();
        storedOwnerId = body.publisher.ownerIdentityId || '';
      }
    }

    // HTTP route blocks non-owned unknown IDs fail-closed
    const fourthHttp = await fetch(`${baseUrl}/api/v1/publishers/pub-new-baseline-4/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        safePatch: { description: 'محاولة تجاوز السقف بإنشاء أساس رابع عبر المقترحات.' },
      }),
    });
    expect(fourthHttp.status).toBe(403);
    expect((await fourthHttp.json()).error).toBe('FORBIDDEN_CHANNEL_OWNERSHIP');

    // Direct store baseline creation also enforces 3-channel quota per owner
    expect(storedOwnerId).toBeTruthy();
    const effectiveOwnerId = storedOwnerId;
    const fourthStore = store.submitPublisherUpdateOrProposal({
      publisherId: 'pub-new-baseline-4',
      ownerIdentityId: effectiveOwnerId,
      safePatch: { description: 'محاولة تجاوز السقف بإنشاء أساس رابع عبر المخزن.' },
      changedFields: [],
      currentSnapshot: {},
      proposedChanges: {},
      justification: '',
      submittedBy: effectiveOwnerId,
    });
    expect(fourthStore.ok).toBe(false);
    if (!fourthStore.ok) {
      expect(fourthStore.statusCode).toBe(403);
      expect(fourthStore.error).toBe('CHANNEL_QUOTA_EXCEEDED');
    }

    // ensurePublisherBaseline must never fabricate t.me fallback URL
    const baseline = store.ensurePublisherBaseline('pub-clean-baseline', {
      ownerIdentityId: 'other-owner-267',
      name: 'قناة نظيفة',
      externalUrl: 'http://insecure.example.com',
    });
    expect(baseline.externalUrl).toBe('');
  });

  it('excludes SUSPENDED channels from listPublicPublishers while keeping PENDING visible', () => {
    const pPending = store.registerPublisherForOwner({
      ownerIdentityId: 'owner-vis-1',
      payload: {
        name: 'قناة قيد المراجعة',
        platform: 'Telegram',
        externalUrl: 'https://t.me/pending_267',
        description: 'وصف قناة إنسانية قيد المراجعة الأولية.',
        location: 'غزة',
        category: 'HUMANITARIAN_AID',
        entityType: 'INDIVIDUAL_CREATOR',
        fieldProofType: 'GEO_VIDEO',
        contactEmail: 'pend267@noor-alamani.org',
        contactPhone: '',
        evidenceLinks: [],
        digitalHarmonyAccepted: true,
      },
    });
    const pSuspended = store.registerPublisherForOwner({
      ownerIdentityId: 'owner-vis-2',
      payload: {
        name: 'قناة موقوفة',
        platform: 'Telegram',
        externalUrl: 'https://t.me/suspended_267',
        description: 'وصف قناة إنسانية تم إيقافها لاحقاً.',
        location: 'غزة',
        category: 'HUMANITARIAN_AID',
        entityType: 'INDIVIDUAL_CREATOR',
        fieldProofType: 'GEO_VIDEO',
        contactEmail: 'susp267@noor-alamani.org',
        contactPhone: '',
        evidenceLinks: [],
        digitalHarmonyAccepted: true,
      },
    });
    expect(pPending.ok && pSuspended.ok).toBe(true);
    if (pSuspended.ok && pSuspended.publisher) {
      store.updatePublisherGovernanceStatus({ publisherId: pSuspended.publisher.id, status: 'SUSPENDED' });
    }
    const visibleIds = store.listPublicPublishers().map((p) => p.id);
    if (pPending.ok && pPending.publisher) expect(visibleIds).toContain(pPending.publisher.id);
    if (pSuspended.ok && pSuspended.publisher) expect(visibleIds).not.toContain(pSuspended.publisher.id);
  });

  it('validates description/name/phone in validatePublisherForm and filters cross-locale server errors', () => {
    const base = {
      ...INITIAL_PUBLISHER_FORM_DATA,
      name: 'قناة اختبار',
      externalUrl: 'https://t.me/val_267',
      location: 'الخرطوم',
      email: 'val267@noor-alamani.org',
      continent: 'AFRICA' as const,
      geopoliticalRegion: 'NORTH_AFRICA_NILE' as const,
      countryName: 'السودان',
      crisisNature: 'FAMINE_FOOD_CRISIS' as const,
      category: 'HUMANITARIAN_AID' as const,
      description: 'وصف قناة إنسانية موثقة ومكتملة المعنى.',
      digitalHarmonyAccepted: true,
    };
    expect(validatePublisherForm({ ...base, name: 'أ' }, [], true).isValid).toBe(false);
    expect(validatePublisherForm({ ...base, phone: '123' }, [], true).isValid).toBe(false);
    expect(validatePublisherForm({ ...base, description: '   قصير  ' }, [], true).isValid).toBe(false);
    expect(validatePublisherForm(base, [], true).isValid).toBe(true);

    expect(sanitizeLocalizedServerError('خطأ خادم عربي', 'Fallback EN', 'en')).toBe('Fallback EN');
    expect(sanitizeLocalizedServerError('خطأ خادم عربي', 'Fallback FR', 'fr')).toBe('Fallback FR');
    expect(sanitizeLocalizedServerError('Invalid request payload', 'خطأ بديل', 'ar')).toBe('خطأ بديل');
    expect(sanitizeLocalizedServerError('خطأ خادم عربي', 'خطأ بديل', 'ar')).toBe('خطأ خادم عربي');

    expect(mapPublisherServerError('PUBLISHER_ACCOUNT_SUSPENDED', 'raw', 'Fallback', 'ar', true)).toContain('تعليق');
    expect(mapPublisherServerError('PUBLISHER_ACCOUNT_SUSPENDED', 'raw', 'Fallback', 'fr', false)).toContain('suspendue');
    expect(mapPublisherServerError('INVALID_CONTACT_PHONE', 'raw', 'Fallback', 'en', false)).toContain('7 to 20 digits');
    expect(mapPublisherServerError('INVALID_GEO_HIERARCHY', 'raw', 'Fallback', 'en', false)).toContain('continent');
    expect(mapPublisherServerError('UNKNOWN_CODE_999', 'خطأ عربي', 'Fallback EN', 'en', false)).toBe('Fallback EN');
  });
});
