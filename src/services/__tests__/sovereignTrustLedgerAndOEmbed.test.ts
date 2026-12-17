import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { issueServerToken } from '../../../server/governanceAuth';
import { SovereignLedgerStore } from '../../../server/sovereignLedgerStore';
import { registerSovereignTrustRoutes } from '../../../server/sovereignTrustRoutes';
import { apiAdapter } from '../apiAdapter';

async function startTrustServer(
  dbPath: string,
  fetchFn?: typeof fetch
): Promise<{ baseUrl: string; server: Server; store: SovereignLedgerStore }> {
  const app = express();
  app.use(express.json());
  const store = new SovereignLedgerStore(dbPath);
  registerSovereignTrustRoutes(app, { ledgerStore: store, fetchFn });

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ baseUrl: `http://127.0.0.1:${port}`, server, store });
    });
  });
}

describe('Sovereign Trust Ledger, HMAC Sealing, & SSRF-Safe oEmbed Proxy', () => {
  let tmpDir: string;
  let dbPath: string;
  let server: Server | null = null;
  let baseUrl = '';

  beforeEach(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-trust-ledger-'));
    dbPath = path.join(tmpDir, 'ledger.json');
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('requires authentication and signs/persists/verifies certificates, impact exports, archives, Jasmine sync, & covenants via HMAC-SHA256', async () => {
    const started = await startTrustServer(dbPath);
    server = started.server;
    baseUrl = started.baseUrl;

    const unauthVault = await fetch(`${baseUrl}/api/v1/vault`);
    expect(unauthVault.status).toBe(401);

    const { token } = issueServerToken({ role: 'CELEBRITY', recipientId: 'celeb-trust-1' });
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    // 1. Issue adoption certificate
    const certRes = await fetch(`${baseUrl}/api/v1/vault/certificates`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        title: 'Gaza Field Kitchen Channel',
        category: 'Sovereign Channel Adoption',
        endorsedChannelId: 'pub-001',
        type: 'CHANNEL_ADOPTION',
      }),
    });
    expect(certRes.status).toBe(201);
    const certJson = await certRes.json();
    expect(certJson.certificate.hashSignature).toMatch(/^HMAC-SHA256:[A-F0-9]{64}$/);
    expect(certJson.certificate.watermarkSeal).toMatch(/^NA-CERT-/);

    // 2. Record impact report in Ghost Mode (masks identity)
    const impactRes = await fetch(`${baseUrl}/api/v1/vault/impact-report`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        exporterName: 'Real Private Name',
        sponsoredCount: 2,
        engagementHours: 40,
        outboundVisits: 1200,
        autonomyGrowthPercent: 30,
        purityPercent: 100,
        isGhostMode: true,
      }),
    });
    expect(impactRes.status).toBe(200);
    const impactJson = await impactRes.json();
    expect(impactJson.exporterIdentity).toBe('Sovereign Ghost Sponsor (Masked)');
    expect(impactJson.sealHash).toMatch(/^NA-SEAL-/);
    expect(impactJson.hmacSignature).toMatch(/^HMAC-SHA256:[A-F0-9]{64}$/);

    // 3. Idempotent Jasmine sync
    const jasRes1 = await fetch(`${baseUrl}/api/v1/vault/jasmine-sync`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        celebrityId: 'jas-alpha',
        celebrityName: 'Dr. Amani',
        endorsedCampaign: 'Northern Gaza Medical Aid',
      }),
    });
    const jasRes2 = await fetch(`${baseUrl}/api/v1/vault/jasmine-sync`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        celebrityId: 'jas-alpha',
        celebrityName: 'Dr. Amani',
        endorsedCampaign: 'Northern Gaza Medical Aid',
      }),
    });
    const jasJson1 = await jasRes1.json();
    const jasJson2 = await jasRes2.json();
    expect(jasJson1.sealHash).toMatch(/^SEAL-JAS-/);
    expect(jasJson2.certificateId).toBe(jasJson1.certificateId);

    // 4. Archive export + Seal Covenant
    const archiveRes = await fetch(`${baseUrl}/api/v1/vault/archive`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ isGhostMode: false }),
    });
    const archiveJson = await archiveRes.json();
    expect(archiveJson.archiveHash).toMatch(/^NA-ARCHIVE-/);

    const covRes = await fetch(`${baseUrl}/api/v1/covenant/seal`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        sponsorName: 'Dr. Amani',
        sponsorType: 'PUBLIC_CELEBRITY',
        specialties: ['Medical', 'Food'],
        articlesAccepted: { a1: true, a2: true },
      }),
    });
    expect(covRes.status).toBe(201);
    const covJson = await covRes.json();
    expect(covJson.covenant.signatureHash).toMatch(/^SOV-COV-/);
    expect(covJson.covenant.hmacSignature).toMatch(/^HMAC-SHA256:[A-F0-9]{64}$/);

    // 5. Public verification endpoint returns valid=true
    const verifyValid = await fetch(`${baseUrl}/api/v1/vault/verify/${covJson.covenant.signatureHash}`);
    const verifyValidJson = await verifyValid.json();
    expect(verifyValidJson.valid).toBe(true);

    // 6. Tamper detection: modifying disk ledger flips verification to valid=false
    const persisted = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    persisted.sealsIndex[covJson.covenant.signatureHash].hmacSignature = 'HMAC-SHA256:' + '0'.repeat(64);
    fs.writeFileSync(dbPath, JSON.stringify(persisted));

    const reloadedStore = new SovereignLedgerStore(dbPath);
    expect(reloadedStore.verifySeal(covJson.covenant.signatureHash).valid).toBe(false);
    expect(reloadedStore.verifySeal(certJson.certificate.watermarkSeal).valid).toBe(true);
  });

  it('enforces SSRF allowlist on /api/jasmine/oembed, fetches keys-free YouTube metadata, and returns verified:false for Instagram/failures', async () => {
    const fetchMock = vi.fn(async (input: string | URL | Request) => {
      const urlStr = String(input);
      expect(urlStr).toContain('https://www.youtube.com/oembed');
      return new Response(
        JSON.stringify({
          title: '<b>Humanitarian Field Dispatch</b>',
          author_name: 'Noor Field Media',
          thumbnail_url: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as unknown as typeof fetch;

    const started = await startTrustServer(dbPath, fetchMock);
    server = started.server;
    baseUrl = started.baseUrl;

    // SSRF / internal IP / userinfo / non-allowlisted hosts must be blocked with 400 before calling fetchMock
    for (const malicious of [
      'http://169.254.169.254/latest/meta-data',
      'http://127.0.0.1:3000/api/health',
      'https://youtube.com:8443/watch?v=dQw4w9WgXcQ',
      'https://user:pass@www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://evil.example.com/watch?v=dQw4w9WgXcQ',
    ]) {
      const res = await fetch(`${baseUrl}/api/jasmine/oembed?url=${encodeURIComponent(malicious)}`);
      expect(res.status).toBe(400);
      const body = await res.json();
      expect(body.verified).toBe(false);
    }
    expect(fetchMock).not.toHaveBeenCalled();

    // Auth-gated platform returns explicit verified: false without Unsplash placeholder
    const igRes = await fetch(
      `${baseUrl}/api/jasmine/oembed?url=${encodeURIComponent('https://www.instagram.com/reel/Cxyz12345/')}`
    );
    expect(igRes.status).toBe(200);
    const igJson = await igRes.json();
    expect(igJson.verified).toBe(false);
    expect(igJson.provider).toBe('Instagram');
    expect(igJson.reason).toBe('PROVIDER_REQUIRES_AUTH_OR_UNSUPPORTED');
    expect(igJson.thumbnailUrl).toBeUndefined();

    // Valid YouTube link fetches upstream oEmbed & sanitizes HTML brackets
    const ytRes = await fetch(
      `${baseUrl}/api/jasmine/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=dQw4w9WgXcQ')}`
    );
    expect(ytRes.status).toBe(200);
    const ytJson = await ytRes.json();
    expect(ytJson.verified).toBe(true);
    expect(ytJson.title).toBe('bHumanitarian Field Dispatch/b');
    expect(ytJson.authorName).toBe('Noor Field Media');
    expect(ytJson.thumbnailUrl).toBe('https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('apiAdapter.syncJasmineToVault fails closed without an active session token instead of inventing random client hashes', async () => {
    const res = await apiAdapter.syncJasmineToVault({
      celebrityId: 'jas-001',
      celebrityName: 'Dr. Amani',
      endorsedCampaign: 'Relief Drive',
    });
    expect(res.success).toBe(false);
    expect(res.sealHash).toBeUndefined();
    expect(res.hmacSignature).toBeUndefined();
  });
});
