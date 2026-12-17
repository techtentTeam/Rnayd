// @vitest-environment jsdom
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { issueServerToken, registerAuthRoutes } from '../../../server/governanceAuth';
import { registerGovernanceRoutes } from '../../../server/governanceRoutes';
import { registerV1Routes } from '../../../server/v1Routes';
import { V1SovereignStore } from '../../../server/v1Store';
import { VerificationQueueStore } from '../../../server/verificationQueueStore';
import { SupervisorLinksStore } from '../../../server/supervisorLinksStore';
import { apiAdapter } from '../apiAdapter';
import { persistVerificationApprovalToServer } from '../adminGovernanceActions';
import { resetVerificationQueueRevisionCache } from '../verificationQueueApi';
import { governanceAuthService } from '../governanceAuthService';
import { initialPublishers } from '../../data/seed/publishersData';

async function startIntegratedTestServer(params: {
  v1DbPath: string;
  queuePath: string;
  linksPath: string;
}) {
  const app = express();
  app.use(express.json());
  const store = new V1SovereignStore(params.v1DbPath);
  const queueStore = new VerificationQueueStore(params.queuePath);
  const linksStore = new SupervisorLinksStore(params.linksPath);

  registerAuthRoutes(app);
  registerGovernanceRoutes(app, { queueStore, linksStore, publisherStore: store });
  registerV1Routes(app, store, queueStore);

  const server = await new Promise<Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const port = typeof addr === 'object' && addr ? addr.port : 0;
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    server,
    store,
    queueStore,
    linksStore,
  };
}

