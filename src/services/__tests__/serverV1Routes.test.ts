import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { issueServerToken, registerAuthRoutes } from '../../../server/governanceAuth';
import { registerV1Routes } from '../../../server/v1Routes';
import { V1SovereignStore } from '../../../server/v1Store';

async function startTestServer(dbPath: string): Promise<{ baseUrl: string; server: Server }> {
  const app = express();
  app.use(express.json());
  const store = new V1SovereignStore(dbPath);
  registerAuthRoutes(app);
  registerV1Routes(app, store);

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ baseUrl: `http://127.0.0.1:${port}`, server });
    });
  });
}

describe('server/v1Routes — Persistent Profiles, ETag Concurrency, Ghost Redaction, & Proposals', () => {
  let tmpDir: string;
  let dbPath: string;
  let server: Server | null = null;
  let baseUrl = '';

  beforeEach(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-v1-test-'));
    dbPath = path.join(tmpDir, 'v1_db.json');
    const started = await startTestServer(dbPath);
    server = started.server;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('persists full 11+ profile fields durably across store instances and enforces ETag / If-Match concurrency', async () => {
    const { token } = issueServerToken({ role: 'SUPPORTER', recipientId: 'sup-alpha' });

    const initialRes = await fetch(`${baseUrl}/api/v1/profile/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(initialRes.status).toBe(200);
    const v1Etag = initialRes.headers.get('etag');
    expect(v1Etag).toBe('W/"v1"');

    // Verify 304 Not Modified on matching If-None-Match
    const notModRes = await fetch(`${baseUrl}/api/v1/profile/me`, {
      headers: { Authorization: `Bearer ${token}`, 'If-None-Match': 'W/"v1"' },
    });
    expect(notModRes.status).toBe(304);

    // Update profile with valid ETag -> bumps version to 2
    const updateRes = await fetch(`${baseUrl}/api/v1/profile/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'If-Match': 'W/"v1"',
      },
      body: JSON.stringify({
        name: 'سارة المنصور',
        email: 'sara@humanitarian.org',
        titleRole: 'سفيرة إعلامية',
        publicChannelName: 'منصة سارة',
        platform: 'YouTube',
        contentCategory: 'إغاثة',
        introVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        videoUrl: 'https://www.youtube.com/watch?v=9bZkp7q19f0',
        mainRegion: 'الشرق الأوسط',
        targetTerritory: 'غزة',
        statement: 'رسالة دعم إنساني مستدام لجميع المبادرات الميدانية.',
      }),
    });
    expect(updateRes.status).toBe(200);
    expect(updateRes.headers.get('etag')).toBe('W/"v2"');
    const updatedJson = await updateRes.json();
    expect(updatedJson.version).toBe(2);
    expect(updatedJson.profile.publicChannelName).toBe('منصة سارة');

    // Stale ETag must fail with 412 Precondition Failed
    const staleRes = await fetch(`${baseUrl}/api/v1/profile/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        'If-Match': 'W/"v1"',
      },
      body: JSON.stringify({
        name: 'محاولة قديمة',
        email: 'old@humanitarian.org',
        platform: 'YouTube',
      }),
    });
    expect(staleRes.status).toBe(412);
    const conflictData = await staleRes.json();
    expect(conflictData.error).toBe('VERSION_CONFLICT');
    expect(conflictData.currentVersion).toBe(2);

    // Reload store from disk to prove durability
    const reloadedStore = new V1SovereignStore(dbPath);
    const persisted = reloadedStore.getProfile('sup-alpha');
    expect(persisted?.name).toBe('سارة المنصور');
    expect(persisted?.version).toBe(2);
  });

  it('strictly redacts Ghost Mode PII on public endpoints from the server before serialization', async () => {
    const { token } = issueServerToken({ role: 'CELEBRITY', recipientId: 'celeb-1' });

    await fetch(`${baseUrl}/api/v1/profile/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: 'أحمد العلي الحقيقي',
        email: 'ahmad-private@secret.org',
        titleRole: 'كفيل إنساني رئيسي',
        publicChannelName: 'قناة أحمد الخاصة',
        platform: 'Telegram',
        contentCategory: 'الإغاثة',
        mainRegion: 'الشام',
        statement: 'هوية سرية يجب إخفاؤها عند تفعيل وضع الشبح.',
        avatar: 'https://cdn.example.com/private-avatar.jpg',
        isGhostMode: true,
      }),
    });

    // Public profile endpoint must strip all PII
    const publicRes = await fetch(`${baseUrl}/api/v1/profile/public/celeb-1`);
    expect(publicRes.status).toBe(200);
    const rawBody = await publicRes.text();
    expect(rawBody).not.toContain('ahmad-private@secret.org');
    expect(rawBody).not.toContain('أحمد العلي الحقيقي');
    expect(rawBody).not.toContain('قناة أحمد الخاصة');
    expect(rawBody).not.toContain('private-avatar.jpg');

    const publicJson = JSON.parse(rawBody);
    expect(publicJson.profile.isGhostMode).toBe(true);
    expect(publicJson.profile.redactedByServer).toBe(true);
    expect(publicJson.profile.id).toMatch(/^ghost-/);

    // Directory endpoint must also redact
    const dirRes = await fetch(`${baseUrl}/api/v1/profile/directory`);
    const dirRaw = await dirRes.text();
    expect(dirRaw).not.toContain('ahmad-private@secret.org');
    expect(dirRaw).not.toContain('أحمد العلي الحقيقي');
  });

  it('enforces publisher proposal creation, outbound URL check, and Admin MFA governance decisions with ETag', async () => {
    const { token: pubToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'pub-001' });
    const { token: unverifiedAdmin } = issueServerToken({ role: 'ADMIN', mfaVerified: false });
    const { token: mfaAdmin } = issueServerToken({ role: 'ADMIN', mfaVerified: true, amr: ['pin', 'otp'] });

    // 1. Reject unsafe URL on server
    const badRes = await fetch(`${baseUrl}/api/v1/publishers/pub-001/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pubToken}` },
      body: JSON.stringify({
        changedFields: ['externalUrl'],
        proposedChanges: { externalUrl: 'https://evil-phishing.example.com/fake', platform: 'Telegram' },
        justification: 'تحديث الرابط إلى نطاق خارجي مشبوه',
      }),
    });
    expect(badRes.status).toBe(400);

    // 2. Submit valid safePatch + sensitive proposal
    const createRes = await fetch(`${baseUrl}/api/v1/publishers/pub-001/proposals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pubToken}`,
        'If-Match': 'W/"v1"',
      },
      body: JSON.stringify({
        baselinePublisher: {
          id: 'pub-001',
          name: 'صوت الأمل',
          platform: 'Telegram',
          externalUrl: 'https://t.me/sawt_alamal',
          version: 1,
        },
        safePatch: { description: 'وصف محدث ميدانياً للقناة الإنسانية.' },
        changedFields: ['name'],
        currentSnapshot: { name: 'صوت الأمل' },
        proposedChanges: { name: 'صوت الأمل الميداني' },
        justification: 'توحيد المسمى الميداني المعتمد للقناة.',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    expect(created.version).toBe(2);
    expect(created.proposal.status).toBe('PENDING');

    // 3. Unverified MFA Admin token must be blocked with 403 MFA_REQUIRED
    const blockedRes = await fetch(
      `${baseUrl}/api/v1/publishers/pub-001/proposals/${created.proposal.id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${unverifiedAdmin}` },
        body: JSON.stringify({ decision: 'APPROVED', reviewerNotes: 'اعتماد' }),
      }
    );
    expect(blockedRes.status).toBe(403);
    const blockedJson = await blockedRes.json();
    expect(blockedJson.error).toBe('MFA_REQUIRED');

    // 4. Stale version on decision must trigger 412
    const conflictRes = await fetch(
      `${baseUrl}/api/v1/publishers/pub-001/proposals/${created.proposal.id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mfaAdmin}`,
          'If-Match': 'W/"v1"',
        },
        body: JSON.stringify({ decision: 'APPROVED', reviewerNotes: 'اعتماد بنسخة قديمة' }),
      }
    );
    expect(conflictRes.status).toBe(412);

    // 5. MFA-verified Admin with latest ETag succeeds & bumps publisher to v3
    const approveRes = await fetch(
      `${baseUrl}/api/v1/publishers/pub-001/proposals/${created.proposal.id}`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${mfaAdmin}`,
          'If-Match': 'W/"v2"',
        },
        body: JSON.stringify({ decision: 'APPROVED', reviewerNotes: 'معتمد بعد المراجعة الحوكمية' }),
      }
    );
    expect(approveRes.status).toBe(200);
    const approved = await approveRes.json();
    expect(approved.proposal.status).toBe('APPROVED');
    expect(approved.publisher.name).toBe('صوت الأمل الميداني');
    expect(approved.version).toBe(3);
  });

  it('persists Content Supporter channel lists privately on PUT /profile/me and excludes CONTENT_SUPPORTER from public directory', async () => {
    const { token: csToken } = issueServerToken({ role: 'CONTENT_SUPPORTER', recipientId: 'cs-private-01' });
    const { token: sponsorToken } = issueServerToken({ role: 'CELEBRITY', recipientId: 'celeb-public-01' });

    const putCs = await fetch(`${baseUrl}/api/v1/profile/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${csToken}`,
      },
      body: JSON.stringify({
        mode: 'quick_edit',
        name: 'طارق الداعم',
        email: 'tariq@noor-alamani.org',
        supportedChannelIds: ['pub-001', 'pub-002'],
        frozenChannelIds: ['pub-002'],
      }),
    });
    expect(putCs.status).toBe(200);
    const putData = await putCs.json();
    expect(putData.profile.isGuest).toBe(false);
    expect(putData.profile.supportedChannelIds).toEqual(['pub-001', 'pub-002']);
    expect(putData.profile.frozenChannelIds).toEqual(['pub-002']);

    await fetch(`${baseUrl}/api/v1/profile/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sponsorToken}`,
      },
      body: JSON.stringify({
        name: 'سفير الياسمين العام',
        email: 'ambassador@noor-alamani.org',
        platform: 'YouTube',
      }),
    });

    const dirRes = await fetch(`${baseUrl}/api/v1/profile/directory`);
    expect(dirRes.status).toBe(200);
    const dirBody = await dirRes.text();
    expect(dirBody).not.toContain('طارق الداعم');
    expect(dirBody).not.toContain('tariq@noor-alamani.org');
    expect(dirBody).toContain('سفير الياسمين العام');
  });

  it('enforces Publisher Phase 1 SSOT security: ownership IDOR check, safePatch whitelist, baseline sanitization, 3-channel quota, proposal withdrawal, and dev-bypass block', async () => {
    // 1. Passwordless PUBLISHER dev bypass must fail closed with 401 when ALLOW_DEV_BYPASS !== 'true'
    const prevBypass = process.env.ALLOW_DEV_BYPASS;
    delete process.env.ALLOW_DEV_BYPASS;
    const pubDevRes = await fetch(`${baseUrl}/api/governance/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'PUBLISHER', recipientId: 'pub-owner-dev-1' }),
    });
    expect(pubDevRes.status).toBe(401);
    if (prevBypass !== undefined) process.env.ALLOW_DEV_BYPASS = prevBypass;

    const { token: ownerToken } = issueServerToken({
      role: 'PUBLISHER',
      sub: 'acct-pub-owner-1',
      recipientId: 'acct-pub-owner-1',
    });
    const { token: attackerToken } = issueServerToken({
      role: 'PUBLISHER',
      sub: 'acct-pub-attacker',
      recipientId: 'acct-pub-attacker',
    });

    // 2. Register 3 channels for owner via POST /api/v1/publishers (forces PENDING / BASIC)
    const registeredIds: string[] = [];
    for (let i = 1; i <= 3; i += 1) {
      const regRes = await fetch(`${baseUrl}/api/v1/publishers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
        body: JSON.stringify({
          name: `قناة الإغاثة الميدانية ${i}`,
          platform: 'Telegram',
          externalUrl: `https://t.me/relief_channel_${i}`,
          description: 'توثيق ميداني مستدام للأعمال الإنسانية والمبادرات الإغاثية.',
          location: 'غزة - فلسطين',
          contactEmail: `owner${i}@noor-alamani.org`,
          digitalHarmonyAccepted: true,
        }),
      });
      expect(regRes.status).toBe(201);
      const regJson = await regRes.json();
      expect(regJson.publisher.status).toBe('PENDING');
      expect(regJson.publisher.verificationLevel).toBe('BASIC');
      expect(regJson.publisher.ownerIdentityId).toBe('acct-pub-owner-1');
      registeredIds.push(regJson.publisher.id);
    }

    // Duplicate URL must fail with 409
    const dupRes = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        name: 'قناة مكررة',
        platform: 'Telegram',
        externalUrl: 'https://t.me/relief_channel_1',
        description: 'وصف قناة مكررة لنفس الرابط الموثق سابقاً.',
        location: 'غزة',
        contactEmail: 'dup@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(dupRes.status).toBe(409);

    // 4th channel must fail with 403 CHANNEL_QUOTA_EXCEEDED
    const quotaRes = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        name: 'قناة رابعة مخالفة للسقف',
        platform: 'Telegram',
        externalUrl: 'https://t.me/relief_channel_4',
        description: 'محاولة تجاوز سقف الثلاث قنوات المسموح به للناشر.',
        location: 'غزة',
        contactEmail: 'quota@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(quotaRes.status).toBe(403);
    expect((await quotaRes.json()).error).toBe('CHANNEL_QUOTA_EXCEEDED');

    // 3. GET /api/v1/publishers/mine returns only the owner's 3 channels
    const mineOwner = await fetch(`${baseUrl}/api/v1/publishers/mine`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    expect(mineOwner.status).toBe(200);
    expect((await mineOwner.json()).total).toBe(3);

    const mineAttacker = await fetch(`${baseUrl}/api/v1/publishers/mine`, {
      headers: { Authorization: `Bearer ${attackerToken}` },
    });
    expect(mineAttacker.status).toBe(200);
    expect((await mineAttacker.json()).total).toBe(0);

    const targetChannelId = registeredIds[0];

    // 4. IDOR Check: attacker cannot GET or POST proposals on victim's channel
    const idorGet = await fetch(`${baseUrl}/api/v1/publishers/${targetChannelId}/proposals`, {
      headers: { Authorization: `Bearer ${attackerToken}` },
    });
    expect(idorGet.status).toBe(403);
    expect((await idorGet.json()).error).toBe('FORBIDDEN_CHANNEL_OWNERSHIP');

    const idorPost = await fetch(`${baseUrl}/api/v1/publishers/${targetChannelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${attackerToken}` },
      body: JSON.stringify({ safePatch: { description: 'تخريب محتوى قناة ناشر آخر عبر IDOR' } }),
    });
    expect(idorPost.status).toBe(403);

    // 5. safePatch mass-assignment attempt must fail with 400
    const massAssignRes = await fetch(`${baseUrl}/api/v1/publishers/${targetChannelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        safePatch: { status: 'VERIFIED', verificationLevel: 'PLATINUM', trustScore: 100 },
      }),
    });
    expect(massAssignRes.status).toBe(400);

    // 6. baselinePublisher privilege escalation is ignored (forces PENDING / BASIC)
    const { token: freshToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'pub-fresh-09' });
    const baseRes = await fetch(`${baseUrl}/api/v1/publishers/pub-fresh-09/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${freshToken}` },
      body: JSON.stringify({
        baselinePublisher: {
          status: 'VERIFIED',
          verificationLevel: 'PLATINUM',
          trustScore: 99,
          isGazaPilot: true,
        },
        safePatch: { description: 'تحديث آمن لوصف القناة الجديدة قيد المراجعة.' },
      }),
    });
    expect(baseRes.status).toBe(200);
    const baseJson = await baseRes.json();
    expect(baseJson.publisher.status).toBe('PENDING');
    expect(baseJson.publisher.verificationLevel).toBe('BASIC');
    expect(baseJson.publisher.trustScore).toBe(70);
    expect(baseJson.publisher.isGazaPilot).toBe(false);

    // 7. Submit sensitive proposal & withdraw via DELETE (IDOR protected)
    const propRes = await fetch(`${baseUrl}/api/v1/publishers/${targetChannelId}/proposals`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        changedFields: ['name'],
        currentSnapshot: { name: 'قناة الإغاثة الميدانية 1' },
        proposedChanges: { name: 'قناة الإغاثة الميدانية المحدثة' },
        justification: 'تحديث الاسم الرسمي الميداني للقناة.',
      }),
    });
    expect(propRes.status).toBe(201);
    const propId = (await propRes.json()).proposal.id;

    const idorDelete = await fetch(
      `${baseUrl}/api/v1/publishers/${targetChannelId}/proposals/${propId}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${attackerToken}` } }
    );
    expect(idorDelete.status).toBe(403);

    const withdrawRes = await fetch(
      `${baseUrl}/api/v1/publishers/${targetChannelId}/proposals/${propId}`,
      { method: 'DELETE', headers: { Authorization: `Bearer ${ownerToken}` } }
    );
    expect(withdrawRes.status).toBe(200);
    expect((await withdrawRes.json()).status).toBe('withdrawn');
  });

  it('rejects canonical URL variants (409) and enforces 3-channel quota across Gmail aliases & phone formats across different accounts (403)', async () => {
    const { token: ownerA1 } = issueServerToken({ role: 'PUBLISHER', recipientId: 'acct-alias-1' });
    const { token: ownerA2 } = issueServerToken({ role: 'PUBLISHER', recipientId: 'acct-alias-2' });

    const createChannel = (token: string, url: string, contactEmail: string, contactPhone?: string) =>
      fetch(`${baseUrl}/api/v1/publishers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name: `قناة ${url.slice(-8)}`,
          platform: 'YouTube',
          externalUrl: url,
          description: 'تغطية إنسانية وميدانية موثقة لاختبار منع التكرار وتجاوز السقف.',
          location: 'غزة',
          contactEmail,
          contactPhone,
          digitalHarmonyAccepted: true,
        }),
      });

    expect((await createChannel(ownerA1, 'https://youtube.com/@chan', 'user@gmail.com', '+970 599 111 222')).status).toBe(201);

    for (const variant of [
      'https://youtube.com/@chan/',
      'https://www.youtube.com/@chan?si=abc',
      'https://m.youtube.com/@chan',
      'https://youtube.com/@Chan?feature=share',
    ]) {
      const dupRes = await createChannel(ownerA2, variant, 'unique.other@domain.org');
      expect(dupRes.status).toBe(409);
      expect((await dupRes.json()).error).toBe('DUPLICATE_CHANNEL_URL');
    }

    expect((await createChannel(ownerA1, 'https://youtube.com/@chan_two', 'u.ser+2@gmail.com', '00970599111222')).status).toBe(201);
    expect((await createChannel(ownerA1, 'https://youtube.com/@chan_three', 'user@googlemail.com', '+970-599-111-222')).status).toBe(201);

    // Separate owner account using +alias or normalized phone digits must still hit 403 CHANNEL_QUOTA_EXCEEDED
    const aliasEvade = await createChannel(ownerA2, 'https://youtube.com/@chan_four_email', 'u.s.e.r+99@gmail.com');
    expect(aliasEvade.status).toBe(403);
    expect((await aliasEvade.json()).error).toBe('CHANNEL_QUOTA_EXCEEDED');

    const phoneEvade = await createChannel(ownerA2, 'https://youtube.com/@chan_four_phone', 'clean.other@domain.org', '00970 599 111 222');
    expect(phoneEvade.status).toBe(403);
    expect((await phoneEvade.json()).error).toBe('CHANNEL_QUOTA_EXCEEDED');
  });

  it('serves PII-redacted public directory via GET /api/v1/publishers, persists visit increments, and enforces RBAC on governance-status updates', async () => {
    const { token: ownerToken } = issueServerToken({ role: 'PUBLISHER', recipientId: 'acct-pub-public-1' });
    const { token: adminToken } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-ops-1',
      mfaVerified: true,
      amr: ['pin', 'otp'],
    });

    const createRes = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        name: 'مبادرة الأمل الميدانية',
        platform: 'Telegram',
        externalUrl: 'https://t.me/amal_field_dir',
        description: 'مبادرة إنسانية لتوثيق الاحتياجات الميدانية وتنسيق التضامن.',
        location: 'غزة',
        contactEmail: 'private.owner@secret.org',
        contactPhone: '+970599887766',
        evidenceLinks: ['https://t.me/amal_evidence_proof'],
        digitalHarmonyAccepted: true,
      }),
    });
    expect(createRes.status).toBe(201);
    const createdPub = (await createRes.json()).publisher;

    // 1. Public directory must expose the registered channel while stripping PII
    const publicRes = await fetch(`${baseUrl}/api/v1/publishers`);
    expect(publicRes.status).toBe(200);
    const rawPublic = await publicRes.text();
    expect(rawPublic).toContain('مبادرة الأمل الميدانية');
    expect(rawPublic).not.toContain('private.owner@secret.org');
    expect(rawPublic).not.toContain('+970599887766');
    expect(rawPublic).not.toContain('amal_evidence_proof');
    expect(rawPublic).not.toContain('acct-pub-public-1');

    // 2. Non-admin publisher cannot approve own governance status
    const unauthPatch = await fetch(`${baseUrl}/api/v1/publishers/${createdPub.id}/governance-status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ status: 'VERIFIED', verificationLevel: 'GOLD' }),
    });
    expect(unauthPatch.status).toBe(403);

    // 3. Admin governance status update + recordVerifiedVisit persist durably across reload
    const adminPatch = await fetch(`${baseUrl}/api/v1/publishers/${createdPub.id}/governance-status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({
        status: 'VERIFIED',
        verificationLevel: 'PLATINUM',
        lifecycleStage: 'ACTIVE_SUPPORT',
        trustScore: 95,
      }),
    });
    expect(adminPatch.status).toBe(200);
    const adminJson = await adminPatch.json();
    expect(adminJson.publisher.status).toBe('VERIFIED');
    expect(adminJson.publisher.verificationLevel).toBe('PLATINUM');
    expect(adminJson.publisher.trustScore).toBe(95);

    const diskStore = new V1SovereignStore(dbPath);
    const visitResult = diskStore.recordVerifiedVisit(createdPub.id);
    expect(visitResult.found).toBe(true);
    expect(visitResult.publisher?.totalVisitsFromPlatform).toBe(1);

    const reloaded = new V1SovereignStore(dbPath);
    expect(reloaded.getPublisher(createdPub.id)?.status).toBe('VERIFIED');
    expect(reloaded.getPublisher(createdPub.id)?.totalVisitsFromPlatform).toBe(1);
  });
});
