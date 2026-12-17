import React, { useCallback } from 'react';
import { LogIn, Sparkles, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';

import { Language, Publisher } from '../types';
import { isRTL, translations } from '../lib/i18n';
import { useContentSupporterAuth } from '../hooks/useContentSupporterAuth';
import { HelpTooltip } from './common/HelpTooltip';
import { EmailVerificationGate } from './auth/EmailVerificationGate';
import { ForgotPasswordPanel } from './auth/ForgotPasswordPanel';
import { ContentSupporterAuthForm } from './auth/ContentSupporterAuthForm';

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
  const t = translations[lang] || translations.en;
  const isRtl = isRTL(lang);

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

  const handleBackFromVerify = useCallback(() => {
    emailAuth.closeVerificationGate();
    setMode(true);
  }, [emailAuth, setMode]);

  const handleBackFromForgot = useCallback(() => {
    emailAuth.closeForgotPassword();
    setMode(true);
  }, [emailAuth, setMode]);

  const handleSelectCreateMode = useCallback(() => setMode(false), [setMode]);
  const handleSelectLoginMode = useCallback(() => setMode(true), [setMode]);
  const handleOpenForgot = useCallback(
    () => emailAuth.openForgotPassword(formData.email),
    [emailAuth, formData.email]
  );

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => updateField('name', e.target.value),
    [updateField]
  );
  const handleEmailChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => updateField('email', e.target.value),
    [updateField]
  );
  const handlePasswordChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => updateField('password', e.target.value),
    [updateField]
  );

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
          onBackToLogin={handleBackFromVerify}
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
          onBackToLogin={handleBackFromForgot}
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
            onClick={handleSelectCreateMode}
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
            onClick={handleSelectLoginMode}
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
                <span className="text-[10px] text-emerald-700 dark:text-emerald-200/80 shrink-0">
                  ({pendingPublisher.platform})
                </span>
              )}
            </div>
            <p className="text-[11px] text-emerald-700 dark:text-emerald-200/80 leading-relaxed">
              {t.csAuthPendingBannerHint}
            </p>
          </div>
        )}

        <ContentSupporterAuthForm
          lang={lang}
          isRtl={isRtl}
          isLoginMode={isLoginMode}
          formData={formData}
          fieldErrors={fieldErrors}
          formError={formError}
          covenantChecked={covenantChecked}
          showPassword={showPassword}
          isSubmitting={isSubmitting}
          hasPendingPublisher={Boolean(pendingPublisher)}
          canBrowseCore={Boolean(onBrowseCore)}
          onNameChange={handleNameChange}
          onEmailChange={handleEmailChange}
          onPasswordChange={handlePasswordChange}
          onToggleCovenant={toggleCovenant}
          onToggleShowPassword={toggleShowPassword}
          onSwitchToLogin={handleSelectLoginMode}
          onForgotPassword={handleOpenForgot}
          onSubmit={handleSubmit}
          onToggleMode={toggleMode}
          onBrowseDirectory={handleBrowseDirectory}
          onBackToHome={onBackToHome}
        />
      </motion.div>
    </div>
  );
};
