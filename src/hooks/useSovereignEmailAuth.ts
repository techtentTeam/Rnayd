import { useCallback, useEffect, useRef, useState } from 'react';
import { Language, UserRole } from '../types';
import { translations } from '../lib/i18n';
import {
  type EmailAuthDevPreview,
  type SovereignPortalProfile,
  governanceAuthService,
} from '../services/governanceAuthService';

export type ForgotPasswordStep = 'NONE' | 'REQUEST' | 'RESET' | 'DONE';

export interface PendingVerificationState {
  role: UserRole;
  email: string;
  deliveryChannel?: 'SMTP' | 'RESEND_API' | 'PREVIEW_SANDBOX';
  devPreview?: EmailAuthDevPreview;
}

interface UseSovereignEmailAuthParams {
  role: UserRole;
  lang: Language;
  onEmailVerified?: (profile: SovereignPortalProfile, token: string) => void;
  onPasswordResetDone?: (email: string) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseAuthIntentFromUrl(targetRole: UserRole): {
  action?: 'verify-email' | 'reset-password';
  token?: string;
  email?: string;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('authAction');
    const token = params.get('token')?.trim();
    const email = params.get('email')?.trim().toLowerCase();
    const urlRole = params.get('role')?.trim();
    if (!action || !token) return null;
    if (
      urlRole &&
      urlRole !== targetRole &&
      !(targetRole === 'SUPPORTER' && urlRole === 'CELEBRITY') &&
      !(targetRole === 'CELEBRITY' && urlRole === 'SUPPORTER')
    ) {
      return null;
    }
    if (action === 'verify-email' || action === 'reset-password') {
      return { action, token, email: email || undefined };
    }
    return null;
  } catch {
    return null;
  }
}

export function scrubAuthTokenFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('token') || url.searchParams.has('authAction')) {
      url.searchParams.delete('token');
      url.searchParams.delete('authAction');
      url.searchParams.delete('email');
      url.searchParams.delete('role');
      window.history.replaceState(window.history.state, '', url.toString());
    }
  } catch {
    // Ignore history restrictions
  }
}

