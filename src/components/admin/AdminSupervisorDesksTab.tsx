import React, { useMemo, useState } from 'react';
import { Globe2, Plus, Trash2, UserPlus } from 'lucide-react';
import {
  GEOPOLITICAL_REGION_DIRECTORY,
  formatCanonicalLanguageLabels,
} from '../../../shared/adminFilterEngine';
import type {
  DeskCoverageMetric,
  SupervisorAssignment,
  SupervisorCapabilities,
  SupervisorDesk,
  SupervisorDeskRole,
} from '../../../shared/types';
import { DeskFormModal, SupervisorAssignModal } from './AdminSupervisorDeskModals';

interface AdminSupervisorDesksTabProps {
  desks: SupervisorDesk[];
  assignments: SupervisorAssignment[];
  coverage: DeskCoverageMetric[];
  isMutating: boolean;
  onSaveDesk: (
    payload: Omit<SupervisorDesk, 'id' | 'version' | 'createdBy' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      expectedVersion?: number;
    }
  ) => Promise<boolean>;
  onDeleteDesk: (id: string) => Promise<boolean>;
  onCreateSupervisor: (payload: {
    fullName: string;
    email: string;
    deskRole: SupervisorDeskRole;
    deskIds: string[];
    capabilities: SupervisorCapabilities;
    constraints: SupervisorAssignment['constraints'];
    status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
    mfaRequired: boolean;
  }) => Promise<boolean>;
  onUpdateSupervisor: (
    id: string,
    payload: Partial<{
      deskRole: SupervisorDeskRole;
      deskIds: string[];
      capabilities: SupervisorCapabilities;
      constraints: SupervisorAssignment['constraints'];
      status: 'ACTIVE' | 'RESTRICTED' | 'SUSPENDED';
      mfaRequired: boolean;
    }>
  ) => Promise<boolean>;
}


const regionMap = new Map(GEOPOLITICAL_REGION_DIRECTORY.map((r) => [r.code, r.labelAr]));