describe('Cross-Device Verification Queue & Supervisor Links Server Authority', () => {
  const originalFetch = globalThis.fetch;
  let tmpDir: string;
  let server: Server | null = null;
  let baseUrl = '';
  let v1DbPath = '';
  let queuePath = '';
  let linksPath = '';

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    resetVerificationQueueRevisionCache();
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-vq-cross-device-'));
    v1DbPath = path.join(tmpDir, 'v1.json');
    queuePath = path.join(tmpDir, 'queue.json');
    linksPath = path.join(tmpDir, 'links.json');

    const started = await startIntegratedTestServer({ v1DbPath, queuePath, linksPath });
    server = started.server;
    baseUrl = started.baseUrl;
  });

  afterEach(async () => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('auto-enqueues registered publisher channels into server queue, backfills unqueued PENDING channels, enforces concurrency 412, and atomically approves queue + publisher', async () => {
    const { token: pubToken } = issueServerToken({
      role: 'PUBLISHER',
      sub: 'acct-pub-cross-1',
      recipientId: 'acct-pub-cross-1',
      amr: ['password_scrypt', 'email_verified'],
    });
    const { token: mfaAdmin } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-cross-1',
      mfaVerified: true,
      amr: ['pin', 'otp'],
    });
    const { token: unverifiedAdmin } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-no-mfa',
      mfaVerified: false,
    });

    // 1. Register 1st & 2nd publisher channels on Device A
    const reg1 = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pubToken}` },
      body: JSON.stringify({
        name: 'قناة توثيق الشمال',
        platform: 'Telegram',
        externalUrl: 'https://t.me/north_field_doc',
        description: 'توثيق ميداني مستمر للأوضاع الإنسانية وتغطية الإغاثة.',
        location: 'شمال غزة',
        contactEmail: 'north@noor-alamani.org',
        contactPhone: '+970599123456',
        evidenceLinks: ['https://t.me/north_field_proof'],
        fieldProofType: 'GEO_VIDEO',
        evidenceNotes: 'فيديو ميداني موثق بالإحداثيات',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(reg1.status).toBe(201);
    const reg1Json = await reg1.json();
    expect(reg1Json.verificationQueueItem).toBeTruthy();
    expect(reg1Json.verificationQueueItem.publisherId).toBe(reg1Json.publisher.id);
    expect(reg1Json.verificationQueueItem.evidenceLinks).toEqual(['https://t.me/north_field_proof']);

    const reg2 = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pubToken}` },
      body: JSON.stringify({
        name: 'شبكة إغاثة الجنوب',
        platform: 'YouTube',
        externalUrl: 'https://youtube.com/@south_relief_net',
        description: 'قناة ثانية للناشر تغطي مبادرات الإيواء والمياه في الجنوب.',
        location: 'رفح',
        contactEmail: 'north@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(reg2.status).toBe(201);

    // 2. Non-MFA or Publisher cannot read GET /api/verification/queue
    expect((await fetch(`${baseUrl}/api/verification/queue`, { headers: { Authorization: `Bearer ${pubToken}` } })).status).toBe(403);
    expect((await fetch(`${baseUrl}/api/verification/queue`, { headers: { Authorization: `Bearer ${unverifiedAdmin}` } })).status).toBe(403);

    // 3. Admin on Device B logs in and reads GET /api/verification/queue -> sees both channels with full evidence
    const queueRes = await fetch(`${baseUrl}/api/verification/queue`, {
      headers: { Authorization: `Bearer ${mfaAdmin}` },
    });
    expect(queueRes.status).toBe(200);
    const queueData = await queueRes.json();
    expect(queueData.count).toBe(2);
    expect(queueData.etag).toBe(`W/"v${queueData.revision}"`);
    const item1 = queueData.items.find((it: { publisherId: string }) => it.publisherId === reg1Json.publisher.id);
    expect(item1.reviewStatus).toBe('PENDING');
    expect(item1.evidenceLinks).toEqual(['https://t.me/north_field_proof']);
    expect(item1.emailVerified).toBe(true);
    expect(item1.phoneVerified).toBe(false);

    // 4. Stale If-Match / expectedRevision on PATCH decision must fail with 412 VERSION_CONFLICT
    const staleDecision = await fetch(`${baseUrl}/api/verification/queue/${item1.id}/decision`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${mfaAdmin}`,
        'If-Match': 'W/"v0"',
      },
      body: JSON.stringify({ decision: 'APPROVED', totalRubricScore: 92 }),
    });
    expect(staleDecision.status).toBe(412);
    expect((await staleDecision.json()).error).toBe('VERSION_CONFLICT');

    // 5. Valid atomic decision updates BOTH queue item and V1SovereignStore publisher durably
    const approveRes = await fetch(`${baseUrl}/api/verification/queue/${item1.id}/decision`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${mfaAdmin}`,
        'If-Match': queueData.etag,
      },
      body: JSON.stringify({
        decision: 'APPROVED',
        reviewerNotes: 'تم التحقق الميداني واعتماد البلاتينية',
        totalRubricScore: 94,
        rubricScores: {
          identityAuthenticity: 24,
          fieldPresenceProof: 24,
          channelIntegrity: 23,
          humanitarianAlignment: 23,
        },
      }),
    });
    expect(approveRes.status).toBe(200);
    const approveJson = await approveRes.json();
    expect(approveJson.item.reviewStatus).toBe('APPROVED');
    expect(approveJson.publisher.status).toBe('VERIFIED');
    expect(approveJson.publisher.verificationLevel).toBe('PLATINUM');
    expect(approveJson.publisher.lifecycleStage).toBe('ACTIVE_SUPPORT');
    expect(approveJson.publisher.trustScore).toBe(94);

    // 6. Verify durability across fresh store reload from disk
    const reloadedPubStore = new V1SovereignStore(v1DbPath);
    const reloadedQueueStore = new VerificationQueueStore(queuePath);
    expect(reloadedPubStore.getPublisher(reg1Json.publisher.id)?.status).toBe('VERIFIED');
    expect(
      reloadedQueueStore.getState().items.find((it) => it.id === item1.id)?.reviewStatus
    ).toBe('APPROVED');

    const { token: unverifiedPub } = issueServerToken({ role: 'PUBLISHER', sub: 'acct-unver', recipientId: 'acct-unver' });
    const regUnver = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${unverifiedPub}` },
      body: JSON.stringify({ name: 'قناة بلا توثيق بريد', platform: 'Telegram', externalUrl: 'https://t.me/unverified_pub_doc', description: 'وصف ميداني طويل لاختبار عدم التوثيق التلقائي.', location: 'غزة', contactEmail: 'unver@noor-alamani.org', contactPhone: '+970599888777', digitalHarmonyAccepted: true }),
    });
    expect((await regUnver.json()).verificationQueueItem).toMatchObject({ emailVerified: false, phoneVerified: false });
  });

  it('backfills legacy unqueued PENDING publishers in V1SovereignStore when Admin queries GET /api/verification/queue', async () => {
    const legacyStore = new V1SovereignStore(v1DbPath);
    legacyStore.seedPublishersIfEmpty([
      {
        ...initialPublishers[0],
        id: 'pub-legacy-pending-99',
        name: 'مبادرة سابقة غير مفهرسة',
        status: 'PENDING',
        lifecycleStage: 'VERIFICATION_PENDING',
        verificationLevel: 'BASIC',
        evidenceLinks: ['https://t.me/legacy_evidence'],
      },
    ]);

    // Restart server pointing to pre-existing DB with empty queue file
    await new Promise<void>((resolve) => server!.close(() => resolve()));
    const restarted = await startIntegratedTestServer({ v1DbPath, queuePath, linksPath });
    server = restarted.server;
    baseUrl = restarted.baseUrl;

    const { token: mfaAdmin } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-backfill',
      mfaVerified: true,
      amr: ['pin', 'otp'],
    });

    const queueRes = await fetch(`${baseUrl}/api/verification/queue`, {
      headers: { Authorization: `Bearer ${mfaAdmin}` },
    });
    expect(queueRes.status).toBe(200);
    const data = await queueRes.json();
    expect(data.items.some((it: { publisherId: string }) => it.publisherId === 'pub-legacy-pending-99')).toBe(true);
  });

  it('persists supervisor link nominations on server and allows cross-device Admin fetch & decision', async () => {
    const { token: supToken } = issueServerToken({ role: 'SUPPORTER', recipientId: 'sup-nom-1' });
    const { token: mfaAdmin } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-links-1',
      mfaVerified: true,
      amr: ['pin', 'otp'],
    });

    const submitRes = await fetch(`${baseUrl}/api/supervisor/links`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${supToken}` },
      body: JSON.stringify({
        supporterName: 'سارة الداعمة',
        nomineeName: 'إغاثة خانيونس',
        targetUrl: 'https://t.me/khanyounis_relief_official',
        notes: 'مرشحة من حملة الدعم الميداني',
      }),
    });
    expect(submitRes.status).toBe(201);
    const createdLink = (await submitRes.json()).link;

    // Cross-device Admin fetches pending supervisor links
    const listRes = await fetch(`${baseUrl}/api/supervisor/links`, {
      headers: { Authorization: `Bearer ${mfaAdmin}` },
    });
    expect(listRes.status).toBe(200);
    const listData = await listRes.json();
    expect(listData.links).toHaveLength(1);
    expect(listData.links[0].id).toBe(createdLink.id);
    expect(listData.links[0].securityStatus).toBe('SAFE');

    const decideRes = await fetch(`${baseUrl}/api/supervisor/links/${createdLink.id}/decision`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${mfaAdmin}` },
      body: JSON.stringify({ decision: 'APPROVE' }),
    });
    expect(decideRes.status).toBe(200);

    const afterRes = await fetch(`${baseUrl}/api/supervisor/links`, {
      headers: { Authorization: `Bearer ${mfaAdmin}` },
    });
    expect((await afterRes.json()).links).toHaveLength(0);
  });

  it('routes client apiAdapter.fetchVerificationQueue and persistVerificationApprovalToServer through real server endpoints with ETag', async () => {
    const { token: pubToken } = issueServerToken({
      role: 'PUBLISHER',
      sub: 'acct-client-1',
      recipientId: 'acct-client-1',
    });
    const { token: mfaAdmin } = issueServerToken({
      role: 'ADMIN',
      sub: 'admin-client-1',
      mfaVerified: true,
      amr: ['pin', 'otp'],
    });

    const regRes = await fetch(`${baseUrl}/api/v1/publishers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${pubToken}` },
      body: JSON.stringify({
        name: 'قناة التكامل الكامل',
        platform: 'YouTube',
        externalUrl: 'https://youtube.com/@full_integration_doc',
        description: 'وصف متكامل لاختبار المزامنة بين الواجهة والخادم.',
        location: 'دير البلح',
        contactEmail: 'client@noor-alamani.org',
        digitalHarmonyAccepted: true,
      }),
    });
    expect(regRes.status).toBe(201);

    // Bridge relative /api/* fetches in jsdom to live test server
    globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
      const targetUrl = rawUrl.startsWith('/') ? `${baseUrl}${rawUrl}` : rawUrl;
      return originalFetch(targetUrl, init);
    }) as typeof fetch;

    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue(mfaAdmin);

    const fetched = await apiAdapter.fetchVerificationQueue();
    expect(fetched.success).toBe(true);
    expect(fetched.items).toHaveLength(1);
    const targetItem = fetched.items![0];

    const approval = await persistVerificationApprovalToServer({
      item: targetItem,
      updatedQueue: fetched.items!,
      approvedTier: 'GOLD',
      reviewerNotes: 'اعتماد متزامن عبر المحول',
      totalRubric: 84,
    });
    expect(approval.ok).toBe(true);
    expect(approval.publisher?.status).toBe('VERIFIED');
    expect(approval.items?.[0].reviewStatus).toBe('APPROVED');
  });
});
