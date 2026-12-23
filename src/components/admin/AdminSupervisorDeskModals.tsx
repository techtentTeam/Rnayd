import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  DEFAULT_SUPERVISOR_CAPABILITIES,
  GEOPOLITICAL_REGION_DIRECTORY,
  getSuggestedLanguagesForRegions,
  normalizeCanonicalLanguages,
} from '../../../shared/adminFilterEngine';
import { AdminLanguageToggleGroup } from './AdminLanguageToggleGroup';
import type {
  GeopoliticalRegionCode,
  Language,
  SupervisorAssignment,
  SupervisorCapabilities,
  SupervisorCapabilityKey,
  SupervisorDesk,
  SupervisorDeskRole,
} from '../../../shared/types';

const CAPABILITY_LABELS: Record<SupervisorCapabilityKey, string> = {
  canReviewVerification: 'مراجعة طابور التوثيق',
  canResolveReports: 'معالجة البلاغات',
  canRestrictPublishers: 'فرض قيود على الناشرين',
  canRestrictSupporters: 'فرض قيود على الداعمين',
  canRestrictSponsors: 'فرض قيود على الكفلاء',
  canSubmitRecommendations: 'رفع توصيات دولية',
  canApproveRecommendations: 'اعتماد وربط التوصيات بالرادار',
  canManageTaxonomy: 'إدارة التصنيفات',
  canSendNotifications: 'بث إشعارات للمكتب',
};

const FIELD_CLASS =
  'px-3 py-2 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs text-slate-900 dark:text-white';
const SUBMIT_BTN_CLASS =
  'px-4 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 text-xs font-medium disabled:opacity-50 cursor-pointer';
const CANCEL_BTN_CLASS = 'px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs cursor-pointer';
const MODAL_OVERLAY_CLASS = 'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto';
const MODAL_FORM_CLASS =
  'w-full max-w-2xl rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 space-y-4 shadow-2xl my-auto';

interface DeskFormModalProps {
  editingDesk?: SupervisorDesk;
  isMutating: boolean;
  onClose: () => void;
  onSaveDesk: (
    payload: Omit<SupervisorDesk, 'id' | 'version' | 'createdBy' | 'createdAt' | 'updatedAt'> & {
      id?: string;
      expectedVersion?: number;
    }
  ) => Promise<boolean>;
}

