import { describe, it, expect } from 'vitest';
import {
  DIGNITY_THRESHOLDS,
  calculateMonetizationProgress,
  isNearMonetizationCandidate,
  isDalalCandidate,
  isRaedaSuccess,
} from '../monetizationEngine';
import { Publisher } from '../../types';

describe('Monetization Engine & Dignity SSOT Suite', () => {
  describe('DIGNITY_THRESHOLDS Constants', () => {
    it('should define precise sovereign dignity thresholds', () => {
      expect(DIGNITY_THRESHOLDS.NEAR_MONETIZATION_MIN).toBe(75);
      expect(DIGNITY_THRESHOLDS.DALAL_TRANSITION_MIN).toBe(65);
      expect(DIGNITY_THRESHOLDS.RAEDA_SUCCESS_MIN).toBe(95);
      expect(DIGNITY_THRESHOLDS.DEFAULT_FALLBACK).toBe(0);
      expect(DIGNITY_THRESHOLDS.DEFAULT_NEAR_FALLBACK).toBe(80);
    });
  });

  describe('calculateMonetizationProgress', () => {
    it('should return default fallback for null or undefined publisher', () => {
      expect(calculateMonetizationProgress(null)).toBe(0);
      expect(calculateMonetizationProgress(undefined)).toBe(0);
      expect(calculateMonetizationProgress(null, 50)).toBe(50);
    });

    it('should prioritize explicit verified monetizationProgressPercent', () => {
      const pub: Partial<Publisher> = {
        monetizationProgressPercent: 88,
        watchTimeProgressPercent: 40,
        subscribersProgressPercent: 50,
      };
      expect(calculateMonetizationProgress(pub)).toBe(88);
    });

    it('should clamp explicit percentage to [0, 100]', () => {
      expect(calculateMonetizationProgress({ monetizationProgressPercent: 125 } as Partial<Publisher>)).toBe(100);
      expect(calculateMonetizationProgress({ monetizationProgressPercent: -20 } as Partial<Publisher>)).toBe(0);
    });

    it('should compute combined mean when watchTime and subscribers are present', () => {
      const pub: Partial<Publisher> = {
        watchTimeProgressPercent: 80,
        subscribersProgressPercent: 90,
      };
      expect(calculateMonetizationProgress(pub)).toBe(85);
    });

    it('should handle single metrics when one is missing', () => {
      expect(calculateMonetizationProgress({ watchTimeProgressPercent: 72 } as Partial<Publisher>)).toBe(72);
      expect(calculateMonetizationProgress({ subscribersProgressPercent: 64 } as Partial<Publisher>)).toBe(64);
    });

    it('should use DEFAULT_NEAR_FALLBACK for isNearMonetization channels with no metrics', () => {
      const pub: Partial<Publisher> = {
        isNearMonetization: true,
      };
      expect(calculateMonetizationProgress(pub)).toBe(80);
      expect(calculateMonetizationProgress(pub, 85)).toBe(85);
    });

    it('should return 0 when no metrics and isNearMonetization is false or undefined', () => {
      const pub: Partial<Publisher> = {
        id: 'test-pub',
      };
      expect(calculateMonetizationProgress(pub)).toBe(0);
      expect(calculateMonetizationProgress(pub, 42)).toBe(42);
    });
  });

  describe('isNearMonetizationCandidate', () => {
    it('should qualify tagged isNearMonetization channels', () => {
      const pub = { id: 'p1', isNearMonetization: true } as Publisher;
      expect(isNearMonetizationCandidate(pub)).toBe(true);
    });

    it('should qualify channels at or above NEAR_MONETIZATION_MIN (75%)', () => {
      const pub75 = { id: 'p2', monetizationProgressPercent: 75 } as Publisher;
      const pub74 = { id: 'p3', monetizationProgressPercent: 74 } as Publisher;
      expect(isNearMonetizationCandidate(pub75)).toBe(true);
      expect(isNearMonetizationCandidate(pub74)).toBe(false);
    });

    it('should return false for falsy publisher', () => {
      expect(isNearMonetizationCandidate(null as unknown as Publisher)).toBe(false);
    });
  });

  describe('isDalalCandidate', () => {
    it('should qualify publishers with DALAL_TRANSITION or GROWTH lifecycle stages', () => {
      const pubDalal = { id: 'd1', lifecycleStage: 'DALAL_TRANSITION' } as Publisher;
      const pubGrowth = { id: 'd2', lifecycleStage: 'GROWTH' } as Publisher;
      expect(isDalalCandidate(pubDalal)).toBe(true);
      expect(isDalalCandidate(pubGrowth)).toBe(true);
    });

    it('should qualify publishers reaching DALAL_TRANSITION_MIN (65%)', () => {
      const pub65 = { id: 'd3', monetizationProgressPercent: 65 } as Publisher;
      const pub64 = { id: 'd4', monetizationProgressPercent: 64 } as Publisher;
      expect(isDalalCandidate(pub65)).toBe(true);
      expect(isDalalCandidate(pub64)).toBe(false);
    });
  });

  describe('isRaedaSuccess', () => {
    it('should qualify publishers with RAEDA_SUCCESS or GRADUATED lifecycle stages', () => {
      const pubRaeda = { id: 'r1', lifecycleStage: 'RAEDA_SUCCESS' } as Publisher;
      const pubGrad = { id: 'r2', lifecycleStage: 'GRADUATED' } as Publisher;
      expect(isRaedaSuccess(pubRaeda)).toBe(true);
      expect(isRaedaSuccess(pubGrad)).toBe(true);
    });

    it('should qualify publishers reaching RAEDA_SUCCESS_MIN (95%)', () => {
      const pub95 = { id: 'r3', monetizationProgressPercent: 95 } as Publisher;
      const pub94 = { id: 'r4', monetizationProgressPercent: 94 } as Publisher;
      expect(isRaedaSuccess(pub95)).toBe(true);
      expect(isRaedaSuccess(pub94)).toBe(false);
    });
  });
});
