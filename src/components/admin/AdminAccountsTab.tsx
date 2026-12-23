import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Search, ShieldOff, Unlock, X } from 'lucide-react';
import type {
  AccountRestrictionRecord,
  AdminManagedAccountRow,
  RestrictionStatus,
  RestrictionTargetRole,
  RestrictionType,
  SupervisorDesk,
  UnifiedSmartFilterCriteria,
} from '../../../shared/types';
import {
  ACCOUNT_STATUS_LABELS,
  ALLOWED_RESTRICTIONS_BY_ROLE,
  RESTRICTION_STATUS_LABELS,
  RESTRICTION_TARGET_ROLE_LABELS,
  RESTRICTION_TARGET_ROLE_TAB_LABELS,
  RESTRICTION_TARGET_ROLE_VALUES,
  RESTRICTION_TYPE_LABELS,
  SUPERVISOR_AUTH_ROLE_NOTE,
  getDefaultRestrictionTypeForRole,
  isFutureOrNullIsoDate,
} from '../../../shared/adminRestrictionPolicy';

interface AdminAccountsTabProps {
  accounts: AdminManagedAccountRow[];
  restrictions: AccountRestrictionRecord[];
  desks: SupervisorDesk[];
  criteria: UnifiedSmartFilterCriteria;
  isMutating: boolean;
  readOnly?: boolean;
  onUpdateCriteria: (patch: Partial<UnifiedSmartFilterCriteria>) => void;
  onImposeRestriction: (payload: {
    targetRole: RestrictionTargetRole;
    targetId: string;
    targetName: string;
    restrictionType: RestrictionType;
    reason: string;
    referenceId?: string | null;
    expiresAt?: string | null;
  }) => Promise<boolean>;
  onLiftRestriction: (id: string, liftReason: string, expectedVersion?: number) => Promise<boolean>;
}

const ROLE_TABS: Array<{ id: 'ALL' | RestrictionTargetRole; label: string }> = [
  { id: 'ALL', label: RESTRICTION_TARGET_ROLE_TAB_LABELS.ALL },
  ...RESTRICTION_TARGET_ROLE_VALUES.map((id) => ({
    id,
    label: RESTRICTION_TARGET_ROLE_TAB_LABELS[id],
  })),
];

const LEDGER_FILTER_TABS: Array<{ id: 'ALL' | RestrictionStatus; label: string }> = [
  { id: 'ALL', label: 'الكل' },
  { id: 'ACTIVE', label: 'نشط' },
  { id: 'LIFTED', label: 'مرفوع' },
  { id: 'EXPIRED', label: 'منتهي' },
];

