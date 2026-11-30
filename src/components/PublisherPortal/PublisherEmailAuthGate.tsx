import React from 'react';
import { Language } from '../../types';
import { useSovereignEmailAuth } from '../../hooks/useSovereignEmailAuth';
import { EmailVerificationGate } from '../auth/EmailVerificationGate';
import { ForgotPasswordPanel } from '../auth/ForgotPasswordPanel';

interface PublisherEmailAuthGateProps {
  lang: Language;
  emailAuth: ReturnType<typeof useSovereignEmailAuth>;
  onBackToLogin: () => void;
  onBackToHome?: () => void;
}

export const PublisherEmailAuthGate: React.FC<PublisherEmailAuthGateProps> = ({
  lang,
  emailAuth,
  onBackToLogin,
  onBackToHome,
}) => {
  if (emailAuth.pendingVerification) {
    return (
      <div className="max-w-lg mx-auto">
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
            onBackToLogin();
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  if (emailAuth.forgotStep !== 'NONE') {
    return (
      <div className="max-w-lg mx-auto">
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
            onBackToLogin();
          }}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  return null;
};
