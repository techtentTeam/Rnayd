/**
 * Noor Al-Amani Platform - Core Sovereign Type Definitions (SSOT)
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * 
 * Purged, streamlined, and categorized into 8 functional domains.
 * All dead code, duplicate artifacts, and spaghetti declarations excised.
 */

// ============================================================================
// 1. Core System & Foundation
// ============================================================================

export interface SovereignNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';
  linkUrl?: string;
}

export type Language =
  | 'ar' | 'en' | 'fa' | 'ur' | 'fr' | 'es' | 'de' | 'tr'
  | 'id' | 'ru' | 'ja' | 'zh' | 'pt' | 'hi' | 'sw';

export type UserRole =
  | 'SUPPORTER'
  | 'CONTENT_SUPPORTER'
  | 'PUBLISHER'
  | 'CELEBRITY'
  | 'ADMIN'
  | 'AUDITOR';

export type LifecycleStage =
  | 'REGISTRATION'         // 1. التسجيل
  | 'VERIFICATION_PENDING' // 2. التحقق
  | 'ACTIVE_SUPPORT'       // 3. الإدراج في قوائم الدعم
  | 'GROWTH'               // 4. النمو
  | 'DALAL_TRANSITION'     // 5. الانتقال إلى قطاع دلال
  | 'STABILIZATION'        // 6. تحقيق الاستقرار
  | 'RAEDA_SUCCESS'        // 7. الانتقال إلى قطاع رائدة
  | 'GRADUATED';           // 8. الخروج المكتمل من قوائم الدعم

/**
 * معرفات أقسام مسرح قطاع المتبني والكفالة
 * [PROP-2026-NQL-ADOPTER-THEATRE-V1]
 */
export type AdopterStageId =
  | 'overview'       // 1. شاشة القيادة وأثر الكفالات
  | 'guidance'       // 2. إرسال التوجيهات والدفعة المرورية
  | 'my_media'       // 3. بيانات الإشهار والفيديوهات المرفوعة
  | 'explore'        // 4. دليل القنوات الميدانية المتاحة
  | 'vault'          // 5. الخزانة السيادية والشهادات
  | 'calculator'     // 6. حاسبة الأثر والتبني الفوري
  | 'radar';         // 7. رادار النقاء وفحص القنوات المتبناة

// ============================================================================
// 2. Platforms & Distribution Matrix
// ============================================================================

export type PlatformInteractiveCategory =
  | 'LONG_VIDEO_DOCUMENTARY'   // منصات الفيديو الطويل والوثائقيات
  | 'SHORT_VIDEO_REELS'        // مقاطع الفيديو القصيرة والحراك الميداني
  | 'LIVE_STREAMING'           // البث المباشر والألعاب
  | 'COMMUNITY_CHANNELS'       // قنوات المراسلة والتغطيات المجتمعية
  | 'DECENTRALIZED_JOURNALISM' // الصحافة الاستقصائية والشبكات اللامركزية
  | 'PAN_AFRICAN_NETWORK'      // شبكات المحتوى الأفريقية الموحدة
  | 'GENERAL_WEB_DISCOVERY';   // مواقع ومنصات الويب العامة

export type PlatformGeographicZone =
  | 'GLOBAL'
  | 'ASIA_PACIFIC'
  | 'AFRICA'
  | 'EUROPE'
  | 'RUSSIA_EURASIA'
  | 'LATIN_AMERICA'
  | 'NORTH_AMERICA'
  | 'OCEANIA_AUSTRALIA';

export type PlatformType =
  // 1. المنصات العالمية وأمريكا الشمالية
  | 'YouTube'
  | 'TikTok'
  | 'Facebook'
  | 'Instagram'
  | 'Telegram'
  | 'X'
  | 'WhatsApp'
  | 'Rumble'
  | 'Vimeo'
  | 'Twitch'
  | 'Kick'
  | 'Substack'
  | 'Website'
  // 2. المنصات الآسيوية الكبرى
  | 'Bilibili'
  | 'WeChat'
  | 'Kuaishou'
  | 'LINEVOOM'
  | 'Aparat'
  | 'ShareChat'
  | 'Niconico'
  // 3. المنصات الأوروبية
  | 'Dailymotion'
  | 'PeerTube'
  | 'Odysee'
  // 4. المنصات الروسية والأوراسية
  | 'VKVideo'
  | 'Rutube'
  | 'OKru'
  | 'Dzen'
  // 5. المنصات الأفريقية
  | 'Ayoba'
  | 'Boomplay'
  // 6. منصات أمريكا اللاتينية
  | 'Kwai'
  | 'Globoplay';

export interface PlatformDefinition {
  type: PlatformType;
  nameAr: string;
  nameEn: string;
  geographicZone: PlatformGeographicZone;
  continentCode: ContinentCode | 'GLOBAL';
  interactiveCategory: PlatformInteractiveCategory;
  fieldImpactTier: 'CRITICAL_GLOBAL' | 'HIGH_REGIONAL_MASS' | 'SPECIALIZED_INDEPENDENT';
  descriptionAr: string;
  descriptionEn: string;
  officialDomain: string;
  representativeCountries: string[];
  colorHex: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}

// ============================================================================
// 3. Geographic, Crisis & Category Taxonomy
// ============================================================================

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

