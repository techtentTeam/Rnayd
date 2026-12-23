import { governanceAuthService } from './governanceAuthService';
import type {
  AccountRestrictionRecord,
  AdminManagedAccountRow,
  DeskCoverageMetric,
  InternationalRecommendationRecord,
  RecommendationStatus,
  RestrictionTargetRole,
  RestrictionType,
  SavedAdminFilterPreset,
  SupervisorAssignment,
  SupervisorCapabilities,
  SupervisorConstraints,
  SupervisorDesk,
  SupervisorDeskRole,
  UnifiedSmartFilterCriteria,
} from '../../shared/types';

export interface AdminConsoleOverviewPayload {
  status: 'ok';
  desks: SupervisorDesk[];
  assignments: SupervisorAssignment[];
  restrictions: AccountRestrictionRecord[];
  recommendations: InternationalRecommendationRecord[];
  filterPresets: SavedAdminFilterPreset[];
  accounts: AdminManagedAccountRow[];
  coverage: DeskCoverageMetric[];
  summary: {
    activeDesksCount: number;
    activeSupervisorsCount: number;
    activeRestrictionsCount: number;
    pendingRecommendationsCount: number;
    approvedLinkedRecommendationsCount: number;
    totalManagedAccounts: number;
  };
}

function getAuthHeaders(): HeadersInit {
  const token = governanceAuthService.getAuthToken('ADMIN');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { message?: string; error?: string };
    return data.message || data.error || fallback;
  } catch {
    return fallback;
  }
}

export const adminConsoleApi = {
  async fetchOverview(): Promise<{ ok: boolean; data?: AdminConsoleOverviewPayload; error?: string }> {
    try {
      const res = await fetch('/api/admin/console/overview', {
        method: 'GET',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر تحميل بيانات لوحة المشرف.') };
      }
      const data = (await res.json()) as AdminConsoleOverviewPayload;
      return { ok: true, data };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بخادم الحوكمة.' };
    }
  },

  async saveDesk(
    payload: Omit<SupervisorDesk, 'id' | 'version' | 'createdBy' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      expectedVersion?: number;
    }
  ): Promise<{ ok: boolean; desk?: SupervisorDesk; error?: string }> {
    try {
      const headers = new Headers(getAuthHeaders());
      if (
        payload.id &&
        typeof payload.expectedVersion === 'number' &&
        Number.isInteger(payload.expectedVersion) &&
        payload.expectedVersion >= 1
      ) {
        headers.set('If-Match', `W/"v${payload.expectedVersion}"`);
      }
      const res = await fetch('/api/admin/desks', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر حفظ مكتب الإشراف.') };
      }
      const data = (await res.json()) as { desk: SupervisorDesk };
      return { ok: true, desk: data.desk };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async deleteDesk(id: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/admin/desks/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر حذف مكتب الإشراف.') };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async createSupervisor(payload: {
    fullName: string;
    email: string;
    deskRole: SupervisorDeskRole;
    deskIds: string[];
    capabilities: SupervisorCapabilities;
    constraints: SupervisorConstraints;
    status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
    mfaRequired: boolean;
  }): Promise<{ ok: boolean; assignment?: SupervisorAssignment; error?: string }> {
    try {
      const res = await fetch('/api/admin/supervisors', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر تعيين المشرف.') };
      }
      const data = (await res.json()) as { assignment: SupervisorAssignment };
      return { ok: true, assignment: data.assignment };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async updateSupervisor(
    id: string,
    payload: Partial<{
      fullName: string;
      email: string;
      deskRole: SupervisorDeskRole;
      deskIds: string[];
      capabilities: SupervisorCapabilities;
      constraints: SupervisorConstraints;
      status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
      mfaRequired: boolean;
    }>
  ): Promise<{ ok: boolean; assignment?: SupervisorAssignment; error?: string }> {
    try {
      const res = await fetch(`/api/admin/supervisors/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر تحديث صلاحيات المشرف.') };
      }
      const data = (await res.json()) as { assignment: SupervisorAssignment };
      return { ok: true, assignment: data.assignment };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async imposeRestriction(payload: {
    targetRole: RestrictionTargetRole;
    targetId: string;
    targetName: string;
    restrictionType: RestrictionType;
    reason: string;
    referenceId?: string | null;
    expiresAt?: string | null;
  }): Promise<{ ok: boolean; restriction?: AccountRestrictionRecord; error?: string }> {
    try {
      const res = await fetch('/api/admin/restrictions', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر فرض القيد الإداري.') };
      }
      const data = (await res.json()) as { restriction: AccountRestrictionRecord };
      return { ok: true, restriction: data.restriction };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async liftRestriction(
    id: string,
    liftReason: string,
    expectedVersion?: number
  ): Promise<{ ok: boolean; restriction?: AccountRestrictionRecord; error?: string }> {
    try {
      const headers = new Headers(getAuthHeaders());
      const body: { liftReason: string; expectedVersion?: number } = { liftReason };
      if (typeof expectedVersion === 'number' && Number.isInteger(expectedVersion) && expectedVersion >= 1) {
        headers.set('If-Match', `"${expectedVersion}"`);
        body.expectedVersion = expectedVersion;
      }
      const res = await fetch(`/api/admin/restrictions/${encodeURIComponent(id)}/lift`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر رفع القيد الإداري.') };
      }
      const data = (await res.json()) as { restriction: AccountRestrictionRecord };
      return { ok: true, restriction: data.restriction };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async createRecommendation(
    payload: Omit<
      InternationalRecommendationRecord,
      'id' | 'status' | 'linkedRadarAlertId' | 'submittedBy' | 'reviewedBy' | 'reviewedAt' | 'version' | 'createdAt' | 'updatedAt'
    > & { submitImmediately?: boolean }
  ): Promise<{ ok: boolean; recommendation?: InternationalRecommendationRecord; error?: string }> {
    try {
      const res = await fetch('/api/admin/recommendations', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر رفع التوصية الدولية.') };
      }
      const data = (await res.json()) as { recommendation: InternationalRecommendationRecord };
      return { ok: true, recommendation: data.recommendation };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async updateRecommendationStatus(
    id: string,
    status: RecommendationStatus,
    reviewerNotes?: string
  ): Promise<{ ok: boolean; recommendation?: InternationalRecommendationRecord; error?: string }> {
    try {
      const res = await fetch(`/api/admin/recommendations/${encodeURIComponent(id)}/status`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status, reviewerNotes }),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر تحديث حالة التوصية الدولية.') };
      }
      const data = (await res.json()) as { recommendation: InternationalRecommendationRecord };
      return { ok: true, recommendation: data.recommendation };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async saveFilterPreset(payload: {
    name: string;
    screenProfile: UnifiedSmartFilterCriteria['screenProfile'];
    criteria: UnifiedSmartFilterCriteria;
    isShared: boolean;
  }): Promise<{ ok: boolean; preset?: SavedAdminFilterPreset; error?: string }> {
    try {
      const res = await fetch('/api/admin/filter-presets', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر حفظ قالب الفلترة.') };
      }
      const data = (await res.json()) as { preset: SavedAdminFilterPreset };
      return { ok: true, preset: data.preset };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },

  async deleteFilterPreset(id: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/admin/filter-presets/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (!res.ok) {
        return { ok: false, error: await parseErrorMessage(res, 'تعذر حذف قالب الفلترة.') };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'تعذر الاتصال بالخادم.' };
    }
  },
};
