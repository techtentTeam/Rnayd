import React from 'react';
import { Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { Language } from '../../../types';
import { translations } from '../../../lib/i18n';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface SupporterLoginFormProps {
  isAr: boolean;
  lang?: Language;
  loginEmail: string;
  loginCode: string;
  showPassword?: boolean;
  isSubmitting: boolean;
  onEmailChange: (val: string) => void;
  onCodeChange: (val: string) => void;
  onToggleShowPassword?: () => void;
  onForgotPassword?: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SupporterLoginForm: React.FC<SupporterLoginFormProps> = ({
  isAr,
  lang,
  loginEmail,
  loginCode,
  showPassword = false,
  isSubmitting,
  onEmailChange,
  onCodeChange,
  onToggleShowPassword,
  onForgotPassword,
  onSubmit,
}) => {
  const effectiveLang: Language = resolveUiLang(lang, isAr);
  const t = translations[effectiveLang] || translations.en;

  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-lg mx-auto py-2" noValidate>
      <div className="text-center space-y-1 mb-4">
        <h4 className="text-sm font-black text-amber-700 dark:text-amber-300">
          {t.supLoginTitle}
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {t.supLoginSubtitle}
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{t.supLoginEmailLabel}</span>
        </label>
        <input
          type="email"
          required
          autoComplete="email"
          value={loginEmail}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="supporter@sovereign.org"
          className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
          dir="ltr"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{t.supLoginPasswordLabel}</span>
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            value={loginCode}
            onChange={(e) => onCodeChange(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl ps-3.5 pe-11 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
            dir="ltr"
          />
          {onToggleShowPassword && (
            <button
              type="button"
              onClick={onToggleShowPassword}
              aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
              className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}
        </div>
        {onForgotPassword && (
          <div className="flex justify-end pt-0.5">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-[11px] font-bold text-sky-700 dark:text-blue-400 hover:text-sky-800 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              {t.authForgotPasswordLink}
            </button>
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:hover:from-amber-400 dark:hover:to-amber-500 text-white dark:text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-[44px] mt-4"
      >
        <LogIn className="w-4 h-4" />
        <span>
          {isSubmitting ? t.supLoginSubmittingBtn : t.supLoginSubmitBtn}
        </span>
      </button>
    </form>
  );
};
