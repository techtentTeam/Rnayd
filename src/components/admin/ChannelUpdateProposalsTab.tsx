import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  Clock,
  FileEdit,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ChannelUpdateProposal, SensitiveChannelField } from '../../types';
import { ProposalFilterStatus } from '../../hooks/useChannelUpdateProposals';

interface ChannelUpdateProposalsTabProps {
  proposals: ChannelUpdateProposal[];
  filterStatus: ProposalFilterStatus;
  counts: Record<ProposalFilterStatus, number>;
  decisionError: string | null;
  onFilterChange: (status: ProposalFilterStatus) => void;
  onApproveProposal: (proposalId: string, notes: string) => boolean;
  onRejectProposal: (proposalId: string, reason: string) => boolean;
  onClearDecisionError: () => void;
}

const FIELD_LABELS_AR: Record<SensitiveChannelField, string> = {
  name: 'اسم القناة',
  platform: 'المنصة الرسمية',
  externalUrl: 'رابط القناة الرسمي',
  contactEmail: 'البريد الإلكتروني',
  contactPhone: 'رقم الهاتف',
  entityType: 'نوع الكيان',
  fieldProofType: 'نوع الإثبات الميداني',
  evidenceLinks: 'رابط الإثبات الميداني',
};

function formatValue(val: unknown): string {
  if (Array.isArray(val)) return val.length > 0 ? val.join('، ') : '—';
  if (val === undefined || val === null || val === '') return '—';
  return String(val);
}

