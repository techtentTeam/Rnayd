import crypto from 'crypto';
import type { Express } from 'express';
import { z } from 'zod';
import {
  AuthenticatedRequest,
  registerAccountSuspensionChecker,
  requireGovernanceRoles,
} from './governanceAuth.ts';
import { checkVersionPrecondition, formatETag } from './etagConcurrency.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';
import { AdminConsoleStore, adminConsoleStore } from './adminConsoleStore.ts';
import { v1Store } from './v1Store.ts';
import { verificationQueueStore } from './verificationQueueStore.ts';
import { invalidateUnRadarCache, registerApprovedRecommendationsProvider } from './unRadarRoutes.ts';
import { sanitizeAndVerifyOutboundUrl } from '../shared/outboundSecurity.ts';
import {
  DEFAULT_SUPERVISOR_CAPABILITIES,
  GEOPOLITICAL_REGION_DIRECTORY,
  SUPPORTED_LANGUAGE_CODES,
  computeDeskCoverageMetrics,
  normalizeCanonicalLanguages,
  recommendationToUnAgencyAlert,
  resolveMatchingDeskIds,
} from '../shared/adminFilterEngine.ts';
import {
  RESTRICTION_TARGET_ROLE_VALUES,
  computeCompositeAccountKey,
  isFutureOrNullIsoDate,
  isRestrictionTypeAllowedForRole,
  resolveCanonicalRestrictionTargetRole,
} from '../shared/adminRestrictionPolicy.ts';
import type {
  AccountRestrictionRecord,
  AdminManagedAccountRow,
  ContinentCode,
  GeopoliticalRegionCode,
  InternationalRecommendationRecord,
  Language,
  Publisher,
  ReportItem,
  RestrictionStatus,
  RestrictionTargetRole,
  SavedAdminFilterPreset,
  SupervisorAssignment,
  SupervisorDesk,
} from '../shared/types.ts';

const VALID_CONTINENTS = [
  'ASIA', 'AFRICA', 'EUROPE', 'NORTH_AMERICA', 'SOUTH_AMERICA', 'OCEANIA',
] as const;

const VALID_REGIONS = [
  'MIDDLE_EAST_LEVANT',
  'ARABIAN_PENINSULA',
  'SOUTH_ASIA',
  'SOUTHEAST_ASIA',
  'CENTRAL_ASIA',
  'EAST_ASIA',
  'HORN_OF_AFRICA',
  'NORTH_AFRICA_NILE',
  'CENTRAL_AFRICA',
  'WEST_AFRICA_SAHEL',
  'EAST_SOUTHERN_AFRICA',
  'EASTERN_EUROPE_BALKANS',
  'SOUTHERN_EUROPE_MED',
  'WESTERN_NORTHERN_EUROPE',
  'CARIBBEAN',
  'CENTRAL_AMERICA',
  'NORTHERN_AMERICA',
  'ANDEAN_REGION',
  'SOUTHERN_CONE_BRAZIL',
] as const;

const deskBodySchema = z.object({
  id: z.string().min(2).max(80).optional(),
  expectedVersion: z.number().int().min(1).optional(),
  nameAr: z.string().min(2).max(160),
  nameEn: z.string().min(2).max(160),
  languages: z.array(z.enum(SUPPORTED_LANGUAGE_CODES)).min(1).max(15),
  continents: z.array(z.enum(VALID_CONTINENTS)).max(6).default([]),
  regions: z.array(z.enum(VALID_REGIONS)).max(19).default([]),
  countries: z.array(z.string().min(1).max(80)).max(100).default([]),
  status: z.enum(['ACTIVE', 'PAUSED', 'ARCHIVED']).default('ACTIVE'),
  priority: z.enum(['HIGH', 'NORMAL', 'LOW']).default('NORMAL'),
  description: z.string().max(500).optional(),
});

const capabilitiesSchema = z.object({
  canReviewVerification: z.boolean().default(true),
  canResolveReports: z.boolean().default(true),
  canRestrictPublishers: z.boolean().default(false),
  canRestrictSupporters: z.boolean().default(false),
  canRestrictSponsors: z.boolean().default(false),
  canSubmitRecommendations: z.boolean().default(true),
  canApproveRecommendations: z.boolean().default(false),
  canManageTaxonomy: z.boolean().default(false),
  canSendNotifications: z.boolean().default(false),
});

const constraintsSchema = z.object({
  maxDailyDecisions: z.number().int().min(1).max(500).default(50),
  allowExceptionalApproval: z.boolean().default(false),
  requireDualReviewForCritical: z.boolean().default(true),
  delegationExpiresAt: z.string().max(64).nullable().optional(),
  allowedStartHourUtc: z.number().int().min(0).max(23).nullable().optional(),
  allowedEndHourUtc: z.number().int().min(0).max(23).nullable().optional(),
  notes: z.string().max(500).optional(),
});

const supervisorBodySchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(160),
  deskRole: z.enum(['SUPERVISOR', 'DESK_LEAD', 'AUDITOR']).default('SUPERVISOR'),
  deskIds: z.array(z.string().min(1).max(80)).max(25).default([]),
  capabilities: capabilitiesSchema.default(DEFAULT_SUPERVISOR_CAPABILITIES),
  constraints: constraintsSchema.default({
    maxDailyDecisions: 50,
    allowExceptionalApproval: false,
    requireDualReviewForCritical: true,
  }),
  status: z.enum(['ACTIVE', 'RESTRICTED', 'SUSPENDED']).default('ACTIVE'),
  mfaRequired: z.boolean().default(true),
});

