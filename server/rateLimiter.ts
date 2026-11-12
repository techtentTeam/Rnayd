import type { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  timestamps: number[];
}

// In-memory sliding window store for IP addresses per category
const rateLimitMap = new Map<string, RateLimitStore>();

// Clean up stale IP records every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, store] of rateLimitMap.entries()) {
    store.timestamps = store.timestamps.filter(ts => now - ts < 300000);
    if (store.timestamps.length === 0) {
      rateLimitMap.delete(key);
    }
  }
}, 300000);

export interface RateLimitConfig {
  maxRequests: number;
  windowMs: number;
  categoryName: string;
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
    case 'generalApi':
    default:
      return {
        maxRequests: defaultMax,
        windowMs,
        categoryName: 'General API Endpoints',
      };
  }
}

export function createRateLimiter(configKey: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const config = getRateLimitConfig(configKey);
    const ip = req.headers['x-forwarded-for'] as string || req.ip || 'anonymous-ip';
    const clientKey = `${configKey}_${ip}`;
    const now = Date.now();

    if (!rateLimitMap.has(clientKey)) {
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
