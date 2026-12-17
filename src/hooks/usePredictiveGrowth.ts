import { useMemo } from 'react';
import type { Language, Publisher } from '../types';
import {
  buildPredictiveGrowthMetrics,
  type PredictiveGrowthResult,
} from '../lib/analyticsMetrics';

export function usePredictiveGrowth(
  publishers: Publisher[] = [],
  lang: Language = 'en'
): PredictiveGrowthResult {
  return useMemo(
    () => buildPredictiveGrowthMetrics(publishers, lang),
    [publishers, lang]
  );
}