export const DeskFormModal: React.FC<DeskFormModalProps> = ({ editingDesk, isMutating, onClose, onSaveDesk }) => {
  const [nameAr, setNameAr] = useState(editingDesk?.nameAr || '');
  const [nameEn, setNameEn] = useState(editingDesk?.nameEn || '');
  const [selectedLangs, setSelectedLangs] = useState<Language[]>(() =>
    normalizeCanonicalLanguages(editingDesk?.languages || ['ar'])
  );
  const [selectedRegions, setSelectedRegions] = useState<GeopoliticalRegionCode[]>(editingDesk?.regions || []);
  const [countriesInput, setCountriesInput] = useState(editingDesk ? editingDesk.countries.join(', ') : '');
  const [priority, setPriority] = useState<'HIGH' | 'NORMAL' | 'LOW'>(editingDesk?.priority || 'NORMAL');
  const [deskStatus, setDeskStatus] = useState<'ACTIVE' | 'PAUSED' | 'ARCHIVED'>(editingDesk?.status || 'ACTIVE');
  const [description, setDescription] = useState(editingDesk?.description || '');

  const suggestedLangs = useMemo(
    () => getSuggestedLanguagesForRegions(selectedRegions),
    [selectedRegions]
  );

  const toggleRegion = (code: GeopoliticalRegionCode) => {
    setSelectedRegions((prev) => (prev.includes(code) ? prev.filter((r) => r !== code) : [...prev, code]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const continents = Array.from(
      new Set(
        selectedRegions
          .map((r) => GEOPOLITICAL_REGION_DIRECTORY.find((item) => item.code === r)?.continent)
          .filter((c): c is NonNullable<typeof c> => Boolean(c))
      )
    );
    const countries = countriesInput.split(/[,،]+/).map((s) => s.trim()).filter(Boolean);

    const ok = await onSaveDesk({
      id: editingDesk?.id,
      expectedVersion: editingDesk?.version,
      nameAr: nameAr.trim(),
      nameEn: nameEn.trim(),
      languages: normalizeCanonicalLanguages(selectedLangs),
      continents,
      regions: selectedRegions,
      countries,
      status: deskStatus,
      priority,
      description: description.trim() || undefined,
    });
    if (ok) onClose();
  };

  return (
    <div className={MODAL_OVERLAY_CLASS}>
      <form onSubmit={handleSubmit} className={MODAL_FORM_CLASS}>
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            {editingDesk ? 'تعديل مكتب إشراف' : 'إنشاء مكتب إشراف إقليمي / لغوي'}
          </h4>
          <button type="button" onClick={onClose} className="text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="اسم المكتب بالعربية" className={FIELD_CLASS} />
          <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Desk Name (English)" className={FIELD_CLASS} />
          <select value={priority} onChange={(e) => setPriority(e.target.value as 'HIGH' | 'NORMAL' | 'LOW')} className={FIELD_CLASS}>
            <option value="HIGH">أولوية عالية</option>
            <option value="NORMAL">أولوية اعتيادية</option>
            <option value="LOW">أولوية منخفضة</option>
          </select>
          <select value={deskStatus} onChange={(e) => setDeskStatus(e.target.value as 'ACTIVE' | 'PAUSED' | 'ARCHIVED')} className={FIELD_CLASS}>
            <option value="ACTIVE">نشط</option>
            <option value="PAUSED">موقوف مؤقتاً</option>
            <option value="ARCHIVED">مؤرشف</option>
          </select>
        </div>

        <AdminLanguageToggleGroup
          label="اللغات المشتركة (اختر لغة واحدة أو أكثر)"
          selectedLanguages={selectedLangs}
          onChange={setSelectedLangs}
          suggestedLanguages={suggestedLangs}
        />

        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            الأقاليم الجيوسياسية المشمولة
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-40 overflow-y-auto p-2 rounded-lg border border-neutral-200 dark:border-neutral-800">
            {GEOPOLITICAL_REGION_DIRECTORY.map((r) => (
              <label key={r.code} className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedRegions.includes(r.code)}
                  onChange={() => toggleRegion(r.code)}
                />
                <span className="truncate">{r.labelAr}</span>
              </label>
            ))}
          </div>
        </div>

        <input
          value={countriesInput}
          onChange={(e) => setCountriesInput(e.target.value)}
          placeholder="قائمة دول محددة مفصولة بفاصلة إنجليزية أو عربية (اتركها فارغة لتغطية كامل الأقاليم المختارة) مثال: Yemen, Sudan, Syria"
          className={`w-full ${FIELD_CLASS}`}
        />
        {selectedRegions.length === 0 && !countriesInput.trim() && (
          <p className="text-[11px] text-amber-600 dark:text-amber-400">
            تنبيه: ترك الأقاليم وقائمة الدول فارغتَين يجعل المكتب «نطاقاً عالمياً» يطابق كافة الدول ضمن اللغات المختارة.
          </p>
        )}

        <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="وصف تشغيلي للمكتب..." className={`w-full ${FIELD_CLASS}`} />

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <button type="button" onClick={onClose} className={CANCEL_BTN_CLASS}>إلغاء</button>
          <button type="submit" disabled={isMutating} className={SUBMIT_BTN_CLASS}>حفظ المكتب</button>
        </div>
      </form>
    </div>
  );
};

interface SupervisorAssignModalProps {
  desks: SupervisorDesk[];
  isMutating: boolean;
  onClose: () => void;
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
}

export const SupervisorAssignModal: React.FC<SupervisorAssignModalProps> = ({
  desks,
  isMutating,
  onClose,
  onCreateSupervisor,
}) => {
  const [supName, setSupName] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supRole, setSupRole] = useState<SupervisorDeskRole>('SUPERVISOR');
  const [supDeskIds, setSupDeskIds] = useState<string[]>([]);
  const [supCaps, setSupCaps] = useState<SupervisorCapabilities>({ ...DEFAULT_SUPERVISOR_CAPABILITIES });
  const [maxDaily, setMaxDaily] = useState(50);
  const [allowExceptional, setAllowExceptional] = useState(false);
  const [requireDualReview, setRequireDualReview] = useState(true);
  const [delegationExpiry, setDelegationExpiry] = useState('');
  const [mfaRequired, setMfaRequired] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onCreateSupervisor({
      fullName: supName.trim(),
      email: supEmail.trim().toLowerCase(),
      deskRole: supRole,
      deskIds: supDeskIds,
      capabilities: supCaps,
      constraints: {
        maxDailyDecisions: maxDaily,
        allowExceptionalApproval: allowExceptional,
        requireDualReviewForCritical: requireDualReview,
        delegationExpiresAt: delegationExpiry ? new Date(delegationExpiry).toISOString() : null,
      },
      status: 'ACTIVE',
      mfaRequired,
    });
    if (ok) onClose();
  };

  return (
    <div className={MODAL_OVERLAY_CLASS}>
      <form onSubmit={handleSubmit} className={MODAL_FORM_CLASS}>
        <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            تعيين مشرف إقليمي وتحديد الصلاحيات والقيود
          </h4>
          <button type="button" onClick={onClose} className="text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input required value={supName} onChange={(e) => setSupName(e.target.value)} placeholder="الاسم الكامل للمشرف" className={FIELD_CLASS} />
          <input required type="email" value={supEmail} onChange={(e) => setSupEmail(e.target.value)} placeholder="البريد الإلكتروني الرسمي" className={FIELD_CLASS} />
          <select value={supRole} onChange={(e) => setSupRole(e.target.value as SupervisorDeskRole)} className={FIELD_CLASS}>
            <option value="SUPERVISOR">مشرف مكتب</option>
            <option value="DESK_LEAD">قائد مكتب إقليمي</option>
            <option value="AUDITOR">مدقق قراءة فقط</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            المكاتب المسندة للمشرف
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {desks.map((d) => {
              const isArchived = d.status === 'ARCHIVED';
              return (
                <label
                  key={d.id}
                  className={`inline-flex items-center gap-1.5 text-xs ${
                    isArchived
                      ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      : 'text-slate-700 dark:text-slate-300 cursor-pointer'
                  }`}
                >
                  <input
                    type="checkbox"
                    disabled={isArchived}
                    checked={supDeskIds.includes(d.id)}
                    onChange={() =>
                      setSupDeskIds((prev) =>
                        prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                      )
                    }
                  />
                  <span className="truncate">
                    {d.nameAr}
                    {d.status === 'PAUSED' ? ' (موقوف مؤقتاً)' : isArchived ? ' (مؤرشف)' : ''}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
            مصفوفة الصلاحيات الممنوحة (Capabilities)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(Object.keys(CAPABILITY_LABELS) as SupervisorCapabilityKey[]).map((key) => (
              <label key={key} className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={supCaps[key]}
                  onChange={(e) => setSupCaps((prev) => ({ ...prev, [key]: e.target.checked }))}
                />
                <span>{CAPABILITY_LABELS[key]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              سقف القرارات اليومي
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={maxDaily}
              onChange={(e) => setMaxDaily(Number(e.target.value) || 50)}
              className="w-full px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              انتهاء التفويض (اختياري)
            </label>
            <input
              type="date"
              value={delegationExpiry}
              onChange={(e) => setDelegationExpiry(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-slate-950 border border-neutral-200 dark:border-neutral-800 text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={requireDualReview} onChange={(e) => setRequireDualReview(e.target.checked)} />
            <span>فرض مراجعة ثنائية للقرارات الحرجة</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={allowExceptional} onChange={(e) => setAllowExceptional(e.target.checked)} />
            <span>السماح بالاعتماد الاستثنائي</span>
          </label>
          <label className="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={mfaRequired} onChange={(e) => setMfaRequired(e.target.checked)} />
            <span>إلزام التحقق الثنائي (MFA)</span>
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <button type="button" onClick={onClose} className={CANCEL_BTN_CLASS}>إلغاء</button>
          <button type="submit" disabled={isMutating} className={SUBMIT_BTN_CLASS}>تعيين وحفظ الصلاحيات</button>
        </div>
      </form>
    </div>
  );
};
