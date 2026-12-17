import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { issueServerToken } from '../../../server/governanceAuth';
import { SectorLifecycleStore } from '../../../server/sectorLifecycleStore';
import { registerSectorLifecycleRoutes } from '../../../server/sectorLifecycleRoutes';
import { V1SovereignStore } from '../../../server/v1Store';
import { initialDalalChannels, initialRaedaArchive } from '../../data/seed/sectorsData';
import type { DalalTransitionChannel, Publisher, RaedaSuccessArchive } from '../../types';
import {
  calculateDalalProgressPercent,
  dispatchSectorOutboundLink,
  mapDalalChannelToPublisher,
  mapRaedaArchiveToPublisher,
} from '../sectorPublisherMapper';

async function startSectorServer(tmpDir: string): Promise<{
  baseUrl: string;
  server: Server;
  sectorStore: SectorLifecycleStore;
  v1Store: V1SovereignStore;
}> {
  const app = express();
  app.use(express.json());
  const sectorStore = new SectorLifecycleStore(path.join(tmpDir, 'sectors.json'));
  const v1Store = new V1SovereignStore(path.join(tmpDir, 'v1.json'));
  sectorStore.seedIfEmpty(initialDalalChannels, initialRaedaArchive);
  registerSectorLifecycleRoutes(app, sectorStore, v1Store);

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ baseUrl: `http://127.0.0.1:${port}`, server, sectorStore, v1Store });
    });
  });
}

