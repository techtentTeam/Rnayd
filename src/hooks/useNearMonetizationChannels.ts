import { useMemo } from 'react';
import { Publisher } from '../types';
import { isNearMonetizationCandidate } from '../lib/monetizationEngine';

export function useNearMonetizationChannels(publishers: Publisher[]) {
  return useMemo(() => {
    return publishers.filter(isNearMonetizationCandidate);
  }, [publishers]);
}
