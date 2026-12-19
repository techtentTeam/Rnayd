/**
 * Noor Al-Amani Platform - Geographic, Crisis & Taxonomy Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Continents, Regions, Crises, Categories, and Creator Taxonomies
 */

export type CategoryType =
  | 'FIELD_REPORTING'
  | 'RELIEF_AND_MEDICAL'
  | 'SHELTER_AND_FOOD'
  | 'CIVIL_DEFENSE_RESCUE'
  | 'YOUTH_AND_RESILIENCE'
  | 'COMMUNITY_NEWS'
  | 'CRISIS_ZONE'
  | 'HUMANITARIAN_AID'
  | 'ECO_INITIATIVE'
  | 'INNOVATION_HUB';

export type SortByType =
  | 'FAIR'
  | 'NEAR_MONETIZATION'
  | 'AI_UN_URGENCY'
  | 'LOGISTICS_VERINAQL'
  | 'DALAL_SPONSORSHIP'
  | 'VISITS_ASC'
  | 'VISITS_DESC'
  | 'NEWEST'
  | 'VERIFICATION';

export type ContinentCode =
  | 'ASIA'
  | 'AFRICA'
  | 'EUROPE'
  | 'NORTH_AMERICA'
  | 'SOUTH_AMERICA'
  | 'OCEANIA';

export type GeopoliticalRegionCode =
  | 'MIDDLE_EAST_LEVANT'
  | 'ARABIAN_PENINSULA'
  | 'SOUTH_ASIA'
  | 'SOUTHEAST_ASIA'
  | 'CENTRAL_ASIA'
  | 'EAST_ASIA'
  | 'HORN_OF_AFRICA'
  | 'NORTH_AFRICA_NILE'
  | 'CENTRAL_AFRICA'
  | 'WEST_AFRICA_SAHEL'
  | 'EAST_SOUTHERN_AFRICA'
  | 'EASTERN_EUROPE_BALKANS'
  | 'SOUTHERN_EUROPE_MED'
  | 'WESTERN_NORTHERN_EUROPE'
  | 'CARIBBEAN'
  | 'CENTRAL_AMERICA'
  | 'NORTHERN_AMERICA'
  | 'ANDEAN_REGION'
  | 'SOUTHERN_CONE_BRAZIL';

export type CrisisCategoryGroup =
  | 'MAN_MADE_INTERNATIONAL'
  | 'NATURAL_CLIMATE'
  | 'HEALTH_EMERGENCY';

export type CrisisNatureType =
  | 'WAR_CONFLICT'
  | 'SIEGE_MANUFACTURED_FAMINE'
  | 'STATE_EXPROPRIATION_DISPLACEMENT'
  | 'REFUGEE_DISPLACEMENT'
  | 'ECONOMIC_COLLAPSE'
  | 'NATURAL_DISASTER'
  | 'CLIMATE_DROUGHT'
  | 'HEALTH_EMERGENCY'
  | 'FAMINE_FOOD_CRISIS';

export type VerificationTier = 'BASIC' | 'GOLD' | 'PLATINUM';

export type PublisherEntityType =
  | 'INDIVIDUAL_CREATOR'
  | 'COLLECTIVE_VOLUNTEER_INITIATIVE';

export type VolunteerWorkDomain =
  | 'FOOD_COMMUNITY_KITCHENS'
  | 'WATER_WELLS_INFRASTRUCTURE'
  | 'EMERGENCY_RESCUE_MEDICAL'
  | 'ORPHAN_EDUCATION_CHILDREN'
  | 'SHELTER_WARMTH_DISPLACED'
  | 'HOUSING_COMMUNITY_RIGHTS'
  | 'PSYCHOSOCIAL_COMMUNITY_CARE'
  | 'GENERAL_HUMANITARIAN_AID';

export type IndividualContentDomain =
  | 'DAILY_VLOG_FIELD_DIARY'
  | 'ENTERTAINMENT_COMEDY'
  | 'EDUCATION_CULTURE'
  | 'GAMING_INTERACTIVE'
  | 'ARTS_MUSIC_DRAWING'
  | 'TECH_DIGITAL_INNOVATION'
  | 'COOKING_LIFESTYLE_SKILLS'
  | 'SPORTS_FITNESS_HEALTH'
  | 'INDEPENDENT_JOURNALISM_PODCAST';

export interface ContentCreatorCategoryItem {
  id: string;
  parentId: string | null;
  nameAr: string;
  nameEn: string;
  slug: string;
  level: 1 | 2 | 3;
  descriptionAr?: string;
  descriptionEn?: string;
  keywords: string[];
  aliases: string[];
  icon?: string;
  sortOrder: number;
  isActive: boolean;
  usageCount?: number;
  metadata?: Record<string, any>;
}

export interface CategoryPathItem {
  id: string;
  nameAr: string;
  nameEn: string;
  level: 1 | 2 | 3;
}

export interface TaxonomySearchResult {
  item: ContentCreatorCategoryItem;
  path: CategoryPathItem[];
  pathAr: string;
  score: number;
  matchType: 'EXACT_NAME' | 'PREFIX_NAME' | 'KEYWORD' | 'ALIAS' | 'ENGLISH' | 'TOKEN_INTENT';
  matchedToken?: string;
}
