import { useState, useCallback, useEffect, useMemo } from 'react';
import { adminConsoleApi } from '../services/adminConsoleApi';
import {
  DEFAULT_UNIFIED_FILTER_CRITERIA,
  applyUnifiedSmartFilterToAccounts,
  createCriteriaForProfile,
} from '../../shared/adminFilterEngine';
import type {
  AccountRestrictionRecord,
  AdminManagedAccountRow,
  DeskCoverageMetric,
  InternationalRecommendationRecord,
  Publisher,
  RecommendationStatus,
  RestrictionTargetRole,
  RestrictionType,
  SavedAdminFilterPreset,
  SmartFilterScreenProfile,
  SupervisorAssignment,
  SupervisorCapabilities,
  SupervisorConstraints,
  SupervisorDesk,
  SupervisorDeskRole,
  UnifiedSmartFilterCriteria,
} from '../../shared/types';

interface UseAdminConsoleParams {
  enabled: boolean;
  localPublishers: Publisher[];
}

export function useAdminConsole({ enabled, localPublishers }: UseAdminConsoleParams) {
  const [desks, setDesks] = useState<SupervisorDesk[]>([]);
  const [assignments, setAssignments] = useState<SupervisorAssignment[]>([]);
  const [restrictions, setRestrictions] = useState<AccountRestrictionRecord[]>([]);
  const [recommendations, setRecommendations] = useState<InternationalRecommendationRecord[]>([]);
  const [filterPresets, setFilterPresets] = useState<SavedAdminFilterPreset[]>([]);
  const [serverAccounts, setServerAccounts] = useState<AdminManagedAccountRow[]>([]);
  const [coverage, setCoverage] = useState<DeskCoverageMetric[]>([]);
  const [summary, setSummary] = useState({
    activeDesksCount: 0,
    activeSupervisorsCount: 0,
    activeRestrictionsCount: 0,
    pendingRecommendationsCount: 0,
    approvedLinkedRecommendationsCount: 0,
    totalManagedAccounts: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [consoleError, setConsoleError] = useState<string | null>(null);
  const [consoleNotice, setConsoleNotice] = useState<string | null>(null);

  const [filterCriteria, setFilterCriteria] = useState<UnifiedSmartFilterCriteria>(
    DEFAULT_UNIFIED_FILTER_CRITERIA
  );

  const refreshConsole = useCallback(async () => {
    if (!enabled) return;
    setIsLoading(true);
    setConsoleError(null);
    const res = await adminConsoleApi.fetchOverview();
    if (!res.ok || !res.data) {
      setConsoleError(res.error || 'تعذر تحميل بيانات مركز الإدارة.');
    } else {
      setDesks(res.data.desks);
      setAssignments(res.data.assignments);
      setRestrictions(res.data.restrictions);
      setRecommendations(res.data.recommendations);
      setFilterPresets(res.data.filterPresets);
      setServerAccounts(res.data.accounts);
      setCoverage(res.data.coverage);
      setSummary(res.data.summary);
    }
    setIsLoading(false);
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    void refreshConsole();
  }, [enabled, refreshConsole]);

  const clearFeedback = useCallback(() => {
    setConsoleError(null);
    setConsoleNotice(null);
  }, []);

  // Merge server accounts with any locally visible publishers not yet synced
  const allAccounts = useMemo<AdminManagedAccountRow[]>(() => {
    const byKey = new Map<string, AdminManagedAccountRow>();
    for (const acc of serverAccounts) {
      byKey.set(`${acc.role}:${acc.id}`, acc);
    }
    for (const pub of localPublishers) {
      const k = `PUBLISHER:${pub.id}`;
      if (!byKey.has(k)) {
        byKey.set(k, {
          id: pub.id,
          role: 'PUBLISHER',
          name: pub.name,
          country: pub.countryName || pub.location,
          continent: pub.continent,
          geopoliticalRegion: pub.geopoliticalRegion,
          platform: pub.platform,
          category: pub.category,
          entityType: pub.entityType,
          crisisNature: pub.crisisNature,
          verificationTier: pub.verificationLevel,
          lifecycleStage: pub.lifecycleStage,
          status:
            pub.status === 'PENDING'
              ? 'PENDING'
              : pub.status === 'DORMANT_CHANNEL'
                ? 'DORMANT'
                : pub.status === 'SUSPENDED'
                  ? 'SUSPENDED'
                  : 'ACTIVE',
          fairScore: pub.fairScore,
          trustScore: pub.trustScore,
          totalVisits: pub.totalVisitsFromPlatform,
          activeRestrictionsCount: 0,
          deskIds: [],
          createdAt: pub.joinedDate,
          updatedAt: pub.updatedAt || pub.lastPublishDate || pub.joinedDate,
          sourceRef: 'LOCAL_CACHE',
        });
      }
    }
    return Array.from(byKey.values());
  }, [serverAccounts, localPublishers]);

  const filteredAccounts = useMemo(
    () => applyUnifiedSmartFilterToAccounts(allAccounts, filterCriteria),
    [allAccounts, filterCriteria]
  );

  const selectScreenProfile = useCallback((profile: SmartFilterScreenProfile) => {
    setFilterCriteria(createCriteriaForProfile(profile));
  }, []);

  const updateFilterCriteria = useCallback(
    (patch: Partial<UnifiedSmartFilterCriteria>) => {
      setFilterCriteria((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const resetFilterCriteria = useCallback(() => {
    setFilterCriteria(DEFAULT_UNIFIED_FILTER_CRITERIA);
  }, []);

  const applySavedPreset = useCallback((preset: SavedAdminFilterPreset) => {
    setFilterCriteria({ ...DEFAULT_UNIFIED_FILTER_CRITERIA, ...preset.criteria });
    setConsoleNotice(`تم تطبيق قالب الفلترة: ${preset.name}`);
  }, []);

  const handleSaveDesk = useCallback(
    async (
      payload: Omit<SupervisorDesk, 'id' | 'version' | 'createdBy' | 'createdAt' | 'updatedAt'> & {
        id?: string;
        expectedVersion?: number;
      }
    ): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.saveDesk(payload);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر حفظ مكتب الإشراف.');
        return false;
      }
      setConsoleNotice(payload.id ? 'تم تحديث مكتب الإشراف بنجاح.' : 'تم إنشاء مكتب الإشراف الجديد.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleDeleteDesk = useCallback(
    async (id: string): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.deleteDesk(id);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر حذف مكتب الإشراف.');
        return false;
      }
      setConsoleNotice('تم حذف مكتب الإشراف وفك ارتباطه تلقائياً.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleCreateSupervisor = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      deskRole: SupervisorDeskRole;
      deskIds: string[];
      capabilities: SupervisorCapabilities;
      constraints: SupervisorConstraints;
      status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
      mfaRequired: boolean;
    }): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.createSupervisor(payload);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر تعيين المشرف.');
        return false;
      }
      setConsoleNotice('تم تسجيل المشرف الإقليمي وربط صلاحياته وقيوده.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleUpdateSupervisor = useCallback(
    async (
      id: string,
      payload: Partial<{
        deskRole: SupervisorDeskRole;
        deskIds: string[];
        capabilities: SupervisorCapabilities;
        constraints: SupervisorConstraints;
        status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
        mfaRequired: boolean;
      }>
    ): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.updateSupervisor(id, payload);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر تحديث بيانات المشرف.');
        return false;
      }
      setConsoleNotice('تم تحديث صلاحيات وقيود المشرف.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleImposeRestriction = useCallback(
    async (payload: {
      targetRole: RestrictionTargetRole;
      targetId: string;
      targetName: string;
      restrictionType: RestrictionType;
      reason: string;
      referenceId?: string | null;
      expiresAt?: string | null;
    }): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.imposeRestriction(payload);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر فرض القيد الإداري.');
        return false;
      }
      setConsoleNotice(`تم فرض القيد الإداري على (${payload.targetName}) وتوثيقه في سجل التدقيق.`);
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleLiftRestriction = useCallback(
    async (id: string, liftReason: string, expectedVersion?: number): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.liftRestriction(id, liftReason, expectedVersion);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر رفع القيد.');
        return false;
      }
      setConsoleNotice('تم رفع القيد وتحديث حالة الحساب وسجل التدقيق.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleCreateRecommendation = useCallback(
    async (
      payload: Omit<
        InternationalRecommendationRecord,
        'id' | 'status' | 'linkedRadarAlertId' | 'submittedBy' | 'reviewedBy' | 'reviewedAt' | 'version' | 'createdAt' | 'updatedAt'
      > & { submitImmediately?: boolean }
    ): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.createRecommendation(payload);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر رفع التوصية الدولية.');
        return false;
      }
      setConsoleNotice('تم حفظ التوصية الدولية في منظومة المراجعة.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleUpdateRecommendationStatus = useCallback(
    async (id: string, status: RecommendationStatus, reviewerNotes?: string): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.updateRecommendationStatus(id, status, reviewerNotes);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر تحديث حالة التوصية الدولية.');
        return false;
      }
      setConsoleNotice(
        status === 'APPROVED_LINKED'
          ? 'تم اعتماد التوصية الدولية وربطها مباشرة برادار الأمم المتحدة.'
          : 'تم تحديث حالة التوصية الدولية.'
      );
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  const handleSaveFilterPreset = useCallback(
    async (name: string, isShared: boolean): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.saveFilterPreset({
        name,
        screenProfile: filterCriteria.screenProfile,
        criteria: filterCriteria,
        isShared,
      });
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر حفظ قالب الفلترة.');
        return false;
      }
      setConsoleNotice(`تم حفظ قالب الفلترة "${name}".`);
      await refreshConsole();
      return true;
    },
    [clearFeedback, filterCriteria, refreshConsole]
  );

  const handleDeleteFilterPreset = useCallback(
    async (id: string): Promise<boolean> => {
      setIsMutating(true);
      clearFeedback();
      const res = await adminConsoleApi.deleteFilterPreset(id);
      setIsMutating(false);
      if (!res.ok) {
        setConsoleError(res.error || 'تعذر حذف قالب الفلترة.');
        return false;
      }
      setConsoleNotice('تم حذف قالب الفلترة.');
      await refreshConsole();
      return true;
    },
    [clearFeedback, refreshConsole]
  );

  return {
    desks,
    assignments,
    restrictions,
    recommendations,
    filterPresets,
    allAccounts,
    filteredAccounts,
    coverage,
    summary,
    isLoading,
    isMutating,
    consoleError,
    consoleNotice,
    clearFeedback,
    filterCriteria,
    selectScreenProfile,
    updateFilterCriteria,
    resetFilterCriteria,
    applySavedPreset,
    refreshConsole,
    handleSaveDesk,
    handleDeleteDesk,
    handleCreateSupervisor,
    handleUpdateSupervisor,
    handleImposeRestriction,
    handleLiftRestriction,
    handleCreateRecommendation,
    handleUpdateRecommendationStatus,
    handleSaveFilterPreset,
    handleDeleteFilterPreset,
  };
}
