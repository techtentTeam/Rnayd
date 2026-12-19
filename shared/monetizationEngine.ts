/**
 * NOOR AL-AMANI SOVEREIGN PLATFORM
 * MONETIZATION ENGINE & DIGNITY THRESHOLD CALCULATOR (SSOT)
 * [الأمر السيادي رقم 3.1] [CMD-2026-0915-MONETIZATION-PROGRESS-SSOT-003]
 * Protocols: Protocol 18 (Sovereign Decoupling), Protocol 43 (Loose Coupling), Protocol 88 (Zero-Waste)
 */

import { Publisher } from './types.ts';

export const DIGNITY_THRESHOLDS = {
  NEAR_MONETIZATION_MIN: 75,
  DALAL_TRANSITION_MIN: 65,
  RAEDA_SUCCESS_MIN: 95,
  DEFAULT_FALLBACK: 0,
  DEFAULT_NEAR_FALLBACK: 80,
} as const;

/**
 * Calculates unified progress percentage towards monetization and dignity threshold (0 - 100%).
 * Prioritizes explicitly verified metrics with graceful fallback logic (SSOT).
 */
export function calculateMonetizationProgress(
  publisher: Partial<Publisher> | null | undefined,
  defaultFallback?: number
): number {
  if (!publisher) return defaultFallback ?? DIGNITY_THRESHOLDS.DEFAULT_FALLBACK;

  // 1. Explicit verified monetization progress percentage
  if (typeof publisher.monetizationProgressPercent === 'number' && !isNaN(publisher.monetizationProgressPercent)) {
    return Math.min(100, Math.max(0, Math.round(publisher.monetizationProgressPercent)));
  }

  // 2. Both watch time & subscriber progress metrics available (harmonic/mean representation)
  const hasWatchTime = typeof publisher.watchTimeProgressPercent === 'number' && !isNaN(publisher.watchTimeProgressPercent);
  const hasSubscribers = typeof publisher.subscribersProgressPercent === 'number' && !isNaN(publisher.subscribersProgressPercent);

  if (hasWatchTime && hasSubscribers) {
    const combined = (publisher.watchTimeProgressPercent! + publisher.subscribersProgressPercent!) / 2;
    return Math.min(100, Math.max(0, Math.round(combined)));
  }

  if (hasWatchTime) {
    return Math.min(100, Math.max(0, Math.round(publisher.watchTimeProgressPercent!)));
  }

  if (hasSubscribers) {
    return Math.min(100, Math.max(0, Math.round(publisher.subscribersProgressPercent!)));
  }

  // 3. Fallback for channels tagged as near-monetization without numeric percentages
  if (publisher.isNearMonetization) {
    return defaultFallback ?? DIGNITY_THRESHOLDS.DEFAULT_NEAR_FALLBACK;
  }

  return defaultFallback ?? DIGNITY_THRESHOLDS.DEFAULT_FALLBACK;
}

/**
 * Checks if a publisher qualifies for the Near-Monetization spotlight/widget
 */
export function isNearMonetizationCandidate(publisher: Publisher): boolean {
  if (!publisher) return false;
  if (publisher.isNearMonetization) return true;
  return calculateMonetizationProgress(publisher) >= DIGNITY_THRESHOLDS.NEAR_MONETIZATION_MIN;
}

/**
 * Checks if a publisher qualifies for Dalal transitional support
 */
export function isDalalCandidate(publisher: Publisher): boolean {
  if (!publisher) return false;
  if (publisher.lifecycleStage === 'DALAL_TRANSITION' || publisher.lifecycleStage === 'GROWTH') {
    return true;
  }
  return calculateMonetizationProgress(publisher) >= DIGNITY_THRESHOLDS.DALAL_TRANSITION_MIN;
}

/**
 * Checks if a publisher has achieved Raeda self-sufficiency success threshold
 */
export function isRaedaSuccess(publisher: Publisher): boolean {
  if (!publisher) return false;
  if (publisher.lifecycleStage === 'RAEDA_SUCCESS' || publisher.lifecycleStage === 'GRADUATED') {
    return true;
  }
  return calculateMonetizationProgress(publisher) >= DIGNITY_THRESHOLDS.RAEDA_SUCCESS_MIN;
}