export const AdminAccountsTab: React.FC<AdminAccountsTabProps> = React.memo(({
  accounts,
  restrictions,
  desks,
  criteria,
  isMutating,
  readOnly = false,
  onUpdateCriteria,
  onImposeRestriction,
  onLiftRestriction,
}) => {
  const [modalTarget, setModalTarget] = useState<AdminManagedAccountRow | null>(null);
  const [restrictionType, setRestrictionType] = useState<RestrictionType>('WARNING');
  const [reason, setReason] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [expiresError, setExpiresError] = useState<string | null>(null);

  const [liftTarget, setLiftTarget] = useState<AccountRestrictionRecord | null>(null);
  const [liftReason, setLiftReason] = useState('');
  const [ledgerFilter, setLedgerFilter] = useState<'ALL' | RestrictionStatus>('ALL');

  const deskNameMap = useMemo(() => new Map(desks.map((d) => [d.id, d.nameAr])), [desks]);
  const activeRestrictions = useMemo(
    () => restrictions.filter((r) => r.status === 'ACTIVE'),
    [restrictions]
  );
  const visibleRestrictions = useMemo(
    () =>
      ledgerFilter === 'ALL'
        ? restrictions
        : restrictions.filter((r) => r.status === ledgerFilter),
    [ledgerFilter, restrictions]
  );

  const closeImposeModal = () => {
    setModalTarget(null);
    setReason('');
    setReferenceId('');
    setExpiresAt('');
    setExpiresError(null);
    setRestrictionType('WARNING');
  };

  const closeLiftModal = () => {
    setLiftTarget(null);
    setLiftReason('');
  };

  useEffect(() => {
    if (!modalTarget && !liftTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (modalTarget) closeImposeModal();
        if (liftTarget) closeLiftModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalTarget, liftTarget]);

  const handleSubmitRestriction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTarget || readOnly || reason.trim().length < 4) return;
    const expiresIso = expiresAt ? `${expiresAt}T23:59:59.999Z` : null;
    if (!isFutureOrNullIsoDate(expiresIso)) {
      setExpiresError('يجب أن يكون تاريخ الانتهاء في المستقبل.');
      return;
    }
    setExpiresError(null);
    const ok = await onImposeRestriction({
      targetRole: modalTarget.role,
      targetId: modalTarget.id,
      targetName: modalTarget.name,
      restrictionType,
      reason: reason.trim(),
      referenceId: referenceId.trim() || null,
      expiresAt: expiresIso,
    });
    if (ok) closeImposeModal();
  };

  const handleSubmitLift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liftTarget || readOnly || liftReason.trim().length < 3) return;
    const ok = await onLiftRestriction(liftTarget.id, liftReason.trim(), liftTarget.version);
    if (ok) closeLiftModal();
  };

  return (
    <div className="space-y-4">
      {/* Unified Accounts Directory */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                إدارة الحسابات والقيود (الناشر · المتبني / الكفيل · الداعم · المشرف)
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                كل قيد أو تعليق أو رفع قيد يُفرض من جهة الخادم ويُسجل ذرياً في سجل التدقيق المتسلسل.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
              {accounts.length} حساب معروض
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1 border-b border-neutral-200 dark:border-neutral-800 pb-0.5">
              {ROLE_TABS.map((rt) => {
                const active = criteria.accountRole === rt.id;
                return (
                  <button
                    key={rt.id}
                    type="button"
                    title={rt.id === 'SUPERVISOR' ? SUPERVISOR_AUTH_ROLE_NOTE : undefined}
                    onClick={() => onUpdateCriteria({ accountRole: rt.id })}
                    className={`px-3 py-1.5 text-xs font-medium border-b-2 transition cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white'
                        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    {rt.label}
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-[220px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={criteria.searchQuery}
                onChange={(e) => onUpdateCriteria({ searchQuery: e.target.value })}
                placeholder="بحث سريع عن حساب..."
                className="w-full pr-8 pl-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2.5 px-4 font-medium">الحساب</th>
                <th className="py-2.5 px-3 font-medium">الدور</th>
                <th className="py-2.5 px-3 font-medium">النطاق / المكاتب</th>
                <th className="py-2.5 px-3 font-medium text-center">النقاط</th>
                <th className="py-2.5 px-3 font-medium text-center">القيود النشطة</th>
                <th className="py-2.5 px-3 font-medium text-center">الحالة</th>
                <th className="py-2.5 px-4 font-medium text-left">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {accounts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد حسابات تطابق التصفية الحالية.
                  </td>
                </tr>
              ) : (
                accounts.map((acc) => {
                  const isLocalOnly = acc.sourceRef === 'LOCAL_CACHE';
                  return (
                    <tr key={`${acc.role}:${acc.id}`} className="h-10 hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                      <td className="px-4 py-2 whitespace-nowrap">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {acc.name}
                          {isLocalOnly && (
                            <span className="mr-1.5 text-[10px] font-normal text-amber-600 dark:text-amber-400">
                              (ذاكرة محلية)
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          {acc.email
                            ? `بريد: ${acc.email}`
                            : acc.country
                              ? `دولة: ${acc.country}`
                              : `معرّف: ${acc.id}`}
                        </div>
                      </td>
                      <td
                        className="px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap"
                        title={acc.role === 'SUPERVISOR' ? SUPERVISOR_AUTH_ROLE_NOTE : undefined}
                      >
                        {RESTRICTION_TARGET_ROLE_LABELS[acc.role]}
                      </td>
                      <td className="px-3 text-slate-600 dark:text-slate-300 max-w-[220px] truncate">
                        {acc.deskIds.length > 0
                          ? acc.deskIds
                              .map((id) => deskNameMap.get(id) || `مكتب غير معروف (${id})`)
                              .join(' · ')
                          : acc.country || 'غير مصنف بمكتب'}
                      </td>
                      <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {acc.fairScore !== undefined && acc.trustScore !== undefined
                          ? `عدالة ${acc.fairScore} · ثقة ${acc.trustScore}`
                          : acc.fairScore !== undefined
                            ? `عدالة ${acc.fairScore}`
                            : acc.trustScore !== undefined
                              ? `ثقة ${acc.trustScore}`
                              : '—'}
                      </td>
                      <td
                        className={`px-3 text-center font-mono tabular-nums ${
                          acc.activeRestrictionsCount > 0
                            ? 'text-rose-600 dark:text-rose-400 font-semibold'
                            : 'text-slate-500'
                        }`}
                      >
                        {acc.activeRestrictionsCount}
                      </td>
                      <td
                        title={isLocalOnly ? 'الحالة مصدرها الذاكرة المحلية وليست دليل الخادم' : undefined}
                        className={`px-3 text-center font-medium whitespace-nowrap ${
                          acc.status === 'ACTIVE'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : acc.status === 'SUSPENDED'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {ACCOUNT_STATUS_LABELS[acc.status] || acc.status}
                      </td>
                      <td className="px-4 text-left whitespace-nowrap">
                        {!readOnly && (
                          <button
                            type="button"
                            disabled={isLocalOnly}
                            title={isLocalOnly ? 'الحساب غير متزامن بعد مع الخادم' : 'فرض قيد إداري'}
                            onClick={() => {
                              setReason('');
                              setReferenceId('');
                              setExpiresAt('');
                              setExpiresError(null);
                              setModalTarget(acc);
                              setRestrictionType(getDefaultRestrictionTypeForRole(acc.role));
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Lock className="w-3 h-3" />
                            <span>فرض قيد</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restrictions Ledger */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <ShieldOff className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              سجل القيود الإدارية
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              {LEDGER_FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLedgerFilter(tab.id)}
                  className={`px-2 py-1 text-[11px] font-medium border-b-2 transition cursor-pointer ${
                    ledgerFilter === tab.id
                      ? 'border-slate-900 text-slate-900 dark:border-white dark:text-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {activeRestrictions.length} نشط · {restrictions.length} إجمالي
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2 px-4 font-medium">الحساب المستهدف</th>
                <th className="py-2 px-3 font-medium">نوع القيد</th>
                <th className="py-2 px-3 font-medium">السبب الموثق</th>
                <th className="py-2 px-3 font-medium whitespace-nowrap">ينتهي في</th>
                <th className="py-2 px-3 font-medium text-center">الحالة</th>
                <th className="py-2 px-4 font-medium text-left">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {visibleRestrictions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد قيود مطابقة للتصفية الحالية.
                  </td>
                </tr>
              ) : (
                visibleRestrictions.map((r) => (
                  <tr key={r.id} className="h-10 hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {r.targetName}
                      <span className="text-[11px] font-normal text-slate-500 mr-1.5">
                        · {RESTRICTION_TARGET_ROLE_LABELS[r.targetRole]}
                      </span>
                    </td>
                    <td className="px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {RESTRICTION_TYPE_LABELS[r.restrictionType]}
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-400 max-w-[260px] truncate">
                      {r.reason}
                    </td>
                    <td className="px-3 font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {r.expiresAt ? r.expiresAt.slice(0, 10) : 'دائم حتى الرفع'}
                    </td>
                    <td
                      className={`px-3 text-center font-medium whitespace-nowrap ${
                        r.status === 'ACTIVE'
                          ? 'text-rose-600 dark:text-rose-400'
                          : r.status === 'LIFTED'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500'
                      }`}
                    >
                      {RESTRICTION_STATUS_LABELS[r.status]}
                    </td>
                    <td className="px-4 text-left whitespace-nowrap">
                      {!readOnly && r.status === 'ACTIVE' && (
                        <button
                          type="button"
                          onClick={() => setLiftTarget(r)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300 dark:border-emerald-700 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
                        >
                          <Unlock className="w-3 h-3" />
                          <span>رفع القيد</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Impose Restriction Modal */}
      {modalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeImposeModal}
        >
          <form
            onSubmit={handleSubmitRestriction}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  فرض قيد إداري موثق
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {modalTarget.name} · {RESTRICTION_TARGET_ROLE_LABELS[modalTarget.role]}
                </p>
              </div>
              <button
                type="button"
                onClick={closeImposeModal}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">نوع القيد</label>
                <select
                  value={restrictionType}
                  onChange={(e) => setRestrictionType(e.target.value as RestrictionType)}
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
                >
                  {ALLOWED_RESTRICTIONS_BY_ROLE[modalTarget.role].map((typeKey) => (
                    <option key={typeKey} value={typeKey}>
                      {RESTRICTION_TYPE_LABELS[typeKey]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  السبب الحوكمي الإلزامي
                </label>
                <textarea
                  required
                  minLength={4}
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="اذكر السبب الواضح والوثائق أو البلاغات المرتبطة..."
                  className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    رقم مرجع (اختياري)
                  </label>
                  <input
                    type="text"
                    value={referenceId}
                    onChange={(e) => setReferenceId(e.target.value)}
                    placeholder="REP-2026-..."
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    تاريخ انتهاء تلقائي (اختياري)
                  </label>
                  <input
                    type="date"
                    value={expiresAt}
                    onChange={(e) => {
                      setExpiresAt(e.target.value);
                      if (expiresError) setExpiresError(null);
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              {expiresError && (
                <p role="alert" className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                  {expiresError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={closeImposeModal}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isMutating || reason.trim().length < 4}
                className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
              >
                تأكيد فرض القيد
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lift Restriction Modal */}
      {liftTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeLiftModal}
        >
          <form
            onSubmit={handleSubmitLift}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  رفع القيد الإداري
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {liftTarget.targetName} · {RESTRICTION_TYPE_LABELS[liftTarget.restrictionType]}
                </p>
              </div>
              <button
                type="button"
                onClick={closeLiftModal}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                مبرر رفع القيد
              </label>
              <textarea
                required
                minLength={3}
                rows={3}
                value={liftReason}
                onChange={(e) => setLiftReason(e.target.value)}
                placeholder="اذكر نتيجة المراجعة أو الأدلة المستوفاة..."
                className="w-full px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={closeLiftModal}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isMutating || liftReason.trim().length < 3}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                تأكيد رفع القيد
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
});

AdminAccountsTab.displayName = 'AdminAccountsTab';