describe('Dalal & Raeda Lifecycle Server Sync, Deterministic Mapper & Outbound Guard', () => {
  let tmpDir: string;
  let server: Server | null = null;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-sectors-'));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('serves seeded Dalal & Raeda collections publicly and enforces ADMIN/AUDITOR RBAC on writes & sync', async () => {
    const started = await startSectorServer(tmpDir);
    server = started.server;

    const dalalRes = await fetch(`${started.baseUrl}/api/v1/sectors/dalal`);
    expect(dalalRes.status).toBe(200);
    const dalalJson = await dalalRes.json();
    expect(dalalJson.authoritySource).toBe('SERVER_SECTOR_LIFECYCLE_STORE');
    expect(dalalJson.channels.length).toBe(initialDalalChannels.length);

    const raedaRes = await fetch(`${started.baseUrl}/api/v1/sectors/raeda`);
    expect(raedaRes.status).toBe(200);
    const raedaJson = await raedaRes.json();
    expect(raedaJson.archive.length).toBe(initialRaedaArchive.length);

    // Unauthenticated & non-admin mutations must fail closed
    const unauthSync = await fetch(`${started.baseUrl}/api/v1/sectors/raeda/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ publishers: [] }),
    });
    expect(unauthSync.status).toBe(401);

    const { token: supporterToken } = issueServerToken({ role: 'SUPPORTER', recipientId: 'sup-1' });
    const forbiddenUpsert = await fetch(`${started.baseUrl}/api/v1/sectors/dalal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${supporterToken}`,
      },
      body: JSON.stringify({
        publisherId: 'pub-777',
        publisherName: 'Attempt',
        category: 'FIELD_REPORTING',
        growthTargetVisits: 2000,
        supportNeedsDescription: 'Needs boost',
        externalUrl: 'https://youtube.com/@attempt',
        platform: 'YouTube',
      }),
    });
    expect(forbiddenUpsert.status).toBe(403);

    const { token: adminToken } = issueServerToken({
      role: 'ADMIN',
      recipientId: 'admin-1',
      mfaVerified: true,
    });

    // Rejects unsafe / shortened Dalal channel URL
    const badDalal = await fetch(`${started.baseUrl}/api/v1/sectors/dalal`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        publisherId: 'pub-bad',
        publisherName: 'Bad Link Channel',
        category: 'FIELD_REPORTING',
        growthTargetVisits: 2000,
        supportNeedsDescription: 'Unsafe shortener link test',
        externalUrl: 'https://bit.ly/fake',
        platform: 'YouTube',
      }),
    });
    expect(badDalal.status).toBe(400);

    // Syncs DALAL_TRANSITION and RAEDA_SUCCESS publishers atomically and persists across reads
    const transitionPub: Publisher = {
      id: 'pub-dalal-new',
      name: 'قناة ميدان الشمال',
      avatar: 'https://i.ytimg.com/vi/abc/hqdefault.jpg',
      location: 'غزة',
      description: 'مبادرة قريبة من التسييل',
      category: 'FIELD_REPORTING',
      platform: 'YouTube',
      externalUrl: 'https://youtube.com/@northfield',
      verificationLevel: 'GOLD',
      status: 'VERIFIED',
      lifecycleStage: 'DALAL_TRANSITION',
      totalVisitsFromPlatform: 900,
      lastImpressionTime: '2026-12-01T00:00:00Z',
      reportsCount: 0,
      joinedDate: '2026-04-01',
      contactPhone: '',
      contactEmail: '',
      isGazaPilot: true,
    };
    const graduatedPub: Publisher = {
      ...transitionPub,
      id: 'pub-raeda-new',
      name: 'شبكة إغاثة الجنوب',
      externalUrl: 'https://t.me/south_relief_docs',
      platform: 'Telegram',
      lifecycleStage: 'RAEDA_SUCCESS',
      totalVisitsFromPlatform: 12500,
      monetizationNeedsNote: 'شراكة مستقلة مكتملة',
    };

    const syncRes = await fetch(`${started.baseUrl}/api/v1/sectors/raeda/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ publishers: [transitionPub, graduatedPub] }),
    });
    expect(syncRes.status).toBe(200);
    const syncJson = await syncRes.json();
    expect(syncJson.migratedCount).toBe(1);
    expect(syncJson.dalalAddedCount).toBe(1);
    expect(syncJson.graduatedPublisherIds).toEqual(['pub-raeda-new']);

    // Repeated sync deduplicates without adding ghost duplicates
    const dupSyncRes = await fetch(`${started.baseUrl}/api/v1/sectors/raeda/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ publishers: [transitionPub, graduatedPub] }),
    });
    const dupJson = await dupSyncRes.json();
    expect(dupJson.migratedCount).toBe(0);
    expect(dupJson.dalalAddedCount).toBe(0);
    expect(dupJson.skippedDuplicates).toBeGreaterThanOrEqual(1);
  });

  it('maps Dalal/Raeda items deterministically without synthetic timestamps/flags and enforces outbound sanitizer in fallback', () => {
    const channel: DalalTransitionChannel = {
      id: 'dal-010',
      publisherId: 'pub-010',
      publisherName: 'صوت التعليم',
      avatar: '',
      category: 'YOUTH_AND_RESILIENCE',
      transitionDate: '2026-05-12',
      growthTargetVisits: 4000,
      currentVisitsAchieved: 3000,
      supportNeedsDescription: 'تغطية تعليمية مستدامة',
      externalUrl: 'https://youtube.com/@voiceofedu?utm_source=test',
      platform: 'YouTube',
    };

    const mappedDalal = mapDalalChannelToPublisher(channel, { defaultLocation: 'غزة' });
    expect(calculateDalalProgressPercent(channel)).toBe(75);
    expect(mappedDalal.cardPublisher.joinedDate).toBe('2026-05-12');
    expect(mappedDalal.cardPublisher.lastImpressionTime).toBe('2026-05-12');
    expect(mappedDalal.cardPublisher.isGazaPilot).toBe(false);
    expect(mappedDalal.outboundPublisher.id).toBe('pub-010');

    const raedaItem: RaedaSuccessArchive = {
      id: 'rae-010',
      publisherId: 'pub-090',
      publisherName: 'مبادرة شفاء',
      avatar: '',
      graduationDate: '2026-06-01',
      totalOutboundVisitsAchieved: 9500,
      successStorySummary: 'تحقيق استدامة كاملة',
      sustainabilitySource: 'شراكات طبية',
      externalUrl: 'javascript:alert(1)',
      platform: 'YouTube',
    };
    const mappedRaeda = mapRaedaArchiveToPublisher(raedaItem, {
      defaultCategory: 'RELIEF_AND_MEDICAL',
      defaultLocation: 'غزة',
    });
    expect(mappedRaeda.cardPublisher.joinedDate).toBe('2026-06-01');
    expect(mappedRaeda.cardPublisher.isGazaPilot).toBe(false);

    const openSpy = vi.fn();
    vi.stubGlobal('window', { open: openSpy });

    // Unsafe URL in fallback must be blocked
    const blocked = dispatchSectorOutboundLink(mappedRaeda.outboundPublisher);
    expect(blocked.opened).toBe(false);
    expect(openSpy).not.toHaveBeenCalled();

    // Valid HTTPS URL in fallback is sanitized (utm_source stripped) before window.open
    const allowed = dispatchSectorOutboundLink(mappedDalal.outboundPublisher);
    expect(allowed.opened).toBe(true);
    expect(allowed.safeUrl).toBe('https://youtube.com/@voiceofedu');
    expect(openSpy).toHaveBeenCalledWith(
      'https://youtube.com/@voiceofedu',
      '_blank',
      'noopener,noreferrer'
    );
  });
});
