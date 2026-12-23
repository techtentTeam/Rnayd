import React, { useMemo } from 'react';
import { ArrowLeft, Globe2, ShieldCheck, Users, AlertTriangle } from 'lucide-react';
import type {
  AccountRestrictionRecord,
  AdminSubTab,
  DeskCoverageMetric,
  InternationalRecommendationRecord,
} from '../../../shared/types';
import { formatCanonicalLanguageLabels } from '../../../shared/adminFilterEngine';
import {
  RESTRICTION_TARGET_ROLE_LABELS as TARGET_ROLE_LABELS,
  RESTRICTION_TYPE_LABELS,
} from '../../../shared/adminRestrictionPolicy';

interface AdminOverviewTabProps {
  summary: {
    activeDesksCount: number;
    activeSupervisorsCount: number;
    activeRestrictionsCount: number;
    pendingRecommendationsCount: number;
    approvedLinkedRecommendationsCount: number;
    totalManagedAccounts: number;
  };
  pendingVerificationCount: number;
  openReportsCount: number;
  coverage: DeskCoverageMetric[];
  restrictions: AccountRestrictionRecord[];
  recommendations: InternationalRecommendationRecord[];
  isLoading: boolean;
  onNavigateTab: (tab: AdminSubTab) => void;
}


const REC_STATUS_LABELS: Record<InternationalRecommendationRecord['status'], string> = {
  DRAFT: 'مسودة',
  SUBMITTED: 'مقدمة',
  UNDER_REVIEW: 'قيد المراجعة',
  APPROVED_LINKED: 'مرتبطة بالرادار',
  REJECTED: 'مرفوضة',
  ARCHIVED: 'مؤرشفة',
};

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = React.memo(({
  summary,
  pendingVerificationCount,
  openReportsCount,
  coverage,
  restrictions,
  recommendations,
  isLoading,
  onNavigateTab,
}) => {
  const activeRestrictions = useMemo(
    () => restrictions.filter((r) => r.status === 'ACTIVE').slice(0, 5),
    [restrictions]
  );
  const recentRecs = useMemo(() => recommendations.slice(0, 5), [recommendations]);

  const metrics = [
    {
      label: 'الحسابات المدارة',
      value: summary.totalManagedAccounts,
      sub: `${summary.activeRestrictionsCount} قيد نشط`,
      tab: 'ACCOUNTS' as AdminSubTab,
      icon: Users,
    },
    {
      label: 'مكاتب الإشراف النشطة',
      value: summary.activeDesksCount,
      sub: `${summary.activeSupervisorsCount} مشرف مسند`,
      tab: 'SUPERVISOR_DESKS' as AdminSubTab,
      icon: Globe2,
    },
    {
      label: 'التوصيات الدولية المرتبطة',
      value: summary.approvedLinkedRecommendationsCount,
      sub: `${summary.pendingRecommendationsCount} بانتظار المراجعة`,
      tab: 'INTL_RECOMMENDATIONS' as AdminSubTab,
      icon: ShieldCheck,
    },
    {
      label: 'المهام الحرجة المعلقة',
      value: pendingVerificationCount + openReportsCount,
      sub: `${pendingVerificationCount} توثيق · ${openReportsCount} بلاغ`,
      tab: pendingVerificationCount >= openReportsCount ? ('VERIFICATION' as AdminSubTab) : ('REPORTS' as AdminSubTab),
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI Grid (Single Elevation, Tabular Numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.label}
              type="button"
              onClick={() => onNavigateTab(m.tab)}
              className="text-right p-4 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer flex flex-col gap-2"
            >
              <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                <span className="text-xs font-medium">{m.label}</span>
                <Icon className="w-4 h-4 shrink-0" />
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {isLoading ? '—' : m.value}
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="tabular-nums">{m.sub}</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Desk Coverage Matrix */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              تغطية مكاتب الإشراف حسب اللغة والإقليم
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              مؤشرات مباشرة لتوزيع المشرفين وتغطية الفجوات. القنوات وطلبات التوثيق والبلاغات تُطابَق جغرافياً، بينما التوصيات الدولية تُطابَق جغرافياً ولغوياً.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('SUPERVISOR_DESKS')}
            className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            إدارة المكاتب
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2.5 px-4 font-medium">المكتب</th>
                <th className="py-2.5 px-3 font-medium">اللغات المشتركة</th>
                <th className="py-2.5 px-3 font-medium text-center">الحالة</th>
                <th className="py-2.5 px-3 font-medium text-center">المشرفون</th>
                <th className="py-2.5 px-3 font-medium text-center">القنوات</th>
                <th className="py-2.5 px-3 font-medium text-center">التوثيق المعلق</th>
                <th className="py-2.5 px-3 font-medium text-center">البلاغات</th>
                <th className="py-2.5 px-3 font-medium text-center">التوصيات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {coverage.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    {isLoading ? 'جارٍ تحميل بيانات التغطية...' : 'لا توجد مكاتب إشراف بعد.'}
                  </td>
                </tr>
              ) : (
                coverage.map((row) => (
                  <tr key={row.deskId} className="h-10 hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.deskNameAr}
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {formatCanonicalLanguageLabels(row.languages)}
                    </td>
                    <td
                      className={`px-3 text-center font-medium whitespace-nowrap ${
                        !row.status || row.status === 'ACTIVE'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {!row.status || row.status === 'ACTIVE'
                        ? 'نشط'
                        : row.status === 'PAUSED'
                          ? 'موقوف مؤقتاً'
                          : 'مؤرشف'}
                    </td>
                    <td
                      className={`px-3 text-center font-mono tabular-nums ${
                        row.activeSupervisorsCount === 0
                          ? 'text-amber-600 dark:text-amber-400 font-semibold'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {row.activeSupervisorsCount}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.publishersInScopeCount}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.pendingVerificationCount}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.openReportsCount}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {row.pendingRecommendationsCount}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two-Column Split: Active Restrictions & Latest International Recommendations */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">أحدث القيود النشطة</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('ACCOUNTS')}
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              عرض الكل
            </button>
          </div>
          <div className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
            {activeRestrictions.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                لا توجد قيود إدارية نشطة حالياً.
              </div>
            ) : (
              activeRestrictions.map((r) => (
                <div key={r.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {r.targetName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {TARGET_ROLE_LABELS[r.targetRole] || r.targetRole} · {RESTRICTION_TYPE_LABELS[r.restrictionType] || r.restrictionType} · {r.reason}
                    </div>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums text-rose-600 dark:text-rose-400 shrink-0">
                    نشط
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">أحدث التوصيات الدولية</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('INTL_RECOMMENDATIONS')}
              className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
            >
              فتح المركز
            </button>
          </div>
          <div className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
            {recentRecs.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                لم تُرفع توصيات دولية بعد. يمكنك رفع أول توصية من مركز التوصيات الدولية.
              </div>
            ) : (
              recentRecs.map((rec) => (
                <div key={rec.id} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                      {rec.headlineAr}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {rec.organizationNameAr} · {rec.countryName} · {rec.officialRefNumber}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-medium shrink-0 ${
                      rec.status === 'APPROVED_LINKED'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : rec.status === 'REJECTED'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {REC_STATUS_LABELS[rec.status] || rec.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
});

AdminOverviewTab.displayName = 'AdminOverviewTab';
