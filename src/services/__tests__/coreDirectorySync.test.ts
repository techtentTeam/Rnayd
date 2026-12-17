// @vitest-environment jsdom
import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, describe, expect, it } from 'vitest';
import type { Publisher } from '../../types';
import { registerV1Routes } from '../../../server/v1Routes';
import { V1SovereignStore } from '../../../server/v1Store';
import { mergeServerPublishersWithLocal } from '../../hooks/useServerDirectorySync';
import { eventBus } from '../eventBus';
import { sectorInterconnector } from '../sectorInterconnector';

function makePublisher(overrides: Partial<Publisher>): Publisher {
  return {
    id: 'pub-base',
    name: 'قناة اختبار',
    avatar: 'https://example.com/avatar.png',
    platform: 'YouTube',
    category: 'HUMANITARIAN_AID',
    externalUrl: 'https://www.youtube.com/@test_channel',
    description: 'قناة إنسانية موثقة للاختبار المرجعي.',
    status: 'VERIFIED',
    verificationLevel: 'GOLD',
    lifecycleStage: 'ACTIVE_SUPPORT',
    trustScore: 80,
    fairScore: 50,
    reportsCount: 0,
    totalVisitsFromPlatform: 10,
    lastImpressionTime: '2026-12-07T18:00:00Z',
    joinedDate: '2026-07-01',
    contactPhone: '',
    contactEmail: '',
    isGazaPilot: false,
    location: 'غزة',
    dataCompletenessScore: 90,
    ...overrides,
  };
}

describe('Core Marketplace & FairEngine Server-Authoritative Directory Sync', () => {
  let tmpDir: string | null = null;
  let server: Server | null = null;

  afterEach(async () => {
    if (server) {
      await new Promise<void>((resolve) => server!.close(() => resolve()));
      server = null;
    }
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
      tmpDir = null;
    }
  });

  it('computes live FairEngine scores & ranking on GET /api/v1/publishers across visitors', async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-fair-dir-'));
    const dbPath = path.join(tmpDir, 'v1_db.json');
    const store = new V1SovereignStore(dbPath);

    store.seedPublishersIfEmpty([
      makePublisher({
        id: 'pub-high-visits',
        name: 'قناة كثيرة الزيارات',
        verificationLevel: 'BASIC',
        totalVisitsFromPlatform: 950,
        fairScore: 99, // Stale seed score should be recalculated down by server FairEngine
      }),
      makePublisher({
        id: 'pub-underexposed',
        name: 'قناة ناشئة أقل حظاً',
        verificationLevel: 'PLATINUM',
        totalVisitsFromPlatform: 2,
        fairScore: 10, // Stale seed score should be recalculated up by server FairEngine
      }),
    ]);

    const app = express();
    app.use(express.json());
    registerV1Routes(app, store);

    const baseUrl = await new Promise<string>((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server!.address();
        const port = typeof addr === 'object' && addr ? addr.port : 0;
        resolve(`http://127.0.0.1:${port}`);
      });
    });

    const res = await fetch(`${baseUrl}/api/v1/publishers`);
    expect(res.status).toBe(200);
    const body = await res.json();

    expect(body.rankingAuthority).toBe('SERVER_FAIR_ENGINE');
    expect(body.fairWeights).toBeDefined();
    expect(body.publishers).toHaveLength(2);
    expect(body.publishers[0].id).toBe('pub-underexposed');
    expect(body.publishers[0].fairScore).toBeGreaterThan(body.publishers[1].fairScore);
  });

  it('rejects stale localStorage visit inflation and purges deleted orphan channels in mergeServerPublishersWithLocal', () => {
    const staleLocal: Publisher[] = [
      makePublisher({
        id: 'pub-1',
        totalVisitsFromPlatform: 999,
        fairScore: 12,
        contactEmail: 'owner@local.org',
        contactPhone: '+970599111222',
      }),
      makePublisher({
        id: 'pub-deleted-orphan',
        name: 'قناة محذوفة من الخادم',
      }),
    ];

    const authoritativeServer: Publisher[] = [
      makePublisher({
        id: 'pub-1',
        totalVisitsFromPlatform: 14,
        fairScore: 88,
        trustScore: 93,
      }),
    ];

    const merged = mergeServerPublishersWithLocal(staleLocal, authoritativeServer);
    expect(merged).toHaveLength(1);
    expect(merged[0].id).toBe('pub-1');
    expect(merged[0].totalVisitsFromPlatform).toBe(14);
    expect(merged[0].fairScore).toBe(88);
    expect(merged[0].trustScore).toBe(93);
    expect(merged[0].contactEmail).toBe('owner@local.org');
    expect(merged[0].contactPhone).toBe('+970599111222');
  });

  it('publishes authoritative totalVisitsFromPlatform metadata via sectorInterconnector.notifyPublisherVisited', () => {
    const received: Array<Record<string, unknown>> = [];
    const unsub = eventBus.subscribe('PUBLISHER_VISITED', (ev) => {
      if (ev.payload && typeof ev.payload === 'object') {
        received.push(ev.payload as Record<string, unknown>);
      }
    });

    const pub = makePublisher({
      id: 'pub-sync-1',
      totalVisitsFromPlatform: 42,
      lastImpressionTime: '2026-12-07T20:00:00Z',
    });
    sectorInterconnector.notifyPublisherVisited(pub, pub.platform);
    unsub();

    expect(received).toHaveLength(1);
    expect(received[0].source).toBe('interconnector');
    expect(received[0].totalVisitsFromPlatform).toBe(42);
    expect(received[0].lastImpressionTime).toBe('2026-12-07T20:00:00Z');
  });
});
