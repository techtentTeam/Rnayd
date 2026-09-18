import {
  Publisher,
  PlatformType,
  CategoryType,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../types';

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
}

export interface FormCleanData {
  name: string;
  url: string;
  email: string;
  phone: string;
  location: string;
  description: string;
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
 * Computes the profile data completeness score (50% base + field contributions)
 */
export function calculateProfileCompleteness(clean: FormCleanData): number {
  let score = 50;
  if (clean.location) score += 15;
  if (clean.email) score += 15;
  if (clean.phone) score += 10;
  if (clean.description.length > 15) score += 10;
  return score;
}

/**
 * Builds a new Publisher entity from verified form submission
 * Sovereign factory for compliant publisher registration
 */
export function buildRegisteredPublisher(
  formData: PublisherFormData,
  clean: FormCleanData,
  isAr: boolean,
  pendingSubscribersText: string
): Publisher {
  const now = new Date();
  const completeness = calculateProfileCompleteness(clean);

  return {
    id: `pub-${now.getTime()}`,
    name: clean.name,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    location: clean.location,
    description:
      clean.description ||
      (isAr
        ? 'قناة إعلامية وتغطية ميدانية مسجلة بانتظار الاعتماد الميداني.'
        : 'Registered field media channel pending verification.'),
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
    contactPhone: clean.phone || '+970599000000',
    contactEmail: clean.email || 'publisher@gaza-relief.org',
    isGazaPilot: formData.continent === 'ASIA' && formData.geopoliticalRegion === 'MIDDLE_EAST_LEVANT',
    subscribersCount: pendingSubscribersText,
    dataCompletenessScore: completeness,
    continent: formData.continent || 'ASIA',
    geopoliticalRegion: formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT',
    crisisNature: formData.crisisNature || 'WAR_CONFLICT',
    countryName: formData.countryName || clean.location.split('-')[0].trim(),
    entityType: formData.entityType || 'INDIVIDUAL_CREATOR',
    primaryCategoryId: formData.primaryCategoryId || 'cat-media-info',
    primaryCategoryPath: formData.primaryCategoryPath || ['صانع الأخبار والمعلومات الميدانية'],
    secondaryCategoryIds: formData.secondaryCategoryIds || [],
    ownerIdentityId: formData.ownerIdentityId || clean.email || clean.phone || `owner-${now.getTime()}`,
  };
}
