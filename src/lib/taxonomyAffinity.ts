/**
 * Sovereign Taxonomy Entity Affinity Helper
 * [CMD-2026-0922-TAXONOMY-SEGREGATION-020]
 * Handles isolation, affinity classification, and badges for Individual vs Collective models.
 * Protocol 18, 19, 88 & LAW 99 Compliant.
 */

import { Language, PublisherEntityType } from '../types';
import { getTaxonomyUi } from './i18n/taxonomy';

export type TaxonomyEntityAffinity = 'INDIVIDUAL_ONLY' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON';

export interface AffinityFilterOption {
  id: 'ALL' | 'INDIVIDUAL_ONLY' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON';
  labelAr: string;
  badgeLabelAr: string;
  icon: string;
  colorClass: string;
}

/**
 * Maps Creator Category Root IDs to their primary structural affinity
 */
const CREATOR_ROOT_AFFINITY_MAP: Record<string, TaxonomyEntityAffinity> = {
  // Purely Individual domains
  'cat-gaming-esports': 'INDIVIDUAL_ONLY',
  'cat-entertainment-comedy': 'INDIVIDUAL_ONLY',
  'cat-tech-digital': 'INDIVIDUAL_ONLY',
  'cat-arts-creativity': 'INDIVIDUAL_ONLY',
  'cat-sports-health': 'INDIVIDUAL_ONLY',
  'cat-beauty-fashion': 'INDIVIDUAL_ONLY',
  'cat-automotive-motors': 'INDIVIDUAL_ONLY',
  'cat-kids-family': 'INDIVIDUAL_ONLY',
  'cat-animation-visuals': 'INDIVIDUAL_ONLY',
  'cat-cinema-theater': 'INDIVIDUAL_ONLY',
  'cat-travel-exploration': 'INDIVIDUAL_ONLY',

  // Hybrid & Common domains (individuals creating content or initiatives)
  'cat-media-info': 'HYBRID_COMMON',
  'cat-vlogs-lifestyle': 'HYBRID_COMMON',
  'cat-society-community': 'HYBRID_COMMON',
  'cat-education': 'HYBRID_COMMON',
  'cat-knowledge': 'HYBRID_COMMON',
  'cat-culinary-food': 'HYBRID_COMMON',
  'cat-crafts-handicrafts': 'HYBRID_COMMON',
  'cat-agriculture-environment': 'HYBRID_COMMON',
};

/**
 * Maps Humanitarian Category Root IDs to their structural affinity
 */
const HUMANITARIAN_ROOT_AFFINITY_MAP: Record<string, TaxonomyEntityAffinity> = {
  // Purely Collective & High-infrastructure Field Initiatives
  'hum-cat-01': 'HYBRID_COMMON', // Health & Medical clinics (both field medics & hospitals)
  'hum-cat-02': 'HYBRID_COMMON', // Food & Nutrition (individual soup kitchens & mass bakeries)
  'hum-cat-03': 'COLLECTIVE_ONLY', // WASH & Water Wells (infrastructure & desalination plants)
  'hum-cat-04': 'COLLECTIVE_ONLY', // Shelter & Settlements (camps & construction)
  'hum-cat-05': 'COLLECTIVE_ONLY', // Emergency Search & Rescue / Civil Defense
  'hum-cat-06': 'HYBRID_COMMON', // Child Protection & Psychosocial
  'hum-cat-07': 'HYBRID_COMMON', // Education in Emergencies
  'hum-cat-08': 'HYBRID_COMMON', // Psychosocial & Mental Health
  'hum-cat-09': 'HYBRID_COMMON', // Human Rights & Legal Aid
  'hum-cat-10': 'HYBRID_COMMON', // Early Recovery & Livelihoods
  'hum-cat-11': 'COLLECTIVE_ONLY', // Logistics & Supply Chain
  'hum-cat-12': 'COLLECTIVE_ONLY', // Emergency Telecommunications
  'hum-cat-13': 'COLLECTIVE_ONLY', // Camp Coordination (CCCM)
  'hum-cat-14': 'HYBRID_COMMON', // Peacebuilding & Social Cohesion
  'hum-cat-15': 'COLLECTIVE_ONLY', // Mine Action & ERW Clearance
  'hum-cat-16': 'HYBRID_COMMON', // Environment & Climate Action
  'hum-cat-17': 'HYBRID_COMMON', // Culture & Heritage Protection
  'hum-cat-18': 'COLLECTIVE_ONLY', // Disability & Specialized Inclusion
};

/**
 * Resolves the entity affinity for a creator category item
 */
export function getCreatorCategoryAffinity(categoryId: string, parentId?: string | null): TaxonomyEntityAffinity {
  const rootId = parentId ? (parentId.startsWith('cat-') ? parentId : categoryId) : categoryId;
  return CREATOR_ROOT_AFFINITY_MAP[rootId] || 'INDIVIDUAL_ONLY';
}

/**
 * Resolves the entity affinity for a humanitarian category item
 */
export function getHumanitarianCategoryAffinity(categoryId: string): TaxonomyEntityAffinity {
  return HUMANITARIAN_ROOT_AFFINITY_MAP[categoryId] || 'COLLECTIVE_ONLY';
}

/**
 * Checks if a category matches the entity filter
 */
export function matchesEntityAffinity(
  affinity: TaxonomyEntityAffinity,
  filter: 'ALL' | 'INDIVIDUAL_ONLY' | 'COLLECTIVE_ONLY' | 'HYBRID_COMMON',
  selectedEntityType?: PublisherEntityType
): boolean {
  if (filter === 'ALL') {
    // If no explicit filter is chosen, adapt to the selected entity type
    if (selectedEntityType === 'INDIVIDUAL_CREATOR') {
      return affinity === 'INDIVIDUAL_ONLY' || affinity === 'HYBRID_COMMON';
    }
    if (selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
      return affinity === 'COLLECTIVE_ONLY' || affinity === 'HYBRID_COMMON';
    }
    return true;
  }
  return affinity === filter;
}

/**
 * Visual badge representation for UI Cards
 */
export function getAffinityBadgeData(
  affinity: TaxonomyEntityAffinity,
  lang: Language = 'ar'
): {
  label: string;
  labelAr: string;
  labelEn: string;
  badgeClass: string;
  iconName: string;
} {
  const ui = getTaxonomyUi(lang);
  switch (affinity) {
    case 'INDIVIDUAL_ONLY':
      return {
        label: ui.affinityIndividual,
        labelAr: 'صانع فردي',
        labelEn: 'Creator Solo',
        badgeClass: 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/80 dark:text-sky-300 dark:border-sky-600/40',
        iconName: 'User',
      };
    case 'COLLECTIVE_ONLY':
      return {
        label: ui.affinityCollective,
        labelAr: 'مبادرة جماعية',
        labelEn: 'Collective Initiative',
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-600/40',
        iconName: 'Users',
      };
    case 'HYBRID_COMMON':
    default:
      return {
        label: ui.affinityHybrid,
        labelAr: 'مشترك (أفراد ومبادرات)',
        labelEn: 'Hybrid Common',
        badgeClass: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/80 dark:text-purple-300 dark:border-purple-600/40',
        iconName: 'Sparkles',
      };
  }
}
