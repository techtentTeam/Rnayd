import { Language } from '../types';
import { HIGH_FREQUENCY_LOCALES } from './translationLocalesDict';

/**
 * Sovereign Translation Engine (Service Layer)
 * [CMD-2026-0930-SOVEREIGN-AUTO-TRANSLATE-027]
 * [CMD-2026-1211-TRANSLATION-PROXY-HARDENING-247]
 */

const MAX_TRANSLATION_CACHE_ENTRIES = 1500;
const MAX_BATCH_SIZE = 25;
const TRANSLATION_CACHE = new Map<string, string>();

export function detectTextSourceLanguage(text: string): string {
  const sample = text.trim();
  if (!sample) return 'auto';
  if (/[\u0600-\u06FF]/.test(sample)) {
    if (/[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(sample)) return 'ur';
    if (/[\u067E\u0686\u0698\u06AF\u06CC\u06A9]/.test(sample)) return 'fa';
    return 'ar';
  }
  if (/[\u0400-\u04FF]/.test(sample)) return 'ru';
  if (/[\u0900-\u097F]/.test(sample)) return 'hi';
  if (/[\u3040-\u30FF]/.test(sample)) return 'ja';
  if (/[\u4E00-\u9FFF]/.test(sample)) return 'zh';
  return 'auto';
}

function setCachedTranslation(cacheKey: string, value: string): void {
  if (TRANSLATION_CACHE.size >= MAX_TRANSLATION_CACHE_ENTRIES) {
    const oldestKey = TRANSLATION_CACHE.keys().next().value;
    if (oldestKey !== undefined) {
      TRANSLATION_CACHE.delete(oldestKey);
    }
  }
  TRANSLATION_CACHE.set(cacheKey, value);
}

export function clearTranslationServiceCache(): void {
  TRANSLATION_CACHE.clear();
}

function resolveLocalTranslation(
  text: string,
  targetLang: Language,
  sourceLang: string
): string | null {
  if (!text || text.trim() === '') return text;
  const trimmed = text.trim();
  const effectiveSource = sourceLang === 'auto' ? detectTextSourceLanguage(trimmed) : sourceLang;
  if (effectiveSource === targetLang) return text;

  const cacheKey = `${sourceLang}:${targetLang}:${trimmed}`;
  if (TRANSLATION_CACHE.has(cacheKey)) {
    return TRANSLATION_CACHE.get(cacheKey)!;
  }

  const dictHit = HIGH_FREQUENCY_LOCALES[targetLang]?.[trimmed];
  if (dictHit) {
    setCachedTranslation(cacheKey, dictHit);
    return dictHit;
  }

  return null;
}

export async function translateBatchTexts(
  texts: string[],
  targetLang: Language,
  sourceLang: string = 'auto'
): Promise<string[]> {
  if (!Array.isArray(texts) || texts.length === 0) return [];

  const results = new Array<string>(texts.length);
  const missingUnique: string[] = [];
  const missingIndexMap = new Map<string, number>();

  for (let i = 0; i < texts.length; i++) {
    const rawText = texts[i];
    const localHit = resolveLocalTranslation(rawText, targetLang, sourceLang);
    if (localHit !== null) {
      results[i] = localHit;
      continue;
    }
    const trimmed = rawText.trim();
    if (!missingIndexMap.has(trimmed)) {
      missingIndexMap.set(trimmed, missingUnique.length);
      missingUnique.push(trimmed);
    }
  }

  if (missingUnique.length === 0) {
    return results;
  }

  const translatedMissing = new Map<string, string>();

  for (let offset = 0; offset < missingUnique.length; offset += MAX_BATCH_SIZE) {
    const chunk = missingUnique.slice(offset, offset + MAX_BATCH_SIZE);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch('/api/v1/translate', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ texts: chunk, targetLang, sourceLang }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data?.success && Array.isArray(data.translations)) {
          const mask = Array.isArray(data.translatedMask) ? (data.translatedMask as boolean[]) : null;
          chunk.forEach((origTrimmed, idx) => {
            if (mask && mask[idx] === false) return;
            const candidate = data.translations[idx];
            if (typeof candidate === 'string' && candidate.trim() !== '') {
              const cleaned = candidate.trim();
              translatedMissing.set(origTrimmed, cleaned);
              setCachedTranslation(`${sourceLang}:${targetLang}:${origTrimmed}`, cleaned);
            }
          });
        }
      }
    } catch {
      // Silent failover to original text - Zero app crash immunity (Protocol 29)
    } finally {
      clearTimeout(timeoutId);
    }
  }

  for (let i = 0; i < texts.length; i++) {
    if (results[i] !== undefined) continue;
    const rawText = texts[i];
    results[i] = translatedMissing.get(rawText.trim()) ?? rawText;
  }

  return results;
}

interface PendingBatchRequest {
  text: string;
  resolve: (value: string) => void;
}

const PENDING_BATCH_QUEUES = new Map<
  string,
  { targetLang: Language; sourceLang: string; items: PendingBatchRequest[] }
>();

function flushPendingBatchQueue(queueKey: string): void {
  const queue = PENDING_BATCH_QUEUES.get(queueKey);
  if (!queue) return;
  PENDING_BATCH_QUEUES.delete(queueKey);

  const uniqueTexts = Array.from(new Set(queue.items.map((item) => item.text)));
  void translateBatchTexts(uniqueTexts, queue.targetLang, queue.sourceLang).then(
    (translatedList) => {
      const lookup = new Map<string, string>();
      uniqueTexts.forEach((orig, idx) => {
        lookup.set(orig, translatedList[idx] ?? orig);
      });
      for (const item of queue.items) {
        item.resolve(lookup.get(item.text) ?? item.text);
      }
    },
    () => {
      for (const item of queue.items) {
        item.resolve(item.text);
      }
    }
  );
}

export async function translateDynamicText(
  text: string,
  targetLang: Language,
  sourceLang: string = 'auto'
): Promise<string> {
  const localHit = resolveLocalTranslation(text, targetLang, sourceLang);
  if (localHit !== null) {
    return localHit;
  }

  return new Promise<string>((resolve) => {
    const queueKey = `${sourceLang}:${targetLang}`;
    let queue = PENDING_BATCH_QUEUES.get(queueKey);
    if (!queue) {
      queue = { targetLang, sourceLang, items: [] };
      PENDING_BATCH_QUEUES.set(queueKey, queue);
      queueMicrotask(() => flushPendingBatchQueue(queueKey));
    }
    queue.items.push({ text, resolve });
  });
}