const restrictionCreateSchema = z
  .object({
    targetRole: z.enum(RESTRICTION_TARGET_ROLE_VALUES),
    targetId: z.string().min(1).max(120),
    targetName: z.string().min(1).max(160).optional(),
    restrictionType: z.enum([
      'WARNING',
      'FREEZE_TIER_UPGRADE',
      'HIDE_FROM_DIRECTORY',
      'RESTRICT_REPORTS_VISITS',
      'SUSPEND_ACCOUNT',
      'REDUCE_SUPERVISOR_SCOPE',
    ]),
    reason: z.string().min(4).max(600),
    referenceId: z.string().max(120).nullable().optional(),
    expiresAt: z.string().max(64).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (!isRestrictionTypeAllowedForRole(data.targetRole, data.restrictionType)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['restrictionType'],
        message: 'RESTRICTION_TYPE_NOT_ALLOWED_FOR_ROLE',
      });
    }
    if (!isFutureOrNullIsoDate(data.expiresAt)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['expiresAt'],
        message: 'EXPIRES_AT_MUST_BE_FUTURE',
      });
    }
  });

const restrictionLiftSchema = z.object({
  liftReason: z.string().min(3).max(600),
  expectedVersion: z.number().int().min(1).optional(),
});

const recommendationBodySchema = z.object({
  orgCategory: z.enum([
    'UN_AGENCY',
    'GLOBAL_CIVIL_SOCIETY',
    'REGIONAL_INTERGOV',
    'HUMANITARIAN_RESEARCH',
  ]),
  agencyCode: z.enum(['UN_OCHA', 'WHO', 'FAO_IPC', 'UNHCR', 'UNICEF', 'WFP', 'CIVIL_SOCIETY']),
  organizationNameAr: z.string().min(2).max(160),
  organizationNameEn: z.string().min(2).max(160),
  officialRefNumber: z.string().min(2).max(120),
  officialReportUrl: z.string().url().max(600),
  urgencyLevel: z.enum(['CRITICAL_MAX', 'HIGH_EMERGENCY', 'ALERT', 'MONITORING']).default('HIGH_EMERGENCY'),
  continent: z.enum(VALID_CONTINENTS),
  geopoliticalRegion: z.enum(VALID_REGIONS),
  countryName: z.string().min(2).max(120),
  targetLanguages: z.array(z.enum(SUPPORTED_LANGUAGE_CODES)).min(1).max(15).default(['ar', 'en']),
  crisisNature: z.enum([
    'WAR_CONFLICT',
    'SIEGE_MANUFACTURED_FAMINE',
    'STATE_EXPROPRIATION_DISPLACEMENT',
    'REFUGEE_DISPLACEMENT',
    'ECONOMIC_COLLAPSE',
    'NATURAL_DISASTER',
    'CLIMATE_DROUGHT',
    'HEALTH_EMERGENCY',
    'FAMINE_FOOD_CRISIS',
  ]),
  humanitarianCluster: z.enum([
    'FOOD_SECURITY_NUTRITION',
    'HEALTH_EPIDEMIC',
    'WASH_WATER_SANITATION',
    'SHELTER_NFI',
    'CHILD_PROTECTION_EDUCATION',
    'EARLY_RECOVERY_LIVELIHOODS',
  ]),
  ipcPhase: z.enum(['PHASE_5_CATASTROPHE', 'PHASE_4_EMERGENCY', 'PHASE_3_CRISIS']).nullable().optional(),
  whoGrade: z.enum(['GRADE_3_EMERGENCY', 'GRADE_2_EMERGENCY', 'GRADE_1_EMERGENCY']).nullable().optional(),
  headlineAr: z.string().min(4).max(240),
  headlineEn: z.string().min(4).max(240),
  summaryAr: z.string().min(8).max(1500),
  summaryEn: z.string().min(8).max(1500),
  impactMetricAr: z.string().max(240).nullable().optional(),
  impactMetricEn: z.string().max(240).nullable().optional(),
  aiUrgencyWeightBoost: z.number().min(1).max(2.5).default(1.3),
  issuedDate: z.string().min(8).max(32),
  expiresAt: z.string().max(64).nullable().optional(),
  submitImmediately: z.boolean().optional(),
});

const recommendationStatusSchema = z.object({
  status: z.enum([
    'DRAFT',
    'SUBMITTED',
    'UNDER_REVIEW',
    'APPROVED_LINKED',
    'REJECTED',
    'ARCHIVED',
  ]),
  reviewerNotes: z.string().max(800).optional(),
});

const filterCriteriaSchema = z.object({
  screenProfile: z.enum(['HOME', 'DIRECTORY', 'PUBLISHER', 'ADOPTER', 'SUPPORTER', 'CUSTOM']).default('DIRECTORY'),
  searchQuery: z.string().max(160).default(''),
  accountRole: z.enum(['ALL', ...RESTRICTION_TARGET_ROLE_VALUES]).default('ALL'),
  accountStatus: z.enum(['ALL', 'ACTIVE', 'PENDING', 'DORMANT', 'RESTRICTED', 'SUSPENDED']).default('ALL'),
  continent: z.string().max(60).default('ALL'),
  geopoliticalRegion: z.string().max(60).default('ALL'),
  country: z.string().max(80).default(''),
  language: z.string().max(12).default('ALL'),
  crisisNature: z.string().max(60).default('ALL'),
  humanitarianCluster: z.string().max(60).default('ALL'),
  category: z.string().max(60).default('ALL'),
  entityType: z.string().max(60).default('ALL'),
  platform: z.string().max(40).default('ALL'),
  verificationTier: z.string().max(40).default('ALL'),
  lifecycleStage: z.string().max(60).default('ALL'),
  hasActiveRestrictions: z.enum(['ALL', 'YES', 'NO']).default('ALL'),
  deskId: z.string().max(120).default('ALL'),
  sortBy: z.string().max(60).default('NEWEST_ACCOUNT'),
});

