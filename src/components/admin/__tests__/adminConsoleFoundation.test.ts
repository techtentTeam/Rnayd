import { describe, expect, it } from 'vitest';
import {
  DEFAULT_UNIFIED_FILTER_CRITERIA,
  applyUnifiedSmartFilterToAccounts,
  createCriteriaForProfile,
  formatCanonicalLanguageLabels,
  getSuggestedLanguagesForRegions,
  isLocationMatchedByDesk,
  normalizeCanonicalLanguages,
  recommendationToUnAgencyAlert,
} from '../../../../shared/adminFilterEngine';
import {
  RESTRICTION_TARGET_ROLE_TAB_LABELS,
  computeCompositeAccountKey,
  isFutureOrNullIsoDate,
  isRestrictionTypeAllowedForRole,
  resolveCanonicalRestrictionTargetRole,
} from '../../../../shared/adminRestrictionPolicy';
import { AdminConsoleStore } from '../../../../server/adminConsoleStore';
import type {
  AdminManagedAccountRow,
  InternationalRecommendationRecord,
  SupervisorDesk,
} from '../../../../shared/types';

describe('Admin Console Unified Smart Filter & Regional Desks', () => {
  const arabicDesk: SupervisorDesk = {
    id: 'desk-ar',
    nameAr: 'مكتب النطاق العربي',
    nameEn: 'Arabic Desk',
    languages: ['ar'],
    continents: ['ASIA', 'AFRICA'],
    regions: ['MIDDLE_EAST_LEVANT', 'NORTH_AFRICA_NILE'],
    countries: ['Yemen', 'Sudan', 'Syria'],
    status: 'ACTIVE',
    priority: 'HIGH',
    version: 1,
    createdBy: 'ADMIN',
    createdAt: '2026-08-28T00:00:00.000Z',
    updatedAt: '2026-08-28T00:00:00.000Z',
  };

  it('matches flexible shared-language regional desks accurately', () => {
    expect(
      isLocationMatchedByDesk(arabicDesk, {
        country: 'Sudan',
        geopoliticalRegion: 'NORTH_AFRICA_NILE',
        language: 'ar',
      })
    ).toBe(true);

    expect(
      isLocationMatchedByDesk(arabicDesk, {
        country: 'Sudan',
        geopoliticalRegion: 'NORTH_AFRICA_NILE',
        language: 'fr',
      })
    ).toBe(false);

    expect(
      isLocationMatchedByDesk(arabicDesk, {
        country: 'Haiti',
        geopoliticalRegion: 'CARIBBEAN',
        language: 'fr',
      })
    ).toBe(false);
  });

  it('applies unified smart filter screen mirror profiles across all 4 account roles', () => {
    const accounts: AdminManagedAccountRow[] = [
      {
        id: 'p1',
        role: 'PUBLISHER',
        name: 'صوت اليمن',
        country: 'Yemen',
        language: 'ar',
        status: 'ACTIVE',
        fairScore: 88,
        trustScore: 90,
        activeRestrictionsCount: 0,
        deskIds: ['desk-ar'],
      },
      {
        id: 's1',
        role: 'SPONSOR',
        name: 'مبادرة التكافل',
        country: 'Jordan',
        language: 'ar',
        status: 'RESTRICTED',
        fairScore: 70,
        trustScore: 65,
        activeRestrictionsCount: 1,
        deskIds: ['desk-ar'],
      },
      {
        id: 'u1',
        role: 'SUPPORTER',
        name: 'داعم ميداني',
        country: 'Sudan',
        language: 'ar',
        status: 'ACTIVE',
        activeRestrictionsCount: 0,
        deskIds: ['desk-ar'],
      },
    ];

    const pubCriteria = createCriteriaForProfile('PUBLISHER');
    expect(applyUnifiedSmartFilterToAccounts(accounts, pubCriteria).map((a) => a.id)).toEqual(['p1']);

    const adopterCriteria = createCriteriaForProfile('ADOPTER');
    expect(applyUnifiedSmartFilterToAccounts(accounts, adopterCriteria).map((a) => a.id)).toEqual(['s1']);

    const supporterCriteria = createCriteriaForProfile('SUPPORTER');
    expect(applyUnifiedSmartFilterToAccounts(accounts, supporterCriteria).map((a) => a.id)).toEqual(['u1']);

    const restrictedOnly = applyUnifiedSmartFilterToAccounts(accounts, {
      ...DEFAULT_UNIFIED_FILTER_CRITERIA,
      hasActiveRestrictions: 'YES',
    });
    expect(restrictedOnly.map((a) => a.id)).toEqual(['s1']);
  });

  it('transforms approved international recommendations into UN Radar alerts with source origin', () => {
    const rec: InternationalRecommendationRecord = {
      id: 'rec-001',
      orgCategory: 'GLOBAL_CIVIL_SOCIETY',
      agencyCode: 'CIVIL_SOCIETY',
      organizationNameAr: 'أطباء عبر الحدود',
      organizationNameEn: 'Global Med Relief',
      officialRefNumber: 'GCS-2026-88',
      officialReportUrl: 'https://reliefweb.int/report/sudan/sample',
      urgencyLevel: 'CRITICAL_MAX',
      continent: 'AFRICA',
      geopoliticalRegion: 'NORTH_AFRICA_NILE',
      countryName: 'Sudan',
      targetLanguages: ['ar', 'en'],
      crisisNature: 'HEALTH_EMERGENCY',
      humanitarianCluster: 'HEALTH_EPIDEMIC',
      headlineAr: 'إنذار كوليرا عاجل',
      headlineEn: 'Urgent Cholera Alert',
      summaryAr: 'ملخص عربي معتمد',
      summaryEn: 'Verified English summary',
      aiUrgencyWeightBoost: 1.5,
      issuedDate: '2026-12-20',
      status: 'APPROVED_LINKED',
      submittedBy: 'ADMIN',
      version: 1,
      createdAt: '2026-12-20T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z',
    };

    const alert = recommendationToUnAgencyAlert(rec);
    expect(alert.sourceOrigin).toBe('CURATED_INTERNATIONAL_RECOMMENDATION');
    expect(alert.recommendationId).toBe('rec-001');
    expect(alert.unResolutionOrReportRef).toBe('GCS-2026-88');
  });

  it('persists desks, expires outdated restrictions, and filters radar-linked recommendations in store', () => {
    const store = new AdminConsoleStore(null);
    store.upsertDesk(arabicDesk);
    expect(store.getDesk('desk-ar')?.nameAr).toBe('مكتب النطاق العربي');

    store.upsertRestriction({
      id: 'rst-exp',
      targetRole: 'SUPPORTER',
      targetId: 'u1',
      targetName: 'داعم',
      restrictionType: 'WARNING',
      reason: 'اختبار انتهاء تلقائي',
      status: 'ACTIVE',
      startsAt: '2026-01-01T00:00:00.000Z',
      expiresAt: '2026-01-02T00:00:00.000Z',
      imposedBy: 'ADMIN',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    const expired = store.purgeExpiredRestrictions(Date.parse('2026-06-01T00:00:00.000Z'));
    expect(expired).toBe(1);
    expect(store.getRestriction('rst-exp')?.status).toBe('EXPIRED');
  });

  it('enforces role-restriction compatibility, composite keys, future dates, and read-only expiry projection', () => {
    expect(isRestrictionTypeAllowedForRole('SUPERVISOR', 'REDUCE_SUPERVISOR_SCOPE')).toBe(true);
    expect(isRestrictionTypeAllowedForRole('PUBLISHER', 'REDUCE_SUPERVISOR_SCOPE')).toBe(false);
    expect(isRestrictionTypeAllowedForRole('SUPPORTER', 'HIDE_FROM_DIRECTORY')).toBe(false);
    expect(isRestrictionTypeAllowedForRole('PUBLISHER', 'HIDE_FROM_DIRECTORY')).toBe(true);
    expect(isRestrictionTypeAllowedForRole('SPONSOR', 'FREEZE_TIER_UPGRADE')).toBe(false);
    expect(isRestrictionTypeAllowedForRole('CONTENT_SUPPORTER', 'SUSPEND_ACCOUNT')).toBe(true);
    expect(isRestrictionTypeAllowedForRole('CONTENT_SUPPORTER', 'HIDE_FROM_DIRECTORY')).toBe(false);
    expect(resolveCanonicalRestrictionTargetRole('CONTENT_SUPPORTER')).toBe('CONTENT_SUPPORTER');
    expect(resolveCanonicalRestrictionTargetRole('CELEBRITY')).toBe('SPONSOR');
    expect(resolveCanonicalRestrictionTargetRole('SPONSOR')).toBe('SPONSOR');
    expect(resolveCanonicalRestrictionTargetRole('SUPPORTER')).toBe('SUPPORTER');
    expect(resolveCanonicalRestrictionTargetRole('PUBLISHER')).toBe('PUBLISHER');
    expect(resolveCanonicalRestrictionTargetRole('SUPERVISOR')).toBe('SUPERVISOR');
    expect(resolveCanonicalRestrictionTargetRole('UNKNOWN_ROLE')).toBeNull();
    expect(resolveCanonicalRestrictionTargetRole('')).toBeNull();
    expect(resolveCanonicalRestrictionTargetRole(undefined)).toBeNull();
    expect(RESTRICTION_TARGET_ROLE_TAB_LABELS.CONTENT_SUPPORTER).toBe('داعم المحتوى');

    expect(computeCompositeAccountKey('PUBLISHER', 'acc-1')).not.toBe(
      computeCompositeAccountKey('SUPPORTER', 'acc-1')
    );
    expect(computeCompositeAccountKey('CONTENT_SUPPORTER', 'acc-1')).not.toBe(
      computeCompositeAccountKey('SPONSOR', 'acc-1')
    );

    const refNow = Date.parse('2026-06-01T00:00:00.000Z');
    expect(isFutureOrNullIsoDate(null, refNow)).toBe(true);
    expect(isFutureOrNullIsoDate('2026-06-02T00:00:00.000Z', refNow)).toBe(true);
    expect(isFutureOrNullIsoDate('2026-05-31T23:59:59.000Z', refNow)).toBe(false);
    expect(isFutureOrNullIsoDate('not-a-date', refNow)).toBe(false);

    const store = new AdminConsoleStore(null);
    const expiredEvents: string[] = [];
    store.setOnRestrictionExpired((rec) => expiredEvents.push(rec.id));

    store.upsertRestriction({
      id: 'rst-cb-1',
      targetRole: 'SUPERVISOR',
      targetId: 'sup-1',
      targetName: 'مشرف تجريبي',
      restrictionType: 'SUSPEND_ACCOUNT',
      reason: 'اختبار تراجع الحالة',
      status: 'ACTIVE',
      startsAt: '2026-01-01T00:00:00.000Z',
      expiresAt: '2026-02-01T00:00:00.000Z',
      imposedBy: 'ADMIN',
      version: 1,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });

    // listRestrictions is read-only: projects EXPIRED without mutating stored record or firing callback
    const projected = store.listRestrictions(refNow);
    expect(projected.find((r) => r.id === 'rst-cb-1')?.status).toBe('EXPIRED');
    expect(store.getRestriction('rst-cb-1')?.status).toBe('ACTIVE');
    expect(expiredEvents).toEqual([]);

    // purgeExpiredRestrictions mutates, increments version, and invokes callback
    expect(store.purgeExpiredRestrictions(refNow)).toBe(1);
    expect(store.getRestriction('rst-cb-1')?.status).toBe('EXPIRED');
    expect(store.getRestriction('rst-cb-1')?.version).toBe(2);
    expect(expiredEvents).toEqual(['rst-cb-1']);

    // Cross-sector enforcement helpers
    store.upsertRestriction({
      id: 'rst-hide-pub',
      targetRole: 'PUBLISHER',
      targetId: 'pub-hidden-1',
      targetName: 'قناة مخفية',
      restrictionType: 'HIDE_FROM_DIRECTORY',
      reason: 'مراجعة إدارية مؤقتة',
      status: 'ACTIVE',
      startsAt: '2026-06-01T00:00:00.000Z',
      expiresAt: null,
      imposedBy: 'ADMIN',
      version: 1,
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    });
    expect(store.getHiddenPublisherIds(refNow).has('pub-hidden-1')).toBe(true);
    expect(store.hasActiveRestriction('PUBLISHER', 'pub-hidden-1', 'HIDE_FROM_DIRECTORY', refNow)).toBe(true);
    expect(store.hasActiveRestriction('SUPPORTER', 'pub-hidden-1', 'HIDE_FROM_DIRECTORY', refNow)).toBe(false);

    store.upsertAssignment({
      id: 'sup-99',
      accountId: 'acc-99',
      fullName: 'مشرف اختباري',
      email: 'Sup.Test@NoorAlAmani.org',
      deskRole: 'SUPERVISOR',
      deskIds: [],
      capabilities: {
        canReviewVerification: true,
        canResolveReports: true,
        canRestrictPublishers: false,
        canRestrictSupporters: false,
        canRestrictSponsors: false,
        canSubmitRecommendations: true,
        canApproveRecommendations: false,
        canManageTaxonomy: false,
        canSendNotifications: false,
      },
      constraints: {
        maxDailyDecisions: 20,
        allowExceptionalApproval: false,
        requireDualReviewForCritical: true,
      },
      status: 'SUSPENDED',
      decisionsToday: 0,
      mfaRequired: true,
      version: 1,
      assignedBy: 'ADMIN',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    });
    expect(store.findAssignmentByIdOrEmail('sup.test@nooralamani.org')?.status).toBe('SUSPENDED');
    expect(store.findAssignmentByIdOrEmail('acc-99')?.id).toBe('sup-99');

    // Verify cascade desk deletion captures unlinkedSupervisorIds and bumps assignment version
    store.upsertDesk(arabicDesk);
    store.upsertAssignment({
      id: 'sup-desk-1',
      accountId: 'acc-desk-1',
      fullName: 'مشرف مكتب عربي',
      email: 'desk1@nooralamani.org',
      deskRole: 'SUPERVISOR',
      deskIds: ['desk-ar'],
      capabilities: {
        canReviewVerification: true,
        canResolveReports: true,
        canRestrictPublishers: false,
        canRestrictSupporters: false,
        canRestrictSponsors: false,
        canSubmitRecommendations: true,
        canApproveRecommendations: false,
        canManageTaxonomy: false,
        canSendNotifications: false,
      },
      constraints: {
        maxDailyDecisions: 25,
        allowExceptionalApproval: false,
        requireDualReviewForCritical: true,
      },
      status: 'ACTIVE',
      decisionsToday: 0,
      mfaRequired: true,
      version: 1,
      assignedBy: 'ADMIN',
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    });
    const cascade = store.deleteDeskWithCascade('desk-ar');
    expect(cascade.deleted).toBe(true);
    expect(cascade.unlinkedSupervisorIds).toEqual(['sup-desk-1']);
    expect(store.getAssignment('sup-desk-1')?.deskIds).toEqual([]);
    expect(store.getAssignment('sup-desk-1')?.version).toBe(2);
    expect(store.deleteDeskWithCascade('non-existent-desk')).toEqual({
      deleted: false,
      unlinkedSupervisorIds: [],
    });

    // Verify canonical language SSOT ordering, deduplication, labels, and region suggestions
    expect(normalizeCanonicalLanguages(['sw', 'ar', 'fr', 'ar'])).toEqual(['ar', 'fr', 'sw']);
    expect(formatCanonicalLanguageLabels(['fr', 'ar', 'fr'])).toBe('العربية · الفرنسية');
    expect(getSuggestedLanguagesForRegions(['ARABIAN_PENINSULA', 'WEST_AFRICA_SAHEL'])).toEqual([
      'ar',
      'en',
      'fr',
    ]);
    expect(getSuggestedLanguagesForRegions([])).toEqual([]);
  });
});
