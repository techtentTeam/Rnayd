import React, { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Info, Lock, LogIn, Mail } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { resolvePublisherLang } from '../../lib/i18n/publisher';
import { HelpTooltip } from '../common/HelpTooltip';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';

interface PublisherLoginFormProps {
  isAr: boolean;
  lang?: Language;
  loginIdentifier: string;
  loginAccessCode: string;
  loginError: string | null;
  loginSuccessMsg: string | null;
  isSubmitting?: boolean;
  onLoginIdentifierChange: (val: string) => void;
  onLoginAccessCodeChange: (val: string) => void;
  onClose: () => void;
  onOwnerQuickLogin?: (role?: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT') => void;
  onForgotPassword?: () => void;
  onBackToHome?: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PublisherLoginForm: React.FC<PublisherLoginFormProps> = ({
  isAr,
  lang,
  loginIdentifier,
  loginAccessCode,
  loginError,
  loginSuccessMsg,
  isSubmitting = false,
  onLoginIdentifierChange,
  onLoginAccessCodeChange,
  onClose,
  onForgotPassword,
  onBackToHome,
  onSubmit,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl p-6 space-y-4 shadow-lg dark:shadow-2xl animate-fade-in">
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <LogIn className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{t.publisherLoginTitle}</span>
        </h3>
        <div className="flex items-center gap-2">
          <HelpTooltip id="cqm-pub-login-btn" helpKey="pubLogin" lang={effectiveLang} accent="emerald" />
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
          >
            ✕ {t.closeBtn}
          </button>
        </div>
      </div>

      {loginSuccessMsg && (
        <div
          role="status"
          className="p-3 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 rounded-xl text-xs flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{loginSuccessMsg}</span>
        </div>
      )}

      {loginError && (
        <div
          role="alert"
          aria-live="assertive"
          className="p-3 bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 rounded-xl text-xs flex items-center gap-2"
        >
          <Info className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{loginError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4 max-w-xl" noValidate>
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.loginIdentifierLabel} *
          </label>
          <div className="relative">
            <Mail className="absolute start-3.5 top-3 w-4 h-4 text-slate-500 dark:text-slate-400" />
            <input
              type="email"
              required
              autoComplete="email"
              value={loginIdentifier}
              onChange={(e) => onLoginIdentifierChange(e.target.value)}
              placeholder={t.loginIdentifierPlaceholder || 'contact@gaza-relief.org'}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl ps-10 pe-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
              dir="ltr"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {t.csAuthPasswordLabel}
          </label>
          <div className="relative">
            <Lock className="absolute start-3.5 top-3 w-4 h-4 text-slate-500 dark:text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={loginAccessCode}
              onChange={(e) => onLoginAccessCodeChange(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl ps-10 pe-11 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 font-mono"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPassword((p) => !p)}
              aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
              className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {onForgotPassword && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={onForgotPassword}
                className="text-[11px] font-bold text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300 transition-colors cursor-pointer"
              >
                {t.authForgotPasswordLink}
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.confirmLoginBtn}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            {t.cancelBtn}
          </button>
          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="emerald" />
        </div>
      </form>
    </div>
  );
};
