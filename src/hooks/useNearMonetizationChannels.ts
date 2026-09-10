import { useMemo } from 'react';
import { Publisher } from '../types';

export function useNearMonetizationChannels(publishers: Publisher[]) {
  return useMemo(() => {
    return publishers.filter((p) => {
      const progress =
        p.watchTimeProgressPercent ??
        p.monetizationProgressPercent ??
        p.subscribersProgressPercent ??
        0;
      return p.isNearMonetization || progress >= 75;
    });
  }, [publishers]);
}
