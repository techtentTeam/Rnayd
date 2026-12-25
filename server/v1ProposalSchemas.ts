import { z } from 'zod';
import type {
  CategoryType,
  ContinentCode,
  CrisisNatureType,
  FieldProofType,
  GeopoliticalRegionCode,
  IndividualContentDomain,
  PlatformType,
  Publisher,
  PublisherEntityType,
  SafeChannelField,
  SensitiveChannelField,
  UserRole,
  VolunteerWorkDomain,
} from '../shared/types.ts';

import { GEOPOLITICAL_REGION_DIRECTORY } from '../shared/adminFilterEngine.ts';
import { SAFE_CHANNEL_FIELDS, SENSITIVE_CHANNEL_FIELDS, sanitizeChannelText } from '../shared/channelFieldConstants.ts';

export const SAFE_CHANNEL_FIELD_SET = SAFE_CHANNEL_FIELDS;
export const SENSITIVE_CHANNEL_FIELD_SET = SENSITIVE_CHANNEL_FIELDS;
export { sanitizeChannelText };

const PHONE_ALLOWED_RE = /^[+\d\s\-()]{7,40}$/;
export function isValidContactPhone(raw: string): boolean {
  const digits = raw.replace(/\D/g, '');
  return PHONE_ALLOWED_RE.test(raw) && digits.length >= 7 && digits.length <= 20;
}
export function isGeoHierarchyConsistent(continent?: string, region?: string): boolean {
  if (!continent || !region) return true;
  const meta = GEOPOLITICAL_REGION_DIRECTORY.find((item) => item.code === region);
  return !meta || meta.continent === continent;
}

export const PLATFORM_ENUM_VALUES = [
  'YouTube', 'TikTok', 'Facebook', 'Instagram', 'Telegram', 'X', 'WhatsApp',
  'Rumble', 'Vimeo', 'Twitch', 'Kick', 'Substack', 'Website',
  'Bilibili', 'WeChat', 'Kuaishou', 'LINEVOOM', 'Aparat', 'ShareChat', 'Niconico',
  'Dailymotion', 'PeerTube', 'Odysee',
  'VKVideo', 'Rutube', 'OKru', 'Dzen',
  'Ayoba', 'Boomplay',
  'Kwai', 'Globoplay',
] as const satisfies readonly PlatformType[];

export const CONTINENT_ENUM_VALUES = [
  'ASIA', 'AFRICA', 'EUROPE', 'NORTH_AMERICA', 'SOUTH_AMERICA', 'OCEANIA',
] as const satisfies readonly ContinentCode[];

export const REGION_ENUM_VALUES = [
  'MIDDLE_EAST_LEVANT', 'ARABIAN_PENINSULA', 'SOUTH_ASIA', 'SOUTHEAST_ASIA',
  'CENTRAL_ASIA', 'EAST_ASIA', 'HORN_OF_AFRICA', 'NORTH_AFRICA_NILE',
  'CENTRAL_AFRICA', 'WEST_AFRICA_SAHEL', 'EAST_SOUTHERN_AFRICA',
  'EASTERN_EUROPE_BALKANS', 'SOUTHERN_EUROPE_MED', 'WESTERN_NORTHERN_EUROPE',
  'CARIBBEAN', 'CENTRAL_AMERICA', 'NORTHERN_AMERICA', 'ANDEAN_REGION', 'SOUTHERN_CONE_BRAZIL',
] as const satisfies readonly GeopoliticalRegionCode[];

export const CRISIS_ENUM_VALUES = [
  'WAR_CONFLICT', 'SIEGE_MANUFACTURED_FAMINE', 'STATE_EXPROPRIATION_DISPLACEMENT',
  'REFUGEE_DISPLACEMENT', 'ECONOMIC_COLLAPSE', 'NATURAL_DISASTER',
  'CLIMATE_DROUGHT', 'HEALTH_EMERGENCY', 'FAMINE_FOOD_CRISIS',
] as const satisfies readonly CrisisNatureType[];

export const CATEGORY_ENUM_VALUES = [
  'FIELD_REPORTING', 'RELIEF_AND_MEDICAL', 'SHELTER_AND_FOOD', 'CIVIL_DEFENSE_RESCUE',
  'YOUTH_AND_RESILIENCE', 'COMMUNITY_NEWS', 'CRISIS_ZONE', 'HUMANITARIAN_AID',
  'ECO_INITIATIVE', 'INNOVATION_HUB',
] as const satisfies readonly CategoryType[];