const filterPresetSchema = z.object({
  name: z.string().min(2).max(120),
  screenProfile: z.enum(['HOME', 'DIRECTORY', 'PUBLISHER', 'ADOPTER', 'SUPPORTER', 'CUSTOM']),
  criteria: filterCriteriaSchema,
  isShared: z.boolean().default(true),
});

function buildSafeHttpsUrl(rawUrl: string): string | null {
  const checked = sanitizeAndVerifyOutboundUrl(rawUrl);
  if (!checked.isValid || !checked.safeUrl) return null;
  if (!checked.safeUrl.startsWith('https://')) return null;
  return checked.safeUrl;
}

function buildManagedAccountsSnapshot(
  store: AdminConsoleStore,
  desks: SupervisorDesk[]
): AdminManagedAccountRow[] {
  const activeRestrictions = store.listRestrictions().filter((r) => r.status === 'ACTIVE');
  const restrictionCountByTarget = new Map<string, number>();
  const suspendedTargetIds = new Set<string>();
  const restrictedTargetIds = new Set<string>();

  for (const r of activeRestrictions) {
    const key = computeCompositeAccountKey(r.targetRole, r.targetId);
    restrictionCountByTarget.set(key, (restrictionCountByTarget.get(key) || 0) + 1);
    if (r.restrictionType === 'SUSPEND_ACCOUNT') suspendedTargetIds.add(key);
    else if (r.restrictionType !== 'WARNING') restrictedTargetIds.add(key);
  }

  const rows: AdminManagedAccountRow[] = [];

  // 1. Publishers from authoritative V1 store
  const publishers = v1Store.listAllPublishers() as Publisher[];
  for (const pub of publishers) {
    const pubKey = computeCompositeAccountKey('PUBLISHER', pub.id);
    const activeCount = restrictionCountByTarget.get(pubKey) || 0;
    const baseStatus: AdminManagedAccountRow['status'] = suspendedTargetIds.has(pubKey)
      ? 'SUSPENDED'
      : restrictedTargetIds.has(pubKey)
        ? 'RESTRICTED'
        : pub.status === 'PENDING'
          ? 'PENDING'
          : pub.status === 'DORMANT_CHANNEL'
            ? 'DORMANT'
            : pub.status === 'SUSPENDED'
              ? 'SUSPENDED'
              : 'ACTIVE';

    const countryLabel = pub.countryName || pub.location;

    rows.push({
      id: pub.id,
      role: 'PUBLISHER',
      name: pub.name,
      country: countryLabel,
      continent: pub.continent,
      geopoliticalRegion: pub.geopoliticalRegion,
      platform: pub.platform,
      category: pub.category,
      entityType: pub.entityType,
      crisisNature: pub.crisisNature,
      humanitarianCluster: undefined,
      verificationTier: pub.verificationLevel,
      lifecycleStage: pub.lifecycleStage,
      status: baseStatus,
      fairScore: pub.fairScore,
      trustScore: pub.trustScore,
      totalVisits: pub.totalVisitsFromPlatform,
      activeRestrictionsCount: activeCount,
      deskIds: resolveMatchingDeskIds(desks, {
        country: countryLabel,
        continent: pub.continent,
        geopoliticalRegion: pub.geopoliticalRegion,
      }),
      createdAt: pub.joinedDate,
      updatedAt: pub.updatedAt || pub.lastPublishDate || pub.joinedDate,
      sourceRef: 'V1_DIRECTORY',
    });
  }

  // 2. Sponsors / Supporters from authoritative profiles store
  const profileRecords = v1Store.listAllProfiles() as unknown as Array<Record<string, unknown>>;
  for (const prof of profileRecords) {
    const id = typeof prof.id === 'string' ? prof.id : '';
    if (!id) continue;
    const mappedRole = resolveCanonicalRestrictionTargetRole(prof.role);
    if (!mappedRole || mappedRole === 'PUBLISHER' || mappedRole === 'SUPERVISOR') continue;

    const country = typeof prof.country === 'string' ? prof.country : undefined;
    const continent = typeof prof.continent === 'string' ? (prof.continent as ContinentCode) : undefined;
    const geopoliticalRegion =
      typeof prof.mainRegion === 'string'
        ? (prof.mainRegion as GeopoliticalRegionCode)
        : undefined;
    const language = typeof prof.preferredLanguage === 'string' ? (prof.preferredLanguage as Language) : undefined;

    const profKey = computeCompositeAccountKey(mappedRole, id);
    const activeCount = restrictionCountByTarget.get(profKey) || 0;
    const status: AdminManagedAccountRow['status'] = suspendedTargetIds.has(profKey)
      ? 'SUSPENDED'
      : restrictedTargetIds.has(profKey)
        ? 'RESTRICTED'
        : 'ACTIVE';

    rows.push({
      id,
      role: mappedRole,
      name: typeof prof.name === 'string' ? prof.name : id,
      email: typeof prof.email === 'string' ? prof.email : undefined,
      country,
      continent,
      geopoliticalRegion,
      language,
      status,
      trustScore: typeof prof.trustScore === 'number' ? prof.trustScore : 75,
      activeRestrictionsCount: activeCount,
      deskIds: resolveMatchingDeskIds(desks, {
        country,
        continent,
        geopoliticalRegion,
        language,
      }),
      updatedAt: typeof prof.updatedAt === 'string' ? prof.updatedAt : undefined,
      sourceRef: 'V1_PROFILES',
    });
  }

  // 3. Supervisor Assignments
  for (const sup of store.listAssignments()) {
    const supKey = computeCompositeAccountKey('SUPERVISOR', sup.id);
    const activeCount = restrictionCountByTarget.get(supKey) || 0;
    const status: AdminManagedAccountRow['status'] =
      sup.status === 'SUSPENDED' || suspendedTargetIds.has(supKey)
        ? 'SUSPENDED'
        : sup.status === 'RESTRICTED' || restrictedTargetIds.has(supKey)
          ? 'RESTRICTED'
          : 'ACTIVE';

    rows.push({
      id: sup.id,
      role: 'SUPERVISOR',
      name: sup.fullName,
      email: sup.email,
      status,
      activeRestrictionsCount: activeCount,
      deskIds: sup.deskIds,
      createdAt: sup.createdAt,
      updatedAt: sup.updatedAt,
      sourceRef: 'SUPERVISOR_ASSIGNMENTS',
    });
  }

  return rows;
}

