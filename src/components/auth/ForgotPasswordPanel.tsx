import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import type { ForgotPasswordStep } from '../../hooks/useSovereignEmailAuth';
import type { EmailAuthDevPreview } from '../../services/governanceAuthService';
import { AuthReturnHomeButton } from './AuthReturnHomeButton';

interface ForgotPasswordPanelProps {
  lang: Language;
  step: ForgotPasswordStep;
  email: string;
  onEmailChange: (val: string) => void;
  code: string;
  onCodeChange: (val: string) => void;
  hasResetToken: boolean;
  newPassword: string;
  onNewPasswordChange: (val: string) => void;
  confirmPassword: string;
  onConfirmPasswordChange: (val: string) => void;
  showPassword: boolean;
  onToggleShowPassword: () => void;
  devPreview?: EmailAuthDevPreview;
  error: string | null;
  notice: string | null;
  isSubmitting: boolean;
  accent?: 'emerald' | 'amber';
  onSubmitRequest: () => void;
  onSubmitReset: () => void;
  onBackToLogin: () => void;
  onBackToHome?: () => void;
}

export const ForgotPasswordPanel: React.FC<ForgotPasswordPanelProps> = ({
  lang,
  step,
  email,
  onEmailChange,
  code,
  onCodeChange,
  hasResetToken,
  newPassword,
  onNewPasswordChange,
  confirmPassword,
  onConfirmPasswordChange,
  showPassword,
  onToggleShowPassword,
  devPreview,
  error,
  notice,
  isSubmitting,
  accent = 'emerald',
  onSubmitRequest,
  onSubmitReset,
  onBackToLogin,
  onBackToHome,
}) => {
  const t = translations[lang] || translations.en;
  const rtl = isRTL(lang);
  const BackArrow = rtl ? ArrowRight : ArrowLeft;
  const isAmber = accent === 'amber';

  if (step === 'NONE') return null;

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitRequest();
  };

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReset();
  };

  return (
    <div
      className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl shadow-stone-900/5 dark:shadow-2xl ${
        isAmber ? 'border-amber-300 dark:border-amber-500/40' : 'border-blue-300 dark:border-blue-500/35'
      }`}
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col items-center text-center space-y-1.5">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <KeyRound className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">
          {step === 'REQUEST' ? t.authForgotTitle : t.authResetTitle}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
          {step === 'REQUEST' ? t.authForgotSubtitle : t.authResetSubtitle}
        </p>
      </div>

      {notice && (
        <div role="status" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {devPreview && step === 'RESET' && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 rounded-xl p-3 text-xs flex items-center justify-between gap-2">
          <span className="text-amber-800 dark:text-amber-300 font-bold">{t.authVerifySandboxCodeLabel}</span>
          <strong className="font-mono text-amber-900 dark:text-amber-200 tracking-widest text-sm">{devPreview.code}</strong>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 text-xs font-semibold">
          {error}
        </div>
      )}

      {step === 'REQUEST' && (
        <form onSubmit={handleRequestSubmit} className="space-y-3" noValidate>
          <div className="space-y-1">
            <label htmlFor="sovereign-forgot-email" className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {t.csAuthEmailLabel}
            </label>
            <div className="relative">
              <Mail className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="sovereign-forgot-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="email@example.com"
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 min-h-[44px]"
                dir="ltr"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-black text-xs transition cursor-pointer"
          >
            {isSubmitting ? t.authForgotSendingBtn : t.authForgotSendBtn}
          </button>
        </form>
      )}

      {step === 'RESET' && (
        <form onSubmit={handleResetSubmit} className="space-y-3" noValidate>
          {!hasResetToken && (
            <div className="space-y-1">
              <label htmlFor="sovereign-reset-code" className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                {t.authResetCodeLabel}
              </label>
              <input
                id="sovereign-reset-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder={t.authVerifyCodePlaceholder}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-center text-lg font-mono tracking-[0.4em] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 min-h-[44px]"
                dir="ltr"
              />
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor="sovereign-reset-new-pwd" className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {t.authResetNewPasswordLabel}
            </label>
            <div className="relative">
              <Lock className="absolute top-1/2 -translate-y-1/2 start-3 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="sovereign-reset-new-pwd"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => onNewPasswordChange(e.target.value)}
                placeholder="********"
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl ps-10 pe-11 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 min-h-[44px]"
                dir="ltr"
              />
              <button
                type="button"
                onClick={onToggleShowPassword}
                aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
                className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="sovereign-reset-confirm-pwd" className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {t.authResetConfirmPasswordLabel}
            </label>
            <input
              id="sovereign-reset-confirm-pwd"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => onConfirmPasswordChange(e.target.value)}
              placeholder="********"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 min-h-[44px]"
              dir="ltr"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[44px] rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-60 text-white font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isSubmitting ? t.authResetSubmittingBtn : t.authResetSubmitBtn}</span>
          </button>
        </form>
      )}

      <div className="pt-2 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 cursor-pointer min-h-[36px]"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{t.authVerifyBackToLoginBtn}</span>
        </button>
        <AuthReturnHomeButton lang={lang} onBackToHome={onBackToHome} accent={isAmber ? 'amber' : 'blue'} />
      </div>
    </div>
  );
};
