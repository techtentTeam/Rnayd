import React, { useState } from 'react';
import { Cpu, Eye, EyeOff, KeyRound, Lock, LogIn, ShieldAlert, UserCheck, Zap } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { HelpTooltip } from '../common/HelpTooltip';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';


interface AdminGatekeeperProps {
  lang?: Language;
  adminEmail: string;
  setAdminEmail: (val: string) => void;
  adminPasscode: string;
  setAdminPasscode: (val: string) => void;
  confirmAdminPasscode?: string;
  setConfirmAdminPasscode?: (val: string) => void;
  setupRequired?: boolean;
  singleStepPreviewMode?: boolean;
  mfaStep?: 'PIN' | 'MFA';
  mfaCode?: string;
  setMfaCode?: (val: string) => void;
  mfaDevPreview?: string | null;
  onResetMfaStep?: () => void;
  onLogin: (e: React.FormEvent) => void;
  onBackToHome?: () => void;
  authError?: string | null;
  isSubmitting?: boolean;
}

export const AdminGatekeeper: React.FC<AdminGatekeeperProps> = React.memo(({
  lang = 'ar',
  adminEmail,
  setAdminEmail,
  adminPasscode,
  setAdminPasscode,
  confirmAdminPasscode = '',
  setConfirmAdminPasscode,
  setupRequired = false,
  singleStepPreviewMode = false,
  mfaStep = 'PIN',
  mfaCode = '',
  setMfaCode,
  mfaDevPreview = null,
  onResetMfaStep,
  onLogin,
  onBackToHome,
  authError = null,
  isSubmitting = false,
}) => {
  const [showPasscode, setShowPasscode] = useState(false);
  const t = translations[lang] || translations.ar;
  const isAr = lang === 'ar';
  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6 px-4">
      <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Top Decorative Lights */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />
        <div className="absolute top-5 end-5 z-20">
          <HelpTooltip id="cqm-admin-gatekeeper-btn" helpKey="adminGatekeeper" lang={lang} accent="amber" />
        </div>

        {/* Header Badge & Title */}
        <div className="text-center space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 text-xs font-black border border-rose-300 dark:border-rose-500/30 shadow-inner">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 animate-pulse" />
            <span>{t.adminGateBadge}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-wide">
            {t.adminGateTitle}
          </h2>
        </div>

        {/* Sovereign PIN Gate Notice Bar */}
        {setupRequired ? (
          <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-500/40 rounded-2xl p-4 sm:p-5 text-xs space-y-1.5 relative z-10 shadow-sm dark:shadow-lg">
            <div className="flex items-center gap-2 font-black text-emerald-800 dark:text-emerald-300 text-sm">
              <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isAr ? 'إعداد الدخول لأول مرة (خطوة واحدة بسيطة)' : 'First-Time Admin Setup (One Simple Step)'}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              {isAr
                ? 'لم يُعيَّن رمز دخول بعد. اختر رمزاً خاصاً بك (6 أحرف أو أرقام على الأقل) ليُحفظ مشفراً في الخادم، وستدخل مباشرة إلى لوحة الإدارة دون أي تعقيد أو خطوات إضافية.'
                : 'No admin passcode is set yet. Choose your own passcode (at least 6 characters) to save it securely on the server and sign in directly in one step.'}
            </p>
          </div>
        ) : (
          <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 rounded-2xl p-4 sm:p-5 text-xs space-y-2 relative z-10 shadow-sm dark:shadow-lg">
            <div className="flex items-center gap-2 font-black text-rose-800 dark:text-rose-300 text-sm">
              <Zap className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <span>{singleStepPreviewMode ? (isAr ? 'دخول مباشر ومبسط' : 'Simplified Direct Sign-In') : t.adminGateNoticeTitle}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
              {singleStepPreviewMode
                ? isAr
                  ? 'أدخل بريدك الإلكتروني ورمز الدخول الذي اخترته للدخول مباشرة إلى لوحة الإدارة بخطوة واحدة.'
                  : 'Enter your email and chosen passcode to sign in directly to the admin console in one step.'
                : t.adminGateNoticeDesc}
            </p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={onLogin} className="space-y-4 relative z-10">
          {mfaStep === 'PIN' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <KeyRound className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>{t.adminGateEmailLabel}</span>
                  </label>
                  <input
                    type="email"
                    autoComplete="username"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500 transition font-mono"
                    placeholder="admin@nooralamani.gov"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>{setupRequired ? (isAr ? 'اختر رمز الدخول الجديد' : 'Choose New Passcode') : t.adminGatePinLabel}</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPasscode ? 'text' : 'password'}
                      autoComplete={setupRequired ? 'new-password' : 'current-password'}
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl ps-4 pe-11 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-rose-500 transition font-mono"
                      placeholder={setupRequired ? (isAr ? '6 أحرف أو أرقام على الأقل...' : 'At least 6 characters...') : t.adminGatePinPlaceholder}
                      minLength={setupRequired ? 6 : undefined}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasscode((p) => !p)}
                      aria-label={showPasscode ? t.csAuthHidePassword : t.csAuthShowPassword}
                      className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 cursor-pointer"
                    >
                      {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {setupRequired && (
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{isAr ? 'تأكيد رمز الدخول' : 'Confirm Passcode'}</span>
                  </label>
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmAdminPasscode}
                    onChange={(e) => setConfirmAdminPasscode?.(e.target.value)}
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-emerald-300 dark:border-emerald-700/60 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 transition font-mono"
                    placeholder={isAr ? 'أعد كتابة الرمز نفسه...' : 'Re-enter the same passcode...'}
                    minLength={6}
                    required
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 p-4 rounded-2xl bg-[#FAF8F4] dark:bg-slate-950/90 border border-cyan-300 dark:border-cyan-500/40">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-black text-cyan-800 dark:text-cyan-300">
                  {t.adminGateMfaStepBadge}
                </span>
                {onResetMfaStep && (
                  <button
                    type="button"
                    onClick={onResetMfaStep}
                    className="text-[11px] font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline cursor-pointer"
                  >
                    {t.adminGateChangePinBtn}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
                  <span>{t.adminGateMfaCodeLabel}</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode?.(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full bg-white dark:bg-slate-900 border border-cyan-400 dark:border-cyan-500/50 rounded-xl px-4 py-2.5 text-base tracking-[0.35em] text-center text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 dark:focus:border-cyan-400 transition font-mono"
                  placeholder="••••••"
                  autoFocus
                  required
                />
              </div>

              {import.meta.env.DEV && mfaDevPreview && (
                <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/30 rounded-lg px-3 py-2 flex items-center justify-between">
                  <span>{t.adminGateDevOtpLabel}</span>
                  <strong className="text-amber-900 dark:text-amber-200 tracking-widest">{mfaDevPreview}</strong>
                </div>
              )}
            </div>
          )}

          {authError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-100 dark:bg-rose-950/70 border border-rose-300 dark:border-rose-500/60 text-rose-800 dark:text-rose-200 text-xs font-bold"
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 dark:from-slate-900 dark:to-slate-900 dark:hover:bg-slate-800 disabled:opacity-60 font-black py-4 px-6 rounded-2xl text-sm transition transform active:scale-98 border border-rose-500/40 dark:border-cyan-500/50 dark:hover:border-cyan-400 cursor-pointer shadow-lg dark:shadow-[0_0_10px_rgba(34,211,238,0.3)]"
          >
            <LogIn className="w-5 h-5 text-white dark:text-cyan-400" />
            <span className="text-white dark:text-yellow-400">
              {isSubmitting
                ? t.adminGateSubmittingBtn
                : setupRequired
                ? isAr
                  ? 'حفظ رمز الدخول والدخول مباشرة'
                  : 'Save Passcode & Enter Directly'
                : mfaStep === 'MFA'
                ? t.adminGateConfirmMfaBtn
                : t.adminGateEnterBtn}
            </span>
          </button>

          {onBackToHome && (
            <div className="flex justify-center pt-1">
              <AuthReturnHomeButton lang={lang} onBackToHome={onBackToHome} accent="rose" />
            </div>
          )}
        </form>

        {/* Future Readiness Section */}
        <div className="pt-5 border-t border-stone-200 dark:border-slate-800/80 space-y-3 relative z-10">
          <div className="flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-300">
            <Cpu className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span>{t.adminGateFutureTitle}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#FAF8F4] dark:bg-slate-950/80 rounded-2xl border border-purple-200 dark:border-purple-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                  <span>{t.adminGateBioTitle}</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 px-2 py-0.5 rounded-full border border-purple-300 dark:border-purple-500/30">
                  {t.adminGateSlotReadyBadge}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                {t.adminGateBioDesc}
              </p>
            </div>

            <div className="p-3.5 bg-[#FAF8F4] dark:bg-slate-950/80 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>{t.adminGateLegalTitle}</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-300 dark:border-indigo-500/30">
                  {t.adminGateSlotReadyBadge}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
                {t.adminGateLegalDesc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

AdminGatekeeper.displayName = 'AdminGatekeeper';
