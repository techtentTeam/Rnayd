import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  hasOfficialPlatformDomainMap,
  sanitizeAndVerifyOutboundUrl,
} from '../../../shared/outboundSecurity';
import { verifyPublisherOwnership } from '../../../server/v1ProposalSchemas';
import { executeDecideProposal, executeSubmitProposal } from '../../../server/v1ProposalOps';
import { issueServerToken, registerAuthRoutes } from '../../../server/governanceAuth';
import { registerV1Routes } from '../../../server/v1Routes';
import { V1SovereignStore } from '../../../server/v1Store';
import { toRegisterPublisherV1Payload } from '../publisherEntityBuilder';
import { INITIAL_PUBLISHER_FORM_DATA } from '../publisherValidationService';
import { classifyChannelEditDiff, buildDraftFromPublisher } from '../../lib/channelUpdateGovernance';
import type { PlatformType, Publisher } from '../../types';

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

describe('CMD-266 — Publisher Portal Hardening (Package A + Package B)', () => {
  let tmpDir = '';
  let server: Server | null = null;
  let baseUrl = '';
  let store: V1SovereignStore;

  beforeEach(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-pub-266-'));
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

  it('enforces official domain maps for 19 additional centralized platforms while keeping Website/PeerTube open-HTTPS', () => {
    const centralizedSamples: Array<[PlatformType, string]> = [
      ['Vimeo', 'https://vimeo.com/charity'],
      ['Substack', 'https://aid.substack.com/p/update'],
      ['Bilibili', 'https://space.bilibili.com/12345'],
      ['WeChat', 'https://mp.weixin.qq.com/s/abc'],
      ['Kuaishou', 'https://www.kuaishou.com/profile/123'],
      ['LINEVOOM', 'https://linevoom.line.me/user/123'],
      ['Aparat', 'https://www.aparat.com/charity'],
      ['ShareChat', 'https://sharechat.com/profile/charity'],
      ['Niconico', 'https://www.nicovideo.jp/user/123'],
      ['Dailymotion', 'https://www.dailymotion.com/charity'],
      ['Odysee', 'https://odysee.com/@charity'],
      ['VKVideo', 'https://vkvideo.ru/@charity'],
      ['Rutube', 'https://rutube.ru/channel/123'],
      ['OKru', 'https://ok.ru/group/123'],
      ['Dzen', 'https://dzen.ru/charity'],
      ['Ayoba', 'https://ayoba.me/charity'],
      ['Boomplay', 'https://www.boomplay.com/artists/123'],
      ['Kwai', 'https://www.kwai.com/@charity'],
      ['Globoplay', 'https://globoplay.globo.com/program'],
    ];

    for (const [platform, validUrl] of centralizedSamples) {
      expect(hasOfficialPlatformDomainMap(platform)).toBe(true);
      expect(sanitizeAndVerifyOutboundUrl(validUrl, platform).isValid).toBe(true);
      const spoofed = sanitizeAndVerifyOutboundUrl('https://evil-phish.example.org/fake', platform);
      expect(spoofed.isValid).toBe(false);
      expect(spoofed.violationType).toBe('DOMAIN_MISMATCH');
    }

    expect(hasOfficialPlatformDomainMap('Website')).toBe(false);
    expect(hasOfficialPlatformDomainMap('PeerTube')).toBe(false);
    expect(sanitizeAndVerifyOutboundUrl('https://independent-relief.org/field', 'Website').isValid).toBe(true);
    expect(sanitizeAndVerifyOutboundUrl('https://video.fediverse.example/c/aid', 'PeerTube').isValid).toBe(true);
  });

  it('restricts AUDITOR to read-only access and blocks SUSPENDED publishers on write routes', async () => {
    const { token: ownerToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'pub-266-owner' });
    const { token: auditorToken } = issueServerToken({ role: 'AUDITOR', sub: 'aud-266', mfaVerified: true, amr: ['pin', 'otp'] });
    const { token: adminToken } = issueServerToken({ role: 'ADMIN', sub: 'adm-266', mfaVerified: true, amr: ['pin', 'otp'] });

    expect(verifyPublisherOwnership({ role: 'AUDITOR', sub: 'aud-1' }, 'p1', null).ok).toBe(false);
    expect(verifyPublisherOwnership({ role: 'AUDITOR', sub: 'aud-1' }, 'p1', null, { readOnly: true }).ok).toBe(true);
    expect(verifyPublisherOwnership({ role: 'ADMIN', sub: 'adm-1' }, 'p1', null).ok).toBe(true);

    // Register channel as owner
    const reg = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        name: 'قناة ميدانية 266',
        platform: 'Telegram',
        externalUrl: 'https://t.me/channel_266',
        description: 'وصف قناة إنسانية موثقة لاختبار الصلاحيات.',
        location: 'غزة',
        contactEmail: 'pub266@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(reg.status).toBe(201);
    const created = await reg.json();
    const channelId = created.publisher.id as string;

    // AUDITOR can read proposals, cannot create/modify/withdraw
    const audGet = await fetch(`${baseUrl}/api/v1/publishers/${channelId}/proposals`, {
      headers: { Authorization: `Bearer ${auditorToken}` },
    });
    expect(audGet.status).toBe(200);

    const audReg = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auditorToken}` },
      body: JSON.stringify({
        name: 'محاولة مدقق',
        platform: 'Telegram',
        externalUrl: 'https://t.me/auditor_blocked_266',
        description: 'محاولة تسجيل قناة بحساب مدقق للقراءة فقط.',
        location: 'غزة',
        contactEmail: 'aud266@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(audReg.status).toBe(403);

    const audPost = await fetch(`${baseUrl}/api/v1/publishers/${channelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auditorToken}` },
      body: JSON.stringify({ safePatch: { description: 'محاولة تعديل بحساب مدقق.' } }),
    });
    expect(audPost.status).toBe(403);

    // ADMIN registration without email_verified amr must NOT auto-mark emailVerified=true
    const adminReg = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        name: 'قناة مدير بدون تحقق بريد',
        platform: 'Telegram',
        externalUrl: 'https://t.me/admin_unverified_266',
        description: 'وصف قناة أنشئت عبر مدير دون ادعاء email_verified.',
        location: 'غزة',
        contactEmail: 'adm266@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(adminReg.status).toBe(201);
    expect((await adminReg.json()).verificationQueueItem.emailVerified).toBe(false);

    // Suspend channel and verify owner cannot edit
    store.updatePublisherGovernanceStatus({ publisherId: channelId, status: 'SUSPENDED' });
    const suspendedPost = await fetch(`${baseUrl}/api/v1/publishers/${channelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ safePatch: { description: 'محاولة تعديل أثناء الإيقاف.' } }),
    });
    expect(suspendedPost.status).toBe(403);
    expect((await suspendedPost.json()).error).toBe('PUBLISHER_ACCOUNT_SUSPENDED');
  });

  it('validates contactEmail on submit/approve, preserves superseded proposals as REJECTED, and re-verifies evidenceLinks on approval', () => {
    const pub: Publisher = {
      id: 'pub-ops-266',
      name: 'قناة الأمل',
      avatar: '',
      platform: 'Telegram',
      externalUrl: 'https://t.me/amal_ops_266',
      description: 'وصف القناة الإنسانية الميدانية.',
      location: 'غزة',
      status: 'PENDING',
      verificationLevel: 'BASIC',
      lifecycleStage: 'VERIFICATION_PENDING',
      category: 'HUMANITARIAN_AID',
      totalVisitsFromPlatform: 0,
      lastImpressionTime: '2026-12-22T00:00:00Z',
      reportsCount: 0,
      trustScore: 70,
      joinedDate: '2026-12-22',
      isGazaPilot: false,
      contactEmail: 'valid@noor-alamani.org',
      contactPhone: '+970599000111',
      ownerIdentityId: 'owner-266',
      version: 1,
    };
    const container = {
      publishers: { [pub.id]: pub },
      proposals: [] as import('../../types').ChannelUpdateProposal[],
      ensurePublisherBaseline: (id: string) => container.publishers[id],
      persist: () => {},
    };

    // 1. Invalid email rejected on submit
    const badEmail = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['contactEmail'],
      proposedChanges: { contactEmail: 'not-an-email' },
      justification: 'تحديث بريد التواصل غير الصالح',
      submittedBy: 'owner-266',
    });
    expect(badEmail.ok).toBe(false);
    if (!badEmail.ok) expect(badEmail.error).toBe('INVALID_CONTACT_EMAIL');

    // 2. First valid proposal, then superseded by second -> first marked REJECTED (not deleted)
    const p1 = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['name'],
      proposedChanges: { name: 'الاسم الأول المقترح' },
      justification: 'تعديل أول للاسم الميداني',
      submittedBy: 'owner-266',
    });
    expect(p1.ok).toBe(true);
    const p2 = executeSubmitProposal(container, {
      publisherId: pub.id,
      changedFields: ['name'],
      proposedChanges: { name: 'الاسم الثاني المقترح' },
      justification: 'تحديث أحدث للاسم الميداني',
      submittedBy: 'owner-266',
    });
    expect(p2.ok).toBe(true);
    expect(container.proposals.length).toBe(2);
    const oldProposal = container.proposals.find((x) => p1.ok && x.id === p1.proposal?.id);
    expect(oldProposal?.status).toBe('REJECTED');
    expect(oldProposal?.reviewerNotes).toContain('استبدال');

    // 3. Re-verify evidenceLinks on approval blocks tampered unsafe link
    if (p2.ok && p2.proposal) {
      p2.proposal.changedFields = ['evidenceLinks'];
      p2.proposal.proposedChanges = { evidenceLinks: ['http://insecure.example.com/proof'] };
      const approveBad = executeDecideProposal(container, {
        publisherId: pub.id,
        proposalId: p2.proposal.id,
        decision: 'APPROVED',
        reviewerNotes: 'اعتماد',
        reviewerActor: 'ADMIN_MFA:adm-1',
      });
      expect(approveBad.ok).toBe(false);
      if (!approveBad.ok) expect(approveBad.error).toBe('PROPOSED_URL_FAILED_SECURITY_CHECK');
    }
  });

  it('respects non-Arabic locale in toRegisterPublisherV1Payload and preserves extra evidenceLinks in classifyChannelEditDiff', () => {
    const enPayload = toRegisterPublisherV1Payload(
      INITIAL_PUBLISHER_FORM_DATA,
      {
        name: 'Hope Channel',
        url: 'https://t.me/hope_en',
        description: '',
        location: 'Gaza',
        phone: '',
        email: 'hope@example.org',
      },
      'en',
      false
    );
    expect(enPayload.description).not.toMatch(/[\u0600-\u06FF]/);

    const existing: Publisher = {
      id: 'pub-ev-266',
      name: 'Test',
      avatar: '',
      platform: 'Telegram',
      externalUrl: 'https://t.me/test_ev',
      description: 'Valid humanitarian description.',
      location: 'Gaza',
      status: 'VERIFIED',
      verificationLevel: 'BASIC',
      lifecycleStage: 'ACTIVE_SUPPORT',
      category: 'HUMANITARIAN_AID',
      totalVisitsFromPlatform: 0,
      lastImpressionTime: '2026-12-22T00:00:00Z',
      reportsCount: 0,
      trustScore: 70,
      joinedDate: '2026-12-22',
      isGazaPilot: false,
      contactEmail: 'ev@noor-alamani.org',
      contactPhone: '+970599000222',
      evidenceLinks: ['https://t.me/ev1', 'https://t.me/ev2'],
    };

    const unchangedDraft = buildDraftFromPublisher(existing);
    expect(classifyChannelEditDiff(existing, unchangedDraft).changedSensitiveFields).not.toContain('evidenceLinks');

    const updatedDraft = { ...unchangedDraft, evidenceLink: 'https://t.me/ev_new' };
    const diff = classifyChannelEditDiff(existing, updatedDraft);
    expect(diff.proposedSensitiveChanges.evidenceLinks).toEqual(['https://t.me/ev_new', 'https://t.me/ev2']);
  });
});