function reconcileTargetStatusAfterRestrictionChange(
  store: AdminConsoleStore,
  targetRole: RestrictionTargetRole,
  targetId: string,
  referenceRecord: AccountRestrictionRecord,
  now: string
): void {
  if (targetRole === 'SUPERVISOR') {
    const sup = store.getAssignment(targetId);
    if (!sup) return;
    const activeForSup = store.listActiveRestrictionsForTarget(targetId, 'SUPERVISOR');
    const hasSuspend = activeForSup.some((r) => r.restrictionType === 'SUSPEND_ACCOUNT');
    const hasOperational = activeForSup.some(
      (r) => r.restrictionType !== 'WARNING' && r.restrictionType !== 'SUSPEND_ACCOUNT'
    );
    const nextStatus: SupervisorAssignment['status'] = hasSuspend
      ? 'SUSPENDED'
      : hasOperational
        ? 'RESTRICTED'
        : 'ACTIVE';
    if (sup.status !== nextStatus) {
      store.upsertAssignment({
        ...sup,
        status: nextStatus,
        version: sup.version + 1,
        updatedAt: now,
      });
    }
    return;
  }

  if (targetRole === 'PUBLISHER' && referenceRecord.restrictionType === 'SUSPEND_ACCOUNT') {
    const activeForPub = store.listActiveRestrictionsForTarget(targetId, 'PUBLISHER');
    const hasOtherSuspension = activeForPub.some((r) => r.restrictionType === 'SUSPEND_ACCOUNT');
    if (hasOtherSuspension) return;
    const prev = referenceRecord.previousTargetStatus;
    const restoreStatus: Publisher['status'] =
      prev === 'PENDING' || prev === 'DORMANT_CHANNEL' || prev === 'VERIFIED'
        ? prev
        : 'VERIFIED';
    v1Store.updatePublisherGovernanceStatus({
      publisherId: targetId,
      status: restoreStatus,
    });
  }
}