export function useSovereignEmailAuth({
  role,
  lang,
  onEmailVerified,
  onPasswordResetDone,
}: UseSovereignEmailAuthParams) {
  const t = translations[lang] || translations.en;

  // Email verification gate state
  const [pendingVerification, setPendingVerification] = useState<PendingVerificationState | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifySuccess, setVerifySuccess] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Forgot / Reset password state
  const [forgotStep, setForgotStep] = useState<ForgotPasswordStep>('NONE');
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetDevPreview, setResetDevPreview] = useState<EmailAuthDevPreview | undefined>(undefined);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState<string | null>(null);
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  // Cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const mapAuthError = useCallback(
    (code?: string): string => {
      if (code === 'INVALID_VERIFICATION_CODE' || code === 'INVALID_RESET_CODE') return t.authVerifyErrInvalidCode;
      if (code === 'VERIFICATION_EXPIRED' || code === 'RESET_EXPIRED' || code === 'INVALID_OR_EXPIRED_TOKEN') {
        return t.authVerifyErrExpired;
      }
      if (code === 'ACCOUNT_LOCKED') return t.authErrAccountLocked;
      if (code === 'HTTP_429' || code === 'Too Many Requests' || code === 'RATE_LIMITED') {
        return t.authErrRateLimited;
      }
      if (code === 'VERIFICATION_LOCKED' || code === 'RESET_LOCKED') return t.authVerifyErrLocked;
      if (code === 'COMMON_PASSWORD') return t.authErrCommonPassword;
      if (code === 'PASSWORD_TOO_LONG') return t.authErrPasswordTooLong;
      if (code === 'WEAK_PASSWORD') return t.authResetErrWeakPassword;
      if (code === 'INVALID_EMAIL') return t.csAuthErrEmail;
      return t.csAuthErrServer;
    },
    [t]
  );

  const openVerificationGate = useCallback((state: PendingVerificationState, initialCooldown = 60) => {
    setForgotStep('NONE');
    setPendingVerification(state);
    setVerificationCode('');
    setVerifyError(null);
    setVerifySuccess(null);
    setResendCooldown(initialCooldown);
  }, []);

  const closeVerificationGate = useCallback(() => {
    setPendingVerification(null);
    setVerificationCode('');
    setVerifyError(null);
    setVerifySuccess(null);
  }, []);

  const submitVerificationCode = useCallback(
    async (explicitCode?: string, explicitToken?: string) => {
      if (isVerifying) return;
      const targetEmail = pendingVerification?.email;
      const targetRole = pendingVerification?.role || role;
      const cleanCode = (explicitCode ?? verificationCode).replace(/\s+/g, '');

      if (!explicitToken && !/^\d{6}$/.test(cleanCode)) {
        setVerifyError(t.authVerifyErrInvalidCode);
        return;
      }

      setIsVerifying(true);
      setVerifyError(null);
      try {
        const res = await governanceAuthService.verifyEmail({
          role: targetRole,
          email: targetEmail,
          code: explicitToken ? undefined : cleanCode,
          token: explicitToken,
        });
        if (!res.success || !res.profile || !res.token) {
          setVerifyError(mapAuthError(res.errorCode));
          return;
        }
        setVerifySuccess(t.authVerifySuccessMsg);
        setPendingVerification(null);
        onEmailVerified?.(res.profile, res.token);
      } finally {
        setIsVerifying(false);
      }
    },
    [isVerifying, mapAuthError, onEmailVerified, pendingVerification, role, t, verificationCode]
  );

  const handleResendVerification = useCallback(async () => {
    if (!pendingVerification || isResending || resendCooldown > 0) return;
    setIsResending(true);
    setVerifyError(null);
    try {
      const res = await governanceAuthService.resendVerification({
        role: pendingVerification.role,
        email: pendingVerification.email,
        lang,
      });
      if (!res.success) {
        setVerifyError(mapAuthError(res.errorCode));
        return;
      }
      setPendingVerification((prev) =>
        prev
          ? {
              ...prev,
              deliveryChannel: res.deliveryChannel || prev.deliveryChannel,
              devPreview: res.devPreview || prev.devPreview,
            }
          : prev
      );
      setResendCooldown(60);
    } finally {
      setIsResending(false);
    }
  }, [isResending, lang, mapAuthError, pendingVerification, resendCooldown]);

  const openForgotPassword = useCallback((initialEmail?: string) => {
    setPendingVerification(null);
    setForgotStep('REQUEST');
    setForgotEmail(initialEmail || '');
    setResetCode('');
    setResetToken('');
    setNewPassword('');
    setConfirmNewPassword('');
    setResetDevPreview(undefined);
    setForgotError(null);
    setForgotNotice(null);
  }, []);

  const closeForgotPassword = useCallback(() => {
    setForgotStep('NONE');
    setForgotError(null);
    setForgotNotice(null);
    setResetToken('');
    setResetCode('');
    setNewPassword('');
    setConfirmNewPassword('');
  }, []);

  const submitForgotRequest = useCallback(async () => {
    if (isForgotSubmitting) return;
    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail || !EMAIL_PATTERN.test(cleanEmail) || cleanEmail === 'guest@noor-alamani.org') {
      setForgotError(t.csAuthErrEmail);
      return;
    }
    setIsForgotSubmitting(true);
    setForgotError(null);
    try {
      const res = await governanceAuthService.requestPasswordReset({
        role,
        email: cleanEmail,
        lang,
      });
      if (!res.success) {
        setForgotError(mapAuthError(res.errorCode));
        return;
      }
      setResetDevPreview(res.devPreview);
      setForgotNotice(t.authResetDispatchedNotice);
      setForgotStep('RESET');
    } finally {
      setIsForgotSubmitting(false);
    }
  }, [forgotEmail, isForgotSubmitting, lang, mapAuthError, role, t]);

  const submitResetPassword = useCallback(async () => {
    if (isForgotSubmitting) return;
    const rawPwd = newPassword;
    const rawConfirm = confirmNewPassword;
    const cleanCode = resetCode.replace(/\s+/g, '');

    if (!resetToken && !/^\d{6}$/.test(cleanCode)) {
      setForgotError(t.authVerifyErrInvalidCode);
      return;
    }
    if (rawPwd.length < 8) {
      setForgotError(t.authResetErrWeakPassword);
      return;
    }
    if (rawPwd.length > 128) {
      setForgotError(t.authErrPasswordTooLong);
      return;
    }
    if (rawPwd !== rawConfirm) {
      setForgotError(t.authResetErrMismatch);
      return;
    }

    setIsForgotSubmitting(true);
    setForgotError(null);
    try {
      const res = await governanceAuthService.resetPassword({
        role,
        email: forgotEmail.trim().toLowerCase() || undefined,
        token: resetToken || undefined,
        code: resetToken ? undefined : cleanCode,
        newPassword: rawPwd,
      });
      if (!res.success) {
        setForgotError(mapAuthError(res.errorCode));
        return;
      }
      setForgotStep('DONE');
      setForgotNotice(t.authResetSuccessMsg);
      onPasswordResetDone?.(forgotEmail.trim().toLowerCase());
    } finally {
      setIsForgotSubmitting(false);
    }
  }, [
    confirmNewPassword,
    forgotEmail,
    isForgotSubmitting,
    mapAuthError,
    newPassword,
    onPasswordResetDone,
    resetCode,
    resetToken,
    role,
    t,
  ]);

  const handledDeepLinkTokenRef = useRef<string | null>(null);

  // Auto-handle deep link activation (?authAction=verify-email|reset-password&token=...)
  useEffect(() => {
    const intent = parseAuthIntentFromUrl(role);
    if (!intent?.token || handledDeepLinkTokenRef.current === intent.token) return;
    handledDeepLinkTokenRef.current = intent.token;

    if (intent.action === 'verify-email') {
      setPendingVerification({
        role,
        email: intent.email || '',
      });
      void submitVerificationCode(undefined, intent.token).finally(() => {
        scrubAuthTokenFromUrl();
      });
    } else if (intent.action === 'reset-password') {
      setForgotEmail(intent.email || '');
      setResetToken(intent.token);
      setForgotStep('RESET');
      scrubAuthTokenFromUrl();
    }
  }, [role, submitVerificationCode]);

  return {
    pendingVerification,
    verificationCode,
    setVerificationCode,
    verifyError,
    verifySuccess,
    isVerifying,
    isResending,
    resendCooldown,
    openVerificationGate,
    closeVerificationGate,
    submitVerificationCode,
    handleResendVerification,
    forgotStep,
    forgotEmail,
    setForgotEmail,
    resetCode,
    setResetCode,
    resetToken,
    newPassword,
    setNewPassword,
    confirmNewPassword,
    setConfirmNewPassword,
    showNewPassword,
    toggleShowNewPassword: () => setShowNewPassword((p) => !p),
    resetDevPreview,
    forgotError,
    forgotNotice,
    isForgotSubmitting,
    openForgotPassword,
    closeForgotPassword,
    submitForgotRequest,
    submitResetPassword,
  };
}
