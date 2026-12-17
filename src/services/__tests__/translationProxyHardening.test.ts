import fs from 'fs';
import path from 'path';
import express from 'express';
import type { Server } from 'http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GoogleGenAI } from '@google/genai';
import {
  clearServerTranslateCache,
  registerTranslateRoutes,
} from '../../../server/translateRoutes';
import {
  clearTranslationServiceCache,
  translateBatchTexts,
  translateDynamicText,
} from '../translationService';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.join(PROJECT_ROOT, relPath), 'utf8');
}

async function listenApp(app: express.Express): Promise<{ server: Server; baseUrl: string }> {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

describe('Translation Proxy Hardening & CSP Hygiene (CMD-247)', () => {
  let activeServer: Server | null = null;

  beforeEach(() => {
    clearServerTranslateCache();
    clearTranslationServiceCache();
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    if (activeServer) {
      await new Promise<void>((resolve) => activeServer!.close(() => resolve()));
      activeServer = null;
    }
  });

  it('removes unofficial gtx endpoint and Google Translate script injection from all client modules', () => {
    const filesToCheck = [
      'src/services/translationService.ts',
      'src/hooks/useHeaderDropdown.ts',
      'src/hooks/useAppSettings.ts',
      'src/App.tsx',
      'index.html',
    ];

    for (const relPath of filesToCheck) {
      const content = readProjectFile(relPath);
      expect(content, `${relPath} still references translate.googleapis.com`).not.toContain('translate.googleapis.com');
      expect(content, `${relPath} still references translate.google.com`).not.toContain('translate.google.com');
      expect(content, `${relPath} still references element.js`).not.toContain('element.js');
      expect(content, `${relPath} still references triggerGoogleWebTranslate`).not.toContain('triggerGoogleWebTranslate');
      expect(content, `${relPath} still references googleTranslateElementInit`).not.toContain('googleTranslateElementInit');
    }

    const appSource = readProjectFile('src/App.tsx');
    expect(appSource).not.toContain('handleSelectSettingsLanguage');
  });

  it('coalesces concurrent translateDynamicText calls into a single /api/v1/translate batch request', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        targetLang: 'fr',
        translations: ['Voix du terrain', 'Nord de Gaza', 'Couverture humanitaire'],
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const [a, b, c, d] = await Promise.all([
      translateDynamicText('صوت الميدان الحر', 'fr'),
      translateDynamicText('شمال غزة', 'fr'),
      translateDynamicText('تغطية إنسانية مستمرة', 'fr'),
      translateDynamicText('مبادرة تطوعية جماعية', 'fr'),
    ]);

    expect(a).toBe('Voix du terrain');
    expect(b).toBe('Nord de Gaza');
    expect(c).toBe('Couverture humanitaire');
    expect(d).toBe('Initiative Collective');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/translate');
    const requestInit = fetchMock.mock.calls[0][1] as RequestInit;
    expect(requestInit.method).toBe('POST');
    expect(JSON.parse(String(requestInit.body))).toEqual({
      texts: ['صوت الميدان الحر', 'شمال غزة', 'تغطية إنسانية مستمرة'],
      targetLang: 'fr',
      sourceLang: 'auto',
    });

    // Cached second read requires zero additional fetch calls
    const cachedAgain = await translateDynamicText('صوت الميدان الحر', 'fr');
    expect(cachedAgain).toBe('Voix du terrain');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('supports bidirectional translation (non-Arabic content to Arabic) and skips caching raw strings when translatedMask is false', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          targetLang: 'ar',
          translations: ['قناة الأمل الإغاثية', 'English untranslated fallback'],
          translatedMask: [true, false],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          targetLang: 'ar',
          translations: ['نص إنساني مترجم لاحقاً'],
          translatedMask: [true],
        }),
      });
    vi.stubGlobal('fetch', fetchMock);

    const [okTrans, maskedRaw] = await Promise.all([
      translateDynamicText('Hope Relief Channel', 'ar'),
      translateDynamicText('English untranslated fallback', 'ar'),
    ]);

    expect(okTrans).toBe('قناة الأمل الإغاثية');
    expect(maskedRaw).toBe('English untranslated fallback');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Since translatedMask[1] was false, second call retries server instead of locking raw English in cache
    const retried = await translateDynamicText('English untranslated fallback', 'ar');
    expect(retried).toBe('نص إنساني مترجم لاحقاً');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('falls back cleanly to original texts when /api/v1/translate fails or returns 503', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ success: false, error: 'TRANSLATION_AI_NOT_CONFIGURED' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await translateBatchTexts(['نص تجريبي غير مخزن', 'مبادرة تطوعية جماعية'], 'de');
    expect(result).toEqual(['نص تجريبي غير مخزن', 'Kollektive Initiative']);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('validates payloads, fails closed with 503 without GEMINI_API_KEY, enforces char-budget & origin guard, and sets real CSP header in server.ts', async () => {
    const serverSrc = readProjectFile('server.ts');
    expect(serverSrc).toContain("'Content-Security-Policy'");
    expect(serverSrc).toContain("object-src 'none'");
    expect(serverSrc).toContain("base-uri 'self'");

    const generateContentMock = vi.fn().mockResolvedValue({
      text: JSON.stringify({
        translations: [
          { index: 0, translated: 'Al-Amal Relief Channel' },
          { index: 1, translated: 'Field medical documentation' },
        ],
      }),
    });
    const fakeAiClient = {
      models: { generateContent: generateContentMock },
    } as unknown as GoogleGenAI;

    const appNoAi = express();
    appNoAi.use(express.json());
    registerTranslateRoutes(appNoAi, { aiClient: null });
    const unconfigured = await listenApp(appNoAi);
    activeServer = unconfigured.server;

    const forbiddenOriginRes = await fetch(`${unconfigured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://untrusted.example.com',
      },
      body: JSON.stringify({ texts: ['hello'], targetLang: 'ar' }),
    });
    expect(forbiddenOriginRes.status).toBe(403);

    const badLangRes = await fetch(`${unconfigured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: ['hello'], targetLang: 'xx' }),
    });
    expect(badLangRes.status).toBe(400);

    const badTextsRes = await fetch(`${unconfigured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: [], targetLang: 'en' }),
    });
    expect(badTextsRes.status).toBe(400);

    const unconfiguredRes = await fetch(`${unconfigured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: ['قناة الأمل'], targetLang: 'en', sourceLang: 'ar' }),
    });
    expect(unconfiguredRes.status).toBe(503);

    await new Promise<void>((resolve) => activeServer!.close(() => resolve()));
    activeServer = null;

    const appWithAi = express();
    appWithAi.use(express.json());
    registerTranslateRoutes(appWithAi, { aiClient: fakeAiClient });
    const configured = await listenApp(appWithAi);
    activeServer = configured.server;

    const firstRes = await fetch(`${configured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        texts: ['قناة الأمل الإغاثية', 'توثيق طبي ميداني'],
        targetLang: 'en',
        sourceLang: 'ar',
      }),
    });
    expect(firstRes.status).toBe(200);
    const firstJson = await firstRes.json();
    expect(firstJson.success).toBe(true);
    expect(firstJson.mode).toBe('LIVE_GEMINI_BATCH');
    expect(firstJson.translatedMask).toEqual([true, true]);
    expect(firstJson.translations).toEqual([
      'Al-Amal Relief Channel',
      'Field medical documentation',
    ]);
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    const secondRes = await fetch(`${configured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        texts: ['قناة الأمل الإغاثية', 'توثيق طبي ميداني'],
        targetLang: 'en',
        sourceLang: 'ar',
      }),
    });
    expect(secondRes.status).toBe(200);
    const secondJson = await secondRes.json();
    expect(secondJson.mode).toBe('SERVER_CACHE_HIT');
    expect(secondJson.translatedMask).toEqual([true, true]);
    expect(secondJson.translations).toEqual([
      'Al-Amal Relief Channel',
      'Field medical documentation',
    ]);
    expect(generateContentMock).toHaveBeenCalledTimes(1);

    // Exhaust 60,000-char/min window -> 429 TRANSLATION_CHAR_BUDGET_EXCEEDED
    const oversizedBatch = Array.from({ length: 25 }, () => 'x'.repeat(1200));
    await fetch(`${configured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: oversizedBatch, targetLang: 'en', sourceLang: 'en' }),
    });
    const budgetExceededRes = await fetch(`${configured.baseUrl}/api/v1/translate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts: oversizedBatch, targetLang: 'en', sourceLang: 'en' }),
    });
    expect(budgetExceededRes.status).toBe(429);
  });

  it('enforces <= 400 line ceiling across all modified translation & settings modules and confirms useInlineTranslation deletion', () => {
    expect(fs.existsSync(path.join(PROJECT_ROOT, 'src/hooks/useInlineTranslation.ts'))).toBe(false);

    const guarded = [
      'src/services/translationService.ts',
      'src/services/translationLocalesDict.ts',
      'server/translateRoutes.ts',
      'server/rateLimiter.ts',
      'server.ts',
      'src/hooks/useHeaderDropdown.ts',
      'src/hooks/usePublisherCardAutoTranslation.ts',
      'src/hooks/useAppSettings.ts',
      'src/lib/appSettingsConfig.ts',
    ];

    for (const relPath of guarded) {
      const lineCount = readProjectFile(relPath).split('\n').length;
      expect(lineCount, `${relPath} exceeded 400 lines (${lineCount})`).toBeLessThanOrEqual(400);
    }
  });
});