export function registerAdminConsoleRoutes(
  app: Express,
  deps: { store?: AdminConsoleStore; getReports?: () => ReportItem[] } = {}
): void {
  const store = deps.store ?? adminConsoleStore;
  const getReports = deps.getReports ?? (() => []);

  store.setOnRestrictionExpired((expired) => {
    const expiredNow = new Date().toISOString();
    reconcileTargetStatusAfterRestrictionChange(
      store,
      expired.targetRole,
      expired.targetId,
      expired,
      expiredNow
    );
    appendSovereignAuditRecord(
      'SYSTEM_SWEEPER',
      `انتهاء قيد تلقائي (${expired.restrictionType}) على حساب ${expired.targetRole}: ${expired.targetName}`,
      {
        restrictionId: expired.id,
        targetRole: expired.targetRole,
        targetId: expired.targetId,
        restrictionType: expired.restrictionType,
        expiresAt: expired.expiresAt,
        expiredAt: expiredNow,
        previousTargetStatus: expired.previousTargetStatus ?? null,
      }
    );
  });

  registerAccountSuspensionChecker((session) => {
    const candidateIds = [session.sub, session.recipientId].filter(
      (v): v is string => typeof v === 'string' && v.trim().length > 0
    );
    if (session.role === 'AUDITOR') {
      return candidateIds.some((id) => {
        const assignment = store.findAssignmentByIdOrEmail(id);
        return assignment?.status === 'SUSPENDED';
      });
    }
    const targetRole = resolveCanonicalRestrictionTargetRole(session.role);
    if (!targetRole) return false;
    return candidateIds.some((id) =>
      store.hasActiveRestriction(targetRole, id, 'SUSPEND_ACCOUNT')
    );
  });

  // Wire approved international recommendations directly into UN Radar endpoint
  registerApprovedRecommendationsProvider(() =>
    store.listApprovedRadarRecommendations().map(recommendationToUnAgencyAlert)
  );

  // --- Overview & Unified Snapshot ---
  app.get(
    '/api/admin/console/overview',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], {
      ssotReference: 'CMD-2026-ADMIN-CONSOLE-001',
    }),
    (_req: AuthenticatedRequest, res) => {
      const desks = store.listDesks();
      const assignments = store.listAssignments();
      const restrictions = store.listRestrictions();
      const recommendations = store.listRecommendations();
      const filterPresets = store.listFilterPresets();
      const accounts = buildManagedAccountsSnapshot(store, desks);
      const publishers = v1Store.listAllPublishers() as Publisher[];
      const verificationQueue = verificationQueueStore.getState().items;
      const reports = getReports();

      const coverage = computeDeskCoverageMetrics(
        desks,
        assignments,
        publishers,
        verificationQueue,
        reports,
        recommendations
      );

      res.json({
        status: 'ok',
        desks,
        assignments,
        restrictions,
        recommendations,
        filterPresets,
        accounts,
        coverage,
        summary: {
          activeDesksCount: desks.filter((d) => d.status === 'ACTIVE').length,
          activeSupervisorsCount: assignments.filter((a) => a.status === 'ACTIVE').length,
          activeRestrictionsCount: restrictions.filter((r) => r.status === 'ACTIVE').length,
          pendingRecommendationsCount: recommendations.filter(
            (r) => r.status === 'SUBMITTED' || r.status === 'UNDER_REVIEW'
          ).length,
          approvedLinkedRecommendationsCount: recommendations.filter(
            (r) => r.status === 'APPROVED_LINKED'
          ).length,
          totalManagedAccounts: accounts.length,
        },
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  // --- Supervisor Desks (Flexible Language / Region / Country) ---
  app.post(
    '/api/admin/desks',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-DESKS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = deskBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_DESK_PAYLOAD',
          details: parsed.error.flatten(),
        });
      }
      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const requestedId = parsed.data.id?.trim();
      const existing = requestedId ? store.getDesk(requestedId) : undefined;

      if (requestedId && !existing) {
        return res.status(404).json({
          error: 'DESK_NOT_FOUND',
          message: 'Cannot update a supervisor desk that does not exist.',
        });
      }

      if (existing) {
        const versionCheck = checkVersionPrecondition(existing.version, {
          ifMatchHeader: typeof req.headers['if-match'] === 'string' ? req.headers['if-match'] : undefined,
          expectedVersion: parsed.data.expectedVersion,
        });
        if (!versionCheck.ok) {
          return res.status(versionCheck.statusCode || 412).json({
            error: versionCheck.error || 'VERSION_CONFLICT',
            currentVersion: versionCheck.currentVersion,
            message: 'Desk version mismatch. Refresh before saving changes.',
          });
        }
      }

      const id = existing ? existing.id : `desk-${crypto.randomBytes(4).toString('hex')}`;
      const normalizedNameAr = parsed.data.nameAr.trim().toLowerCase();
      const normalizedNameEn = parsed.data.nameEn.trim().toLowerCase();
      const duplicate = store
        .listDesks()
        .find(
          (d) =>
            d.id !== id &&
            (d.nameAr.trim().toLowerCase() === normalizedNameAr ||
              d.nameEn.trim().toLowerCase() === normalizedNameEn)
        );
      if (duplicate) {
        return res.status(409).json({
          error: 'DESK_NAME_CONFLICT',
          message: 'يوجد مكتب إشراف آخر بنفس الاسم العربي أو الإنجليزي.',
        });
      }

      const derivedContinents =
        parsed.data.regions.length > 0
          ? Array.from(
              new Set(
                parsed.data.regions
                  .map((r) => GEOPOLITICAL_REGION_DIRECTORY.find((item) => item.code === r)?.continent)
                  .filter((c): c is ContinentCode => Boolean(c))
              )
            )
          : parsed.data.countries.length === 0
            ? []
            : parsed.data.continents;

      const desk: SupervisorDesk = {
        id,
        nameAr: parsed.data.nameAr.trim(),
        nameEn: parsed.data.nameEn.trim(),
        languages: normalizeCanonicalLanguages(parsed.data.languages),
        continents: derivedContinents,
        regions: parsed.data.regions,
        countries: parsed.data.countries.map((c) => c.trim()).filter(Boolean),
        status: parsed.data.status,
        priority: parsed.data.priority,
        description: parsed.data.description?.trim(),
        version: existing ? existing.version + 1 : 1,
        createdBy: existing ? existing.createdBy : actor,
        createdAt: existing ? existing.createdAt : now,
        updatedAt: now,
      };

      const saved = store.upsertDesk(desk);
      res.setHeader('ETag', formatETag(saved.version));
      appendSovereignAuditRecord(
        actor,
        existing ? `تحديث مكتب إشراف (${saved.nameAr})` : `إنشاء مكتب إشراف جديد (${saved.nameAr})`,
        {
          deskId: saved.id,
          languages: saved.languages,
          regions: saved.regions,
          countriesCount: saved.countries.length,
          status: saved.status,
          version: saved.version,
        }
      );
      res.status(existing ? 200 : 201).json({ status: 'ok', desk: saved });
    }
  );

  app.delete(
    '/api/admin/desks/:id',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-DESKS-002' }),
    (req: AuthenticatedRequest, res) => {
      const id = String(req.params.id || '').trim();
      const existing = store.getDesk(id);
      if (!existing) {
        return res.status(404).json({ error: 'DESK_NOT_FOUND' });
      }
      const { unlinkedSupervisorIds } = store.deleteDeskWithCascade(id);
      appendSovereignAuditRecord(
        req.authSession?.sub || 'ADMIN',
        `حذف مكتب إشراف (${existing.nameAr})`,
        {
          deskId: id,
          unlinkedSupervisorsCount: unlinkedSupervisorIds.length,
          unlinkedSupervisorIds,
        }
      );
      res.json({ status: 'ok', deletedId: id });
    }
  );

  // --- Supervisor Assignments & RBAC Capabilities/Constraints ---
  app.post(
    '/api/admin/supervisors',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-SUPERVISORS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = supervisorBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_SUPERVISOR_PAYLOAD',
          details: parsed.error.flatten(),
        });
      }
      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const id = `sup-${crypto.randomBytes(4).toString('hex')}`;
      const assignment: SupervisorAssignment = {
        id,
        accountId: `acc-${crypto.randomBytes(4).toString('hex')}`,
        fullName: parsed.data.fullName.trim(),
        email: parsed.data.email.trim().toLowerCase(),
        deskRole: parsed.data.deskRole,
        deskIds: parsed.data.deskIds.filter((dId) => Boolean(store.getDesk(dId))),
        capabilities: parsed.data.capabilities,
        constraints: parsed.data.constraints,
        status: parsed.data.status,
        decisionsToday: 0,
        mfaRequired: parsed.data.mfaRequired,
        version: 1,
        assignedBy: actor,
        createdAt: now,
        updatedAt: now,
      };

      const saved = store.upsertAssignment(assignment);
      appendSovereignAuditRecord(
        actor,
        `تعيين مشرف إقليمي جديد (${saved.fullName})`,
        {
          supervisorId: saved.id,
          deskRole: saved.deskRole,
          deskIds: saved.deskIds,
          maxDailyDecisions: saved.constraints.maxDailyDecisions,
        }
      );
      res.status(201).json({ status: 'ok', assignment: saved });
    }
  );

  app.patch(
    '/api/admin/supervisors/:id',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-SUPERVISORS-002' }),
    (req: AuthenticatedRequest, res) => {
      const id = String(req.params.id || '').trim();
      const existing = store.getAssignment(id);
      if (!existing) {
        return res.status(404).json({ error: 'SUPERVISOR_NOT_FOUND' });
      }
      const parsed = supervisorBodySchema.partial().safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_SUPERVISOR_UPDATE',
          details: parsed.error.flatten(),
        });
      }
      if (parsed.data.status) {
        const activeForSup = store.listActiveRestrictionsForTarget(existing.id, 'SUPERVISOR');
        const hasSuspend = activeForSup.some((r) => r.restrictionType === 'SUSPEND_ACCOUNT');
        const hasOperational = activeForSup.some(
          (r) => r.restrictionType !== 'WARNING' && r.restrictionType !== 'SUSPEND_ACCOUNT'
        );
        if (hasSuspend && parsed.data.status !== 'SUSPENDED') {
          return res.status(409).json({
            error: 'SUPERVISOR_STATUS_LOCKED_BY_RESTRICTION',
            message: 'Cannot override supervisor status while an active SUSPEND_ACCOUNT restriction exists.',
          });
        }
        if (hasOperational && parsed.data.status === 'ACTIVE') {
          return res.status(409).json({
            error: 'SUPERVISOR_STATUS_LOCKED_BY_RESTRICTION',
            message: 'Cannot set supervisor status to ACTIVE while an active operational restriction exists.',
          });
        }
      }
      const now = new Date().toISOString();
      const updated: SupervisorAssignment = {
        ...existing,
        ...(parsed.data.fullName ? { fullName: parsed.data.fullName.trim() } : {}),
        ...(parsed.data.email ? { email: parsed.data.email.trim().toLowerCase() } : {}),
        ...(parsed.data.deskRole ? { deskRole: parsed.data.deskRole } : {}),
        ...(parsed.data.deskIds
          ? { deskIds: parsed.data.deskIds.filter((dId) => Boolean(store.getDesk(dId))) }
          : {}),
        ...(parsed.data.capabilities ? { capabilities: parsed.data.capabilities } : {}),
        ...(parsed.data.constraints ? { constraints: parsed.data.constraints } : {}),
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(typeof parsed.data.mfaRequired === 'boolean' ? { mfaRequired: parsed.data.mfaRequired } : {}),
        version: existing.version + 1,
        updatedAt: now,
      };

      const saved = store.upsertAssignment(updated);
      appendSovereignAuditRecord(
        req.authSession?.sub || 'ADMIN',
        `تحديث صلاحيات/قيود المشرف (${saved.fullName})`,
        {
          supervisorId: saved.id,
          status: saved.status,
          deskIds: saved.deskIds,
          deskRole: saved.deskRole,
        }
      );
      res.json({ status: 'ok', assignment: saved });
    }
  );

  // --- Account Restrictions (Publisher / Sponsor / Supporter / Supervisor) ---
  app.post(
    '/api/admin/restrictions',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = restrictionCreateSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_RESTRICTION_PAYLOAD',
          details: parsed.error.flatten(),
        });
      }

      const targetId = parsed.data.targetId.trim();
      const targetRole = parsed.data.targetRole;
      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';

      let authoritativeName = '';
      let previousTargetStatus: string | null = null;

      if (targetRole === 'PUBLISHER') {
        const pub = (v1Store.listAllPublishers() as Publisher[]).find((p) => p.id === targetId);
        if (!pub) {
          return res.status(404).json({ error: 'TARGET_ACCOUNT_NOT_FOUND' });
        }
        authoritativeName = pub.name;
        if (pub.status === 'SUSPENDED') {
          const priorSuspend = store
            .listActiveRestrictionsForTarget(targetId, 'PUBLISHER')
            .find((r) => r.restrictionType === 'SUSPEND_ACCOUNT' && r.previousTargetStatus);
          previousTargetStatus = priorSuspend?.previousTargetStatus || 'VERIFIED';
        } else {
          previousTargetStatus = pub.status;
        }
        if (parsed.data.restrictionType === 'SUSPEND_ACCOUNT') {
          const syncRes = v1Store.updatePublisherGovernanceStatus({
            publisherId: targetId,
            status: 'SUSPENDED',
          });
          if (!syncRes.ok) {
            return res.status(syncRes.statusCode).json({ error: syncRes.error });
          }
        }
      } else if (targetRole === 'SUPERVISOR') {
        const sup = store.getAssignment(targetId);
        if (!sup) {
          return res.status(404).json({ error: 'TARGET_ACCOUNT_NOT_FOUND' });
        }
        authoritativeName = sup.fullName;
        previousTargetStatus = sup.status;
      } else {
        const profileRecords = v1Store.listAllProfiles() as unknown as Array<Record<string, unknown>>;
        const prof = profileRecords.find((p) => p.id === targetId);
        if (!prof) {
          return res.status(404).json({ error: 'TARGET_ACCOUNT_NOT_FOUND' });
        }
        const mappedRole = resolveCanonicalRestrictionTargetRole(prof.role);
        if (!mappedRole) {
          return res.status(409).json({
            error: 'TARGET_ROLE_UNKNOWN_OR_INVALID',
            message: 'Target profile has a missing or unrecognized role.',
          });
        }
        if (mappedRole !== targetRole) {
          return res.status(409).json({ error: 'TARGET_ROLE_MISMATCH' });
        }
        authoritativeName =
          typeof prof.name === 'string' && prof.name.trim() ? prof.name.trim() : targetId;
        previousTargetStatus = 'ACTIVE';
      }

      const restriction: AccountRestrictionRecord = {
        id: `rst-${crypto.randomBytes(4).toString('hex')}`,
        targetRole,
        targetId,
        targetName: authoritativeName,
        restrictionType: parsed.data.restrictionType,
        reason: parsed.data.reason.trim(),
        referenceId: parsed.data.referenceId?.trim() || null,
        status: 'ACTIVE' as RestrictionStatus,
        startsAt: now,
        expiresAt: parsed.data.expiresAt?.trim() || null,
        imposedBy: actor,
        previousTargetStatus,
        version: 1,
        createdAt: now,
        updatedAt: now,
      };

      const saved = store.upsertRestriction(restriction);
      if (saved.targetRole === 'SUPERVISOR') {
        reconcileTargetStatusAfterRestrictionChange(store, 'SUPERVISOR', saved.targetId, saved, now);
      }

      appendSovereignAuditRecord(
        actor,
        `فرض قيد (${saved.restrictionType}) على حساب ${saved.targetRole}: ${saved.targetName}`,
        {
          restrictionId: saved.id,
          targetId: saved.targetId,
          targetRole: saved.targetRole,
          previousTargetStatus: saved.previousTargetStatus,
          reason: saved.reason,
          expiresAt: saved.expiresAt,
          version: saved.version,
        }
      );

      res.status(201).json({ status: 'ok', restriction: saved });
    }
  );

  app.post(
    '/api/admin/restrictions/:id/lift',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-002' }),
    (req: AuthenticatedRequest, res) => {
      store.purgeExpiredRestrictions();
      const id = String(req.params.id || '').trim();
      const existing = store.getRestriction(id);
      if (!existing) {
        return res.status(404).json({ error: 'RESTRICTION_NOT_FOUND' });
      }
      if (existing.status !== 'ACTIVE') {
        return res.status(409).json({
          error: 'RESTRICTION_NOT_ACTIVE',
          status: existing.status,
        });
      }
      const parsed = restrictionLiftSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'LIFT_REASON_REQUIRED' });
      }
      const currentVersion = existing.version || 1;
      const versionCheck = checkVersionPrecondition(currentVersion, {
        ifMatchHeader: req.header('if-match'),
        expectedVersion: parsed.data.expectedVersion,
      });
      if (!versionCheck.ok) {
        res.setHeader('ETag', formatETag(currentVersion));
        return res.status(versionCheck.statusCode || 412).json({
          error: 'VERSION_CONFLICT',
          message: 'Restriction version mismatch. Refresh before lifting.',
          currentVersion,
          currentETag: formatETag(currentVersion),
        });
      }

      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const updated: AccountRestrictionRecord = {
        ...existing,
        status: 'LIFTED',
        liftedBy: actor,
        liftReason: parsed.data.liftReason.trim(),
        liftedAt: now,
        version: currentVersion + 1,
        updatedAt: now,
      };
      const saved = store.upsertRestriction(updated);
      res.setHeader('ETag', formatETag(saved.version || 1));
      reconcileTargetStatusAfterRestrictionChange(
        store,
        saved.targetRole,
        saved.targetId,
        saved,
        now
      );

      appendSovereignAuditRecord(
        actor,
        `رفع قيد عن حساب ${saved.targetRole}: ${saved.targetName}`,
        {
          restrictionId: saved.id,
          previousStatus: existing.status,
          liftReason: saved.liftReason,
          version: saved.version,
        }
      );
      res.json({ status: 'ok', restriction: saved });
    }
  );

  // --- International Recommendations Intake & UN Radar Link ---
  app.post(
    '/api/admin/recommendations',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-INTL-RECS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = recommendationBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_RECOMMENDATION_PAYLOAD',
          details: parsed.error.flatten(),
        });
      }
      const safeUrl = buildSafeHttpsUrl(parsed.data.officialReportUrl);
      if (!safeUrl) {
        return res.status(400).json({
          error: 'UNSAFE_REPORT_URL',
          message: 'Official report URL must be a valid public https:// URL.',
        });
      }
      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const id = `rec-${crypto.randomBytes(4).toString('hex')}`;

      const rec: InternationalRecommendationRecord = {
        id,
        orgCategory: parsed.data.orgCategory,
        agencyCode: parsed.data.agencyCode,
        organizationNameAr: parsed.data.organizationNameAr.trim(),
        organizationNameEn: parsed.data.organizationNameEn.trim(),
        officialRefNumber: parsed.data.officialRefNumber.trim(),
        officialReportUrl: safeUrl,
        urgencyLevel: parsed.data.urgencyLevel,
        continent: parsed.data.continent,
        geopoliticalRegion: parsed.data.geopoliticalRegion,
        countryName: parsed.data.countryName.trim(),
        targetLanguages: normalizeCanonicalLanguages(parsed.data.targetLanguages),
        crisisNature: parsed.data.crisisNature,
        humanitarianCluster: parsed.data.humanitarianCluster,
        ipcPhase: parsed.data.ipcPhase || null,
        whoGrade: parsed.data.whoGrade || null,
        headlineAr: parsed.data.headlineAr.trim(),
        headlineEn: parsed.data.headlineEn.trim(),
        summaryAr: parsed.data.summaryAr.trim(),
        summaryEn: parsed.data.summaryEn.trim(),
        impactMetricAr: parsed.data.impactMetricAr?.trim() || null,
        impactMetricEn: parsed.data.impactMetricEn?.trim() || null,
        aiUrgencyWeightBoost: parsed.data.aiUrgencyWeightBoost,
        issuedDate: parsed.data.issuedDate,
        expiresAt: parsed.data.expiresAt || null,
        status: parsed.data.submitImmediately ? 'SUBMITTED' : 'DRAFT',
        submittedBy: actor,
        version: 1,
        createdAt: now,
        updatedAt: now,
      };

      const saved = store.upsertRecommendation(rec);
      appendSovereignAuditRecord(
        actor,
        `رفع توصية دولية جديدة (${saved.organizationNameAr} — ${saved.officialRefNumber})`,
        {
          recommendationId: saved.id,
          orgCategory: saved.orgCategory,
          countryName: saved.countryName,
          status: saved.status,
        }
      );
      res.status(201).json({ status: 'ok', recommendation: saved });
    }
  );

  app.post(
    '/api/admin/recommendations/:id/status',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-INTL-RECS-002' }),
    (req: AuthenticatedRequest, res) => {
      const id = String(req.params.id || '').trim();
      const existing = store.getRecommendation(id);
      if (!existing) {
        return res.status(404).json({ error: 'RECOMMENDATION_NOT_FOUND' });
      }
      const parsed = recommendationStatusSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'INVALID_STATUS_TRANSITION' });
      }

      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const nextStatus = parsed.data.status;
      const linkedRadarAlertId =
        nextStatus === 'APPROVED_LINKED'
          ? existing.linkedRadarAlertId || `intl-rec-${existing.id}`
          : existing.linkedRadarAlertId || null;

      const updated: InternationalRecommendationRecord = {
        ...existing,
        status: nextStatus,
        reviewerNotes: parsed.data.reviewerNotes?.trim() || existing.reviewerNotes || null,
        linkedRadarAlertId,
        reviewedBy: actor,
        reviewedAt: now,
        version: existing.version + 1,
        updatedAt: now,
      };

      const saved = store.upsertRecommendation(updated);

      // Immediately refresh UN Radar cache whenever link eligibility changes
      invalidateUnRadarCache();

      appendSovereignAuditRecord(
        actor,
        `تحديث حالة التوصية الدولية (${saved.officialRefNumber}) إلى ${saved.status}`,
        {
          recommendationId: saved.id,
          previousStatus: existing.status,
          nextStatus: saved.status,
          linkedRadarAlertId: saved.linkedRadarAlertId,
        }
      );
      res.json({ status: 'ok', recommendation: saved });
    }
  );

  // --- Saved Smart Filter Presets ---
  app.post(
    '/api/admin/filter-presets',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-FILTERS-001' }),
    (req: AuthenticatedRequest, res) => {
      const parsed = filterPresetSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_FILTER_PRESET',
          details: parsed.error.flatten(),
        });
      }
      const now = new Date().toISOString();
      const actor = req.authSession?.sub || 'ADMIN';
      const preset: SavedAdminFilterPreset = {
        id: `fpr-${crypto.randomBytes(4).toString('hex')}`,
        name: parsed.data.name.trim(),
        screenProfile: parsed.data.screenProfile,
        criteria: parsed.data.criteria as unknown as SavedAdminFilterPreset['criteria'],
        isShared: parsed.data.isShared,
        createdBy: actor,
        createdAt: now,
        updatedAt: now,
      };
      const saved = store.upsertFilterPreset(preset);
      res.status(201).json({ status: 'ok', preset: saved });
    }
  );

  app.delete(
    '/api/admin/filter-presets/:id',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'CMD-2026-ADMIN-FILTERS-002' }),
    (req: AuthenticatedRequest, res) => {
      const id = String(req.params.id || '').trim();
      const deleted = store.deleteFilterPreset(id);
      if (!deleted) return res.status(404).json({ error: 'FILTER_PRESET_NOT_FOUND' });
      res.json({ status: 'ok', deletedId: id });
    }
  );
}
