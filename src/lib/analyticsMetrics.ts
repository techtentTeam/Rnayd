import type { Language, Publisher, SupporterAction } from '../types';
import { getTimeLocaleForLang } from './i18n/bundles/bundle3a';

export interface PredictiveGrowthPoint {
  month: string;
  volunteers: number;
  isPredictive: boolean;
}

export interface PredictiveGrowthResult {
  series: PredictiveGrowthPoint[];
  projectedGrowthPct: number;
  totalCurrentVisits: number;
}

export interface HeatmapRegionNode {
  id: string;
  name: string;
  x: number;
  y: number;
  value: number;
  visits: number;
}

export interface SectorImpactPulseMetrics {
  sectorPublishers: Publisher[];
  sectorTotalVisits: number;
  sectorVerifiedCount: number;
  sectorProgress: number;
  growthRatePct: number;
}

export function buildPredictiveGrowthMetrics(
  publishers: Publisher[],
  lang: Language = 'en',
  referenceDate: Date = new Date()
): PredictiveGrowthResult {
  const locale = getTimeLocaleForLang(lang);
  const formatter = new Intl.DateTimeFormat(locale, { month: 'short' });

  const monthOffsets = [-3, -2, -1, 0, 1, 2, 3];
  const monthLabels = monthOffsets.map((offset) => {
    const d = new Date(referenceDate.getFullYear(), referenceDate.getMonth() + offset, 1);
    return formatter.format(d);
  });

  const totalCurrentVisits = publishers.reduce(
    (sum, p) => sum + (Number(p.totalVisitsFromPlatform) || 0),
    0
  );

  if (publishers.length === 0 || totalCurrentVisits === 0) {
    return {
      series: monthLabels.map((month, idx) => ({
        month,
        volunteers: 0,
        isPredictive: idx >= 4,
      })),
      projectedGrowthPct: 0,
      totalCurrentVisits: 0,
    };
  }

  const verifiedCount = publishers.filter((p) => p.status === 'VERIFIED').length;
  const activeTransitionCount = publishers.filter(
    (p) =>
      p.lifecycleStage === 'DALAL_TRANSITION' ||
      p.lifecycleStage === 'GROWTH' ||
      p.lifecycleStage === 'ACTIVE_SUPPORT'
  ).length;

  const verifiedRatio = verifiedCount / Math.max(1, publishers.length);
  const transitionRatio = activeTransitionCount / Math.max(1, publishers.length);

  // Deterministic bounded monthly compounding rate grounded in verified & active ratio
  const monthlyGrowthRate = Math.min(
    0.25,
    Math.max(0.05, Number((0.05 + verifiedRatio * 0.1 + transitionRatio * 0.08).toFixed(3)))
  );

  const histRatios = [0.42, 0.58, 0.78, 1.0];
  const historicalPoints: PredictiveGrowthPoint[] = histRatios.map((ratio, idx) => ({
    month: monthLabels[idx],
    volunteers: Math.round(totalCurrentVisits * ratio),
    isPredictive: false,
  }));

  let running = totalCurrentVisits;
  const forecastPoints: PredictiveGrowthPoint[] = [4, 5, 6].map((idx) => {
    running = Math.round(running * (1 + monthlyGrowthRate));
    return {
      month: monthLabels[idx],
      volunteers: running,
      isPredictive: true,
    };
  });

  const endValue = forecastPoints[forecastPoints.length - 1]?.volunteers || totalCurrentVisits;
  const projectedGrowthPct =
    totalCurrentVisits > 0
      ? Math.max(0, Math.round(((endValue - totalCurrentVisits) / totalCurrentVisits) * 100))
      : 0;

  return {
    series: [...historicalPoints, ...forecastPoints],
    projectedGrowthPct,
    totalCurrentVisits,
  };
}

interface GeoAnchor {
  id: string;
  labelKey?: 'hmNorth' | 'hmGaza' | 'hmMiddle' | 'hmKhan' | 'hmRafah';
  patterns: RegExp[];
  x: number;
  y: number;
}

const GAZA_ANCHORS: GeoAnchor[] = [
  { id: 'north', labelKey: 'hmNorth', patterns: [/north\s*gaza/i, /شمال غزة/i], x: 70, y: 24 },
  { id: 'gaza', labelKey: 'hmGaza', patterns: [/gaza\s*city/i, /مدينة غزة/i, /^gaza$/i, /^غزة$/i], x: 64, y: 40 },
  { id: 'middle', labelKey: 'hmMiddle', patterns: [/middle/i, /deir\s*al/i, /الوسطى/i, /دير البلح/i], x: 58, y: 56 },
  { id: 'khan', labelKey: 'hmKhan', patterns: [/khan/i, /خانيونس/i, /خان يونس/i], x: 50, y: 72 },
  { id: 'rafah', labelKey: 'hmRafah', patterns: [/rafah/i, /رفح/i], x: 44, y: 86 },
];