// ============================================================================
// 4. Content Creator & Volunteer Entities
// ============================================================================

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

// ============================================================================
// 5. Publisher & FairEngine Core
// ============================================================================

export interface FairScoreHistoryRecord {
  id: string;
  publisherId: string;
  score: number;
  reason: string;
  timestamp: string;
}

export interface Publisher {
  id: string;
  name: string;
  avatar: string;
  location: string;
  description: string;
  category: CategoryType;
  platform: PlatformType;
  externalUrl: string;
  verificationLevel: VerificationTier;
  status: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'DORMANT_CHANNEL';
  lifecycleStage: LifecycleStage;
  totalVisitsFromPlatform: number;
  lastImpressionTime: string;
  lastPublishDate?: string;
  dormantReason?: string;
  reportsCount: number;
  trustScore?: number;
  dataCompletenessScore?: number;
  joinedDate: string;
  contactPhone: string;
  contactEmail: string;
  isGazaPilot: boolean;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  countryName?: string;
  entityType?: PublisherEntityType;
  isNonProfitVolunteer?: boolean;
  volunteerDomain?: VolunteerWorkDomain;
  contentDomain?: IndividualContentDomain;
  primaryCategoryId?: string;
  primaryCategoryPath?: string[];
  secondaryCategoryIds?: string[];
  teamMembersCount?: string;
  operationsScopeCountries?: string[];
  adoptionGoalText?: string;
  targetBeneficiariesCount?: string;
  fairScore?: number;
  subscribersCount?: string;
  fairScoreHistory?: FairScoreHistoryRecord[];
  monetizationProgressPercent?: number;
  watchTimeProgressPercent?: number;
  subscribersProgressPercent?: number;
  monetizationNeedsNote?: string;
  isNearMonetization?: boolean;
}

/**
 * Single Source of Truth (SSOT) for determining whether a channel qualifies
 * as a "Godfather" (Full Sovereign Adoption) sponsorship or Guidance & Support.
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export function isGodfatherSponsorship(pub: Publisher): boolean {
  return (
    pub.verificationLevel === 'PLATINUM' ||
    pub.isGazaPilot === true ||
    (typeof pub.fairScore === 'number' && pub.fairScore >= 60)
  );
}

export interface RescuedStory {
  id: string;
  publisherName: string;
  publisherAvatar: string;
  location: string;
  storyTitle: string;
  storyContent: string;
  date: string;
  impactMetric: string;
  platformUrl: string;
  platform: PlatformType;
}

export interface FairEngineWeights {
  visitsWeight: number;
  verificationWeight: number;
  trustScoreWeight: number;
  reportPenaltyWeight: number;
  recencyWeight: number;
  lifecycleStageWeight: number;
}

// ============================================================================
// 6. Specialized Sectors & Governance
// ============================================================================

export interface JasmineCelebrity {
  id: string;
  celebrityName: string;
  titleRole: string;
  avatar: string;
  videoThumbnail: string;
  videoUrl: string;
  humanitarianStatement: string;
  verifiedBadge: boolean;
  sharedReferenceBioLink: string;
  endorsedCampaign: string;
  date: string;
  isAnonymous?: boolean;
  aliasName?: string;
}

export interface DalalTransitionChannel {
  id: string;
  publisherId: string;
  publisherName: string;
  avatar: string;
  category: CategoryType;
  transitionDate: string;
  growthTargetVisits: number;
  currentVisitsAchieved: number;
  supportNeedsDescription: string;
  externalUrl: string;
  platform: PlatformType;
}

export interface RaedaSuccessArchive {
  id: string;
  publisherId: string;
  publisherName: string;
  avatar: string;
  graduationDate: string;
  totalOutboundVisitsAchieved: number;
  successStorySummary: string;
  sustainabilitySource: string;
  externalUrl: string;
  platform: PlatformType;
}

export interface VerificationQueueItem {
  id: string;
  publisherId: string;
  publisherName: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  channelUrlValid: boolean;
  dataCompletenessScore: number;
  reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NEEDS_INFO';
  reviewerNotes?: string;
  submittedAt: string;
}

export interface ReportHistoryItem {
  id: string;
  reportId: string;
  previousStatus: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  newStatus: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  adminDecision?: string;
  changedBy: string;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  publisherId: string;
  publisherName: string;
  reporterType: 'SUPPORTER' | 'AUDITOR' | 'AUTOMATED';
  reason: string;
  evidenceDetails?: string;
  resolutionNotes?: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  history?: ReportHistoryItem[];
}

export type AuditActionCategory = 'SECURITY' | 'PROCEDURAL' | 'TECHNICAL';

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: 'ADMIN' | 'REVIEWER' | 'SYSTEM' | 'AUDITOR';
  action: string;
  details: string;
  category?: AuditActionCategory;
  targetId?: string;
  targetType?: 'PUBLISHER' | 'VERIFICATION_QUEUE' | 'FAIR_ENGINE' | 'SECURITY' | 'SECTOR' | 'REPORT';
}

// ============================================================================
// 7. Supporter Telemetry & Audit Integrity
// ============================================================================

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

// ============================================================================
// 8. UN & International Humanitarian Intelligence Matrix
// ============================================================================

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