export const ChannelUpdateProposalsTab: React.FC<ChannelUpdateProposalsTabProps> = React.memo(
  ({
    proposals,
    filterStatus,
    counts,
    decisionError,
    onFilterChange,
    onApproveProposal,
    onRejectProposal,
    onClearDecisionError,
  }) => {
    const [activeProposal, setActiveProposal] = useState<ChannelUpdateProposal | null>(null);
    const [modalAction, setModalAction] = useState<'APPROVED' | 'REJECTED' | null>(null);
    const [notesInput, setNotesInput] = useState('');

    const openDecisionModal = (proposal: ChannelUpdateProposal, action: 'APPROVED' | 'REJECTED') => {
      onClearDecisionError();
      setActiveProposal(proposal);
      setModalAction(action);
      setNotesInput(
        action === 'APPROVED' ? 'تمت مطابقة التعديل الحساس والتحقق من سلامة النطاق والهوية.' : ''
      );
    };

    const closeModal = () => {
      setActiveProposal(null);
      setModalAction(null);
      setNotesInput('');
      onClearDecisionError();
    };

    const handleConfirm = () => {
      if (!activeProposal || !modalAction) return;
      const ok =
        modalAction === 'APPROVED'
          ? onApproveProposal(activeProposal.id, notesInput)
          : onRejectProposal(activeProposal.id, notesInput);
      if (ok) closeModal();
    };

    const filterTabs: { id: ProposalFilterStatus; label: string }[] = [
      { id: 'PENDING', label: `قيد المراجعة (${counts.PENDING})` },
      { id: 'APPROVED', label: `معتمد (${counts.APPROVED})` },
      { id: 'REJECTED', label: `مرفوض (${counts.REJECTED})` },
      { id: 'ALL', label: `الكل (${counts.ALL})` },
    ];

    return (
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileEdit className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>مراجعة مقترحات التعديل الحساسة للقنوات (ChannelUpdateProposal)</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              أي تعديل على اسم القناة، المنصة، الرابط الرسمي، بيانات الاتصال أو الإثبات الميداني يُعزل هنا حتى اعتماده حوكمياً.
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onFilterChange(tab.id)}
                className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-bold transition cursor-pointer ${
                  filterStatus === tab.id
                    ? 'bg-amber-400 dark:bg-amber-500 text-slate-950 font-black'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {proposals.length === 0 ? (
          <div className="text-center py-12 bg-[#FAF8F4] dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <p className="font-bold text-slate-900 dark:text-white text-sm">لا توجد مقترحات تعديل حساسة مطابقة لهذا الفلتر.</p>
            <p className="text-slate-500 text-[11px]">
              تظهر هنا تلقائياً طلبات الناشرين لتعديل الهوية أو الروابط أو بيانات التواصل المعتمدة.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {proposals.map((prop) => (
              <div
                key={prop.id}
                className={`bg-[#FAF8F4] dark:bg-slate-950 p-5 rounded-2xl border space-y-4 ${
                  prop.status === 'PENDING' ? 'border-amber-300 dark:border-amber-500/40' : 'border-stone-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-black text-slate-900 dark:text-white text-sm">{prop.publisherName}</h4>
                      <span className="text-[10px] font-mono bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-stone-300 dark:border-slate-700 px-2 py-0.5 rounded">
                        {prop.publisherPlatform}
                      </span>
                      {prop.status === 'PENDING' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>بانتظار القرار</span>
                        </span>
                      )}
                      {prop.status === 'APPROVED' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30">
                          معتمد ومُطبّق ✓
                        </span>
                      )}
                      {prop.status === 'REJECTED' && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30">
                          مرفوض ✗
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          prop.urlSecurityVerified
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/30'
                        }`}
                      >
                        {prop.urlSecurityVerified ? 'فحص النطاق HTTPS: سليم' : 'تحذير أمني للرابط'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                      {prop.publisherId} • مقدم الطلب: {prop.submittedBy} •{' '}
                      {new Date(prop.submittedAt).toLocaleString('ar-EG')}
                    </p>
                  </div>
                </div>

                {/* Diff Comparison Grid */}
                <div className="bg-white dark:bg-slate-900/80 border border-stone-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <div className="px-3.5 py-2 bg-[#F4EFE6] dark:bg-slate-900 border-b border-stone-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>مقارنة الحقول الحساسة المطلوب تعديلها:</span>
                  </div>
                  <div className="divide-y divide-stone-200 dark:divide-slate-800/80">
                    {prop.changedFields.map((field) => (
                      <div key={field} className="p-3 grid grid-cols-1 md:grid-cols-3 gap-2 text-xs items-center">
                        <div className="font-bold text-slate-800 dark:text-slate-300">{FIELD_LABELS_AR[field]}</div>
                        <div className="bg-[#FAF8F4] dark:bg-slate-950 px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 break-all">
                          <span className="text-[10px] text-slate-500 block">الحالي:</span>
                          <span>{formatValue(prop.currentSnapshot[field])}</span>
                        </div>
                        <div className="bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 font-bold break-all">
                          <span className="text-[10px] text-amber-700 dark:text-amber-400 block">المقترح:</span>
                          <span>{formatValue(prop.proposedChanges[field])}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl text-xs">
                  <span className="text-slate-600 dark:text-slate-400 font-bold">مبرر الناشر: </span>
                  <span className="text-slate-800 dark:text-slate-200">{prop.justification}</span>
                </div>

                {prop.reviewerNotes && (
                  <div className="p-3 bg-indigo-50/70 dark:bg-slate-900/60 border border-indigo-200 dark:border-indigo-500/30 rounded-xl text-xs">
                    <span className="text-indigo-700 dark:text-indigo-300 font-bold">ملاحظات المراجع: </span>
                    <span className="text-slate-800 dark:text-slate-200">{prop.reviewerNotes}</span>
                  </div>
                )}

                {prop.status === 'PENDING' && (
                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-slate-900">
                    <button
                      type="button"
                      onClick={() => openDecisionModal(prop, 'REJECTED')}
                      className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold bg-rose-100 dark:bg-rose-500/10 hover:bg-rose-200 dark:hover:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30 flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>رفض المقترح</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openDecisionModal(prop, 'APPROVED')}
                      className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-black bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>اعتماد وتطبيق التعديل</span>
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {activeProposal && modalAction && (
          <div
            className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-2xl p-5 max-w-lg w-full space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
                <h4 className="font-bold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                  {modalAction === 'APPROVED' ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  )}
                  <span>
                    {modalAction === 'APPROVED'
                      ? `تأكيد اعتماد التعديل الحساس — ${activeProposal.publisherName}`
                      : `رفض مقترح التعديل — ${activeProposal.publisherName}`}
                  </span>
                </h4>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-2 py-1 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-sm transition cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {decisionError && (
                <div className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950/80 border border-rose-300 dark:border-rose-500/40 text-xs text-rose-800 dark:text-rose-300" role="alert">
                  {decisionError}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                  {modalAction === 'APPROVED'
                    ? 'ملاحظات الاعتماد الحوكمي (اختياري):'
                    : 'سبب الرفض الحوكمي (إجباري، 3 أحرف على الأقل):'}
                </label>
                <textarea
                  rows={3}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="أدخل الملاحظات ليتم توثيقها في سجل التدقيق السيادي..."
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 min-h-[40px] rounded-xl text-xs font-bold bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  disabled={modalAction === 'REJECTED' && notesInput.trim().length < 3}
                  onClick={handleConfirm}
                  className={`px-4 py-2 min-h-[40px] rounded-xl text-xs font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    modalAction === 'APPROVED'
                      ? 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white'
                      : 'bg-rose-600 hover:bg-rose-500 text-white'
                  }`}
                >
                  {modalAction === 'APPROVED' ? 'تأكيد الاعتماد والتطبيق' : 'تأكيد الرفض'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

ChannelUpdateProposalsTab.displayName = 'ChannelUpdateProposalsTab';
