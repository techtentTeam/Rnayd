/**
 * Noor Al-Amani Platform - Unified Admin & Regional Supervisor Console Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Regional/Language Supervisor Desks, RBAC Capabilities, Account Restrictions,
 *         Unified Smart Filters, and International Recommendations (UN Radar Linked)
 */

import type { Language, LifecycleStage } from './core.types';
import type {
  CategoryType,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  SortByType,
  VerificationTier,
} from './taxonomy.types';
import type { PlatformType } from './platforms.types';
import type { HumanitarianClusterType, UNAgencyCode } from './unRadar.types';

export type AdminSubTab =
  | 'OVERVIEW'
  | 'SMART_FILTERS'
  | 'ACCOUNTS'
  | 'SUPERVISOR_DESKS'
  | 'INTL_RECOMMENDATIONS'
  | 'WEIGHTS'
  | 'AUDIT'
  | 'ENCRYPTION'
  | 'VERIFICATION'
  | 'CHANNEL_UPDATES'
  | 'REPORTS'
  | 'BROADCAST'
  | 'SWEEPER'
  | 'ERRORS'
  | 'FUTURE_EXTENSIONS'
  | 'TAXONOMY'
  | 'HUMANITARIAN_TAXONOMY';

export type DeskStatus = 'ACTIVE' | 'PAUSED' | 'ARCHIVED';

export type SupervisorDeskRole = 'SUPERVISOR' | 'DESK_LEAD' | 'AUDITOR';

export type SupervisorCapabilityKey =
  | 'canReviewVerification'
  | 'canResolveReports'
  | 'canRestrictPublishers'
  | 'canRestrictSupporters'
  | 'canRestrictSponsors'
  | 'canSubmitRecommendations'
  | 'canApproveRecommendations'
  | 'canManageTaxonomy'
  | 'canSendNotifications';

export type SupervisorCapabilities = Record<SupervisorCapabilityKey, boolean>;

export interface SupervisorConstraints {
  maxDailyDecisions: number;
  allowExceptionalApproval: boolean;
  requireDualReviewForCritical: boolean;
  delegationExpiresAt?: string | null;
  allowedStartHourUtc?: number | null;
  allowedEndHourUtc?: number | null;
  notes?: string;
}