export const AdminSupervisorDesksTab: React.FC<AdminSupervisorDesksTabProps> = React.memo(({
  desks,
  assignments,
  coverage,
  isMutating,
  onSaveDesk,
  onDeleteDesk,
  onCreateSupervisor,
  onUpdateSupervisor,
}) => {
  const [deskModalOpen, setDeskModalOpen] = useState(false);
  const [editingDesk, setEditingDesk] = useState<SupervisorDesk | undefined>(undefined);
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [confirmDeleteDeskId, setConfirmDeleteDeskId] = useState<string | null>(null);

  const coverageMap = useMemo(() => new Map(coverage.map((c) => [c.deskId, c])), [coverage]);
  const deskNameMap = useMemo(() => new Map(desks.map((d) => [d.id, d.nameAr])), [desks]);

  const openNewDeskModal = () => {
    setEditingDesk(undefined);
    setDeskModalOpen(true);
  };

  const openEditDeskModal = (desk: SupervisorDesk) => {
    setEditingDesk(desk);
    setDeskModalOpen(true);
  };

  return (
    <div className="space-y-4">
      {/* Flexible Regional / Shared-Language Desks */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe2 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>مكاتب الإشراف المرنة حسب اللغة والإقليم والدولة</span>
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              اجمع الدول والأقاليم المشتركة في نفس اللغة داخل مكتب واحد لتقليل عدد المشرفين المطلوبين.
            </p>
          </div>
          <button
            type="button"
            onClick={openNewDeskModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-medium cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إنشاء مكتب جديد</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2.5 px-4 font-medium">المكتب</th>
                <th className="py-2.5 px-3 font-medium">اللغات</th>
                <th className="py-2.5 px-3 font-medium">الأقاليم / الدول</th>
                <th className="py-2.5 px-3 font-medium text-center">المشرفون</th>
                <th className="py-2.5 px-3 font-medium text-center">القنوات</th>
                <th className="py-2.5 px-3 font-medium text-center">الحالة</th>
                <th className="py-2.5 px-4 font-medium text-left">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {desks.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد مكاتب إشراف بعد. أنشئ أول مكتب إقليمي لغوي الآن.
                  </td>
                </tr>
              ) : (
                desks.map((desk) => {
                  const cov = coverageMap.get(desk.id);
                  return (
                    <tr key={desk.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{desk.nameAr}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{desk.nameEn}</div>
                      </td>
                      <td className="px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {formatCanonicalLanguageLabels(desk.languages)}
                      </td>
                      <td className="px-3 text-slate-600 dark:text-slate-400 max-w-[260px]">
                        <div className="truncate">
                          {desk.regions.length > 0
                            ? desk.regions.map((r) => regionMap.get(r) || r).join(' · ')
                            : 'نطاق عالمي'}
                        </div>
                        {desk.countries.length > 0 && (
                          <div className="text-[11px] truncate">{desk.countries.join(' · ')}</div>
                        )}
                      </td>
                      <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {cov?.activeSupervisorsCount ?? 0}
                      </td>
                      <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                        {cov?.publishersInScopeCount ?? 0}
                      </td>
                      <td
                        className={`px-3 text-center font-medium whitespace-nowrap ${
                          desk.status === 'ACTIVE'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {desk.status === 'ACTIVE' ? 'نشط' : desk.status === 'PAUSED' ? 'موقوف مؤقتاً' : 'مؤرشف'}
                      </td>
                      <td className="px-4 text-left whitespace-nowrap space-x-1 space-x-reverse">
                        <button
                          type="button"
                          onClick={() => openEditDeskModal(desk)}
                          className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                        >
                          تعديل
                        </button>
                        {confirmDeleteDeskId === desk.id ? (
                          <span className="inline-flex items-center gap-1 align-middle">
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={async () => {
                                await onDeleteDesk(desk.id);
                                setConfirmDeleteDeskId(null);
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-medium hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                            >
                              تأكيد الحذف
                            </button>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => setConfirmDeleteDeskId(null)}
                              className="px-2 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              إلغاء
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isMutating}
                            onClick={() => setConfirmDeleteDeskId(desk.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer align-middle"
                            aria-label="حذف المكتب"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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

      {/* Supervisors & RBAC Matrix */}
      <div className="rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              حسابات المشرفين ومصفوفة الصلاحيات والقيود
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              يُمنح كل مشرف صلاحيات محددة وسقف قرارات يومي ضمن المكاتب المسندة إليه فقط.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSupModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-900 dark:text-white hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>تعيين مشرف جديد</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-slate-500 dark:text-slate-400 bg-neutral-50/70 dark:bg-slate-950/50">
                <th className="py-2.5 px-4 font-medium">المشرف</th>
                <th className="py-2.5 px-3 font-medium">الدور</th>
                <th className="py-2.5 px-3 font-medium">المكاتب المسندة</th>
                <th className="py-2.5 px-3 font-medium text-center">سقف يومي</th>
                <th className="py-2.5 px-3 font-medium text-center">MFA</th>
                <th className="py-2.5 px-3 font-medium text-center">الحالة</th>
                <th className="py-2.5 px-4 font-medium text-left">تبديل الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 dark:text-slate-400">
                    لا يوجد مشرفون مسجلون حالياً. اضغط «تعيين مشرف جديد» لإسناد أول مشرف لمكتب إقليمي.
                  </td>
                </tr>
              ) : (
                assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-slate-900 dark:text-slate-100">{a.fullName}</div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{a.email}</div>
                    </td>
                    <td className="px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {a.deskRole === 'DESK_LEAD'
                        ? 'قائد مكتب'
                        : a.deskRole === 'AUDITOR'
                          ? 'مدقق قراءة'
                          : 'مشرف مكتب'}
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-400 max-w-[240px] truncate">
                      {a.deskIds.length > 0
                        ? a.deskIds
                            .map((id) => deskNameMap.get(id) || `مكتب غير معروف (${id})`)
                            .join(' · ')
                        : 'غير مسند'}
                    </td>
                    <td className="px-3 text-center font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      {a.constraints.maxDailyDecisions}
                    </td>
                    <td className="px-3 text-center text-slate-700 dark:text-slate-300">
                      {a.mfaRequired ? 'إلزامي' : 'اختياري'}
                    </td>
                    <td
                      className={`px-3 text-center font-medium whitespace-nowrap ${
                        a.status === 'ACTIVE'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : a.status === 'SUSPENDED'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {a.status === 'ACTIVE' ? 'نشط' : a.status === 'SUSPENDED' ? 'موقوف' : 'مقيد'}
                    </td>
                    <td className="px-4 text-left whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          void onUpdateSupervisor(a.id, {
                            status: a.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                          })
                        }
                        className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                      >
                        {a.status === 'ACTIVE' ? 'إيقاف مؤقت' : 'إعادة تفعيل'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {deskModalOpen && (
        <DeskFormModal
          key={editingDesk?.id || 'new-desk'}
          editingDesk={editingDesk}
          isMutating={isMutating}
          onClose={() => setDeskModalOpen(false)}
          onSaveDesk={onSaveDesk}
        />
      )}

      {supModalOpen && (
        <SupervisorAssignModal
          desks={desks}
          isMutating={isMutating}
          onClose={() => setSupModalOpen(false)}
          onCreateSupervisor={onCreateSupervisor}
        />
      )}
    </div>
  );
});

AdminSupervisorDesksTab.displayName = 'AdminSupervisorDesksTab';
