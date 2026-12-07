import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  UserPlus,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Language, Publisher } from '../types';
import { isRTL, translations } from '../lib/i18n';
import { useContentSupporterAuth } from '../hooks/useContentSupporterAuth';
import { HelpTooltip } from './common/HelpTooltip';
import { EmailVerificationGate } from './auth/EmailVerificationGate';
import { ForgotPasswordPanel } from './auth/ForgotPasswordPanel';
import { AuthReturnHomeButton } from './auth/AuthReturnHomeButton';

interface ContentSupporterRegistrationViewProps {
  lang: Language;
  publishers?: Publisher[];
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onRegisterSuccess: (pendingPublisherId?: string) => void;
  onBrowseCore?: () => void;
  onBackToHome?: () => void;
}

export const ContentSupporterRegistrationView: React.FC<ContentSupporterRegistrationViewProps> = ({
  lang,
  publishers,
  navigationContext,
  onClearNavigationContext,
  onRegisterSuccess,
  onBrowseCore,
  onBackToHome,
}) => {
  const t = translations[lang];
  const isRtl = isRTL(lang);
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const {
    isLoginMode,
    setMode,
    toggleMode,
    formData,
    updateField,
    covenantChecked,
    toggleCovenant,
    showPassword,
    toggleShowPassword,
    fieldErrors,
    formError,
    isSubmitting,
    pendingPublisher,
    handleSubmit,
    handleBrowseDirectory,
    emailAuth,
  } = useContentSupporterAuth({
    lang,
    publishers,
    navigationContext,
    onClearNavigationContext,
    onAuthSuccess: onRegisterSuccess,
    onBrowseCore,
  });

  if (emailAuth.pendingVerification) {
    return (
      <div className="w-full max-w-md mx-auto py-2 sm:py-4 px-1.5 sm:px-3">
        <EmailVerificationGate
          lang={lang}
          pending={emailAuth.pendingVerification}
          code={emailAuth.verificationCode}
          onCodeChange={emailAuth.setVerificationCode}
          error={emailAuth.verifyError}
          successMsg={emailAuth.verifySuccess}
          isVerifying={emailAuth.isVerifying}
          isResending={emailAuth.isResending}
          resendCooldown={emailAuth.resendCooldown}
          onSubmitVerify={emailAuth.submitVerificationCode}
          onResend={emailAuth.handleResendVerification}
          onBackToLogin={() => {
            emailAuth.closeVerificationGate();
            setMode(true);
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  if (emailAuth.forgotStep !== 'NONE') {
    return (
      <div className="w-full max-w-md mx-auto py-2 sm:py-4 px-1.5 sm:px-3">
        <ForgotPasswordPanel
          lang={lang}
          step={emailAuth.forgotStep}
          email={emailAuth.forgotEmail}
          onEmailChange={emailAuth.setForgotEmail}
          code={emailAuth.resetCode}
          onCodeChange={emailAuth.setResetCode}
          hasResetToken={Boolean(emailAuth.resetToken)}
          newPassword={emailAuth.newPassword}
          onNewPasswordChange={emailAuth.setNewPassword}
          confirmPassword={emailAuth.confirmNewPassword}
          onConfirmPasswordChange={emailAuth.setConfirmNewPassword}
          showPassword={emailAuth.showNewPassword}
          onToggleShowPassword={emailAuth.toggleShowNewPassword}
          devPreview={emailAuth.resetDevPreview}
          error={emailAuth.forgotError}
          notice={emailAuth.forgotNotice}
          isSubmitting={emailAuth.isForgotSubmitting}
          onSubmitRequest={emailAuth.submitForgotRequest}
          onSubmitReset={emailAuth.submitResetPassword}
          onBackToLogin={() => {
            emailAuth.closeForgotPassword();
            setMode(true);
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto py-2 sm:py-4 px-1.5 sm:px-3" dir={isRtl ? 'rtl' : 'ltr'}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl dark:shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-4 end-4 z-20">
          <HelpTooltip id="cqm-cs-reg-card-btn" helpKey="csRegCard" lang={lang} accent="emerald" />
        </div>

        <div className="flex flex-col items-center text-center mb-4 relative z-10">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/20 rounded-2xl flex items-center justify-center mb-2.5 border border-emerald-300 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400">
            {isLoginMode ? <LogIn className="w-6 h-6" /> : <UserPlus className="w-6 h-6" />}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-1">
            {isLoginMode ? t.csAuthLoginTitle : t.csAuthCreateTitle}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
            {t.csAuthSubtitle}
          </p>
        </div>

        {/* Unified Mode Switcher: Create Account / Login */}
        <div
          role="tablist"
          aria-label={t.csAuthCreateTab}
          className="grid grid-cols-2 gap-1.5 bg-[#F4EFE6] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl p-1 mb-4 relative z-10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isLoginMode}
            onClick={() => setMode(false)}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-all cursor-pointer ${
              !isLoginMode
                ? 'bg-[#7030A0] text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.csAuthCreateTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isLoginMode}
            onClick={() => setMode(true)}
            className={`min-h-[40px] rounded-lg text-xs font-bold transition-all cursor-pointer ${
              isLoginMode
                ? 'bg-[#7030A0] text-white shadow'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.csAuthLoginTab}
          </button>
        </div>

        {/* Pending Selected Channel Banner from Core Platform */}
        {pendingPublisher && (
          <div className="mb-3.5 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-500/40 rounded-2xl p-3 text-xs space-y-1 relative z-10">
            <div className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.csAuthPendingBannerPrefix}</span>
              <span className="text-slate-900 dark:text-white font-black truncate">{pendingPublisher.name}</span>
              {pendingPublisher.platform && (
                <span className="text-[10px] text-emerald-700 dark:text-emerald-200/80 shrink-0">({pendingPublisher.platform})</span>
              )}
            </div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-200/80 leading-relaxed">
              {t.csAuthPendingBannerHint}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 relative z-10" noValidate>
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
                    onChange={(e) => updateField('name', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'cs-auth-name-err' : undefined}
                    className={`w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl ps-10 pe-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all outline-none min-h-[44px] ${
                      fieldErrors.name ? 'border-rose-500/70' : 'border-stone-300 dark:border-slate-800'
                    }`}
                    placeholder={t.csAuthFullNamePlaceholder}
                  />
                </div>
                {fieldErrors.name && (
                  <p id="cs-auth-name-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold ms-1">{fieldErrors.name}</p>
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
                onChange={(e) => updateField('email', e.target.value)}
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
                <p id="cs-auth-email-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">{fieldErrors.email}</p>
                {!isLoginMode && fieldErrors.email === t.csAuthErrDuplicateEmail && (
                  <button
                    type="button"
                    onClick={() => setMode(true)}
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
                onChange={(e) => updateField('password', e.target.value)}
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
                onClick={toggleShowPassword}
                aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
                className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="cs-auth-password-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold ms-1">{fieldErrors.password}</p>
            )}
            {isLoginMode && (
              <div className="flex justify-end pt-0.5">
                <button
                  type="button"
                  onClick={() => emailAuth.openForgotPassword(formData.email)}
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
                  onChange={toggleCovenant}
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
              onClick={toggleMode}
              className="text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer min-h-[36px]"
            >
              {isLoginMode ? t.csAuthSwitchToCreate : t.csAuthSwitchToLogin}
            </button>

            {onBrowseCore && !pendingPublisher && (
              <button
                type="button"
                onClick={handleBrowseDirectory}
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
      </motion.div>
    </div>
  );
};
