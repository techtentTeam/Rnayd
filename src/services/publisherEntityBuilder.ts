import {
  Language,
  Publisher,
  PlatformType,
  CategoryType,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  FieldProofType,
} from '../types';
import type { RegisterPublisherV1Payload } from './publisherV1Api';
import { getPublisherDictionary } from '../lib/i18n/publisher';

/**
 * PUBLISHER FORM DATA INTERFACE
 * Standard contract for registration and updates across the publisher portal
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export interface PublisherFormData {
  name: string;
  location: string;
  description: string;
  platform: PlatformType;
  externalUrl: string;
  category: CategoryType;
  entityType?: 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  primaryCategoryId?: string;
  primaryCategoryPath?: string[];
  secondaryCategoryIds?: string[];
  // Humanitarian initiative profile multi-axis fields
  humanitarianPrimaryCategoryId?: string;
  humanitarianSecondaryCategoryIds?: string[];
  humanitarianInterventionIds?: string[];
  humanitarianBeneficiaryIds?: string[];
  humanitarianContextIds?: string[];
  humanitarianPhaseId?: string;
  phone: string;
  email: string;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  countryName?: string;
  ownerIdentityId?: string;
  accountPassword?: string;
  // Field Verification & Evidence Gateways (Protocol 12)
  fieldProofType?: FieldProofType;
  evidenceLink?: string;
  evidenceNotes?: string;
  digitalHarmonyAccepted?: boolean;
}

export interface FormCleanData {
  name: string;
  url: string;
  email: string;
  phone: string;
  location: string;
  description: string;
  evidenceLink?: string;
  fieldProofType?: FieldProofType;
  evidenceNotes?: string;
}

/**
 * Suggests localized location based on country selection
 */
export function suggestLocationFromCountry(countryName: string, currentLoc: string): string {
  if (!countryName) return currentLoc;
  const cleanCountry = countryName.replace(/\s*\(.*?\)/, '').trim();
  if (!currentLoc || currentLoc.trim() === '') {
    return `${cleanCountry} - `;
  }
  if (currentLoc.includes(' - ')) {
    const parts = currentLoc.split(' - ');
    const suffix = parts.slice(1).join(' - ').trim();
    return `${cleanCountry} - ${suffix}`;
  }
  return currentLoc;
}

/**
 * Computes the profile data completeness score (40% base + field contributions + evidence bonus)
 */
export function calculateProfileCompleteness(clean: FormCleanData): number {
  let score = 40;
  if (clean.location) score += 15;
  if (clean.email) score += 15;
  if (clean.phone) score += 10;
  if (clean.description && clean.description.length > 15) score += 10;
  if (clean.evidenceLink && clean.evidenceLink.trim().length > 0) score += 10;
  return Math.min(100, score);
}

/**
 * Maps humanitarian root category ID to VolunteerWorkDomain (SSOT Taxonomy Convergence)
 * [CMD-2026-0919-SSOT-TAXONOMY-CONVERGENCE-023]
 */
export function deriveVolunteerDomainFromTaxonomy(
  humanitarianPrimaryCatId?: string
): VolunteerWorkDomain {
  switch (humanitarianPrimaryCatId) {
    case 'hum-cat-01': // HEALTH_AND_CARE
      return 'EMERGENCY_RESCUE_MEDICAL';
    case 'hum-cat-02': // FOOD_NUTRITION_SECURITY
      return 'FOOD_COMMUNITY_KITCHENS';
    case 'hum-cat-03': // WASH_WATER_SANITATION
      return 'WATER_WELLS_INFRASTRUCTURE';
    case 'hum-cat-04': // SHELTER_SETTLEMENTS
    case 'hum-cat-05': // EMERGENCY_RESPONSE
      return 'SHELTER_WARMTH_DISPLACED';
    case 'hum-cat-06': // CHILD_PROTECTION_EDUCATION
    case 'hum-cat-07': // EDUCATION_EMERGENCIES
      return 'ORPHAN_EDUCATION_CHILDREN';
    case 'hum-cat-08': // PSYCHOSOCIAL_MENTAL_HEALTH
      return 'PSYCHOSOCIAL_COMMUNITY_CARE';
    case 'hum-cat-09': // PROTECTION_HUMAN_RIGHTS
      return 'HOUSING_COMMUNITY_RIGHTS';
    default:
      return 'FOOD_COMMUNITY_KITCHENS';
  }
}

/**
 * Maps creator primary category ID to IndividualContentDomain (SSOT Taxonomy Convergence)
 * [CMD-2026-0919-SSOT-TAXONOMY-CONVERGENCE-023]
 */
