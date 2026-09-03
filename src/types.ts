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
  | 'ar' | 'en' | 'fa' | 'ur' | 'fr' | 'es' | 'de' | 'tr' | 'id' | 'ru' | 'ja' | 'zh' | 'pt' | 'hi' | 'sw';

export type UserRole = 'SUPPORTER' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'CELEBRITY' | 'ADMIN' | 'AUDITOR';

export type LifecycleStage =
  | 'REGISTRATION'        // 1. التسجيل
  | 'VERIFICATION_PENDING'// 2. التحقق
  | 'ACTIVE_SUPPORT'      // 3. الإدراج في قوائم الدعم
  | 'GROWTH'              // 4. النمو
  | 'DALAL_TRANSITION'    // 5. الانتقال إلى قطاع دلال
  | 'STABILIZATION'       // 6. تحقيق الاستقرار
  | 'RAEDA_SUCCESS'       // 7. الانتقال إلى قطاع رائدة
  | 'GRADUATED';          // 8. الخروج المكتمل من قوائم الدعم

export type PlatformInteractiveCategory =
  | 'LONG_VIDEO_DOCUMENTARY'      // منصات الفيديو الطويل والوثائقيات الميدانية
  | 'SHORT_VIDEO_REELS'           // مقاطع الفيديو القصيرة والحراك الميداني
  | 'LIVE_STREAMING'              // البث المباشر والألعاب والتفاعل الحي
  | 'COMMUNITY_CHANNELS'          // قنوات المراسلة والتغطيات المجتمعية الفورية
  | 'DECENTRALIZED_JOURNALISM'    // الصحافة الاستقصائية والشبكات اللامركزية
  | 'PAN_AFRICAN_NETWORK'         // شبكات المحتوى الأفريقية الموحدة
  | 'GENERAL_WEB_DISCOVERY';      // مواقع ومنصات الويب العامة

export type PlatformGeographicZone =
  | 'GLOBAL'
  | 'ASIA_PACIFIC'
  | 'AFRICA'
  | 'EUROPE'
  | 'RUSSIA_EURASIA'
  | 'LATIN_AMERICA'
  | 'NORTH_AMERICA'
  | 'OCEANIA_AUSTRALIA';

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

export type PlatformType =
  // 1. المنصات العالمية وأمريكا الشمالية / الغربية (Global & North America)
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
  // 2. المنصات الآسيوية الكبرى (Asia & Pacific)
  | 'Bilibili'
  | 'WeChat'
  | 'Kuaishou'
  | 'LINEVOOM'
  | 'Aparat'
  | 'ShareChat'
  | 'Niconico'
  // 3. المنصات الأوروبية (Europe)
  | 'Dailymotion'
  | 'PeerTube'
  | 'Odysee'
  // 4. المنصات الروسية والأوراسية (Russia & Eurasia)
  | 'VKVideo'
  | 'Rutube'
  | 'OKru'
  | 'Dzen'
  // 5. المنصات الأفريقية الميدانية (Africa)
  | 'Ayoba'
  | 'Boomplay'
  // 6. منصات أمريكا اللاتينية (Latin America)
  | 'Kwai'
  | 'Globoplay';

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

export type GlobalZoneClassification = 'CRISIS_ZONE' | 'HUMANITARIAN_AID' | 'ECO_INITIATIVE' | 'INNOVATION_HUB' | 'GENERAL';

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
  // 1. الأزمات والنزاعات الدولية وما تتسبب به الدول والبشر (Man-Made, State & International Crises)
  | 'WAR_CONFLICT'
  | 'SIEGE_MANUFACTURED_FAMINE'
  | 'STATE_EXPROPRIATION_DISPLACEMENT'
  | 'REFUGEE_DISPLACEMENT'
  | 'ECONOMIC_COLLAPSE'
  // 2. الكوارث الطبيعية والمناخية والبيئية (Natural & Climate Disasters)
  | 'NATURAL_DISASTER'
  | 'CLIMATE_DROUGHT'
  // 3. الطوارئ الصحية والطبية (Health & Medical Emergencies)
  | 'HEALTH_EMERGENCY'
  // Backward compatibility alias
  | 'FAMINE_FOOD_CRISIS';

export type VerificationTier = 'BASIC' | 'GOLD' | 'PLATINUM';

// الشقان الرئيسيان لكيانات المنصة: صناع المحتوى والأفراد vs المبادرات والفرق التطوعية الجماعية غير الربحية
export type PublisherEntityType =
  | 'INDIVIDUAL_CREATOR'                 // أفراد وصناع محتوى ميدانيون مستقلون (دعم المحتوى والتبني الفردي)
  | 'COLLECTIVE_VOLUNTEER_INITIATIVE';   // مبادرات وفرق تطوعية جماعية غير ربحية (دعم العمليات الميدانية والتبني الجماعي)

