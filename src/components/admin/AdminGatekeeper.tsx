import React from 'react';
import { Cpu, KeyRound, Lock, LogIn, ShieldAlert, UserCheck, Zap } from 'lucide-react';
import { HelpTooltip } from '../common/HelpTooltip';


interface AdminGatekeeperProps {
  adminEmail: string;
  setAdminEmail: (val: string) => void;
  adminPasscode: string;
  setAdminPasscode: (val: string) => void;
  onLogin: (e: React.FormEvent) => void;
  authError?: string | null;
  isSubmitting?: boolean;
}

export const AdminGatekeeper: React.FC<AdminGatekeeperProps> = React.memo(({
  adminEmail,
  setAdminEmail,
  adminPasscode,
  setAdminPasscode,
  onLogin,
  authError = null,
  isSubmitting = false,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6 px-4">
      <div className="bg-slate-900 border border-rose-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Top Decorative Lights */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="absolute top-5 end-5 z-20">
          <HelpTooltip id="cqm-admin-gatekeeper-btn" helpKey="adminGatekeeper" accent="amber" />
        </div>

        {/* Header Badge & Title */}
        <div className="text-center space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 text-rose-400 text-xs font-black border border-rose-500/30 shadow-inner">
            <ShieldAlert className="w-4 h-4 text-rose-400 animate-pulse" />
            <span>قطاع المشرف - بوابة الوصول إلى غرفة العمليات (Gatekeeper Access)</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
            شاشة تسجيل دخول مدير النظام
          </h2>
        </div>

        {/* Sovereign PIN Gate Notice Bar */}
        <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-4 sm:p-5 text-xs space-y-2 relative z-10 shadow-lg">
          <div className="flex items-center gap-2 font-black text-rose-300 text-sm">
            <Zap className="w-4 h-4 text-rose-400" />
            <span>بوابة التحقق السيادي لغرفة العمليات (Sovereign Gatekeeper):</span>
          </div>
          <p className="text-slate-200 leading-relaxed font-medium">
            الدخول إلى غرفة عمليات الحوكمة مقيد حصراً بدور <strong>ADMIN</strong> ويتطلب التحقق الفعلي من رمز الحماية السيادي عبر الخادم المركزي وتوليد جلسة مشفرة وموقعة.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={onLogin} className="space-y-4 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <KeyRound className="w-3.5 h-3.5 text-rose-400" />
                <span>معرّف حساب المشرف السيادي</span>
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition font-mono"
                placeholder="admin@nooralamani.gov"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Lock className="w-3.5 h-3.5 text-rose-400" />
                <span>رمز حماية غرفة العمليات (PIN)</span>
              </label>
              <input
                type="password"
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition font-mono"
                placeholder="أدخل رمز الحوكمة السيادي..."
                required
              />
            </div>
          </div>

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-bold"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 font-black py-4 px-6 rounded-2xl text-sm transition transform active:scale-98 border border-cyan-500/50 hover:border-cyan-400 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)]"
          >
            <LogIn className="w-5 h-5 text-cyan-400" />
            <span className="text-yellow-400">
              {isSubmitting ? 'جاري التحقق من الخادم...' : 'تحقق ودخول غرفة العمليات'}
            </span>
          </button>
        </form>

        {/* Future Readiness Section */}
        <div className="pt-5 border-t border-slate-800/80 space-y-3 relative z-10">
          <div className="flex items-center gap-2 text-xs font-black text-slate-300">
            <Cpu className="w-4 h-4 text-purple-400" />
            <span>جاهز للمستقبل الداخلي (Internal Future Extensions Readiness):</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-purple-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-300 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-purple-400" />
                  <span>شهادات المصادقة البيومترية</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                  SLOT READY
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                مقبض مدمج لمطابقة البصمة الحيوية وبصمة الوجه المعتمدة قانونياً لمديري النظام.
              </p>
            </div>

            <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-indigo-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-400" />
                  <span>المفاتيح الخاصة بالنظام القانوني</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30">
                  SLOT READY
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight">
                حاوية مشفرة لمفاتيح التوقيع الرقمي القانوني ومزامنة القرارات المعتمدة.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

AdminGatekeeper.displayName = 'AdminGatekeeper';
