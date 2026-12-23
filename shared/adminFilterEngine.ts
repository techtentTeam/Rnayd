/**
 * Noor Al-Amani Platform - Unified Admin Smart Filter & Desk Scope Engine
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Pure isomorphic logic reusable on both server (RBAC scope enforcement) and client (Dumb UI).
 */

import type {
  AdminManagedAccountRow,
  ContinentCode,
  DeskCoverageMetric,
  GeopoliticalRegionCode,
  InternationalRecommendationRecord,
  Language,
  Publisher,
  ReportItem,
  SmartFilterScreenProfile,
  SupervisorAssignment,
  SupervisorCapabilities,
  SupervisorDesk,
  UNAgencyAlert,
  UnifiedSmartFilterCriteria,
  VerificationQueueItem,
} from './types';

export interface SupportedLanguageMeta {
  code: Language;
  labelAr: string;
  labelEn: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGE_DIRECTORY: readonly SupportedLanguageMeta[] = [
  { code: 'ar', labelAr: 'العربية', labelEn: 'Arabic', nativeName: 'العربية' },
  { code: 'en', labelAr: 'الإنجليزية', labelEn: 'English', nativeName: 'English' },
  { code: 'fr', labelAr: 'الفرنسية', labelEn: 'French', nativeName: 'Français' },
  { code: 'es', labelAr: 'الإسبانية', labelEn: 'Spanish', nativeName: 'Español' },
  { code: 'tr', labelAr: 'التركية', labelEn: 'Turkish', nativeName: 'Türkçe' },
  { code: 'fa', labelAr: 'الفارسية', labelEn: 'Persian', nativeName: 'فارسی' },
  { code: 'ur', labelAr: 'الأردية', labelEn: 'Urdu', nativeName: 'اردو' },
  { code: 'de', labelAr: 'الألمانية', labelEn: 'German', nativeName: 'Deutsch' },
  { code: 'pt', labelAr: 'البرتغالية', labelEn: 'Portuguese', nativeName: 'Português' },
  { code: 'ru', labelAr: 'الروسية', labelEn: 'Russian', nativeName: 'Русский' },
  { code: 'id', labelAr: 'الإندونيسية', labelEn: 'Indonesian', nativeName: 'Bahasa Indonesia' },
  { code: 'sw', labelAr: 'السواحيلية', labelEn: 'Swahili', nativeName: 'Kiswahili' },
  { code: 'hi', labelAr: 'الهندية', labelEn: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'zh', labelAr: 'الصينية', labelEn: 'Chinese', nativeName: '中文' },
  { code: 'ja', labelAr: 'اليابانية', labelEn: 'Japanese', nativeName: '日本語' },
];

export const SUPPORTED_LANGUAGE_CODES = SUPPORTED_LANGUAGE_DIRECTORY.map(
  (item) => item.code
) as unknown as readonly [Language, ...Language[]];

const LANGUAGE_ORDER_INDEX = new Map<Language, number>(
  SUPPORTED_LANGUAGE_DIRECTORY.map((item, idx) => [item.code, idx])
);

export const LANGUAGE_LABEL_AR_MAP = new Map<Language, string>(
  SUPPORTED_LANGUAGE_DIRECTORY.map((item) => [item.code, item.labelAr])
);

export function normalizeCanonicalLanguages(languages: readonly Language[]): Language[] {
  const unique = Array.from(new Set(languages));
  return unique.sort(
    (a, b) => (LANGUAGE_ORDER_INDEX.get(a) ?? 999) - (LANGUAGE_ORDER_INDEX.get(b) ?? 999)
  );
}

export function formatCanonicalLanguageLabels(languages: readonly Language[]): string {
  return normalizeCanonicalLanguages(languages)
    .map((code) => LANGUAGE_LABEL_AR_MAP.get(code) || code)
    .join(' · ');
}

export interface GeopoliticalRegionMeta {
  code: GeopoliticalRegionCode;
  continent: ContinentCode;
  labelAr: string;
  labelEn: string;
  defaultLanguages: Language[];
  sampleCountries: string[];
}

export const GEOPOLITICAL_REGION_DIRECTORY: readonly GeopoliticalRegionMeta[] = [
  { code: 'MIDDLE_EAST_LEVANT', continent: 'ASIA', labelAr: 'المشرق العربي والشام', labelEn: 'Middle East & Levant', defaultLanguages: ['ar'], sampleCountries: ['Palestine', 'Syria', 'Lebanon', 'Jordan', 'Iraq'] },
  { code: 'ARABIAN_PENINSULA', continent: 'ASIA', labelAr: 'شبه الجزيرة العربية', labelEn: 'Arabian Peninsula', defaultLanguages: ['ar'], sampleCountries: ['Yemen', 'Saudi Arabia', 'Oman', 'Kuwait', 'Qatar', 'Bahrain', 'UAE'] },
  { code: 'NORTH_AFRICA_NILE', continent: 'AFRICA', labelAr: 'شمال أفريقيا وحوض النيل', labelEn: 'North Africa & Nile', defaultLanguages: ['ar', 'fr'], sampleCountries: ['Sudan', 'Egypt', 'Libya', 'Tunisia', 'Algeria', 'Morocco', 'Mauritania'] },
  { code: 'HORN_OF_AFRICA', continent: 'AFRICA', labelAr: 'القرن الأفريقي', labelEn: 'Horn of Africa', defaultLanguages: ['ar', 'en', 'sw'], sampleCountries: ['Somalia', 'Ethiopia', 'Eritrea', 'Djibouti', 'Kenya'] },
  { code: 'WEST_AFRICA_SAHEL', continent: 'AFRICA', labelAr: 'غرب أفريقيا والساحل', labelEn: 'West Africa & Sahel', defaultLanguages: ['fr', 'en'], sampleCountries: ['Mali', 'Niger', 'Burkina Faso', 'Chad', 'Senegal', 'Nigeria', 'Ghana'] },
  { code: 'CENTRAL_AFRICA', continent: 'AFRICA', labelAr: 'وسط أفريقيا', labelEn: 'Central Africa', defaultLanguages: ['fr', 'sw'], sampleCountries: ['DRC', 'Central African Republic', 'Cameroon', 'Gabon', 'Congo'] },
  { code: 'EAST_SOUTHERN_AFRICA', continent: 'AFRICA', labelAr: 'شرق وجنوب أفريقيا', labelEn: 'East & Southern Africa', defaultLanguages: ['en', 'sw', 'pt'], sampleCountries: ['Tanzania', 'Uganda', 'Mozambique', 'South Sudan', 'South Africa'] },
  { code: 'SOUTH_ASIA', continent: 'ASIA', labelAr: 'جنوب آسيا', labelEn: 'South Asia', defaultLanguages: ['ur', 'hi', 'en', 'fa'], sampleCountries: ['Afghanistan', 'Pakistan', 'Bangladesh', 'India', 'Nepal', 'Sri Lanka'] },
  { code: 'SOUTHEAST_ASIA', continent: 'ASIA', labelAr: 'جنوب شرق آسيا', labelEn: 'Southeast Asia', defaultLanguages: ['id', 'en'], sampleCountries: ['Indonesia', 'Myanmar', 'Malaysia', 'Philippines', 'Thailand'] },
  { code: 'CENTRAL_ASIA', continent: 'ASIA', labelAr: 'آسيا الوسطى', labelEn: 'Central Asia', defaultLanguages: ['ru', 'fa', 'tr'], sampleCountries: ['Tajikistan', 'Uzbekistan', 'Kazakhstan', 'Kyrgyzstan'] },
  { code: 'EAST_ASIA', continent: 'ASIA', labelAr: 'شرق آسيا', labelEn: 'East Asia', defaultLanguages: ['zh', 'ja', 'en'], sampleCountries: ['China', 'Japan', 'South Korea'] },
  { code: 'EASTERN_EUROPE_BALKANS', continent: 'EUROPE', labelAr: 'شرق أوروبا والبلقان', labelEn: 'Eastern Europe & Balkans', defaultLanguages: ['ru', 'tr', 'en'], sampleCountries: ['Ukraine', 'Moldova', 'Bosnia', 'Poland', 'Romania'] },
  { code: 'SOUTHERN_EUROPE_MED', continent: 'EUROPE', labelAr: 'جنوب أوروبا والمتوسط', labelEn: 'Southern Europe & Med', defaultLanguages: ['es', 'pt', 'tr', 'en'], sampleCountries: ['Turkey', 'Greece', 'Italy', 'Spain', 'Portugal'] },
  { code: 'WESTERN_NORTHERN_EUROPE', continent: 'EUROPE', labelAr: 'غرب وشمال أوروبا', labelEn: 'Western & Northern Europe', defaultLanguages: ['en', 'fr', 'de'], sampleCountries: ['Germany', 'France', 'UK', 'Netherlands', 'Sweden', 'Belgium'] },
  { code: 'CARIBBEAN', continent: 'NORTH_AMERICA', labelAr: 'الكاريبي', labelEn: 'Caribbean', defaultLanguages: ['fr', 'es', 'en'], sampleCountries: ['Haiti', 'Cuba', 'Dominican Republic', 'Jamaica'] },
  { code: 'CENTRAL_AMERICA', continent: 'NORTH_AMERICA', labelAr: 'أمريكا الوسطى', labelEn: 'Central America', defaultLanguages: ['es'], sampleCountries: ['Guatemala', 'Honduras', 'El Salvador', 'Nicaragua', 'Mexico'] },
  { code: 'NORTHERN_AMERICA', continent: 'NORTH_AMERICA', labelAr: 'أمريكا الشمالية', labelEn: 'Northern America', defaultLanguages: ['en', 'fr', 'es'], sampleCountries: ['United States', 'Canada'] },
  { code: 'ANDEAN_REGION', continent: 'SOUTH_AMERICA', labelAr: 'منطقة الأنديز', labelEn: 'Andean Region', defaultLanguages: ['es'], sampleCountries: ['Colombia', 'Venezuela', 'Ecuador', 'Peru', 'Bolivia'] },
  { code: 'SOUTHERN_CONE_BRAZIL', continent: 'SOUTH_AMERICA', labelAr: 'المخروط الجنوبي والبرازيل', labelEn: 'Southern Cone & Brazil', defaultLanguages: ['pt', 'es'], sampleCountries: ['Brazil', 'Argentina', 'Chile', 'Uruguay', 'Paraguay'] },
];

export function getSuggestedLanguagesForRegions(
  regions: readonly GeopoliticalRegionCode[]
): Language[] {
  const langs: Language[] = [];
  for (const regionCode of regions) {
    const meta = GEOPOLITICAL_REGION_DIRECTORY.find((item) => item.code === regionCode);
    if (meta) langs.push(...meta.defaultLanguages);
  }
  return normalizeCanonicalLanguages(langs);
}

export const DEFAULT_SUPERVISOR_CAPABILITIES: SupervisorCapabilities = {
  canReviewVerification: true,
  canResolveReports: true,
  canRestrictPublishers: false,
  canRestrictSupporters: false,
  canRestrictSponsors: false,
  canSubmitRecommendations: true,
  canApproveRecommendations: false,
  canManageTaxonomy: false,
  canSendNotifications: false,
};

export const FULL_SUPERVISOR_CAPABILITIES: SupervisorCapabilities = {
  canReviewVerification: true,
  canResolveReports: true,
  canRestrictPublishers: true,
  canRestrictSupporters: true,
  canRestrictSponsors: true,
  canSubmitRecommendations: true,
  canApproveRecommendations: true,
  canManageTaxonomy: true,
  canSendNotifications: true,
};

export const READ_ONLY_CAPABILITIES: SupervisorCapabilities = {
  canReviewVerification: false,
  canResolveReports: false,
  canRestrictPublishers: false,
  canRestrictSupporters: false,
  canRestrictSponsors: false,
  canSubmitRecommendations: false,
  canApproveRecommendations: false,
  canManageTaxonomy: false,
  canSendNotifications: false,
};

export const DEFAULT_UNIFIED_FILTER_CRITERIA: UnifiedSmartFilterCriteria = {
  screenProfile: 'DIRECTORY',
  searchQuery: '',
  accountRole: 'ALL',
  accountStatus: 'ALL',
  continent: 'ALL',
  geopoliticalRegion: 'ALL',
  country: '',
  language: 'ALL',
  crisisNature: 'ALL',
  humanitarianCluster: 'ALL',
  category: 'ALL',
  entityType: 'ALL',
  platform: 'ALL',
  verificationTier: 'ALL',
  lifecycleStage: 'ALL',
  hasActiveRestrictions: 'ALL',
  deskId: 'ALL',
  sortBy: 'FAIR',
};

export const SCREEN_FILTER_PROFILE_CONFIG: Record<
  SmartFilterScreenProfile,
  {
    labelAr: string;
    labelEn: string;
    descriptionAr: string;
    defaults: Partial<UnifiedSmartFilterCriteria>;
  }
> = {
  HOME: {
    labelAr: 'محاكاة الشاشة الرئيسية',
    labelEn: 'Home Screen Mirror',
    descriptionAr: 'يعرض القنوات والأولويات الميدانية الأكثر إلحاحاً وفق خوارزمية العدالة والرادار الأممي.',
    defaults: { accountRole: 'PUBLISHER', accountStatus: 'ACTIVE', sortBy: 'AI_UN_URGENCY' },
  },
  DIRECTORY: {
    labelAr: 'محاكاة الشاشة الأساسية للدليل',
    labelEn: 'Core Directory Mirror',
    descriptionAr: 'فلترة شاملة تطابق دليل المحتوى الإنساني عبر القارة والإقليم والدولة واللغة والمنصة.',
    defaults: { accountRole: 'ALL', accountStatus: 'ALL', sortBy: 'FAIR' },
  },
  PUBLISHER: {
    labelAr: 'محاكاة قطاع الناشر',
    labelEn: 'Publisher Sector Mirror',
    descriptionAr: 'يركّز على حسابات صناع المحتوى ومرحلة دورة الحياة ونسبة الاقتراب من التسييل والتوثيق.',
    defaults: { accountRole: 'PUBLISHER', sortBy: 'NEAR_MONETIZATION' },
  },
  ADOPTER: {
    labelAr: 'محاكاة قطاع المتبني / الكفيل',
    labelEn: 'Sponsor / Adopter Mirror',
    descriptionAr: 'يركّز على حسابات الكفلاء والمبادرات المرعية مرجعياً ودرجة الثقة وحالة القيود.',
    defaults: { accountRole: 'SPONSOR', sortBy: 'DALAL_SPONSORSHIP' },
  },
  SUPPORTER: {
    labelAr: 'محاكاة قطاع الداعم',
    labelEn: 'Supporter Sector Mirror',
    descriptionAr: 'يركّز على حسابات الداعمين النشطين والمقيدين لمتابعة النزاهة ومنع التكرار الاحتيالي.',
    defaults: { accountRole: 'SUPPORTER', sortBy: 'NEWEST_ACCOUNT' },
  },
  CUSTOM: {
    labelAr: 'فلتر مخصص',
    labelEn: 'Custom Filter',
    descriptionAr: 'معايير مخصصة كاملة عبر كافة الأدوار والأقاليم واللغات والقيود.',
    defaults: { accountRole: 'ALL', accountStatus: 'ALL', sortBy: 'FAIR' },
  },
};

export function createCriteriaForProfile(
  profile: SmartFilterScreenProfile
): UnifiedSmartFilterCriteria {
  return {
    ...DEFAULT_UNIFIED_FILTER_CRITERIA,
    ...(SCREEN_FILTER_PROFILE_CONFIG[profile]?.defaults || {}),
    screenProfile: profile,
  };
}

function normalizeText(value: string | undefined | null): string {
  return (value || '').trim().toLowerCase();
}

export function isLocationMatchedByDesk(
  desk: Pick<SupervisorDesk, 'status' | 'languages' | 'continents' | 'regions' | 'countries'>,
  target: {
    country?: string;
    continent?: ContinentCode;
    geopoliticalRegion?: GeopoliticalRegionCode;
    language?: Language;
    languages?: Language[];
  }
): boolean {
  if (desk.status !== 'ACTIVE') return false;

  const targetLangs: Language[] = target.languages && target.languages.length > 0
    ? target.languages
    : target.language
      ? [target.language]
      : [];

  // Language match (enforce when both desk and target specify language; Publisher records may omit language)
  if (desk.languages.length > 0 && targetLangs.length > 0) {
    const langOverlap = targetLangs.some((l) => desk.languages.includes(l));
    if (!langOverlap) return false;
  }

  // Country explicit allowlist takes precedence if provided (exact match or token match to prevent Sudan/South Sudan collisions)
  const normalizedTargetCountry = normalizeText(target.country);
  if (desk.countries.length > 0 && normalizedTargetCountry) {
    const targetTokens = normalizedTargetCountry
      .split(/[,/|()\-–—]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const matchesCountry = desk.countries.some((c) => {
      const nc = normalizeText(c);
      return Boolean(nc) && (nc === normalizedTargetCountry || targetTokens.includes(nc));
    });
    if (matchesCountry) return true;
  }

  // Region match
  if (desk.regions.length > 0 && target.geopoliticalRegion) {
    if (desk.regions.includes(target.geopoliticalRegion)) {
      return desk.countries.length === 0 || !normalizedTargetCountry;
    }
  }

  // Continent match (only if neither countries nor regions are narrowed)
  if (
    desk.continents.length > 0 &&
    desk.regions.length === 0 &&
    desk.countries.length === 0 &&
    target.continent
  ) {
    return desk.continents.includes(target.continent);
  }

  // Global desk (no geographic restrictions) matches by language only
  if (desk.continents.length === 0 && desk.regions.length === 0 && desk.countries.length === 0) {
    return true;
  }

  return false;
}

export function isRecommendationInDeskScope(
  rec: InternationalRecommendationRecord,
  desks: SupervisorDesk[]
): boolean {
  return desks.some((desk) =>
    isLocationMatchedByDesk(desk, {
      country: rec.countryName,
      continent: rec.continent,
      geopoliticalRegion: rec.geopoliticalRegion,
      languages: rec.targetLanguages,
    })
  );
}

export function resolveMatchingDeskIds(
  desks: SupervisorDesk[],
  target: {
    country?: string;
    continent?: ContinentCode;
    geopoliticalRegion?: GeopoliticalRegionCode;
    language?: Language;
    languages?: Language[];
  }
): string[] {
  return desks
    .filter((desk) => isLocationMatchedByDesk(desk, target))
    .map((desk) => desk.id);
}

export function applyUnifiedSmartFilterToAccounts(
  rows: AdminManagedAccountRow[],
  criteria: UnifiedSmartFilterCriteria
): AdminManagedAccountRow[] {
  const q = normalizeText(criteria.searchQuery);
  const countryQ = normalizeText(criteria.country);

  const filtered = rows.filter((row) => {
    if (criteria.accountRole !== 'ALL' && row.role !== criteria.accountRole) return false;
    if (criteria.accountStatus !== 'ALL' && row.status !== criteria.accountStatus) return false;
    if (criteria.continent !== 'ALL' && row.continent !== criteria.continent) return false;
    if (criteria.geopoliticalRegion !== 'ALL' && row.geopoliticalRegion !== criteria.geopoliticalRegion) return false;
    if (countryQ && !normalizeText(row.country).includes(countryQ)) return false;
    if (criteria.language !== 'ALL' && row.language !== criteria.language) return false;
    if (criteria.crisisNature !== 'ALL' && row.crisisNature !== criteria.crisisNature) return false;
    if (criteria.humanitarianCluster !== 'ALL' && row.humanitarianCluster !== criteria.humanitarianCluster) return false;
    if (criteria.category !== 'ALL' && row.category !== criteria.category) return false;
    if (criteria.entityType !== 'ALL' && row.entityType !== criteria.entityType) return false;
    if (criteria.platform !== 'ALL' && row.platform !== criteria.platform) return false;
    if (criteria.verificationTier !== 'ALL' && row.verificationTier !== criteria.verificationTier) return false;
    if (criteria.lifecycleStage !== 'ALL' && row.lifecycleStage !== criteria.lifecycleStage) return false;
    if (criteria.hasActiveRestrictions === 'YES' && row.activeRestrictionsCount <= 0) return false;
    if (criteria.hasActiveRestrictions === 'NO' && row.activeRestrictionsCount > 0) return false;
    if (criteria.deskId !== 'ALL' && !row.deskIds.includes(criteria.deskId)) return false;

    if (q) {
      const hay = [
        row.name,
        row.email,
        row.country,
        row.id,
        row.platform,
        row.category,
        row.role,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (criteria.sortBy) {
      case 'NAME_ASC':
        return a.name.localeCompare(b.name, 'ar');
      case 'MOST_RESTRICTIONS':
        return b.activeRestrictionsCount - a.activeRestrictionsCount;
      case 'NEWEST_ACCOUNT':
      case 'NEWEST':
        return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
      case 'VISITS_DESC':
        return (b.totalVisits || 0) - (a.totalVisits || 0);
      case 'VISITS_ASC':
        return (a.totalVisits || 0) - (b.totalVisits || 0);
      case 'VERIFICATION': {
        const rank: Record<string, number> = { PLATINUM: 3, GOLD: 2, BASIC: 1 };
        return (rank[b.verificationTier || ''] || 0) - (rank[a.verificationTier || ''] || 0);
      }
      case 'AI_UN_URGENCY':
        return (b.trustScore || 0) + (b.fairScore || 0) - ((a.trustScore || 0) + (a.fairScore || 0));
      case 'FAIR':
      default:
        return (b.fairScore || 0) - (a.fairScore || 0);
    }
  });

  return sorted;
}

export function computeDeskCoverageMetrics(
  desks: SupervisorDesk[],
  assignments: SupervisorAssignment[],
  publishers: Publisher[],
  verificationQueue: VerificationQueueItem[],
  reports: ReportItem[],
  recommendations: InternationalRecommendationRecord[]
): DeskCoverageMetric[] {
  const pubMap = new Map(publishers.map((p) => [p.id, p]));

  return desks.map((desk) => {
    const activeSupervisorsCount = assignments.filter(
      (a) => a.status === 'ACTIVE' && a.deskIds.includes(desk.id)
    ).length;

    const pubsInScope = publishers.filter((p) =>
      isLocationMatchedByDesk(desk, {
        country: p.countryName || p.location,
        continent: p.continent,
        geopoliticalRegion: p.geopoliticalRegion,
      })
    );

    const pendingVerificationCount = verificationQueue.filter((item) => {
      if (item.reviewStatus !== 'PENDING' && item.reviewStatus !== 'NEEDS_INFO') return false;
      const pub = pubMap.get(item.publisherId);
      if (!pub) return false;
      return isLocationMatchedByDesk(desk, {
        country: pub.countryName || pub.location,
        continent: pub.continent,
        geopoliticalRegion: pub.geopoliticalRegion,
      });
    }).length;

    const openReportsCount = reports.filter((rep) => {
      if (rep.status !== 'OPEN' && rep.status !== 'INVESTIGATING') return false;
      const pub = pubMap.get(rep.publisherId);
      if (!pub) return false;
      return isLocationMatchedByDesk(desk, {
        country: pub.countryName || pub.location,
        continent: pub.continent,
        geopoliticalRegion: pub.geopoliticalRegion,
      });
    }).length;

    const pendingRecommendationsCount = recommendations.filter(
      (rec) =>
        (rec.status === 'SUBMITTED' || rec.status === 'UNDER_REVIEW') &&
        isLocationMatchedByDesk(desk, {
          country: rec.countryName,
          continent: rec.continent,
          geopoliticalRegion: rec.geopoliticalRegion,
          languages: rec.targetLanguages,
        })
    ).length;

    return {
      deskId: desk.id,
      deskNameAr: desk.nameAr,
      status: desk.status,
      languages: desk.languages,
      regionsCount: desk.regions.length,
      countriesCount: desk.countries.length,
      activeSupervisorsCount,
      publishersInScopeCount: pubsInScope.length,
      pendingVerificationCount,
      openReportsCount,
      pendingRecommendationsCount,
    };
  });
}

const AGENCY_ICON_MAP: Record<string, string> = {
  UN_OCHA: '🆘',
  WHO: '🏥',
  FAO_IPC: '🌾',
  UNHCR: '⛺',
  UNICEF: '🩺',
  WFP: '🍞',
  CIVIL_SOCIETY: '🤝',
};

export function recommendationToUnAgencyAlert(
  rec: InternationalRecommendationRecord
): UNAgencyAlert {
  return {
    id: rec.linkedRadarAlertId || `intl-rec-${rec.id}`,
    agency: rec.agencyCode,
    agencyNameAr: rec.organizationNameAr,
    agencyNameEn: rec.organizationNameEn,
    agencyIcon: AGENCY_ICON_MAP[rec.agencyCode] || '🌐',
    urgencyLevel: rec.urgencyLevel,
    headlineAr: rec.headlineAr,
    headlineEn: rec.headlineEn,
    countryName: rec.countryName,
    continent: rec.continent,
    geopoliticalRegion: rec.geopoliticalRegion,
    crisisNature: rec.crisisNature,
    humanitarianCluster: rec.humanitarianCluster,
    impactMetricAr: rec.impactMetricAr || undefined,
    impactMetricEn: rec.impactMetricEn || undefined,
    ipcPhase: rec.ipcPhase || undefined,
    whoGrade: rec.whoGrade || undefined,
    unResolutionOrReportRef: rec.officialRefNumber,
    officialReportUrl: rec.officialReportUrl,
    issuedDate: rec.issuedDate,
    summaryAr: rec.summaryAr,
    summaryEn: rec.summaryEn,
    aiUrgencyWeightBoost: rec.aiUrgencyWeightBoost,
    sourceOrigin: 'CURATED_INTERNATIONAL_RECOMMENDATION',
    recommendationId: rec.id,
  };
}
