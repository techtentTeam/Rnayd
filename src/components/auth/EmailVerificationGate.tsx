import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import type { PendingVerificationState } from '../../hooks/useSovereignEmailAuth';
import { AuthReturnHomeButton } from './AuthReturnHomeButton';

interface EmailVerificationGateProps {
  lang: Language;
  pending: PendingVerificationState;
  code: string;
  onCodeChange: (val: string) => void;
  error: string | null;
  successMsg: string | null;
  isVerifying: boolean;
  isResending: boolean;
  resendCooldown: number;
  accent?: 'emerald' | 'amber';
  onSubmitVerify: (explicitCode?: string, explicitToken?: string) => void;
  onResend: () => void;
  onBackToLogin: () => void;
  onBackToHome?: () => void;
}

export const EmailVerificationGate: React.FC<EmailVerificationGateProps> = ({
  lang,
  pending,
  code,
  onCodeChange,
  error,
  successMsg,
  isVerifying,
  isResending,
  resendCooldown,
  accent = 'emerald',
  onSubmitVerify,
  onResend,
  onBackToLogin,
  onBackToHome,
}) => {
  const t = translations[lang] || translations.en;
  const rtl = isRTL(lang);
  const BackArrow = rtl ? ArrowRight : ArrowLeft;
  const isAmber = accent === 'amber';

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitVerify();
  };

  const handleSandboxLinkClick = () => {
    if (!pending.devPreview?.actionUrl) return;
    try {
      const parsed = new URL(pending.devPreview.actionUrl);
      const token = parsed.searchParams.get('token');
      if (token) {
        onSubmitVerify(undefined, token);
        return;
      }
    } catch {
      // Fallback to code verify
    }
    if (pending.devPreview.code) {
      onCodeChange(pending.devPreview.code);
      onSubmitVerify(pending.devPreview.code);
    }
  };

  return (
    <div
      className={`bg-white dark:bg-slate-900 border rounded-2xl p-4 sm:p-6 space-y-4 shadow-xl shadow-stone-900/5 dark:shadow-2xl ${
        isAmber ? 'border-amber-300 dark:border-amber-500/40' : 'border-emerald-300 dark:border-emerald-500/35'
      }`}
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col items-center text-center space-y-2">
        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${
            isAmber
              ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400'
              : 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
          }`}
        >
          <MailCheck className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white">{t.authVerifyEmailTitle}</h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm">
          {t.authVerifyEmailSubtitle.replace('{email}', pending.email || '')}
        </p>
      </div>

      {pending.deliveryChannel === 'PREVIEW_SANDBOX' && pending.devPreview && (
        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 rounded-xl p-3 space-y-2 text-xs">
          <p className="text-amber-800 dark:text-amber-300 font-bold">{t.authVerifySandboxHint}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-slate-700 dark:text-slate-300">
              {t.authVerifySandboxCodeLabel}{' '}
              <strong className="font-mono text-amber-900 dark:text-amber-200 tracking-widest text-sm">
                {pending.devPreview.code}
              </strong>
            </span>
            <button
              type="button"
              onClick={handleSandboxLinkClick}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[11px] transition cursor-pointer"
            >
              {t.authVerifySandboxLinkBtn}
            </button>
          </div>
        </div>
      )}

      {successMsg && (
        <div role="status" className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div role="alert" className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 text-xs font-semibold">
          {error}
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-3" noValidate>
        <div className="space-y-1">
          <label htmlFor="sovereign-verify-otp" className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
            <KeyRound className={`w-3.5 h-3.5 ${isAmber ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`} />
            <span>{t.authVerifyCodeLabel}</span>
          </label>
          <input
            id="sovereign-verify-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder={t.authVerifyCodePlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-center text-lg font-mono tracking-[0.4em] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 min-h-[44px]"
            dir="ltr"
          />
        </div>

        <button
          type="submit"
          disabled={isVerifying}
          className={`w-full min-h-[44px] rounded-xl font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer ${
            isAmber
              ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
              : 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white'
          } disabled:opacity-60`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isVerifying ? t.authVerifySubmittingBtn : t.authVerifySubmitBtn}</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onResend}
          disabled={isResending || resendCooldown > 0}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white disabled:opacity-50 cursor-pointer min-h-[36px]"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
          <span>
            {resendCooldown > 0
              ? t.authVerifyResendCooldown.replace('{seconds}', String(resendCooldown))
              : t.authVerifyResendBtn}
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToLogin}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 cursor-pointer min-h-[36px]"
        >
          <BackArrow className="w-3.5 h-3.5" />
          <span>{t.authVerifyBackToLoginBtn}</span>
        </button>
      </div>

      {onBackToHome && (
        <div className="pt-1 flex justify-center">
          <AuthReturnHomeButton lang={lang} onBackToHome={onBackToHome} accent={isAmber ? 'amber' : 'emerald'} className="w-full sm:w-auto" />
        </div>
      )}
    </div>
  );
};
