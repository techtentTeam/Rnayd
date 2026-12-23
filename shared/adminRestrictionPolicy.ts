/**
 * Noor Al-Amani Platform — Centralized Account Restriction Policy & Labels (SSOT)
 * [CMD-2026-1221-ADMIN-ACCOUNTS-RESTRICTIONS-258]
 * Used across AdminAccountsTab, AdminOverviewTab, AdminSmartFilterTab, and server/adminConsoleRoutes.
 */

import type {
  AdminManagedAccountRow,
  RestrictionTargetRole,
  RestrictionType,
} from './types';

export const RESTRICTION_TARGET_ROLE_VALUES = [
  'PUBLISHER',
  'SPONSOR',
  'CONTENT_SUPPORTER',
  'SUPPORTER',
  'SUPERVISOR',
] as const satisfies readonly RestrictionTargetRole[];

export const RESTRICTION_TARGET_ROLE_LABELS: Record<RestrictionTargetRole, string> = {
  PUBLISHER: 'ناشر',
  SPONSOR: 'متبنٍ / كفيل',
  CONTENT_SUPPORTER: 'داعم محتوى',
  SUPPORTER: 'داعم',
  SUPERVISOR: 'مشرف إقليمي',
};

export const RESTRICTION_TARGET_ROLE_TAB_LABELS: Record<'ALL' | RestrictionTargetRole, string> = {
  ALL: 'الجميع',
  PUBLISHER: 'الناشرون',
  SPONSOR: 'المتبنون / الكفلاء',
  CONTENT_SUPPORTER: 'داعم المحتوى',
  SUPPORTER: 'الداعمون',
  SUPERVISOR: 'المشرفون',
};

export const SUPERVISOR_AUTH_ROLE_NOTE =
  'تكليفات الإشراف الإقليمي تُطابَق حالياً مع جلسات AUDITOR عند التحقق من الإيقاف.';

/**
 * Canonical mapping from raw profile/session role strings to RestrictionTargetRole.
 * Matches server/notificationsRoutes.ts & server/mailerService.ts semantics:
 * - CELEBRITY / SPONSOR -> 'SPONSOR'
 * - CONTENT_SUPPORTER   -> 'CONTENT_SUPPORTER' (never conflated with 'SPONSOR')
 * - SUPPORTER           -> 'SUPPORTER'
 * - PUBLISHER           -> 'PUBLISHER'
 * - SUPERVISOR          -> 'SUPERVISOR'
 * - Missing/unknown     -> null (no silent fallback to 'SUPPORTER')
 */
export function resolveCanonicalRestrictionTargetRole(
  rawRole: unknown
): RestrictionTargetRole | null {
  if (typeof rawRole !== 'string') return null;
  const normalized = rawRole.trim().toUpperCase();
  if (!normalized) return null;
  if (normalized === 'PUBLISHER') return 'PUBLISHER';
  if (normalized === 'SPONSOR' || normalized === 'CELEBRITY') return 'SPONSOR';
  if (normalized === 'CONTENT_SUPPORTER') return 'CONTENT_SUPPORTER';
  if (normalized === 'SUPPORTER') return 'SUPPORTER';
  if (normalized === 'SUPERVISOR') return 'SUPERVISOR';
  return null;
}

export const RESTRICTION_TYPE_LABELS: Record<RestrictionType, string> = {
  WARNING: 'تحذير إداري موثق',
  FREEZE_TIER_UPGRADE: 'تجميد ترقية التوثيق',
  HIDE_FROM_DIRECTORY: 'إخفاء مؤقت من الدليل',
  RESTRICT_REPORTS_VISITS: 'تقييد البلاغات والزيارات',
  SUSPEND_ACCOUNT: 'إيقاف الحساب بالكامل',
  REDUCE_SUPERVISOR_SCOPE: 'تقليص نطاق المشرف',
};

export const RESTRICTION_STATUS_LABELS: Record<'ACTIVE' | 'LIFTED' | 'EXPIRED', string> = {
  ACTIVE: 'نشط',
  LIFTED: 'مرفوع',
  EXPIRED: 'منتهي',
};

export const ACCOUNT_STATUS_LABELS: Record<AdminManagedAccountRow['status'], string> = {
  ACTIVE: 'نشط',
  PENDING: 'معلق',
  DORMANT: 'خامل',
  RESTRICTED: 'مقيد',
  SUSPENDED: 'موقوف',
};

export const ALLOWED_RESTRICTIONS_BY_ROLE: Record<RestrictionTargetRole, readonly RestrictionType[]> = {
  PUBLISHER: [
    'WARNING',
    'FREEZE_TIER_UPGRADE',
    'HIDE_FROM_DIRECTORY',
    'RESTRICT_REPORTS_VISITS',
    'SUSPEND_ACCOUNT',
  ],
  SPONSOR: [
    'WARNING',
    'RESTRICT_REPORTS_VISITS',
    'SUSPEND_ACCOUNT',
  ],
  CONTENT_SUPPORTER: [
    'WARNING',
    'RESTRICT_REPORTS_VISITS',
    'SUSPEND_ACCOUNT',
  ],
  SUPPORTER: [
    'WARNING',
    'RESTRICT_REPORTS_VISITS',
    'SUSPEND_ACCOUNT',
  ],
  SUPERVISOR: [
    'WARNING',
    'REDUCE_SUPERVISOR_SCOPE',
    'SUSPEND_ACCOUNT',
  ],
};

export function isRestrictionTypeAllowedForRole(
  role: RestrictionTargetRole,
  type: RestrictionType
): boolean {
  return ALLOWED_RESTRICTIONS_BY_ROLE[role].includes(type);
}

export function getDefaultRestrictionTypeForRole(role: RestrictionTargetRole): RestrictionType {
  return role === 'SUPERVISOR' ? 'REDUCE_SUPERVISOR_SCOPE' : 'WARNING';
}

export function computeCompositeAccountKey(
  role: RestrictionTargetRole,
  targetId: string
): string {
  return `${role}:${targetId.trim()}`;
}

export function isFutureOrNullIsoDate(
  raw: string | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!raw) return true;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  const parsedMs = Date.parse(trimmed);
  return Number.isFinite(parsedMs) && parsedMs > nowMs;
}
