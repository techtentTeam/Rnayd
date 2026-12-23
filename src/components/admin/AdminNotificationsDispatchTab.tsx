import React, { useState } from 'react';
import { BellRing, CheckCircle2, Megaphone, Send, ShieldAlert, Users } from 'lucide-react';

export type AdminDispatchTarget =
  | 'VISITOR'
  | 'ALL'
  | 'CONTENT_SUPPORTER'
  | 'PUBLISHER'
  | 'SUPPORTER'
  | 'SPONSOR'
  | 'AUDITOR';

export type AdminDispatchSeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';

export interface DispatchedAdminNoticeSummary {
  id: string;
  title: string;
  body: string;
  targetRole: string;
  type: string;
  timestamp: string;
}

interface AdminNotificationsDispatchTabProps {
  isSubmitting: boolean;
  dispatchStatus: { ok: boolean; message: string } | null;
  sentHistory: DispatchedAdminNoticeSummary[];
  onDispatch: (payload: {
    targetRole: AdminDispatchTarget;
    title: string;
    body: string;
    type: AdminDispatchSeverity;
  }) => Promise<boolean>;
  onClearStatus: () => void;
}

const AUDIENCE_OPTIONS: Array<{
  id: AdminDispatchTarget;
  label: string;
  hint: string;
}> = [
  { id: 'VISITOR', label: 'الزائرون (جرس الزائر)', hint: 'يصل حصرياً إلى جرس كل زائر دون حساب' },
  { id: 'ALL', label: 'بث عام للجميع', hint: 'يصل للزوار ولكافة الأدوار المسجلة' },
  { id: 'CONTENT_SUPPORTER', label: 'داعم المحتوى', hint: 'يصل لحسابات مسندي المحتوى فقط' },
  { id: 'PUBLISHER', label: 'الناشر وصانع المحتوى', hint: 'يصل لحسابات الناشرين الموثقين فقط' },
  { id: 'SUPPORTER', label: 'الداعمون', hint: 'يصل لحسابات الداعمين المسجلين فقط' },
  { id: 'SPONSOR', label: 'المتبنون / الكفلاء (مسار دلال)', hint: 'يصل لحسابات المتبنين والكفلاء ومسار دلال فقط' },
  { id: 'AUDITOR', label: 'مدقق النزاهة والحوكمة', hint: 'يصل لبوابة المدقق فقط' },
];

const SEVERITY_OPTIONS: Array<{ id: AdminDispatchSeverity; label: string }> = [
  { id: 'INFO', label: 'رسالة إخبارية / إرشادية' },
  { id: 'SUCCESS', label: 'إنجاز / تحديث إيجابي' },
  { id: 'WARNING', label: 'تنويه هام وعاجل' },
  { id: 'SYSTEM', label: 'قرار إداري رسمي' },
];

const TARGET_LABELS: Record<string, string> = {
  VISITOR: 'الزائرون',
  ALL: 'الجميع (بث عام)',
  CONTENT_SUPPORTER: 'داعم المحتوى',
  PUBLISHER: 'الناشرون',
  SUPPORTER: 'الداعمون',
  SPONSOR: 'المتبنون / الكفلاء',
  AUDITOR: 'مدقق النزاهة',
};

/**
 * Pure Dumb UI Admin Dispatch Panel for sending scoped notifications to Visitors and isolated roles.
 * Protocol 18 / Protocol 19 compliant.
 */
export const AdminNotificationsDispatchTab: React.FC<AdminNotificationsDispatchTabProps> = React.memo(({
  isSubmitting,
  dispatchStatus,
  sentHistory,
  onDispatch,
  onClearStatus,
}) => {
  const [targetRole, setTargetRole] = useState<AdminDispatchTarget>('VISITOR');
  const [severity, setSeverity] = useState<AdminDispatchSeverity>('INFO');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) return;
    const sent = await onDispatch({
      targetRole,
      title: cleanTitle,
      body: cleanBody,
      type: severity,
    });
    if (sent) {
      setTitle('');
      setBody('');
    }
  };

  return (
    <div dir="rtl" className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm"
      >
        <div className="flex items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center">
              <Megaphone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                إرسال إشعار ورسالة موجهة حسب الدور
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                كل رسالة تصل حصرياً إلى جرس الدور المختار مع عزل كامل عن بقية الأدوار.
              </p>
            </div>
          </div>
        </div>

        {dispatchStatus && (
          <div
            role="status"
            className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-bold ${
              dispatchStatus.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {dispatchStatus.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              )}
              <span>{dispatchStatus.message}</span>
            </div>
            <button
              type="button"
              onClick={onClearStatus}
              className="px-2 py-0.5 rounded bg-black/5 dark:bg-white/10 hover:bg-black/10 cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>الجمهور المستهدف (الجرس المستلم)</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {AUDIENCE_OPTIONS.map((opt) => {
              const selected = targetRole === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetRole(opt.id)}
                  aria-pressed={selected}
                  className={`p-2.5 rounded-xl border text-start transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-50 dark:bg-emerald-500/20 border-emerald-500 text-emerald-950 dark:text-emerald-200 ring-1 ring-emerald-500/30'
                      : 'bg-[#FAF8F4] dark:bg-slate-950 border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-emerald-300'
                  }`}
                >
                  <div className="text-xs font-black">{opt.label}</div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.hint}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="admin-dispatch-severity" className="text-xs font-bold text-slate-700 dark:text-slate-300">
              تصنيف الرسالة
            </label>
            <select
              id="admin-dispatch-severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as AdminDispatchSeverity)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            >
              {SEVERITY_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="admin-dispatch-title" className="text-xs font-bold text-slate-700 dark:text-slate-300">
              عنوان الإشعار
            </label>
            <input
              id="admin-dispatch-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
              placeholder="مثال: تنويه مهم للزوار الكرام"
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="admin-dispatch-body" className="text-xs font-bold text-slate-700 dark:text-slate-300">
            نص الرسالة
          </label>
          <textarea
            id="admin-dispatch-body"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={500}
            required
            placeholder="اكتب الرسالة الإدارية الموجهة لهذا الجرس..."
            className="w-full px-3 py-2 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 resize-y"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || !title.trim() || !body.trim()}
          className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer shadow-sm"
        >
          <Send className="w-4 h-4" />
          <span>{isSubmitting ? 'جارٍ الإرسال إلى الجرس...' : 'إرسال الإشعار الآن'}</span>
        </button>
      </form>

      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-sm">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <h4 className="text-sm font-black text-slate-900 dark:text-white">سجل الإرسال الفوري</h4>
          </div>
          <span className="text-[11px] font-mono text-slate-500">{sentHistory.length}</span>
        </div>

        {sentHistory.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            لم تُرسل رسائل موجهة في هذه الجلسة بعد؛ أي رسالة ترسلها للزوار أو الأدوار ستظهر هنا فوراً.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto">
            {sentHistory.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-900 dark:text-white truncate">{item.title}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-500/30 shrink-0">
                    {TARGET_LABELS[item.targetRole] || item.targetRole}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

AdminNotificationsDispatchTab.displayName = 'AdminNotificationsDispatchTab';