export function deriveIndividualDomainFromTaxonomy(
  primaryCategoryId?: string
): IndividualContentDomain {
  switch (primaryCategoryId) {
    case 'cat-media-info':
      return 'INDEPENDENT_JOURNALISM_PODCAST';
    case 'cat-vlogs-lifestyle':
      return 'DAILY_VLOG_FIELD_DIARY';
    case 'cat-education-culture':
      return 'EDUCATION_CULTURE';
    case 'cat-entertainment-comedy':
      return 'ENTERTAINMENT_COMEDY';
    case 'cat-arts-creativity':
      return 'ARTS_MUSIC_DRAWING';
    case 'cat-tech-digital':
      return 'TECH_DIGITAL_INNOVATION';
    case 'cat-gaming-esports':
      return 'GAMING_INTERACTIVE';
    case 'cat-culinary-food':
      return 'COOKING_LIFESTYLE_SKILLS';
    case 'cat-sports-health':
      return 'SPORTS_FITNESS_HEALTH';
    default:
      return 'DAILY_VLOG_FIELD_DIARY';
  }
}

/**
 * Builds a new Publisher entity from verified form submission
 * Sovereign factory for compliant publisher registration
 */
export function buildRegisteredPublisher(
  formData: PublisherFormData,
  clean: FormCleanData,
  isAr: boolean,
  pendingSubscribersText: string,
  lang?: Language
): Publisher {
  const now = new Date();
  const completeness = calculateProfileCompleteness(clean);
  const pDict = getPublisherDictionary(lang, isAr);

  return {
    id: `pub-${now.getTime()}`,
    name: clean.name,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    location: clean.location,
    description: clean.description || pDict.defaultPendingDescription,
    category: formData.category,
    platform: formData.platform,
    externalUrl: clean.url,
    verificationLevel: 'BASIC',
    status: 'PENDING',
    lifecycleStage: 'VERIFICATION_PENDING',
    totalVisitsFromPlatform: 0,
    lastImpressionTime: now.toISOString(),
    reportsCount: 0,
    joinedDate: now.toISOString().split('T')[0],
    contactPhone: clean.phone || '',
    contactEmail: clean.email || '',
    isGazaPilot: formData.continent === 'ASIA' && formData.geopoliticalRegion === 'MIDDLE_EAST_LEVANT',
    subscribersCount: pendingSubscribersText,
    dataCompletenessScore: completeness,
    continent: formData.continent || 'ASIA',
    geopoliticalRegion: formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT',
    crisisNature: formData.crisisNature || 'WAR_CONFLICT',
    countryName: formData.countryName || clean.location.split('-')[0].trim(),
    entityType: formData.entityType || 'INDIVIDUAL_CREATOR',
    primaryCategoryId: formData.primaryCategoryId || 'cat-media-info',
    primaryCategoryPath: formData.primaryCategoryPath || [pDict.entityCreatorShort],
    secondaryCategoryIds: formData.secondaryCategoryIds || [],
    // Ingestion of humanitarian multi-axis taxonomy fields for collective volunteer initiatives
    humanitarianPrimaryCategoryId: formData.humanitarianPrimaryCategoryId,
    humanitarianSecondaryCategoryIds: formData.humanitarianSecondaryCategoryIds || [],
    humanitarianInterventionIds: formData.humanitarianInterventionIds || [],
    humanitarianBeneficiaryIds: formData.humanitarianBeneficiaryIds || [],
    humanitarianContextIds: formData.humanitarianContextIds || [],
    humanitarianPhaseId: formData.humanitarianPhaseId,
    // SSOT Taxonomy Convergence (Protocol 18): automatically bridge domains to eliminate redundancy
    volunteerDomain:
      formData.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
        ? deriveVolunteerDomainFromTaxonomy(formData.humanitarianPrimaryCategoryId)
        : undefined,
    contentDomain:
      formData.entityType !== 'COLLECTIVE_VOLUNTEER_INITIATIVE'
        ? deriveIndividualDomainFromTaxonomy(formData.primaryCategoryId)
        : undefined,
    ownerIdentityId: formData.ownerIdentityId || clean.email || clean.phone || `owner-${now.getTime()}`,
    evidenceLinks: clean.evidenceLink ? [clean.evidenceLink] : undefined,
    fieldProofType: clean.fieldProofType || formData.fieldProofType,
    evidenceNotes: clean.evidenceNotes || formData.evidenceNotes,
    digitalHarmonyAccepted: formData.digitalHarmonyAccepted === true,
    harmonyAgreementSignedAt: formData.digitalHarmonyAccepted === true ? now.toISOString() : undefined,
  };
}

