/**
 * Sovereign Types for Humanitarian & Volunteer Digital Content Initiatives
 * Noor Al-Amani Platform - Humanitarian Taxonomy Module
 * Standardized in alignment with WHO Health Emergencies, UN Cluster System & Sendai Framework
 */

export interface HumanitarianCategory {
  id: string;
  code: string; // e.g. 'CAT_HEALTH_CARE', 'CAT_FOOD_SECURITY'
  order: number;
  nameArabic: string;
  nameEnglish: string;
  shortDescription: string;
  standardReference: string; // WHO / UN / Cluster Reference
  iconName: string;
  accentColor: string;
  keywords: string[];
  subDomains: string[];
  isActive: boolean;
}

export interface HumanitarianInterventionType {
  id: string;
  code: string;
  nameArabic: string;
  nameEnglish: string;
  categoryIds: string[]; // Associated parent categories
  description: string;
  keywords: string[];
  iconName?: string;
}

export interface TargetBeneficiaryGroup {
  id: string;
  code: string;
  nameArabic: string;
  nameEnglish: string;
  vulnerabilityFactor: string; // e.g. Age, Displacement, Disability, Socioeconomic
  keywords: string[];
}

export interface CrisisContext {
  id: string;
  code: string;
  nameArabic: string;
  nameEnglish: string;
  nature: 'WAR_CONFLICT' | 'NATURAL_DISASTER' | 'HEALTH_EMERGENCY' | 'ECONOMIC_SOCIAL' | 'CLIMATE_ENVIRONMENT';
  keywords: string[];
}

export interface OperationalPhase {
  id: string;
  code: 'PREPAREDNESS' | 'RESPONSE' | 'STABILIZATION' | 'RECOVERY' | 'RECONSTRUCTION' | 'RESILIENCE';
  nameArabic: string;
  nameEnglish: string;
  description: string;
  standardCycleStep: number;
}

export interface DigitalDocumentationChannel {
  id: string;
  platform: string;
  nameArabic: string;
  iconName: string;
}

export interface ContentGoal {
  id: string;
  code: string;
  nameArabic: string;
  description: string;
}

export interface FundingModel {
  id: string;
  code: string;
  nameArabic: string;
  description: string;
}

export interface OrganizationalNature {
  id: string;
  code: string;
  nameArabic: string;
  description: string;
}

/**
 * The Complete Structured Record for a Humanitarian Digital Content Initiative
 */
export interface HumanitarianInitiativeProfile {
  id: string;
  initiativeTitle: string;
  summaryDescription: string;
  
  // Dimensional Axis 1: Humanitarian Issue
  primaryCategoryId: string;
  primaryCategoryNameArabic: string;
  secondaryCategoryIds: string[];
  
  // Dimensional Axis 2: Type of Intervention
  interventionTypeIds: string[];
  
  // Dimensional Axis 3: Target Beneficiaries
  beneficiaryGroupIds: string[];
  
  // Dimensional Axis 4: Crisis Context
  crisisContextIds: string[];
  
  // Dimensional Axis 5: Operational Phase
  operationalPhaseId: string;
  
  // Dimensional Axis 6: Organizational Nature
  orgNatureId: string;
  
  // Digital Layer (Independent from humanitarian core)
  digitalChannels: {
    platform: string;
    handleOrUrl: string;
    primaryRole?: string;
  }[];
  contentGoalIds: string[];
  fundingModelIds: string[];
  
  // Metadata & Audit
  verifiedStatus?: 'PENDING' | 'VERIFIED' | 'NEEDS_REVIEW';
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Intelligent Natural Language Classification Output
 */
export interface HumanitarianClassificationSuggestion {
  confidenceScore: number; // 0 - 100
  matchedTokens: string[];
  rawStatement: string;
  
  // Inferred dimensions
  suggestedPrimaryCategory: HumanitarianCategory;
  suggestedSecondaryCategories: HumanitarianCategory[];
  suggestedInterventions: HumanitarianInterventionType[];
  suggestedBeneficiaries: TargetBeneficiaryGroup[];
  suggestedContexts: CrisisContext[];
  suggestedPhase?: OperationalPhase;
  suggestedChannels: string[];
  suggestedContentGoals: ContentGoal[];
  suggestedFundingModels: FundingModel[];
  suggestedOrgNature?: OrganizationalNature;
  
  explanationArabic: string;
}