// مجالات وميادين العمليات التطوعية الإنسانية غير الربحية
export type VolunteerWorkDomain =
  | 'FOOD_COMMUNITY_KITCHENS'            // مطابخ تكافلية ومخابز شعبية وإغاثة غذائية
  | 'WATER_WELLS_INFRASTRUCTURE'         // سقيا الماء وحفر الآبار والبنية التحتية البديلة
  | 'EMERGENCY_RESCUE_MEDICAL'           // فرق الإسعاف الميداني والإخلاء والعيادات التطوعية
  | 'ORPHAN_EDUCATION_CHILDREN'          // كفالة الأيتام والتعليم البديل ودعم الأطفال
  | 'SHELTER_WARMTH_DISPLACED'           // إيواء ومخيمات وتأهيل مآوي النازحين والدفء
  | 'HOUSING_COMMUNITY_RIGHTS'           // الدفاع عن حقوق السكن والأراضي والمهجرين قسرياً
  | 'PSYCHOSOCIAL_COMMUNITY_CARE'        // الدعم النفسي والاجتماعي وتمكين المرأة
  | 'GENERAL_HUMANITARIAN_AID';          // عمليات الإغاثة والتكافل الإنساني العام

// مجالات وتصنيفات محتوى الأفراد وصناع المحتوى المستقلين
export type IndividualContentDomain =
  | 'DAILY_VLOG_FIELD_DIARY'             // محتوى السيرة واليوميات والتوثيق الميداني
  | 'ENTERTAINMENT_COMEDY'               // محتوى ترفيهي هادف ومرح وبسمة الأمل
  | 'EDUCATION_CULTURE'                  // محتوى التثقيف والتعليم والوعي المجتمعي
  | 'GAMING_INTERACTIVE'                 // محتوى الألعاب والجيمنج والبث المباشر
  | 'ARTS_MUSIC_DRAWING'                 // محتوى الفنون والرسم والموسيقى والأناشيد
  | 'TECH_DIGITAL_INNOVATION'            // محتوى التقنية والبرمجة والابتكار الرقمي
  | 'COOKING_LIFESTYLE_SKILLS'           // محتوى الطبخ والمهارات الحياتية والتراث
  | 'SPORTS_FITNESS_HEALTH'              // محتوى الرياضة واللياقة البدنية والتحفيز
  | 'INDEPENDENT_JOURNALISM_PODCAST';    // الصحافة المستقلة والبودكاست والتحقيقات

// منظومة التصنيف الفئوي الهرمي لصناع المحتوى الأفراد (Taxonomy Engine)
export interface ContentCreatorCategoryItem {
  id: string;
  parentId: string | null;              // null = أم تصنيفية (Root), string = فئة فرعية أو تخصص
  nameAr: string;
  nameEn: string;
  slug: string;
  level: 1 | 2 | 3;                      // 1 = الأم التصنيفية, 2 = الفئة الفرعية, 3 = التخصص الدقيق
  descriptionAr?: string;
  descriptionEn?: string;
  keywords: string[];                   // كلمات مفتاحية للبحث الذكي
  aliases: string[];                    // مرادفات ولهجات وتسميات شائعة
  icon?: string;                        // أيقونة توضيحية
  sortOrder: number;
  isActive: boolean;                    // Soft Delete / Inactive
  usageCount?: number;                  // إحصاء عدد صناع المحتوى المصنفين تحتها
  metadata?: Record<string, any>;
}

// مسار التصنيف المكتمل (Breadcrumb Path)
export interface CategoryPathItem {
  id: string;
  nameAr: string;
  nameEn: string;
  level: 1 | 2 | 3;
}