const FALLBACK_COORD_SLOTS: Array<[number, number]> = [
  [30, 26],
  [72, 30],
  [28, 52],
  [66, 56],
  [34, 78],
  [54, 84],
];

export function buildHeatmapNodes(
  publishers: Publisher[],
  opsLabels: {
    hmNorth: string;
    hmGaza: string;
    hmMiddle: string;
    hmKhan: string;
    hmRafah: string;
  }
): HeatmapRegionNode[] {
  if (!Array.isArray(publishers) || publishers.length === 0) {
    return [];
  }

  const buckets = new Map<
    string,
    { id: string; name: string; x?: number; y?: number; value: number; visits: number }
  >();

  for (const pub of publishers) {
    const loc = (pub.location || '').trim();
    const country = (pub.countryName || '').trim();
    const combined = `${loc} ${country}`.trim();

    let matchedAnchor: GeoAnchor | undefined;
    for (const anchor of GAZA_ANCHORS) {
      if (anchor.patterns.some((rx) => rx.test(combined))) {
        matchedAnchor = anchor;
        break;
      }
    }

    if (matchedAnchor && matchedAnchor.labelKey) {
      const existing = buckets.get(matchedAnchor.id) || {
        id: matchedAnchor.id,
        name: opsLabels[matchedAnchor.labelKey],
        x: matchedAnchor.x,
        y: matchedAnchor.y,
        value: 0,
        visits: 0,
      };
      existing.value += 1;
      existing.visits += Number(pub.totalVisitsFromPlatform) || 0;
      buckets.set(matchedAnchor.id, existing);
    } else {
      const rawLabel = country.split('(')[0].trim() || loc || 'Global';
      const id = `loc-${rawLabel.toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi, '-')}`;
      const existing = buckets.get(id) || {
        id,
        name: rawLabel,
        value: 0,
        visits: 0,
      };
      existing.value += 1;
      existing.visits += Number(pub.totalVisitsFromPlatform) || 0;
      buckets.set(id, existing);
    }
  }

  const sorted = Array.from(buckets.values())
    .sort((a, b) => b.value - a.value || b.visits - a.visits)
    .slice(0, 6);

  let dynamicSlotIdx = 0;
  return sorted.map((node) => {
    if (typeof node.x === 'number' && typeof node.y === 'number') {
      return {
        id: node.id,
        name: node.name,
        x: node.x,
        y: node.y,
        value: node.value,
        visits: node.visits,
      };
    }
    const [sx, sy] = FALLBACK_COORD_SLOTS[dynamicSlotIdx % FALLBACK_COORD_SLOTS.length];
    dynamicSlotIdx++;
    return {
      id: node.id,
      name: node.name,
      x: sx,
      y: sy,
      value: node.value,
      visits: node.visits,
    };
  });
}

export function computeSectorImpactPulse(
  publishers: Publisher[],
  supporterActions: SupporterAction[],
  dominantCategory: string,
  contributionRatio: number
): SectorImpactPulseMetrics {
  const sectorPublishers = publishers.filter((p) => p.category === dominantCategory);
  const sectorTotalVisits = sectorPublishers.reduce(
    (sum, p) => sum + (Number(p.totalVisitsFromPlatform) || 0),
    0
  );
  const sectorVerifiedCount = sectorPublishers.filter(
    (p) => p.verificationLevel === 'PLATINUM' || p.verificationLevel === 'GOLD'
  ).length;
  const sectorProgress = Math.min(
    100,
    Math.round((sectorVerifiedCount / Math.max(1, sectorPublishers.length)) * 100)
  );

  if (sectorPublishers.length === 0 || supporterActions.length === 0) {
    return {
      sectorPublishers,
      sectorTotalVisits,
      sectorVerifiedCount,
      sectorProgress,
      growthRatePct: 0,
    };
  }

  const sectorIds = new Set(sectorPublishers.map((p) => p.id));
  const userSectorActions = supporterActions.filter((a) => sectorIds.has(a.publisherId)).length;
  const userSectorShare = userSectorActions / Math.max(1, supporterActions.length);
  const growthRatePct = Math.min(
    100,
    Math.max(
      0,
      Number(
        (
          userSectorShare * 18 +
          (sectorVerifiedCount / Math.max(1, sectorPublishers.length)) * 12 +
          Math.min(10, (Number(contributionRatio) || 0) * 0.15)
        ).toFixed(1)
      )
    )
  );

  return {
    sectorPublishers,
    sectorTotalVisits,
    sectorVerifiedCount,
    sectorProgress,
    growthRatePct,
  };
}
