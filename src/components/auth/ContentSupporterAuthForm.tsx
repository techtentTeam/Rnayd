import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import type {
  ContentSupporterAuthFieldErrors,
  ContentSupporterAuthFormData,
} from '../../hooks/useContentSupporterAuth';
import { AuthReturnHomeButton } from './AuthReturnHomeButton';

export interface ContentSupporterAuthFormProps {
  lang: Language;
  isRtl: boolean;
  isLoginMode: boolean;
  formData: ContentSupporterAuthFormData;
  fieldErrors: ContentSupporterAuthFieldErrors;
  formError: string | null;
  covenantChecked: boolean;
  showPassword: boolean;
  isSubmitting: boolean;
  hasPendingPublisher: boolean;
  canBrowseCore: boolean;
  onNameChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEmailChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPasswordChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleCovenant: () => void;
  onToggleShowPassword: () => void;
  onSwitchToLogin: () => void;
  onForgotPassword: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onToggleMode: () => void;
  onBrowseDirectory: () => void;
  onBackToHome?: () => void;
}

/**
 * Pure Dumb UI Form for Content Supporter Registration & Login (Protocol 16 & Protocol 18)
 */
export const ContentSupporterAuthForm: React.FC<ContentSupporterAuthFormProps> = React.memo(({
  lang,
  isRtl,
  isLoginMode,
  formData,
  fieldErrors,
  formError,
  covenantChecked,
  showPassword,
  isSubmitting,
  hasPendingPublisher,
  canBrowseCore,
  onNameChange,
  onEmailChange,
  onPasswordChange,
  onToggleCovenant,
  onToggleShowPassword,
  onSwitchToLogin,
  onForgotPassword,
  onSubmit,
  onToggleMode,
  onBrowseDirectory,
  onBackToHome,
}) => {
  const t = translations[lang] || translations.en;
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <form onSubmit={onSubmit} className="space-y-3.5 relative z-10" noValidate>
      <AnimatePresence mode="popLayout">
        {!isLoginMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-1"
          >
            <label htmlFor="cs-auth-name" className="text-xs font-bold text-slate-700 dark:text-slate-300 ms-1 block">
              {t.csAuthFullNameLabel}
            </label>
            <div className="relative">
              <User className="absolute top-1/2 -translate-y-1/2 start-3 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                id="cs-auth-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={onNameChange}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'cs-auth-name-err' : undefined}
                className={`w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none min-h-[44px] ${
                  fieldErrors.name ? 'border-rose-500/70' : 'border-stone-300 dark:border-slate-800'
                }`}
                placeholder={t.csAuthFullNamePlaceholder}
              />
            </div>
            {fieldErrors.name && (
              <p id="cs-auth-name-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold ms-1">
                {fieldErrors.name}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-1">
        <label htmlFor="cs-auth-email" className="text-xs font-bold text-slate-700 dark:text-slate-300 ms-1 block">
          {t.csAuthEmailLabel}
        </label>
        <div className="relative">
          <Mail className="absolute top-1/2 -translate-y-1/2 start-3 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
          <input
            id="cs-auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={onEmailChange}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'cs-auth-email-err' : undefined}
            className={`w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none min-h-[44px] ${
              fieldErrors.email ? 'border-rose-500/70' : 'border-stone-300 dark:border-slate-800'
            }`}
            placeholder="email@example.com"
            dir="ltr"
          />
        </div>
        {fieldErrors.email && (
          <div className="space-y-1 ms-1">
            <p id="cs-auth-email-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
              {fieldErrors.email}
            </p>
            {!isLoginMode && fieldErrors.email === t.csAuthErrDuplicateEmail && (
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 underline underline-offset-2 cursor-pointer"
              >
                {t.csAuthLoginTab}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <label htmlFor="cs-auth-password" className="text-xs font-bold text-slate-700 dark:text-slate-300 ms-1 block">
          {t.csAuthPasswordLabel}
        </label>
        <div className="relative">
          <Lock className="absolute top-1/2 -translate-y-1/2 start-3 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
          <input
            id="cs-auth-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isLoginMode ? 'current-password' : 'new-password'}
            value={formData.password}
            onChange={onPasswordChange}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? 'cs-auth-password-err' : undefined}
            className={`w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl ps-10 pe-11 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none min-h-[44px] ${
              fieldErrors.password ? 'border-rose-500/70' : 'border-stone-300 dark:border-slate-800'
            }`}
            placeholder="********"
            dir="ltr"
          />
          <button
            type="button"
            onClick={onToggleShowPassword}
            aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
            className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {fieldErrors.password && (
          <p id="cs-auth-password-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold ms-1">
            {fieldErrors.password}
          </p>
        )}
        {isLoginMode && (
          <div className="flex justify-end pt-0.5">
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              {t.authForgotPasswordLink}
            </button>
          </div>
        )}
      </div>

      {formError && !fieldErrors.name && !fieldErrors.email && !fieldErrors.password && !fieldErrors.covenant && (
        <div role="alert" className="text-xs text-rose-700 dark:text-rose-400 font-semibold bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 rounded-xl p-2.5">
          {formError}
        </div>
      )}

      {/* Noor Al-Amani Humanitarian Covenant */}
      <div className={`bg-[#FAF8F4] dark:bg-slate-950/70 border rounded-xl p-3 text-[11px] space-y-1.5 text-slate-700 dark:text-slate-300 ${fieldErrors.covenant ? 'border-rose-500/70' : 'border-emerald-200 dark:border-emerald-500/20'}`}>
        <div className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{t.csAuthCovenantTitle}</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{t.csAuthCovenantDesc}</p>
        {!isLoginMode && (
          <label htmlFor="cs-auth-covenant" className="flex items-start gap-2 pt-1 cursor-pointer select-none">
            <input
              id="cs-auth-covenant"
              type="checkbox"
              checked={covenantChecked}
              onChange={onToggleCovenant}
              aria-invalid={Boolean(fieldErrors.covenant)}
              aria-describedby={fieldErrors.covenant ? 'cs-auth-covenant-err' : undefined}
              className="mt-0.5 h-4 w-4 rounded border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
            />
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 leading-snug">
              {t.csAuthCovenantCheckboxLabel}
            </span>
          </label>
        )}
        {fieldErrors.covenant && (
          <p id="cs-auth-covenant-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
            {fieldErrors.covenant}
          </p>
        )}
      </div>

      <div className="pt-0.5">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[44px] bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer"
        >
          <span>{isLoginMode ? t.csAuthSubmitLogin : t.csAuthSubmitCreate}</span>
          <ArrowIcon className="w-5 h-5 transition-transform" />
        </button>
      </div>

      <div className="text-center pt-0.5 flex flex-col gap-1.5">
        <button
          type="button"
          onClick={onToggleMode}
          className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer min-h-[36px]"
        >
          {isLoginMode ? t.csAuthSwitchToCreate : t.csAuthSwitchToLogin}
        </button>

        {canBrowseCore && !hasPendingPublisher && (
          <button
            type="button"
            onClick={onBrowseDirectory}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer min-h-[36px]"
          >
            <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.csAuthBrowseCoreBtn}</span>
          </button>
        )}
        <AuthReturnHomeButton lang={lang} onBackToHome={onBackToHome} accent="emerald" className="w-full" />
      </div>

      <p className="text-[11px] text-slate-500 text-center mt-1 flex items-center justify-center gap-1">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>{t.csAuthUnifiedFooter}</span>
      </p>
    </form>
  );
});

ContentSupporterAuthForm.displayName = 'ContentSupporterAuthForm';
