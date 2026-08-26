import { useMemo } from 'react';
import { Publisher } from '../types';

export function useNearMonetizationChannels(publishers: Publisher[]) {
  return useMemo(() => {
    return publishers.filter(
      (p) =>
        p.isNearMonetization ||
        (p.monetizationProgressPercent && p.monetizationProgressPercent >= 75)
    );
  }, [publishers]);
}
