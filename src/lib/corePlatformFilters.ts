import {
  Publisher,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  SortByType,
} from '../types';
import { calculateMonetizationProgress } from './monetizationEngine';

// Protocol 16 & SSOT: Weights and rank constants
export const LOGISTICS_CATEGORIES: Record<string, number> = {
  RELIEF_AND_MEDICAL: 5,
  SHELTER_AND_FOOD: 5,
  CIVIL_DEFENSE_RESCUE: 4,
  HUMANITARIAN_AID: 4,
  CRISIS_ZONE: 3,
  FIELD_REPORTING: 2,
};

export const TIER_RANK: Record<string, number> = {
  PLATINUM: 3,
  GOLD: 2,
  BASIC: 1,
};

export const VALID_SORT_TYPES = new Set<SortByType>([
  'FAIR',
  'NEAR_MONETIZATION',
  'AI_UN_URGENCY',
  'LOGISTICS_VERINAQL',
  'DALAL_SPONSORSHIP',
  'VISITS_ASC',
  'VISITS_DESC',
  'NEWEST',
  'VERIFICATION',
]);

export interface FacetCriteria {
  entityType?: PublisherEntityType | 'ALL';
  continent?: ContinentCode | 'ALL';
  region?: GeopoliticalRegionCode | 'ALL';
  country?: string;
  crisis?: CrisisNatureType | 'ALL';
  volunteerDomain?: VolunteerWorkDomain | 'ALL';
  contentDomain?: IndividualContentDomain | 'ALL';
}

export function matchesCountry(p: Publisher, country: string): boolean {
  if (!country || country === 'ALL') return true;
  const c = country.toLowerCase().trim();
  const cleanKey = c.replace(/\s*\(.*?\)/, '').trim();
  const pubCountry = (p.countryName || '').toLowerCase().trim();
  const cleanPubCountry = pubCountry.replace(/\s*\(.*?\)/, '').trim();
  const pubLoc = (p.location || '').toLowerCase().trim();
  const inOpsScope =
    p.operationsScopeCountries?.some((sc) => {
      const s = sc.toLowerCase().trim();
      return (
        s.includes(c) ||
        c.includes(s) ||
        (Boolean(cleanKey) && (s.includes(cleanKey) || cleanKey.includes(s)))
      );
    }) ?? false;
  return (
    pubCountry.includes(c) ||
    c.includes(pubCountry) ||
    (Boolean(cleanKey) && (pubCountry.includes(cleanKey) || cleanPubCountry.includes(cleanKey))) ||
    pubLoc.includes(c) ||
    (Boolean(cleanKey) && pubLoc.includes(cleanKey)) ||
    inOpsScope
  );
}

export function matchesFacet(p: Publisher, c: FacetCriteria): boolean {
  const entityType = p.entityType || 'INDIVIDUAL_CREATOR';
  if (c.entityType && c.entityType !== 'ALL' && entityType !== c.entityType) return false;
  if (c.continent && c.continent !== 'ALL' && p.continent !== c.continent) return false;
  if (c.region && c.region !== 'ALL' && p.geopoliticalRegion !== c.region) return false;
  if (c.country && c.country !== 'ALL' && !matchesCountry(p, c.country)) return false;
  if (c.crisis && c.crisis !== 'ALL' && p.crisisNature !== c.crisis) return false;
  if (c.volunteerDomain && c.volunteerDomain !== 'ALL' && p.volunteerDomain !== c.volunteerDomain) return false;
  if (c.contentDomain && c.contentDomain !== 'ALL' && p.contentDomain !== c.contentDomain) return false;
  return true;
}

export function countByFacet<T extends string>(
  publishers: Publisher[],
  criteria: FacetCriteria,
  keyExtractor: (p: Publisher) => T | undefined
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of publishers) {
    const key = keyExtractor(p);
    if (key && matchesFacet(p, criteria)) {
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  return counts;
}

export function getPublisherComparator(sortBy: SortByType): (a: Publisher, b: Publisher) => number {
  switch (sortBy) {
    case 'FAIR':
      return (a, b) =>
        (b.fairScore || 0) - (a.fairScore || 0) ||
        (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
        new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime();

    case 'NEAR_MONETIZATION':
      return (a, b) => {
        const nearA = a.isNearMonetization ? 1 : 0;
        const nearB = b.isNearMonetization ? 1 : 0;
        const progA = calculateMonetizationProgress(a);
        const progB = calculateMonetizationProgress(b);
        return (
          nearB - nearA ||
          progB - progA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      };

    case 'LOGISTICS_VERINAQL':
      return (a, b) => {
        const isA = a.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const isB = b.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 2 : 1;
        const scoreA = (LOGISTICS_CATEGORIES[a.category] || 1) * isA;
        const scoreB = (LOGISTICS_CATEGORIES[b.category] || 1) * isB;
        return (
          scoreB - scoreA ||
          (b.fairScore || 0) - (a.fairScore || 0) ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0)
        );
      };

    case 'DALAL_SPONSORSHIP':
      return (a, b) => {
        const scoreA = (TIER_RANK[a.verificationLevel] || 1) * 20 + (a.fairScore || 0);
        const scoreB = (TIER_RANK[b.verificationLevel] || 1) * 20 + (b.fairScore || 0);
        return (
          scoreB - scoreA ||
          (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
          new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime()
        );
      };

    case 'AI_UN_URGENCY':
      return (a, b) =>
        ((b as any).aiUrgencyMultiplier || 1) - ((a as any).aiUrgencyMultiplier || 1) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VISITS_ASC':
      return (a, b) =>
        (a.totalVisitsFromPlatform || 0) - (b.totalVisitsFromPlatform || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VISITS_DESC':
      return (a, b) =>
        (b.totalVisitsFromPlatform || 0) - (a.totalVisitsFromPlatform || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'NEWEST':
      return (a, b) =>
        new Date(b.joinedDate).getTime() - new Date(a.joinedDate).getTime() ||
        (b.fairScore || 0) - (a.fairScore || 0);

    case 'VERIFICATION':
      return (a, b) =>
        (TIER_RANK[b.verificationLevel] || 0) - (TIER_RANK[a.verificationLevel] || 0) ||
        (b.fairScore || 0) - (a.fairScore || 0);

    default:
      return () => 0;
  }
}

/**
 * Parses URL search params safely on initial load (Article 3: Context Integrity)
 */
export function getInitialUrlParams(): URLSearchParams {
  if (typeof window === 'undefined') return new URLSearchParams();
  try {
    return new URLSearchParams(window.location.search);
  } catch {
    return new URLSearchParams();
  }
}

/**
 * Serializes active filters to URL search params string (Article 3: Context Integrity)
 */
export function syncFiltersToUrl(paramsMap: Record<string, string | null | undefined>): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    const params = url.searchParams;

    Object.entries(paramsMap).forEach(([key, val]) => {
      if (val && val !== 'ALL') {
        params.set(key, val);
      } else {
        params.delete(key);
      }
    });

    const nextSearch = params.toString();
    const currentSearch = window.location.search.replace(/^\?/, '');
    if (nextSearch !== currentSearch) {
      const nextUrl = nextSearch ? `${url.pathname}?${nextSearch}` : url.pathname;
      window.history.replaceState(window.history.state, '', nextUrl);
    }
  } catch {
    // Graceful fallback
  }
}
