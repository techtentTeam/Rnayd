/**
 * Noor Al-Amani Platform - UN & International Humanitarian Intelligence Matrix Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: UN Radar, Emergency Alerts, Clusters, and Country Profiles
 */

import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from './taxonomy.types';

export type UNAgencyCode =
  | 'UN_OCHA'
  | 'WHO'
  | 'FAO_IPC'
  | 'UNHCR'
  | 'UNICEF'
  | 'WFP'
  | 'CIVIL_SOCIETY';

export type HumanitarianClusterType =
  | 'FOOD_SECURITY_NUTRITION'
  | 'HEALTH_EPIDEMIC'
  | 'WASH_WATER_SANITATION'
  | 'SHELTER_NFI'
  | 'CHILD_PROTECTION_EDUCATION'
  | 'EARLY_RECOVERY_LIVELIHOODS';

export interface UNAgencyAlert {
  id: string;
  agency: UNAgencyCode;
  agencyNameAr: string;
  agencyNameEn: string;
  agencyIcon: string;
  urgencyLevel: 'CRITICAL_MAX' | 'HIGH_EMERGENCY' | 'ALERT' | 'MONITORING';
  headlineAr: string;
  headlineEn: string;
  countryName: string;
  continent: ContinentCode;
  geopoliticalRegion: GeopoliticalRegionCode;
  crisisNature: CrisisNatureType;
  humanitarianCluster?: HumanitarianClusterType;
  impactMetricAr?: string;
  impactMetricEn?: string;
  ipcPhase?: 'PHASE_5_CATASTROPHE' | 'PHASE_4_EMERGENCY' | 'PHASE_3_CRISIS';
  whoGrade?: 'GRADE_3_EMERGENCY' | 'GRADE_2_EMERGENCY' | 'GRADE_1_EMERGENCY';
  unResolutionOrReportRef: string;
  officialReportUrl?: string;
  issuedDate: string;
  summaryAr: string;
  summaryEn: string;
  aiUrgencyWeightBoost: number;
  sourceOrigin?: 'UN_LIVE_FEED' | 'VERIFIED_SNAPSHOT' | 'CURATED_INTERNATIONAL_RECOMMENDATION';
  recommendationId?: string;
}

export interface UNCountryEmergencyProfile {
  countryName: string;
  continent: ContinentCode;
  geopoliticalRegion: GeopoliticalRegionCode;
  crisisNature: CrisisNatureType;
  unEmergencyScore: number;
  primaryAgency: UNAgencyCode;
  famineAlertLevel?: string;
  healthEmergencyStatus?: string;
  displacementCountEstimate?: string;
  civilSocietyActiveCount?: number;
  latestBriefSummaryAr: string;
  latestBriefSummaryEn: string;
  unReportSource: string;
  officialReportUrl?: string;
}
