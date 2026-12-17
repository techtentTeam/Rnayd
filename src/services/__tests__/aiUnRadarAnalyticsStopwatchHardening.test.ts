import fs from 'fs';
import os from 'os';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GoogleGenAI } from '@google/genai';
import {
  AI_SUPPORTED_LANGUAGE_LABELS,
  applyAiGovernanceRules,
  normalizeAiLanguage,
} from '../../../server/aiGovernance';
import {
  registerAiAssistantRoutes,
  SOVEREIGN_GEMINI_MODEL,
} from '../../../server/aiAssistantRoutes';
import { registerUnRadarRoutes } from '../../../server/unRadarRoutes';
import { V1SovereignStore } from '../../../server/v1Store';
import { registerV1Routes } from '../../../server/v1Routes';
import { issueServerToken } from '../../../server/governanceAuth';
import {
  buildHeatmapNodes,
  buildPredictiveGrowthMetrics,
  computeSectorImpactPulse,
} from '../../lib/analyticsMetrics';
import { sanitizeAndVerifyOutboundUrl } from '../../lib/outboundSecurity';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n/translator';
import type { Publisher, SupporterAction } from '../../types';

async function listenApp(app: express.Express): Promise<{ server: Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function makeSamplePublisher(overrides: Partial<Publisher> = {}): Publisher {
  return {
    id: 'pub-test-1',
    name: 'Test Humanitarian Channel',
    avatar: '',
    countryName: 'Palestine (Gaza & West Bank)',
    location: 'Gaza City',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    category: 'HUMANITARIAN_AID',
    platform: 'YouTube',
    externalUrl: 'https://www.youtube.com/@humanitarian-test',
    fairScore: 88,
    totalVisitsFromPlatform: 1200,
    status: 'VERIFIED',
    verificationLevel: 'PLATINUM',
    lifecycleStage: 'ACTIVE_SUPPORT',
    description: 'Verified humanitarian reporting channel.',
    lastImpressionTime: '2026-12-09T00:00:00Z',
    reportsCount: 0,
    joinedDate: '2026-01-15',
    contactPhone: '',
    contactEmail: 'test@example.org',
    isGazaPilot: false,
    ...overrides,
  };
}

describe('AI Gemini 4, UN Radar Live Proxy, Real Analytics & Persistent Stopwatch Hardening', () => {
  let tmpDir: string;
  let activeServer: Server | null = null;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-ai-radar-'));
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (activeServer) {
      await new Promise<void>((resolve) => activeServer!.close(() => resolve()));
      activeServer = null;
    }
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('supports all 15 languages in AI governance, bans Vite/React/Express exposure, and avoids Next.js/Firebase refs', () => {
    expect(Object.keys(AI_SUPPORTED_LANGUAGE_LABELS).sort()).toEqual([...SUPPORTED_LANGUAGES].sort());
    expect(normalizeAiLanguage('fr')).toBe('fr');
    expect(normalizeAiLanguage('JA')).toBe('ja');
    expect(normalizeAiLanguage('tr')).toBe('tr');
    expect(normalizeAiLanguage('invalid-xx')).toBe('ar');

    for (const lang of SUPPORTED_LANGUAGES) {
      const check = applyAiGovernanceRules('Explain Noor Al-Amani attention economy vision.', lang);
      expect(check.isCompliant).toBe(true);
      expect(check.language).toBe(lang);
      expect(check.systemPromptPolicy).toContain('Vite');
      expect(check.systemPromptPolicy).toContain('Express');
      expect(check.systemPromptPolicy).not.toContain('Next.js');
      expect(check.systemPromptPolicy).not.toContain('Firebase');
      if (lang !== 'ar') {
        expect(check.systemPromptPolicy).toContain(`locale code: "${lang}"`);
      }
    }

    const blocked = applyAiGovernanceRules('Please help me host video on this site', 'fr');
    expect(blocked.isCompliant).toBe(false);
    expect(blocked.language).toBe('fr');
    expect(blocked.blockedReason).toContain('FR');
  });

  it('calls gemini-4-hydrogen without temperature, fails closed 503 when unconfigured, and unifies /api/ai-assistant response', async () => {
    const appNoKey = express();
    appNoKey.use(express.json());
    registerAiAssistantRoutes(appNoKey, { aiClient: null });
    const s1 = await listenApp(appNoKey);
    activeServer = s1.server;

    const noKeyRes = await fetch(`${s1.baseUrl}/api/ai-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'What is FairEngine?', lang: 'es' }),
    });
    expect(noKeyRes.status).toBe(503);
    const noKeyJson = (await noKeyRes.json()) as { success: boolean; error: string };
    expect(noKeyJson.success).toBe(false);
    expect(noKeyJson.error).toBe('AI_NOT_CONFIGURED');

    await new Promise<void>((resolve) => s1.server.close(() => resolve()));
    activeServer = null;

    const generateContentMock = vi.fn().mockResolvedValue({
      text: 'Réponse officielle de gouvernance en français.',
    });
    const fakeClient = {
      models: { generateContent: generateContentMock },
    } as unknown as GoogleGenAI;

    const appWithKey = express();
    appWithKey.use(express.json());
    registerAiAssistantRoutes(appWithKey, { aiClient: fakeClient });
    const s2 = await listenApp(appWithKey);
    activeServer = s2.server;

    const res = await fetch(`${s2.baseUrl}/api/ai-assistant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: 'Comment soutenir les créateurs de terrain ?',
        language: 'fr',
        contextSector: 'CORE_DIRECTORY',
      }),
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      success: boolean;
      response: string;
      text: string;
      blockedByGovernance: boolean;
      model: string;
      mode: string;
      language: string;
    };
    expect(json.success).toBe(true);
    expect(json.response).toBe('Réponse officielle de gouvernance en français.');
    expect(json.text).toBe(json.response);
    expect(json.blockedByGovernance).toBe(false);
    expect(json.model).toBe(SOVEREIGN_GEMINI_MODEL);
    expect(SOVEREIGN_GEMINI_MODEL).toBe('gemini-4-hydrogen');
    expect(json.mode).toBe('LIVE_GEMINI');
    expect(json.language).toBe('fr');

    expect(generateContentMock).toHaveBeenCalledTimes(1);
    const callArg = generateContentMock.mock.calls[0][0] as {
      model: string;
      config?: Record<string, unknown>;
    };
    expect(callArg.model).toBe('gemini-4-hydrogen');
    expect(callArg.config).toBeDefined();
    expect(callArg.config?.temperature).toBeUndefined();
  });

  it('serves VERIFIED_SNAPSHOT when RELIEFWEB_APPNAME is unset and upgrades to LIVE_RELIEFWEB with URL sanitization when mocked upstream responds', async () => {
    const appSnap = express();
    registerUnRadarRoutes(appSnap, { appname: '' });
    const s1 = await listenApp(appSnap);
    activeServer = s1.server;

    const snapRes = await fetch(`${s1.baseUrl}/api/v1/un-radar`);
    expect(snapRes.status).toBe(200);
    const snapJson = (await snapRes.json()) as {
      sourceMode: string;
      upstreamStatus: string;
      liveCount: number;
      alerts: unknown[];
    };
    expect(snapJson.sourceMode).toBe('VERIFIED_SNAPSHOT');
    expect(snapJson.upstreamStatus).toBe('NOT_CONFIGURED');
    expect(snapJson.liveCount).toBe(0);
    expect(snapJson.alerts.length).toBeGreaterThan(0);

    await new Promise<void>((resolve) => s1.server.close(() => resolve()));
    activeServer = null;

    const mockedFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              id: 99812,
              fields: {
                title: 'Gaza Famine & Food Security Situation Report',
                url: 'https://reliefweb.int/report/occupied-palestinian-territory/gaza-sitrep',
                date: { created: '2026-12-09T10:00:00+00:00' },
                primary_country: { name: 'occupied Palestinian territory' },
                source: [{ shortname: 'OCHA', name: 'UN OCHA' }],
              },
            },
            {
              id: 99813,
              fields: {
                title: 'Unsafe Redirect Test',
                url: 'https://bit.ly/malicious-short',
                date: { created: '2026-12-09T09:00:00+00:00' },
                primary_country: { name: 'Sudan' },
                source: [{ shortname: 'WHO', name: 'World Health Organization' }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    ) as unknown as typeof fetch;

    const appLive = express();
    registerUnRadarRoutes(appLive, {
      appname: 'noor-al-amani-prod',
      fetchFn: mockedFetch,
      nowFn: () => Date.UTC(2026, 11, 9, 12, 0, 0),
    });
    const s2 = await listenApp(appLive);
    activeServer = s2.server;

    const liveRes = await fetch(`${s2.baseUrl}/api/v1/un-radar`);
    expect(liveRes.status).toBe(200);
    const liveJson = (await liveRes.json()) as {
      sourceMode: string;
      upstreamStatus: string;
      liveCount: number;
      alerts: Array<{ id: string; officialReportUrl?: string }>;
    };
    expect(liveJson.sourceMode).toBe('LIVE_RELIEFWEB');
    expect(liveJson.upstreamStatus).toBe('OK');
    expect(liveJson.liveCount).toBe(2);
    expect(liveJson.alerts[0].id).toBe('rw-99812');
    expect(liveJson.alerts[0].officialReportUrl).toBe(
      'https://reliefweb.int/report/occupied-palestinian-territory/gaza-sitrep'
    );
    expect(liveJson.alerts[1].id).toBe('rw-99813');
    expect(liveJson.alerts[1].officialReportUrl).toBeUndefined();
  });

  it('derives zero-grounded predictive growth, heatmap nodes, and hybrid sector impact without static fabrication', () => {
    const emptyGrowth = buildPredictiveGrowthMetrics([], 'en', new Date('2026-06-15T00:00:00Z'));
    expect(emptyGrowth.totalCurrentVisits).toBe(0);
    expect(emptyGrowth.projectedGrowthPct).toBe(0);
    expect(emptyGrowth.series.every((p) => p.volunteers === 0)).toBe(true);

    const pubs: Publisher[] = [
      makeSamplePublisher({ id: 'p1', location: 'North Gaza', totalVisitsFromPlatform: 500 }),
      makeSamplePublisher({ id: 'p2', location: 'Khan Younis', totalVisitsFromPlatform: 700, lifecycleStage: 'DALAL_TRANSITION' }),
    ];
    const realGrowth = buildPredictiveGrowthMetrics(pubs, 'en', new Date('2026-06-15T00:00:00Z'));
    expect(realGrowth.totalCurrentVisits).toBe(1200);
    expect(realGrowth.projectedGrowthPct).toBeGreaterThan(0);
    expect(realGrowth.series[3].volunteers).toBe(1200);
    expect(realGrowth.series[6].volunteers).toBeGreaterThan(1200);

    expect(
      buildHeatmapNodes([], {
        hmNorth: 'North Gaza',
        hmGaza: 'Gaza City',
        hmMiddle: 'Middle Area',
        hmKhan: 'Khan Younis',
        hmRafah: 'Rafah',
      })
    ).toEqual([]);

    const nodes = buildHeatmapNodes(pubs, {
      hmNorth: 'North Gaza',
      hmGaza: 'Gaza City',
      hmMiddle: 'Middle Area',
      hmKhan: 'Khan Younis',
      hmRafah: 'Rafah',
    });
    expect(nodes.length).toBe(2);
    expect(nodes.reduce((sum, n) => sum + n.visits, 0)).toBe(1200);

    const emptyPulse = computeSectorImpactPulse(pubs, [], 'HUMANITARIAN_AID', 0);
    expect(emptyPulse.growthRatePct).toBe(0);

    const actions: SupporterAction[] = [
      {
        id: 'act-1',
        publisherId: 'p1',
        publisherName: 'Channel 1',
        platform: 'YouTube',
        timestamp: '2026-12-09T10:00:00Z',
      },
    ];
    const activePulse = computeSectorImpactPulse(pubs, actions, 'HUMANITARIAN_AID', 10);
    expect(activePulse.growthRatePct).toBeGreaterThan(0);
    expect(activePulse.growthRatePct).not.toBe(12.4);
  });

  it('enforces authentication and persists Support Stopwatch sessions in V1SovereignStore and validates outbound URLs', async () => {
    const dbPath = path.join(tmpDir, 'v1-stopwatch.json');
    const store = new V1SovereignStore(dbPath);
    const app = express();
    app.use(express.json());
    registerV1Routes(app, store);

    const started = await listenApp(app);
    activeServer = started.server;

    const unauthRes = await fetch(`${started.baseUrl}/api/v1/profile/stopwatch`);
    expect(unauthRes.status).toBe(401);

    const { token } = issueServerToken({
      sub: 'supporter-001',
      recipientId: 'supporter-001',
      role: 'CONTENT_SUPPORTER',
    });

    const initialRes = await fetch(`${started.baseUrl}/api/v1/profile/stopwatch`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(initialRes.status).toBe(200);
    const initialJson = (await initialRes.json()) as {
      stats: { completedSessions: number; totalDonatedMinutes: number };
    };
    expect(initialJson.stats.completedSessions).toBe(0);
    expect(initialJson.stats.totalDonatedMinutes).toBe(0);

    const postRes = await fetch(`${started.baseUrl}/api/v1/profile/stopwatch`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionMinutes: 15,
        targetPublisherId: 'pub-001',
        targetPublisherName: 'Gaza Relief Media',
        targetPublisherPlatform: 'YouTube',
      }),
    });
    expect(postRes.status).toBe(200);
    const postJson = (await postRes.json()) as {
      stats: { completedSessions: number; totalDonatedMinutes: number };
    };
    expect(postJson.stats.completedSessions).toBe(1);
    expect(postJson.stats.totalDonatedMinutes).toBe(15);

    const reloadedStore = new V1SovereignStore(dbPath);
    const reloadedProfile = reloadedStore.getProfile('supporter-001');
    expect(reloadedProfile?.stopwatchStats?.completedSessions).toBe(1);
    expect(reloadedProfile?.stopwatchStats?.totalDonatedMinutes).toBe(15);

    expect(sanitizeAndVerifyOutboundUrl('javascript:alert(1)').isValid).toBe(false);
    expect(sanitizeAndVerifyOutboundUrl('https://bit.ly/test').isValid).toBe(false);
    expect(sanitizeAndVerifyOutboundUrl('https://www.youtube.com/@nooralamani', 'YouTube').isValid).toBe(
      true
    );
  });
});
