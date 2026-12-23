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
  category: CategoryType | '';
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
  continent?: ContinentCode | '';
  geopoliticalRegion?: GeopoliticalRegionCode | '';
  crisisNature?: CrisisNatureType | '';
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

export function suggestLocationFromCountry(countryName: string, currentLoc: string): string {
  if (!countryName) return currentLoc;
  const cleanCountry = countryName.replace(/\s*\(.*?\)/, '').trim();
  if (!currentLoc || currentLoc.trim() === '') return `${cleanCountry} - `;
  if (currentLoc.includes(' - ')) {
    const suffix = currentLoc.split(' - ').slice(1).join(' - ').trim();
    return `${cleanCountry} - ${suffix}`;
  }
  return currentLoc;
}

export function calculateProfileCompleteness(clean: FormCleanData): number {
  let score = 40;
  if (clean.location) score += 15;
  if (clean.email) score += 15;
  if (clean.phone) score += 10;
  if (clean.description && clean.description.length > 15) score += 10;
  if (clean.evidenceLink && clean.evidenceLink.trim().length > 0) score += 10;
  return Math.min(100, score);
}

export function calculateDraftReadiness(formData: PublisherFormData): number {
  let score = 0;
  if (formData.name?.trim().length >= 3) score += 10;
  if (formData.countryName?.trim()) score += 10;
  if (formData.location?.trim().length >= 3) score += 15;
  if (formData.externalUrl?.trim().length >= 10) score += 15;
  const hasPrimaryCategory =
    formData.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? Boolean(formData.humanitarianPrimaryCategoryId)
      : Boolean(formData.primaryCategoryId);
  if (hasPrimaryCategory) score += 10;
  if (formData.email?.trim().includes('@')) score += 15;
  if (formData.phone?.trim().length > 6) score += 5;
  if (formData.description?.trim().length > 15) score += 10;
  if (Boolean(formData.evidenceLink && formData.evidenceLink.trim().length >= 10)) score += 10;
  return Math.min(100, score);
}

export function deriveVolunteerDomainFromTaxonomy(humanitarianPrimaryCatId?: string): VolunteerWorkDomain {
  switch (humanitarianPrimaryCatId) {
    case 'hum-cat-01': return 'EMERGENCY_RESCUE_MEDICAL';
    case 'hum-cat-02': return 'FOOD_COMMUNITY_KITCHENS';
    case 'hum-cat-03': return 'WATER_WELLS_INFRASTRUCTURE';
    case 'hum-cat-04':
    case 'hum-cat-05': return 'SHELTER_WARMTH_DISPLACED';
    case 'hum-cat-06':
    case 'hum-cat-07': return 'ORPHAN_EDUCATION_CHILDREN';
    case 'hum-cat-08': return 'PSYCHOSOCIAL_COMMUNITY_CARE';
    case 'hum-cat-09': return 'HOUSING_COMMUNITY_RIGHTS';
    default: return 'FOOD_COMMUNITY_KITCHENS';
  }
}

export function deriveIndividualDomainFromTaxonomy(primaryCategoryId?: string): IndividualContentDomain {
  switch (primaryCategoryId) {
    case 'cat-media-info': return 'INDEPENDENT_JOURNALISM_PODCAST';
    case 'cat-vlogs-lifestyle': return 'DAILY_VLOG_FIELD_DIARY';
    case 'cat-education-culture': return 'EDUCATION_CULTURE';
    case 'cat-entertainment-comedy': return 'ENTERTAINMENT_COMEDY';
    case 'cat-arts-creativity': return 'ARTS_MUSIC_DRAWING';
    case 'cat-tech-digital': return 'TECH_DIGITAL_INNOVATION';
    case 'cat-gaming-esports': return 'GAMING_INTERACTIVE';
    case 'cat-culinary-food': return 'COOKING_LIFESTYLE_SKILLS';
    case 'cat-sports-health': return 'SPORTS_FITNESS_HEALTH';
    default: return 'DAILY_VLOG_FIELD_DIARY';
  }
}

export function deriveCategoryFromCreatorTaxonomy(primaryCategoryId?: string): CategoryType {
  switch (primaryCategoryId) {
    case 'cat-media-info': return 'FIELD_REPORTING';
    case 'cat-education-culture': return 'YOUTH_AND_RESILIENCE';
    case 'cat-tech-digital': return 'INNOVATION_HUB';
    case 'cat-sports-health': return 'RELIEF_AND_MEDICAL';
    case 'cat-culinary-food': return 'SHELTER_AND_FOOD';
    default: return 'COMMUNITY_NEWS';
  }
}

