import type { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  timestamps: number[];
}

const MAX_RATE_LIMIT_KEYS = 10000;

// In-memory sliding window store for IP addresses per category
const rateLimitMap = new Map<string, RateLimitStore>();

// Clean up stale IP records every 5 minutes without keeping event loop alive in CLI/tests
const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [key, store] of rateLimitMap.entries()) {
    store.timestamps = store.timestamps.filter(ts => now - ts < 300000);
    if (store.timestamps.length === 0) {
      rateLimitMap.delete(key);
    }
  }
}, 300000);
cleanupTimer.unref();

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  categoryName: string;
}

export interface TrustProxyConfig {
  enabled: boolean;
  hops: number;
}

export function resolveTrustProxyConfig(): TrustProxyConfig {
  const enabled = process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1';
  const rawHops = Number(process.env.TRUST_PROXY_HOPS);
  const hops = Number.isFinite(rawHops) && rawHops >= 1 ? Math.floor(rawHops) : 1;
  return { enabled, hops };
}

/**
 * Resolves rate limit configuration with dynamic support for RATE_LIMIT_WINDOW_MS and MAX_REQUESTS_PER_WIN
 */
export function getRateLimitConfig(configKey: string): RateLimitConfig {
  const envWindow = Number(process.env.RATE_LIMIT_WINDOW_MS);
  const windowMs = Number.isFinite(envWindow) && envWindow > 0 ? envWindow : 60000;

  const envMax = Number(process.env.MAX_REQUESTS_PER_WIN || process.env.MAX_REQUESTS_PER_WINDOW);
  const defaultMax = Number.isFinite(envMax) && envMax > 0 ? envMax : 60;

  switch (configKey) {
    case 'aiAssistant':
      return {
        maxRequests: Math.max(5, Math.floor(defaultMax / 6)),
        windowMs,
        categoryName: 'AI Assistant Queries',
      };
    case 'visitRecord':
      return {
        maxRequests: Math.max(10, Math.floor(defaultMax / 3)),
        windowMs,
        categoryName: 'Visit Counter Throttling',
      };
    case 'reportSubmit':
      return {
        maxRequests: Math.max(3, Math.floor(defaultMax / 12)),
        windowMs,
        categoryName: 'Governance Report Submissions',
      };
    case 'authSensitive':
      return {
        maxRequests: Math.max(10, Math.floor(defaultMax / 4)),
        windowMs,
        categoryName: 'Authentication & Verification Endpoints',
      };
    case 'dynamicTranslate':
      return {
        maxRequests: Math.max(12, Math.floor(defaultMax / 4)),
        windowMs,
        categoryName: 'Dynamic Directory Translation',
      };
    case 'generalApi':
    default:
      return {
        maxRequests: defaultMax,
        windowMs,
        categoryName: 'General API Endpoints',
      };
  }
}

export function extractTrustedClientIp(req: Request): string {
  const trustProxy = resolveTrustProxyConfig();
  if (trustProxy.enabled) {
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim()) {
      const parts = xff
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      if (parts.length > 0) {
        const targetIndex = Math.max(0, parts.length - trustProxy.hops);
        return parts[targetIndex].replace(/^::ffff:/i, '');
      }
    }
  }
  const fallbackIp = req.ip || req.socket?.remoteAddress || 'anonymous-ip';
  return String(fallbackIp).replace(/^::ffff:/i, '');
}

export function createRateLimiter(configKey: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const config = getRateLimitConfig(configKey);
    const ip = extractTrustedClientIp(req);
    const clientKey = `${configKey}_${ip}`;
    const now = Date.now();

    if (!rateLimitMap.has(clientKey)) {
      if (rateLimitMap.size >= MAX_RATE_LIMIT_KEYS) {
        const oldestKey = rateLimitMap.keys().next().value;
        if (oldestKey !== undefined) {
          rateLimitMap.delete(oldestKey);
        }
      }
      rateLimitMap.set(clientKey, { timestamps: [] });
    }

    const store = rateLimitMap.get(clientKey)!;
    // Remove timestamps outside the sliding window
    store.timestamps = store.timestamps.filter(ts => now - ts < config.windowMs);

    if (store.timestamps.length >= config.maxRequests) {
      console.warn(`[AUDIT TRAIL - RATE LIMIT BREACH] IP: ${ip} | Category: ${config.categoryName} | Exceeded ${config.maxRequests} reqs/${config.windowMs / 1000}s`);
      
      return res.status(429).json({
        status: 'RATE_LIMITED',
        error: 'Too Many Requests',
        message: 'عذراً، تم استقبال عدد كبير من الطلبات في فترة قصيرة. يُرجى الانتظار لحظات لحماية استقرار المنصة الإنسانية وسلامة الخدمات.',
        retryAfterSeconds: Math.ceil((config.windowMs - (now - store.timestamps[0])) / 1000),
      });
    }

    store.timestamps.push(now);
    next();
  };
}

const charBudgetMap = new Map<string, Array<{ ts: number; chars: number }>>();

export function createCharBudgetLimiter(
  configKey: string,
  maxCharsPerWindow: number,
  windowMs: number = 60000
) {
  return (req: Request, res: Response, next: NextFunction) => {
    const texts = Array.isArray(req.body?.texts) ? req.body.texts : [];
    const incomingChars = texts.reduce(
      (sum: number, item: unknown) => sum + (typeof item === 'string' ? Math.min(item.length, 1200) : 0),
      0
    );
    const ip = extractTrustedClientIp(req);
    const key = `${configKey}_chars_${ip}`;
    const now = Date.now();
    const recent = (charBudgetMap.get(key) || []).filter((e) => now - e.ts < windowMs);
    const used = recent.reduce((sum, e) => sum + e.chars, 0);

    if (used + incomingChars > maxCharsPerWindow) {
      return res.status(429).json({
        status: 'RATE_LIMITED',
        error: 'TRANSLATION_CHAR_BUDGET_EXCEEDED',
        message: 'تم تجاوز الحد الزمني لحجم النصوص المسموح بترجمتها مؤقتاً.',
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      });
    }

    if (charBudgetMap.size >= MAX_RATE_LIMIT_KEYS) {
      const oldest = charBudgetMap.keys().next().value;
      if (oldest !== undefined) charBudgetMap.delete(oldest);
    }
    recent.push({ ts: now, chars: incomingChars });
    charBudgetMap.set(key, recent);
    next();
  };
}

