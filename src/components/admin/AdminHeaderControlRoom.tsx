import React from 'react';
import { AlertTriangle, BookOpen, Compass, Cpu, FileEdit, FileText, HeartHandshake, LogOut, ShieldAlert, ShieldCheck, SlidersHorizontal, Trash2, UserCheck, Wifi } from 'lucide-react';

import { AuditLog, VerificationQueueItem, ReportItem } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';

interface AdminHeaderControlRoomProps {
  auditLogs: AuditLog[];
  verificationQueue: VerificationQueueItem[];
  pendingChannelProposalsCount?: number;
  reports: ReportItem[];
  isEncryptionActive: boolean;
  activeSubTab: string;
  setActiveSubTab: (
    tab:
      | 'WEIGHTS'
      | 'AUDIT'
      | 'ENCRYPTION'
      | 'VERIFICATION'
      | 'CHANNEL_UPDATES'
      | 'REPORTS'
      | 'SWEEPER'
      | 'ERRORS'
      | 'FUTURE_EXTENSIONS'
      | 'TAXONOMY'
      | 'HUMANITARIAN_TAXONOMY'
  ) => void;
  onToggleEncryption: () => void;
  onLogout: () => void;
}

export const AdminHeaderControlRoom: React.FC<AdminHeaderControlRoomProps> = React.memo(({
  auditLogs,
  verificationQueue,
  pendingChannelProposalsCount = 0,
  reports,
  isEncryptionActive,
  activeSubTab,
  setActiveSubTab,
  onToggleEncryption,
  onLogout,
}) => {
  const pendingReportsCount = reports.filter(
    (r) => r.status === 'INVESTIGATING' || r.status === 'OPEN'
  ).length;

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Top Banner & Command Room Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-rose-950/60 border border-rose-500/40 rounded-2xl sm:rounded-3xl p-3.5 sm:p-4 shadow-2xl relative overflow-hidden space-y-3.5 sm:space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 text-xs font-black border border-rose-500/20">
              <ShieldAlert className="w-4 h-4" />
              <span>قطاع المشرف - غرفة عمليات التحكم والسيطرة المباشرة</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white tracking-wide flex items-center gap-2">
              <span>غرفة عمليات التحكم في النظام والإشراف عليه</span>
            </h2>
          </div>

          {/* Quick Exit Action */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-rose-300 border border-rose-500/30 text-xs font-bold transition shadow-md cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-rose-400" />
              <span>إغلاق غرفة العمليات (خروج)</span>
            </button>
            <HelpTooltip id="cqm-admin-control-room-btn" helpKey="adminControlRoom" accent="amber" />
          </div>
        </div>

        {/* Essential Operation Action Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3 pt-0.5">
          {/* 1. Encryption Button & Status */}
          <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-400 font-bold flex items-center gap-1.5">
                <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>بروتوكول تشفير الاتصالات</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black shrink-0 ${
                  isEncryptionActive
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}
              >
                {isEncryptionActive ? 'مشفّر سيادياً' : 'تشفير قياسي'}
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              {isEncryptionActive
                ? 'ربط مشفّر بالكامل بتشفير TLS 1.3 ومحمّي ببروتوكولات Quantum Shield.'
                : 'تشفير شبكة افتراضي. اضغط لتفعيل الحماية المتقدمة.'}
            </p>

            <button
              type="button"
              onClick={onToggleEncryption}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                isEncryptionActive
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{isEncryptionActive ? 'تشفير الاتصالات والربط (نشط)' : 'تفعيل تشفير الاتصالات المتقدم'}</span>
            </button>
          </div>

          {/* 2. Governance & Audit Control Button */}
          <div className="bg-slate-950/90 p-3 rounded-xl border border-indigo-500/30 space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-300 font-bold flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>الحوكمة والإدارة (التدقيق)</span>
              </span>
              <span className="text-indigo-400 font-mono text-[11px] font-bold shrink-0">
                {auditLogs.length} سجلات
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              مركز الحوكمة والرقابة وتتبع جميع التعديلات والأوامر الصادرة بتبعية سيادية.
            </p>

            <button
              id="admin-governance-card-btn"
              type="button"
              onClick={() => setActiveSubTab('AUDIT')}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeSubTab === 'AUDIT'
                  ? 'bg-indigo-500 text-slate-950 font-black'
                  : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 hover:bg-indigo-500/30'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>الحوكمة وسجل التدقيق</span>
            </button>
          </div>

          {/* 3. Smart FAIR Engine Button */}
          <div className="bg-slate-950/90 p-3 rounded-xl border border-slate-800 space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-400 font-bold flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-amber-400 shrink-0" />
                <span>محرك العدالة الذكي (FAIR Engine)</span>
              </span>
              <span className="text-amber-400 font-mono text-[11px] font-bold shrink-0">v1.0 ACTIVE</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              ضبط المعاملات الحسابية لتوزيع نسب الظهور والدعم التكافلي بحوكمة وعدالة.
            </p>

            <button
              type="button"
              onClick={() => setActiveSubTab('WEIGHTS')}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeSubTab === 'WEIGHTS'
                  ? 'bg-amber-500 text-slate-950 font-black'
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span>محرك العدالة الذكي (FAIR Engine)</span>
            </button>
          </div>

          {/* 4. SSOT Error Dictionary Button */}
          <div className="bg-slate-950/90 p-3 rounded-xl border border-sky-500/30 space-y-2 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="text-slate-300 font-bold flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
                <span>قاموس الأخطاء السيادي</span>
              </span>
              <span className="text-sky-400 font-mono text-[11px] font-bold shrink-0">SSOT</span>
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              المرجع الموحد لأكواد الأخطاء، الفحص السيادي، ومعايير الامتثال والتشخيص.
            </p>

            <button
              id="admin-error-dictionary-card-btn"
              type="button"
              onClick={() => setActiveSubTab('ERRORS')}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                activeSubTab === 'ERRORS'
                  ? 'bg-sky-500 text-slate-950 font-black'
                  : 'bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>فتح قاموس الأخطاء السيادي</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Operations Control Room Command Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-medium scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveSubTab('WEIGHTS')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'WEIGHTS'
              ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>محرك العدالة الذكي (FAIR Engine)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('AUDIT')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'AUDIT'
              ? 'bg-indigo-500 text-slate-950 font-black shadow-lg shadow-indigo-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>الحوكمة وسجل التدقيق ({auditLogs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('ENCRYPTION')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'ENCRYPTION'
              ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <Wifi className="w-4 h-4 text-emerald-400" />
          <span>تشفير الاتصالات والربط</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('VERIFICATION')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'VERIFICATION'
              ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>طابور التحقق ({verificationQueue.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('CHANNEL_UPDATES')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'CHANNEL_UPDATES'
              ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
              : pendingChannelProposalsCount > 0
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <FileEdit className="w-4 h-4" />
          <span>مقترحات تعديل القنوات ({pendingChannelProposalsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('REPORTS')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'REPORTS'
              ? 'bg-rose-500 text-white font-black shadow-lg shadow-rose-500/20'
              : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>البلاغات ({pendingReportsCount})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('SWEEPER')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'SWEEPER'
              ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
              : 'bg-slate-900 text-amber-300 hover:bg-slate-800 border border-amber-500/20'
          }`}
        >
          <Trash2 className="w-4 h-4 text-amber-400" />
          <span>المكنسة البرمجية (Sweeper)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('ERRORS')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'ERRORS'
              ? 'bg-sky-500 text-slate-950 font-black shadow-lg shadow-sky-500/20'
              : 'bg-slate-900 text-sky-300 hover:bg-slate-800 border border-sky-500/20'
          }`}
        >
          <BookOpen className="w-4 h-4 text-sky-400" />
          <span>قاموس الأخطاء السيادي (SSOT)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('TAXONOMY')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'TAXONOMY'
              ? 'bg-emerald-500 text-slate-950 font-black shadow-lg shadow-emerald-500/20'
              : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/20'
          }`}
        >
          <Compass className="w-4 h-4 text-emerald-400" />
          <span>شجرة المحتوى الفردي</span>
        </button>

        <button
          onClick={() => setActiveSubTab('HUMANITARIAN_TAXONOMY')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'HUMANITARIAN_TAXONOMY'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-black shadow-lg shadow-emerald-500/30'
              : 'bg-slate-900 text-emerald-300 hover:bg-slate-800 border border-emerald-500/30'
          }`}
        >
          <HeartHandshake className="w-4 h-4 text-emerald-400" />
          <span>تصنيف المبادرات الإنسانية (الأمهات الـ 18)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('FUTURE_EXTENSIONS')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'FUTURE_EXTENSIONS'
              ? 'bg-purple-500 text-white font-black shadow-lg shadow-purple-500/20'
              : 'bg-slate-900 text-purple-300 hover:bg-slate-800 border border-purple-500/20'
          }`}
        >
          <Cpu className="w-4 h-4 text-purple-400" />
          <span>امتدادات سريعة للأجندة المستقبلية</span>
        </button>
      </div>
    </div>
  );
});

AdminHeaderControlRoom.displayName = 'AdminHeaderControlRoom';