export const ENTITY_TYPE_VALUES = [
  'INDIVIDUAL_CREATOR', 'COLLECTIVE_VOLUNTEER_INITIATIVE',
] as const satisfies readonly PublisherEntityType[];

export const FIELD_PROOF_VALUES = [
  'GEO_VIDEO', 'COORDINATOR_ENDORSEMENT', 'RELIEF_LICENSE', 'SOCIAL_PRESENCE',
] as const satisfies readonly FieldProofType[];

export const VOLUNTEER_DOMAIN_VALUES = [
  'FOOD_COMMUNITY_KITCHENS', 'WATER_WELLS_INFRASTRUCTURE', 'EMERGENCY_RESCUE_MEDICAL',
  'ORPHAN_EDUCATION_CHILDREN', 'SHELTER_WARMTH_DISPLACED', 'HOUSING_COMMUNITY_RIGHTS',
  'PSYCHOSOCIAL_COMMUNITY_CARE', 'GENERAL_HUMANITARIAN_AID',
] as const satisfies readonly VolunteerWorkDomain[];

export const CONTENT_DOMAIN_VALUES = [
  'DAILY_VLOG_FIELD_DIARY', 'ENTERTAINMENT_COMEDY', 'EDUCATION_CULTURE', 'GAMING_INTERACTIVE',
  'ARTS_MUSIC_DRAWING', 'TECH_DIGITAL_INNOVATION', 'COOKING_LIFESTYLE_SKILLS',
  'SPORTS_FITNESS_HEALTH', 'INDEPENDENT_JOURNALISM_PODCAST',
] as const satisfies readonly IndividualContentDomain[];

export const safePatchSchema = z
  .object({
    description: z
      .string()
      .transform((v) => sanitizeChannelText(v, 1000))
      .pipe(z.string().min(10, 'Description must be at least 10 characters.'))
      .optional(),
    location: z
      .string()
      .transform((v) => sanitizeChannelText(v, 120))
      .pipe(z.string().min(2, 'Location must be at least 2 characters.'))
      .optional(),
    countryName: z.string().transform((v) => sanitizeChannelText(v, 100)).optional(),
    continent: z.enum(CONTINENT_ENUM_VALUES).optional(),
    geopoliticalRegion: z.enum(REGION_ENUM_VALUES).optional(),
    crisisNature: z.enum(CRISIS_ENUM_VALUES).optional(),
    evidenceNotes: z.string().transform((v) => sanitizeChannelText(v, 500)).optional(),
    monetizationNeedsNote: z.string().transform((v) => sanitizeChannelText(v, 300)).optional(),
  })
  .strict()
  .superRefine((val, ctx) => {
    if (!isGeoHierarchyConsistent(val.continent, val.geopoliticalRegion)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['geopoliticalRegion'], message: 'INVALID_GEO_HIERARCHY' });
    }
  });

export const proposalSubmissionSchema = z.object({
  baselinePublisher: z.record(z.string(), z.unknown()).optional(),
  safePatch: safePatchSchema.optional(),
  changedFields: z.array(z.enum(SENSITIVE_CHANNEL_FIELD_SET)).optional().default([]),
  currentSnapshot: z.record(z.string(), z.unknown()).optional().default({}),
  proposedChanges: z.record(z.string(), z.unknown()).optional().default({}),
  justification: z.string().max(500).optional().default(''),
  expectedVersion: z.union([z.number(), z.string()]).optional(),
});

export const proposalDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  reviewerNotes: z.string().max(600).optional().default(''),
  expectedVersion: z.union([z.number(), z.string()]).optional(),
});

export const governanceStatusUpdateSchema = z.object({
  status: z.enum(['PENDING', 'VERIFIED', 'SUSPENDED', 'DORMANT_CHANNEL']),
  verificationLevel: z.enum(['BASIC', 'GOLD', 'PLATINUM']).optional(),
  lifecycleStage: z
    .enum([
      'REGISTRATION',
      'VERIFICATION_PENDING',
      'ACTIVE_SUPPORT',
      'GROWTH',
      'DALAL_TRANSITION',
      'STABILIZATION',
      'RAEDA_SUCCESS',
      'GRADUATED',
    ])
    .optional(),
  trustScore: z.number().min(0).max(100).optional(),
  rubricScores: z
    .object({
      identityAuthenticity: z.number().min(0).max(25),
      fieldPresenceProof: z.number().min(0).max(25),
      channelIntegrity: z.number().min(0).max(25),
      humanitarianAlignment: z.number().min(0).max(25),
    })
    .optional(),
  dormantReason: z.string().max(300).nullable().optional(),
  lastPublishDate: z.string().max(64).optional(),
});