export interface SupervisorDesk {
  id: string;
  nameAr: string;
  nameEn: string;
  languages: Language[];
  continents: ContinentCode[];
  regions: GeopoliticalRegionCode[];
  countries: string[]; // empty means all countries inside selected regions/continents
  status: DeskStatus;
  priority: 'HIGH' | 'NORMAL' | 'LOW';
  description?: string;
  version: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupervisorAssignment {
  id: string;
  accountId: string;
  fullName: string;
  email: string;
  deskRole: SupervisorDeskRole;
  deskIds: string[];
  capabilities: SupervisorCapabilities;
  constraints: SupervisorConstraints;
  status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
  decisionsToday: number;
  mfaRequired: boolean;
  version: number;
  assignedBy: string;
  createdAt: string;
  updatedAt: string;
}

export type RestrictionTargetRole =
  | 'PUBLISHER'
  | 'SPONSOR'
  | 'CONTENT_SUPPORTER'
  | 'SUPPORTER'
  | 'SUPERVISOR';

export type RestrictionType =
  | 'WARNING'
  | 'FREEZE_TIER_UPGRADE'
  | 'HIDE_FROM_DIRECTORY'
  | 'RESTRICT_REPORTS_VISITS'
  | 'SUSPEND_ACCOUNT'
  | 'REDUCE_SUPERVISOR_SCOPE';

export type RestrictionStatus = 'ACTIVE' | 'EXPIRED' | 'LIFTED';

export interface AccountRestrictionRecord {
  id: string;
  targetRole: RestrictionTargetRole;
  targetId: string;
  targetName: string;
  restrictionType: RestrictionType;
  reason: string;
  referenceId?: string | null;
  status: RestrictionStatus;
  startsAt: string;
  expiresAt?: string | null;
  imposedBy: string;
  liftedBy?: string | null;
  liftReason?: string | null;
  liftedAt?: string | null;
  previousTargetStatus?: string | null;
  version?: number;
  createdAt: string;
  updatedAt: string;
}

export type RecommendationOrgCategory =
  | 'UN_AGENCY'
  | 'GLOBAL_CIVIL_SOCIETY'
  | 'REGIONAL_INTERGOV'
  | 'HUMANITARIAN_RESEARCH';

export type RecommendationStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED_LINKED'
  | 'REJECTED'
  | 'ARCHIVED';

export interface InternationalRecommendationRecord {
  id: string;
  orgCategory: RecommendationOrgCategory;
  agencyCode: UNAgencyCode;
  organizationNameAr: string;
  organizationNameEn: string;
  officialRefNumber: string;
  officialReportUrl: string;
  urgencyLevel: 'CRITICAL_MAX' | 'HIGH_EMERGENCY' | 'ALERT' | 'MONITORING';
  continent: ContinentCode;
  geopoliticalRegion: GeopoliticalRegionCode;
  countryName: string;
  targetLanguages: Language[];
  crisisNature: CrisisNatureType;
  humanitarianCluster: HumanitarianClusterType;
  ipcPhase?: 'PHASE_5_CATASTROPHE' | 'PHASE_4_EMERGENCY' | 'PHASE_3_CRISIS' | null;
  whoGrade?: 'GRADE_3_EMERGENCY' | 'GRADE_2_EMERGENCY' | 'GRADE_1_EMERGENCY' | null;
  headlineAr: string;
  headlineEn: string;
  summaryAr: string;
  summaryEn: string;
  impactMetricAr?: string | null;
  impactMetricEn?: string | null;
  aiUrgencyWeightBoost: number;
  issuedDate: string;
  expiresAt?: string | null;
  status: RecommendationStatus;
  reviewerNotes?: string | null;
  linkedRadarAlertId?: string | null;
  submittedBy: string;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type SmartFilterScreenProfile =
  | 'HOME'
  | 'DIRECTORY'
  | 'PUBLISHER'
  | 'ADOPTER'
  | 'SUPPORTER'
  | 'CUSTOM';

export interface UnifiedSmartFilterCriteria {
  screenProfile: SmartFilterScreenProfile;
  searchQuery: string;
  accountRole: 'ALL' | RestrictionTargetRole;
  accountStatus: 'ALL' | 'ACTIVE' | 'PENDING' | 'DORMANT' | 'RESTRICTED' | 'SUSPENDED';
  continent: 'ALL' | ContinentCode;
  geopoliticalRegion: 'ALL' | GeopoliticalRegionCode;
  country: string;
  language: 'ALL' | Language;
  crisisNature: 'ALL' | CrisisNatureType;
  humanitarianCluster: 'ALL' | HumanitarianClusterType;
  category: 'ALL' | CategoryType;
  entityType: 'ALL' | PublisherEntityType;
  platform: 'ALL' | PlatformType;
  verificationTier: 'ALL' | VerificationTier;
  lifecycleStage: 'ALL' | LifecycleStage;
  hasActiveRestrictions: 'ALL' | 'YES' | 'NO';
  deskId: 'ALL' | string;
  sortBy: SortByType | 'NEWEST_ACCOUNT' | 'MOST_RESTRICTIONS' | 'NAME_ASC';
}

export interface SavedAdminFilterPreset {
  id: string;
  name: string;
  screenProfile: SmartFilterScreenProfile;
  criteria: UnifiedSmartFilterCriteria;
  isShared: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminManagedAccountRow {
  id: string;
  role: RestrictionTargetRole;
  name: string;
  email?: string;
  country?: string;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  language?: Language;
  platform?: PlatformType;
  category?: CategoryType;
  entityType?: PublisherEntityType;
  crisisNature?: CrisisNatureType;
  humanitarianCluster?: HumanitarianClusterType;
  verificationTier?: VerificationTier;
  lifecycleStage?: LifecycleStage;
  status: 'ACTIVE' | 'PENDING' | 'DORMANT' | 'RESTRICTED' | 'SUSPENDED';
  fairScore?: number;
  trustScore?: number;
  totalVisits?: number;
  activeRestrictionsCount: number;
  deskIds: string[];
  createdAt?: string;
  updatedAt?: string;
  sourceRef?: string;
}

export interface DeskCoverageMetric {
  deskId: string;
  deskNameAr: string;
  status?: DeskStatus;
  languages: Language[];
  regionsCount: number;
  countriesCount: number;
  activeSupervisorsCount: number;
  publishersInScopeCount: number;
  pendingVerificationCount: number;
  openReportsCount: number;
  pendingRecommendationsCount: number;
}