export function toRegisterPublisherV1Payload(
  formData: PublisherFormData,
  clean: FormCleanData,
  lang?: Language
): RegisterPublisherV1Payload {
  const pDict = getPublisherDictionary(lang, true);
  return {
    name: clean.name,
    platform: formData.platform,
    externalUrl: clean.url,
    description:
      clean.description && clean.description.length >= 10
        ? clean.description
        : pDict.defaultPendingDescription,
    location: clean.location,
    countryName: formData.countryName,
    continent: formData.continent || 'ASIA',
    geopoliticalRegion: formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT',
    crisisNature: formData.crisisNature || 'WAR_CONFLICT',
    category: formData.category,
    entityType: formData.entityType || 'INDIVIDUAL_CREATOR',
    fieldProofType: clean.fieldProofType || formData.fieldProofType || 'GEO_VIDEO',
    contactEmail: clean.email || undefined,
    contactPhone: clean.phone || undefined,
    evidenceLinks: clean.evidenceLink ? [clean.evidenceLink] : [],
    evidenceNotes: clean.evidenceNotes || formData.evidenceNotes || undefined,
    digitalHarmonyAccepted: true,
  };
}

export interface PendingPublisherSubmission {
  newPub: Publisher;
  queueItem: import('../types').VerificationQueueItem;
  registerPayload: RegisterPublisherV1Payload;
  nomination: {
    supporterId: string;
    supporterName: string;
    nomineeName: string;
    targetUrl: string;
    notes: string;
  };
}

export function buildPublisherSubmissionBundle(
  formData: PublisherFormData,
  clean: FormCleanData,
  isAr: boolean,
  pendingSubscribersText: string,
  calculateTrust: (pub: Publisher) => number,
  calculateScore: (pub: Publisher) => number,
  lang?: Language
): PendingPublisherSubmission {
  const tempPub = buildRegisteredPublisher(formData, clean, isAr, pendingSubscribersText, lang);
  const newPub: Publisher = {
    ...tempPub,
    trustScore: calculateTrust(tempPub),
    fairScore: calculateScore(tempPub),
  };
  const cleanEmail = clean.email.trim().toLowerCase();
  const queueItem: import('../types').VerificationQueueItem = {
    id: `vq-${newPub.id}`,
    publisherId: newPub.id,
    publisherName: newPub.name,
    phoneVerified: Boolean(clean.phone && clean.phone.trim().length > 6),
    emailVerified: Boolean(cleanEmail && cleanEmail.includes('@')),
    channelUrlValid: Boolean(clean.url && clean.url.startsWith('https://')),
    dataCompletenessScore: newPub.dataCompletenessScore || 75,
    reviewStatus: 'PENDING',
    submittedAt: new Date().toISOString(),
    evidenceLinks: clean.evidenceLink ? [clean.evidenceLink] : undefined,
    fieldProofType: clean.fieldProofType || formData.fieldProofType,
    evidenceNotes: clean.evidenceNotes || formData.evidenceNotes,
  };
  return {
    newPub,
    queueItem,
    registerPayload: toRegisterPublisherV1Payload(formData, clean, lang),
    nomination: {
      supporterId: cleanEmail || clean.phone || `PUB-${Date.now()}`,
      supporterName: clean.name,
      nomineeName: clean.name,
      targetUrl: clean.url,
      notes: `New field channel submission - Location: ${clean.location} | Platform: ${formData.platform}`,
    },
  };
}

export function buildEmailVerifiedPlaceholderPublisher(
  profile: { id: string; name: string; email: string; mainRegion?: string; metadata?: Record<string, unknown> },
  isAr: boolean,
  pendingSubscribersText: string,
  lang?: Language
): Publisher {
  const pDict = getPublisherDictionary(lang, isAr);
  return {
    id: profile.id,
    name: profile.name,
    avatar: '',
    location: profile.mainRegion || pDict.defaultLocationCity,
    description: pDict.defaultVerifiedDescription,
    category: 'FIELD_REPORTING',
    platform: (profile.metadata?.platform as PlatformType) || 'YouTube',
    externalUrl:
      typeof profile.metadata?.externalUrl === 'string'
        ? profile.metadata.externalUrl
        : 'https://youtube.com',
    verificationLevel: 'BASIC',
    status: 'PENDING',
    lifecycleStage: 'VERIFICATION_PENDING',
    totalVisitsFromPlatform: 0,
    lastImpressionTime: new Date().toISOString(),
    reportsCount: 0,
    joinedDate: new Date().toISOString().split('T')[0],
    contactPhone: '',
    contactEmail: profile.email,
    isGazaPilot: false,
    subscribersCount: pendingSubscribersText,
    ownerIdentityId: profile.id,
  } as Publisher;
}