export const registerPublisherSchema = z
  .object({
    name: z.string().transform((v) => sanitizeChannelText(v, 120)).pipe(z.string().min(2).max(120)),
    platform: z.enum(PLATFORM_ENUM_VALUES),
    externalUrl: z.string().trim().min(8).max(300),
    description: z.string().transform((v) => sanitizeChannelText(v, 1000)).pipe(z.string().min(10).max(1000)),
    location: z.string().transform((v) => sanitizeChannelText(v, 120)).pipe(z.string().min(2).max(120)),
    countryName: z.string().transform((v) => sanitizeChannelText(v, 100)).optional(),
    continent: z.enum(CONTINENT_ENUM_VALUES).optional(),
    geopoliticalRegion: z.enum(REGION_ENUM_VALUES).optional(),
    crisisNature: z.enum(CRISIS_ENUM_VALUES).optional(),
    category: z.enum(CATEGORY_ENUM_VALUES).optional().default('HUMANITARIAN_AID'),
    entityType: z.enum(ENTITY_TYPE_VALUES).optional().default('INDIVIDUAL_CREATOR'),
    primaryCategoryId: z.string().trim().max(80).optional(),
    primaryCategoryPath: z.array(z.string().transform((v) => sanitizeChannelText(v, 100))).max(6).optional(),
    secondaryCategoryIds: z.array(z.string().trim().max(80)).max(5).optional(),
    humanitarianPrimaryCategoryId: z.string().trim().max(80).optional(),
    humanitarianSecondaryCategoryIds: z.array(z.string().trim().max(80)).max(5).optional(),
    humanitarianInterventionIds: z.array(z.string().trim().max(80)).max(20).optional(),
    humanitarianBeneficiaryIds: z.array(z.string().trim().max(80)).max(20).optional(),
    humanitarianContextIds: z.array(z.string().trim().max(80)).max(20).optional(),
    humanitarianPhaseId: z.string().trim().max(80).optional(),
    volunteerDomain: z.enum(VOLUNTEER_DOMAIN_VALUES).optional(),
    contentDomain: z.enum(CONTENT_DOMAIN_VALUES).optional(),
    fieldProofType: z.enum(FIELD_PROOF_VALUES).optional().default('GEO_VIDEO'),
    contactEmail: z.string().trim().max(160).optional().default(''),
    contactPhone: z.string().transform((v) => sanitizeChannelText(v, 40)).optional().default(''),
    evidenceLinks: z.array(z.string().trim().max(300)).max(5).optional().default([]),
    evidenceNotes: z.string().transform((v) => sanitizeChannelText(v, 500)).optional(),
    monetizationNeedsNote: z.string().transform((v) => sanitizeChannelText(v, 300)).optional(),
    digitalHarmonyAccepted: z.literal(true),
  })
  .superRefine((val, ctx) => {
    if (!val.contactEmail && !val.contactPhone) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['contactEmail'], message: 'At least one contact method (email or phone) is required.' });
    }
    if (val.contactEmail && !z.string().email().safeParse(val.contactEmail).success) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['contactEmail'], message: 'Invalid contactEmail format.' });
    }
    if (val.contactPhone && !isValidContactPhone(val.contactPhone)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['contactPhone'], message: 'INVALID_CONTACT_PHONE' });
    }
    if (!isGeoHierarchyConsistent(val.continent, val.geopoliticalRegion)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['geopoliticalRegion'], message: 'INVALID_GEO_HIERARCHY' });
    }
  });

export type RegisterPublisherInput = z.infer<typeof registerPublisherSchema>;

export function pickAllowedSafeFields(raw: unknown): Partial<Publisher> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const out: Partial<Publisher> = {};
  if (typeof src.description === 'string') out.description = sanitizeChannelText(src.description, 1000);
  if (typeof src.location === 'string') out.location = sanitizeChannelText(src.location, 120);
  if (typeof src.countryName === 'string') out.countryName = sanitizeChannelText(src.countryName, 100);
  if (typeof src.continent === 'string' && CONTINENT_ENUM_VALUES.includes(src.continent as ContinentCode)) {
    out.continent = src.continent as ContinentCode;
  }
  if (
    typeof src.geopoliticalRegion === 'string' &&
    REGION_ENUM_VALUES.includes(src.geopoliticalRegion as GeopoliticalRegionCode)
  ) {
    out.geopoliticalRegion = src.geopoliticalRegion as GeopoliticalRegionCode;
  }
  if (typeof src.crisisNature === 'string' && CRISIS_ENUM_VALUES.includes(src.crisisNature as CrisisNatureType)) {
    out.crisisNature = src.crisisNature as CrisisNatureType;
  }
  if (typeof src.evidenceNotes === 'string') out.evidenceNotes = sanitizeChannelText(src.evidenceNotes, 500);
  if (typeof src.monetizationNeedsNote === 'string') {
    out.monetizationNeedsNote = sanitizeChannelText(src.monetizationNeedsNote, 300);
  }
  return out;
}

