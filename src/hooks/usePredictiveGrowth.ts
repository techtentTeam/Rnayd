import { useMemo } from 'react';

export function usePredictiveGrowth() {
  return useMemo(() => {
    return [
      { month: 'Jan', volunteers: 4000, isPredictive: false },
      { month: 'Feb', volunteers: 6500, isPredictive: false },
      { month: 'Mar', volunteers: 9200, isPredictive: false },
      { month: 'Apr', volunteers: 13500, isPredictive: false },
      { month: 'May', volunteers: 19000, isPredictive: true },
      { month: 'Jun', volunteers: 28500, isPredictive: true },
      { month: 'Jul', volunteers: 42000, isPredictive: true },
    ];
  }, []);
}