// نتيجة البحث الذكي في شجرة التصنيف
export interface TaxonomySearchResult {
  item: ContentCreatorCategoryItem;
  path: CategoryPathItem[];
  pathAr: string;                       // مثال: الفن والإبداع ← التصوير ← التصوير الفوتوغرافي
  score: number;
  matchType: 'EXACT_NAME' | 'PREFIX_NAME' | 'KEYWORD' | 'ALIAS' | 'ENGLISH' | 'TOKEN_INTENT';
  matchedToken?: string;
}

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
  lastPublishDate?: string;         // تاريخ آخر نشر للمحتوى (لحساب فترة الخمول - 45 يوماً)
  dormantReason?: string;           // سبب التحويل إلى قناة خاملة
  reportsCount: number;
  trustScore?: number;             // درجة الثقة المرجعية (0 - 100)
  dataCompletenessScore?: number;  // نسبة اكتمال البيانات الجغرافية
  joinedDate: string;
  contactPhone: string;
  contactEmail: string;
  isGazaPilot: boolean;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  countryName?: string;
  // تفاصيل الشقين وخصائص المبادرات الجماعية التطوعية غير الربحية ومحتوى الأفراد
  entityType?: PublisherEntityType;           // نوع الكيان (فرد / مبادرة تطوعية جماعية)
  isNonProfitVolunteer?: boolean;             // تأكيد الصفة التطوعية غير الربحية
  volunteerDomain?: VolunteerWorkDomain;      // مجال العمل التطوعي الإنساني الميداني
  contentDomain?: IndividualContentDomain;    // مجال وتصنيف محتوى صانع المحتوى الفردي (توافق خلفي)
  // منظومة التصنيف الفئوي الهرمي لصناع المحتوى الأفراد
  primaryCategoryId?: string;                 // معرّف التصنيف الأساسي
  primaryCategoryPath?: string[];             // مسار التصنيف الأساسي الكامل [أم, فئة, تخصص]
  secondaryCategoryIds?: string[];            // معرّفات التصنيفات الإضافية الاختيارية
  teamMembersCount?: string;                  // حجم الفريق التطوعي الميداني (مثال: 18 متطوعاً)
  operationsScopeCountries?: string[];        // دول ونطاق العمليات الميدانية للمبادرة
  adoptionGoalText?: string;                  // هدف التبني الإنساني للمشاهير والداعمين
  targetBeneficiariesCount?: string;          // عدد المستفيدين الإنساني المستهدف
  fairScore?: number;
  subscribersCount?: string;
  fairScoreHistory?: FairScoreHistoryRecord[];
  monetizationProgressPercent?: number;  // نسبة الاقتراب من تحقيق شروط ربح المنصة (0 - 100)
  watchTimeProgressPercent?: number;     // نسبة الاقتراب من سقف المشاهدات
  subscribersProgressPercent?: number;   // نسبة الاقتراب من سقف الاشتراكات
  monetizationNeedsNote?: string;        // الاحتياج المتبقي (مثال: ينقصه 120 مشترك و 200 ساعة مشاهدة)
  isNearMonetization?: boolean;          // علامة الأقرب لتحقيق شروط الربح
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
  visitsWeight: number;           // أولوية لمن زواره أقل لتطبيق العدالة
  verificationWeight: number;     // مكافأة لدرجة التحقق العالية
  trustScoreWeight: number;       // نسبة وزن معامل الثقة المرجعية
  reportPenaltyWeight: number;    // خصم النقاط عند وجود بلاغات
  recencyWeight: number;          // مراعاة وقت الظهور الأخير
  lifecycleStageWeight: number;   // مراعاة مرحلة دورة الحياة
}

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
  sustainabilitySource: string; // e.g. "قناة موثقة بعقود إنتاج مستقلة"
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
  dataCompletenessScore: number; // 0 - 100%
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

export type RegionType =
  | 'MIDDLE_EAST'        // الشرق الأوسط
  | 'NORTH_AFRICA'       // شمال إفريقيا
  | 'SOUTH_EAST_ASIA'    // جنوب شرق آسيا
  | 'EUROPE'             // أوروبا
  | 'NORTH_AMERICA'      // أمريكا الشمالية
  | 'GLOBAL_OPEN';       // إقليم إنساني مفتوح

export type TargetTerritoryType =
  | 'GAZA_STRIP'         // قطاع غزة
  | 'AL_QUDS'            // القدس الشريف
  | 'WEST_BANK'          // الضفة الغربية
  | 'SUDAN'              // السودان
  | 'YEMEN'              // اليمن
  | 'OPEN_HUMANITARIAN'; // نطاق ميداني مفتوح

export interface CreatorProfileData {
  publicChannelName: string;
  platform: PlatformType;
  contentCategory: string; // 'محتوى إنساني' | 'صحفي ميداني' | 'تفاعلي' | 'ثقافي' | 'توعوي'
  introVideoUrl: string;
  subscribersOrFollowersCount?: number;
}

export interface SupporterProfile {
  id: string;
  fullName: string;
  email: string;
  isLoggedIn: boolean;
  isVerified: boolean;
  userType: 'SPONSOR' | 'CREATOR_CELEBRITY' | 'GUEST_SUPPORTER';
  mainRegion: RegionType | string;
  targetTerritory: TargetTerritoryType | string;
  creatorData?: CreatorProfileData;
  joinedAt: string;
}

export interface SupporterAction {
  id: string;
  publisherId: string;
  publisherName: string;
  platform: PlatformType;
  timestamp: string;
  sessionId?: string; // أُضيف لربط الفعل الجماهيري بمعرف الجلسة لمنع التلاعب
}

export type SovereignSectorKey =
  | 'ALL'
  | 'SUPPORTER'
  | 'PUBLISHER'
  | 'FAIR_ENGINE'
  | 'JASMINE'
  | 'DALAL'
  | 'RAEDA'
  | 'GOVERNANCE';

export interface SovereignErrorCode {
  code: string;               // e.g. "ERR-SUP-001"
  sectorKey: SovereignSectorKey; // e.g. "SUPPORTER"
  sectorNameAr: string;        // e.g. "قطاع الداعمين والجمهور"
  titleAr: string;             // e.g. "انحراف رابط التوجيه الخارجي"
  titleEn: string;
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  descriptionAr: string;
  resolutionAr: string;
  ssotReference: string;       // e.g. "NA-ADR-SSOT-ERR-001"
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
  contributionRatio: number; // e.g. how much this user contributed relative to a baseline
}

// ==========================================
// UN & International Humanitarian Intelligence Matrix
// ==========================================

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
  aiUrgencyWeightBoost: number; // Multiplier boost (e.g. 1.35)
}

export interface UNCountryEmergencyProfile {
  countryName: string;
  continent: ContinentCode;
  geopoliticalRegion: GeopoliticalRegionCode;
  crisisNature: CrisisNatureType;
  unEmergencyScore: number; // 0 to 100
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