export function pickAllowedSensitiveFields(
  raw: unknown,
  allowedSubset?: readonly SensitiveChannelField[]
): Partial<Pick<Publisher, SensitiveChannelField>> {
  if (!raw || typeof raw !== 'object') return {};
  const src = raw as Record<string, unknown>;
  const subset = allowedSubset ? new Set<SensitiveChannelField>(allowedSubset) : null;
  const allow = (f: SensitiveChannelField) => !subset || subset.has(f);
  const out: Partial<Pick<Publisher, SensitiveChannelField>> = {};

  if (allow('name') && typeof src.name === 'string') {
    const clean = sanitizeChannelText(src.name, 120);
    if (clean.length >= 2) out.name = clean;
  }
  if (allow('platform') && typeof src.platform === 'string' && PLATFORM_ENUM_VALUES.includes(src.platform as PlatformType)) {
    out.platform = src.platform as PlatformType;
  }
  if (allow('externalUrl') && typeof src.externalUrl === 'string') {
    out.externalUrl = src.externalUrl.trim().slice(0, 300);
  }
  if (allow('contactEmail') && typeof src.contactEmail === 'string') {
    out.contactEmail = sanitizeChannelText(src.contactEmail, 160);
  }
  if (allow('contactPhone') && typeof src.contactPhone === 'string') {
    out.contactPhone = sanitizeChannelText(src.contactPhone, 40);
  }
  if (allow('entityType') && typeof src.entityType === 'string' && ENTITY_TYPE_VALUES.includes(src.entityType as PublisherEntityType)) {
    out.entityType = src.entityType as PublisherEntityType;
  }
  if (allow('fieldProofType') && typeof src.fieldProofType === 'string' && FIELD_PROOF_VALUES.includes(src.fieldProofType as FieldProofType)) {
    out.fieldProofType = src.fieldProofType as FieldProofType;
  }
  if (allow('evidenceLinks') && Array.isArray(src.evidenceLinks)) {
    out.evidenceLinks = src.evidenceLinks
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, 5)
      .map((item) => item.trim().slice(0, 300));
  }
  return out;
}

export function extractSessionOwnerIds(session: { role: UserRole; sub: string; recipientId?: string }): string[] {
  const candidates = [session.sub, session.recipientId].filter(
    (v): v is string => typeof v === 'string' && v.trim().length > 0 && v !== 'PUBLISHER_PORTAL'
  );
  return Array.from(new Set(candidates));
}

export function verifyPublisherOwnership(
  session: { role: UserRole; sub: string; recipientId?: string },
  publisherId: string,
  existingPublisher: Publisher | null,
  options?: { readOnly?: boolean }
): { ok: true; ownerId: string } | { ok: false } {
  if (session.role === 'ADMIN' || (options?.readOnly && session.role === 'AUDITOR')) {
    return { ok: true, ownerId: existingPublisher?.ownerIdentityId || publisherId };
  }
  const ownerIds = extractSessionOwnerIds(session);
  if (ownerIds.length === 0) return { ok: false };

  if (existingPublisher) {
    if (existingPublisher.ownerIdentityId) {
      return ownerIds.includes(existingPublisher.ownerIdentityId)
        ? { ok: true, ownerId: existingPublisher.ownerIdentityId }
        : { ok: false };
    }
    return ownerIds.includes(existingPublisher.id)
      ? { ok: true, ownerId: ownerIds[0] }
      : { ok: false };
  }

  return ownerIds.includes(publisherId) ? { ok: true, ownerId: ownerIds[0] } : { ok: false };
}