export function deriveCategoryFromHumanitarianTaxonomy(humanitarianPrimaryCatId?: string): CategoryType {
  switch (humanitarianPrimaryCatId) {
    case 'hum-cat-01':
    case 'hum-cat-08': return 'RELIEF_AND_MEDICAL';
    case 'hum-cat-02':
    case 'hum-cat-03':
    case 'hum-cat-04': return 'SHELTER_AND_FOOD';
    case 'hum-cat-05': return 'CIVIL_DEFENSE_RESCUE';
    case 'hum-cat-06':
    case 'hum-cat-07': return 'YOUTH_AND_RESILIENCE';
    case 'hum-cat-13':
    case 'hum-cat-14': return 'ECO_INITIATIVE';
    case 'hum-cat-15': return 'INNOVATION_HUB';
    default: return 'HUMANITARIAN_AID';
  }
}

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

  const resolvedCategory: CategoryType =
    formData.category ||
    (formData.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? deriveCategoryFromHumanitarianTaxonomy(formData.humanitarianPrimaryCategoryId)
      : deriveCategoryFromCreatorTaxonomy(formData.primaryCategoryId));

  return {
    id: `pub-${now.getTime()}`,
    name: clean.name,
    avatar: '',
    location: clean.location,
    description: clean.description || pDict.defaultPendingDescription,
    category: resolvedCategory,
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
    isGazaPilot: false,
    subscribersCount: pendingSubscribersText,
    dataCompletenessScore: completeness,
    continent: formData.continent || undefined,
    geopoliticalRegion: formData.geopoliticalRegion || undefined,
    crisisNature: formData.crisisNature || undefined,
    countryName: formData.countryName?.trim() || undefined,
    entityType: formData.entityType || 'INDIVIDUAL_CREATOR',
    primaryCategoryId: formData.primaryCategoryId || undefined,
    primaryCategoryPath:
      formData.primaryCategoryPath && formData.primaryCategoryPath.length > 0
        ? formData.primaryCategoryPath
        : undefined,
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
  lang?: Language,
  isAr = true
): RegisterPublisherV1Payload {
  const pDict = getPublisherDictionary(lang, isAr);
  const entityType = formData.entityType || 'INDIVIDUAL_CREATOR';
  const isCollective = entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  const resolvedCategory: CategoryType =
    formData.category ||
    (isCollective
      ? deriveCategoryFromHumanitarianTaxonomy(formData.humanitarianPrimaryCategoryId)
      : deriveCategoryFromCreatorTaxonomy(formData.primaryCategoryId));

  return {
    name: clean.name,
    platform: formData.platform,
    externalUrl: clean.url,
    description:
      clean.description && clean.description.length >= 10
        ? clean.description
        : pDict.defaultPendingDescription,
    location: clean.location,
    countryName: formData.countryName?.trim() || undefined,
    continent: formData.continent || undefined,
    geopoliticalRegion: formData.geopoliticalRegion || undefined,
    crisisNature: formData.crisisNature || undefined,
    category: resolvedCategory,
    entityType,
    primaryCategoryId: formData.primaryCategoryId || undefined,
    primaryCategoryPath: formData.primaryCategoryPath?.length ? formData.primaryCategoryPath : undefined,
    secondaryCategoryIds: formData.secondaryCategoryIds?.length ? formData.secondaryCategoryIds : undefined,
    humanitarianPrimaryCategoryId: formData.humanitarianPrimaryCategoryId || undefined,
    humanitarianSecondaryCategoryIds: formData.humanitarianSecondaryCategoryIds?.length
      ? formData.humanitarianSecondaryCategoryIds
      : undefined,
    humanitarianInterventionIds: formData.humanitarianInterventionIds?.length
      ? formData.humanitarianInterventionIds
      : undefined,
    humanitarianBeneficiaryIds: formData.humanitarianBeneficiaryIds?.length
      ? formData.humanitarianBeneficiaryIds
      : undefined,
    humanitarianContextIds: formData.humanitarianContextIds?.length ? formData.humanitarianContextIds : undefined,
    humanitarianPhaseId: formData.humanitarianPhaseId || undefined,
    volunteerDomain: isCollective ? deriveVolunteerDomainFromTaxonomy(formData.humanitarianPrimaryCategoryId) : undefined,
    contentDomain: !isCollective ? deriveIndividualDomainFromTaxonomy(formData.primaryCategoryId) : undefined,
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
  lang?: Language,
  accountEmailVerified = false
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
    phoneVerified: false,
    emailVerified: Boolean(cleanEmail && cleanEmail.includes('@') && accountEmailVerified),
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
    registerPayload: toRegisterPublisherV1Payload(formData, clean, lang, isAr),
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
