import React from 'react';
import { CheckCircle2, Crown, Lock, LogIn, User } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';

import { SupporterProfileData } from './supporterMockData';
import { useSupporterRegistration } from '../../hooks/useSupporterRegistration';
import { SupporterActiveCockpit } from './auth/SupporterActiveCockpit';
import { SupporterLoginForm } from './auth/SupporterLoginForm';
import { SupporterRegisterForm } from './auth/SupporterRegisterForm';
import { HelpTooltip } from '../common/HelpTooltip';
import { EmailVerificationGate } from '../auth/EmailVerificationGate';
import { ForgotPasswordPanel } from '../auth/ForgotPasswordPanel';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';

/*
  =============================================================================
  [الأمر السيادي - مكون بوابة فتح ودخول حساب الداعم]
  SupporterRegistrationEntry Component (Refactored Modular Presentational Shell)
  
  يمثل هذا المكون بوابة المصادقة والحراسة المطلقة (Strict Auth Guard) المخصصة
  حصراً لمن يرغبون في فتح أو دخول حساب داعم/كفيل نشط على منصة نور الأماني.
  تم تفكيكه معمارياً وفق أعلى معايير الفصل النظيف (Dumb UI + Custom Hook).
  =============================================================================
*/

interface SupporterRegistrationEntryProps {
  isAr: boolean;
  lang?: Language;
  isLoggedIn: boolean;
  supporterProfile: SupporterProfileData;
  onLoginSuccess: () => void;
  onLogout: () => void;
  onUpdateProfile?: (updated: Partial<SupporterProfileData>) => void;
  onOpenConceptGuide?: () => void;
  onBackToHome?: () => void;
}

export const SupporterRegistrationEntry: React.FC<SupporterRegistrationEntryProps> = ({
  isAr,
  lang,
  isLoggedIn,
  supporterProfile,
  onLoginSuccess,
  onLogout,
  onUpdateProfile,
  onOpenConceptGuide,
  onBackToHome,
}) => {
  const {
    authMode,
    switchAuthMode,
    formData,
    handleUpdateFormField,
    loginEmail,
    setLoginEmail,
    loginCode,
    setLoginCode,
    showPassword,
    toggleShowPassword,
    saveDraftStatus,
    validationError,
    isSubmitting,
    handleSaveDraftLater,
    handleRegisterSubmit,
    handleLoginSubmit,
    emailAuth,
    effectiveLang,
  } = useSupporterRegistration({
    isAr,
    lang,
    supporterProfile,
    onLoginSuccess,
    onUpdateProfile,
  });
  const t = translations[effectiveLang] || translations.en;
  const rtl = isRTL(effectiveLang);

  // SCENARIO A: USER IS ALREADY AUTHENTICATED / LOGGED IN
  if (isLoggedIn) {
    return (
      <SupporterActiveCockpit
        isAr={isAr}
        lang={effectiveLang}
        supporterProfile={supporterProfile}
        onLogout={onLogout}
        onOpenConceptGuide={onOpenConceptGuide}
      />
    );
  }

  if (emailAuth.pendingVerification) {
    return (
      <div className="max-w-lg mx-auto py-2">
        <EmailVerificationGate
          lang={effectiveLang}
          pending={emailAuth.pendingVerification}
          code={emailAuth.verificationCode}
          onCodeChange={emailAuth.setVerificationCode}
          error={emailAuth.verifyError}
          successMsg={emailAuth.verifySuccess}
          isVerifying={emailAuth.isVerifying}
          isResending={emailAuth.isResending}
          resendCooldown={emailAuth.resendCooldown}
          accent="amber"
          onSubmitVerify={emailAuth.submitVerificationCode}
          onResend={emailAuth.handleResendVerification}
          onBackToLogin={() => {
            emailAuth.closeVerificationGate();
            switchAuthMode('LOGIN');
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  if (emailAuth.forgotStep !== 'NONE') {
    return (
      <div className="max-w-lg mx-auto py-2">
        <ForgotPasswordPanel
          lang={effectiveLang}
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
          accent="amber"
          onSubmitRequest={emailAuth.submitForgotRequest}
          onSubmitReset={emailAuth.submitResetPassword}
          onBackToLogin={() => {
            emailAuth.closeForgotPassword();
            switchAuthMode('LOGIN');
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  // SCENARIO B: UNAUTHENTICATED USER (STRICT AUTH GATEWAY)
  return (
    <div
      className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/35 rounded-xl sm:rounded-2xl shadow-lg dark:shadow-xl overflow-hidden text-start transition-all"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      {/* Top Banner Header */}
      <div className="bg-[#FAF8F4] dark:bg-slate-950/70 p-4 sm:p-5 border-b border-stone-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-base sm:text-lg lg:text-xl font-black text-slate-900 dark:text-white leading-snug">
                {t.supGateTitle}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {t.supGateSubtitle}
              </p>
            </div>
          </div>

          {/* Mode Switcher Segmented Control + CQM Help */}
          <div className="flex items-center gap-2 self-stretch sm:self-start lg:self-auto shrink-0">
            <div className="grid grid-cols-2 sm:flex items-center gap-1 p-1 bg-stone-100 dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 flex-1 sm:flex-initial">
              <button
                type="button"
                onClick={() => switchAuthMode('REGISTER')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  authMode === 'REGISTER'
                    ? 'bg-amber-500 text-white dark:text-slate-950 shadow-sm font-black'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <User className="w-3.5 h-3.5 shrink-0" />
                <span>{t.supGateRegisterTab}</span>
              </button>

              <button
                type="button"
                onClick={() => switchAuthMode('LOGIN')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold transition cursor-pointer min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap ${
                  authMode === 'LOGIN'
                    ? 'bg-amber-500 text-white dark:text-slate-950 shadow-sm font-black'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>{t.supGateLoginTab}</span>
              </button>
            </div>
            <HelpTooltip id="cqm-sup-entry-auth-btn" helpKey="supEntryAuth" lang={effectiveLang} accent="amber" />
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Validation or Draft Status Messages */}
        {validationError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2 animate-shake">
            <Lock className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {saveDraftStatus && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/50 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{saveDraftStatus}</span>
          </div>
        )}

        {/* Form rendering based on active mode */}
        {authMode === 'REGISTER' ? (
          <SupporterRegisterForm
            isAr={isAr}
            lang={effectiveLang}
            formData={formData}
            showPassword={showPassword}
            isSubmitting={isSubmitting}
            onUpdateField={handleUpdateFormField}
            onToggleShowPassword={toggleShowPassword}
            onSaveDraft={handleSaveDraftLater}
            onSubmit={handleRegisterSubmit}
          />
        ) : (
          <SupporterLoginForm
            isAr={isAr}
            lang={effectiveLang}
            loginEmail={loginEmail}
            loginCode={loginCode}
            showPassword={showPassword}
            isSubmitting={isSubmitting}
            onEmailChange={setLoginEmail}
            onCodeChange={setLoginCode}
            onToggleShowPassword={toggleShowPassword}
            onForgotPassword={() => emailAuth.openForgotPassword(loginEmail)}
            onSubmit={handleLoginSubmit}
          />
        )}
      </div>

      {/* Footer Note & Return Home */}
      <div className="px-4 sm:px-5 py-2.5 bg-[#FAF8F4] dark:bg-slate-950 border-t border-stone-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
        <span>{t.supGateFooterGuard}</span>
        <div className="flex items-center gap-3">
          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="amber" />
          <span>{t.supGateFooterBrand}</span>
        </div>
      </div>
    </div>
  );
};
