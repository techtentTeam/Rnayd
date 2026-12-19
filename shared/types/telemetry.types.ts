/**
 * Noor Al-Amani Platform - Supporter Telemetry & Audit Integrity Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Supporter Actions, Error Codes, Focus Preferences, and Telemetry
 */

import { PlatformType } from './platforms.types';
import {
  CategoryType,
  VerificationTier,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from './taxonomy.types';

export interface SupporterAction {
  id: string;
  publisherId: string;
  publisherName: string;
  platform: PlatformType;
  timestamp: string;
  sessionId?: string;
}

export type SovereignSectorKey =
  | 'ALL'
  | 'SOVEREIGN'
  | 'FINANCE'
  | 'GEOSPATIAL'
  | 'ADVERTISER'
  | 'KERNEL'
  | 'SUPPORTER'
  | 'PUBLISHER'
  | 'FAIR_ENGINE'
  | 'JASMINE'
  | 'DALAL'
  | 'RAEDA'
  | 'GOVERNANCE';

export interface SovereignErrorCode {
  code: string;
  sectorKey: SovereignSectorKey;
  sectorNameAr: string;
  titleAr: string;
  titleEn: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  descriptionAr: string;
  resolutionAr: string;
  preventiveActionAr?: string;
  ssotReference: string;
}

export interface FocusModePreferences {
  category: CategoryType | 'ALL';
  platform: PlatformType | 'ALL';
  minVerification: 'ALL' | 'GOLD' | 'PLATINUM';
  prioritySort: 'HIGH_NEED' | 'FAIR_SCORE' | 'RECENT_UPDATE';
  autoNextOnSupport: boolean;
  viewLayout: 'SINGLE_CARD' | 'COMPACT_GRID';
  entityType?: PublisherEntityType | 'ALL';
  volunteerDomain?: VolunteerWorkDomain | 'ALL';
  contentDomain?: IndividualContentDomain | 'ALL';
}

export type TimeFilter = 'DAILY' | 'MONTHLY' | 'ALL_TIME';

export interface ImpactAggregationResult {
  totalActions: number;
  uniquePublishersSupported: number;
  platformsImpacted: Partial<Record<PlatformType, number>>;
  contributionRatio: number;
}