export function createRegisteredPublisherRecord(params: {
  id: string;
  ownerId: string;
  safeUrl: string;
  cleanEvidenceLinks: string[];
  payload: RegisterPublisherInput;
  now: string;
}): Publisher {
  const { id, ownerId, safeUrl, cleanEvidenceLinks, payload, now } = params;
  return {
    id,
    name: payload.name,
    avatar: '',
    platform: payload.platform,
    externalUrl: safeUrl,
    description: payload.description,
    location: payload.location,
    countryName: payload.countryName || undefined,
    continent: payload.continent,
    geopoliticalRegion: payload.geopoliticalRegion,
    crisisNature: payload.crisisNature,
    entityType: payload.entityType,
    ...(payload.primaryCategoryId ? { primaryCategoryId: payload.primaryCategoryId } : {}),
    ...(payload.primaryCategoryPath?.length ? { primaryCategoryPath: payload.primaryCategoryPath } : {}),
    ...(payload.secondaryCategoryIds?.length ? { secondaryCategoryIds: payload.secondaryCategoryIds } : {}),
    ...(payload.humanitarianPrimaryCategoryId ? { humanitarianPrimaryCategoryId: payload.humanitarianPrimaryCategoryId } : {}),
    ...(payload.humanitarianSecondaryCategoryIds?.length ? { humanitarianSecondaryCategoryIds: payload.humanitarianSecondaryCategoryIds } : {}),
    ...(payload.humanitarianInterventionIds?.length ? { humanitarianInterventionIds: payload.humanitarianInterventionIds } : {}),
    ...(payload.humanitarianBeneficiaryIds?.length ? { humanitarianBeneficiaryIds: payload.humanitarianBeneficiaryIds } : {}),
    ...(payload.humanitarianContextIds?.length ? { humanitarianContextIds: payload.humanitarianContextIds } : {}),
    ...(payload.humanitarianPhaseId ? { humanitarianPhaseId: payload.humanitarianPhaseId } : {}),
    ...(payload.volunteerDomain ? { volunteerDomain: payload.volunteerDomain } : {}),
    ...(payload.contentDomain ? { contentDomain: payload.contentDomain } : {}),
    fieldProofType: payload.fieldProofType,
    contactEmail: payload.contactEmail || '',
    contactPhone: payload.contactPhone || '',
    evidenceLinks: cleanEvidenceLinks,
    evidenceNotes: payload.evidenceNotes || undefined,
    monetizationNeedsNote: payload.monetizationNeedsNote || undefined,
    status: 'PENDING',
    verificationLevel: 'BASIC',
    lifecycleStage: 'VERIFICATION_PENDING',
    category: payload.category,
    totalVisitsFromPlatform: 0,
    lastImpressionTime: now,
    reportsCount: 0,
    trustScore: 70,
    joinedDate: now,
    isGazaPilot: false,
    ownerIdentityId: ownerId,
    digitalHarmonyAccepted: true,
    harmonyAgreementSignedAt: now,
    version: 1,
    updatedAt: now,
  };
}

export function buildBaselinePublisherRecord(params: {
  publisherId: string;
  safeUrl: string;
  cleanEvidenceLinks: string[];
  baseline?: Partial<Publisher>;
  ownerIdentityId?: string;
  now: string;
}): Publisher {
  const { publisherId, safeUrl, cleanEvidenceLinks, baseline, ownerIdentityId, now } = params;
  return {
    id: publisherId,
    name: sanitizeChannelText(baseline?.name, 120) || `Publisher ${publisherId}`,
    avatar: '',
    platform: baseline?.platform || 'Telegram',
    externalUrl: safeUrl,
    description: sanitizeChannelText(baseline?.description, 1000) || 'قناة توثيق ومحتوى إنساني قيد المراجعة.',
    location: sanitizeChannelText(baseline?.location, 120) || '',
    countryName: sanitizeChannelText(baseline?.countryName, 100) || undefined,
    continent: baseline?.continent,
    geopoliticalRegion: baseline?.geopoliticalRegion,
    crisisNature: baseline?.crisisNature,
    entityType: baseline?.entityType || 'INDIVIDUAL_CREATOR',
    fieldProofType: baseline?.fieldProofType || 'GEO_VIDEO',
    contactEmail: sanitizeChannelText(baseline?.contactEmail, 160),
    contactPhone: sanitizeChannelText(baseline?.contactPhone, 40),
    evidenceLinks: cleanEvidenceLinks,
    evidenceNotes: sanitizeChannelText(baseline?.evidenceNotes, 500) || undefined,
    monetizationNeedsNote: sanitizeChannelText(baseline?.monetizationNeedsNote, 300) || undefined,
    status: 'PENDING',
    verificationLevel: 'BASIC',
    lifecycleStage: 'VERIFICATION_PENDING',
    category: baseline?.category || 'HUMANITARIAN_AID',
    totalVisitsFromPlatform: 0,
    lastImpressionTime: now,
    reportsCount: 0,
    trustScore: 70,
    joinedDate: now,
    isGazaPilot: false,
    ownerIdentityId: sanitizeChannelText(ownerIdentityId, 80) || publisherId,
    version: 1,
    updatedAt: now,
  };
}
