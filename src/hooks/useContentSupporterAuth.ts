import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Language, Publisher } from '../types';
import { translations } from '../lib/i18n';
import { governanceAuthService, type SovereignPortalProfile } from '../services/governanceAuthService';
import { v1ApiClient } from '../services/v1ApiClient';
import {
  markKnownContentSupporterAccount,
  mergeContentSupporterProfileOnDisk,
  normalizeChannelId,
} from '../lib/supporterStorageSync';
import { useSovereignEmailAuth } from './useSovereignEmailAuth';

export interface ContentSupporterAuthFormData {
  name: string;
  email: string;
  password: string;
}

export interface ContentSupporterAuthFieldErrors {
  name?: string;
  email?: string;
  password?: string;
  covenant?: string;
}

export interface PendingSupportChannelInfo {
  id: string;
  name: string;
  platform?: string;
}

export interface UseContentSupporterAuthParams {
  lang: Language;
  publishers?: Publisher[];
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onAuthSuccess: (pendingPublisherId?: string) => void;
  onBrowseCore?: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function useContentSupporterAuth({
  lang,
  publishers = [],
  navigationContext,
  onClearNavigationContext,
  onAuthSuccess,
  onBrowseCore,
}: UseContentSupporterAuthParams) {
  const t = translations[lang] || translations.en;
  const [isLoginMode, setIsLoginMode] = useState<boolean>(
    () => navigationContext?.authInitialMode === 'LOGIN'
  );
  const [formData, setFormData] = useState<ContentSupporterAuthFormData>(() => ({
    name: '',
    email:
      navigationContext?.authInitialMode === 'LOGIN' &&
      typeof navigationContext?.knownEmail === 'string'
        ? navigationContext.knownEmail.trim()
        : '',
    password: '',
  }));
  const [covenantChecked, setCovenantChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<ContentSupporterAuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const wasRegistrationPendingRef = useRef(false);

  useEffect(() => {
    if (!navigationContext) return;
    if (navigationContext.authInitialMode === 'LOGIN') {
      setIsLoginMode(true);
      setFieldErrors({});
      setFormError(null);
      if (typeof navigationContext.knownEmail === 'string' && navigationContext.knownEmail.trim()) {
        const known = navigationContext.knownEmail.trim();
        setFormData((prev) => (prev.email.trim() ? prev : { ...prev, email: known }));
      }
    } else if (navigationContext.authInitialMode === 'REGISTER') {
      setIsLoginMode(false);
      setFieldErrors({});
      setFormError(null);
    }
  }, [navigationContext]);

  const pendingPublisher = useMemo<PendingSupportChannelInfo | null>(() => {
    const rawId = navigationContext?.pendingSupportPublisherId;
    if (typeof rawId !== 'string' || !rawId.trim()) return null;
    const normalizedId = normalizeChannelId(rawId.trim());
    const matched = publishers.find(
      (p) => p.id === normalizedId || normalizeChannelId(p.id) === normalizedId
    );
    const fallbackName =
      typeof navigationContext?.pendingSupportPublisherName === 'string' &&
      navigationContext.pendingSupportPublisherName.trim()
        ? navigationContext.pendingSupportPublisherName.trim()
        : normalizedId;
    const fallbackPlatform =
      typeof navigationContext?.pendingSupportPlatform === 'string'
        ? navigationContext.pendingSupportPlatform
        : undefined;

    return {
      id: normalizedId,
      name: matched?.name || fallbackName,
      platform: matched?.platform || fallbackPlatform,
    };
  }, [navigationContext, publishers]);

  const setMode = useCallback((loginMode: boolean) => {
    setIsLoginMode(loginMode);
    setFieldErrors({});
    setFormError(null);
  }, []);

  const toggleMode = useCallback(() => {
    setIsLoginMode((prev) => !prev);
    setFieldErrors({});
    setFormError(null);
  }, []);

  const toggleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const toggleCovenant = useCallback(() => {
    setCovenantChecked((prev) => !prev);
    setFieldErrors((prev) => {
      if (!prev.covenant) return prev;
      const next = { ...prev };
      delete next.covenant;
      return next;
    });
    setFormError(null);
  }, []);

  const updateField = useCallback(
    (field: keyof ContentSupporterAuthFormData, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setFieldErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
      setFormError(null);
    },
    []
  );

  const finalizeAuthSession = useCallback(
    (profile: SovereignPortalProfile, isNewRegistration: boolean) => {
      const profilePayload = {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        titleRole: profile.titleRole,
        mainRegion: profile.mainRegion,
        isGuest: false as const,
        covenantAccepted: true,
        role: 'CONTENT_SUPPORTER' as const,
        timestamp: new Date().toISOString(),
      };

      mergeContentSupporterProfileOnDisk(profilePayload);
      markKnownContentSupporterAccount(profile.email, profile.name);

      if (isNewRegistration) {
        void v1ApiClient.syncProfileV1(
          'CONTENT_SUPPORTER',
          {
            ...profilePayload,
            supportedChannelIds: pendingPublisher?.id ? [pendingPublisher.id] : [],
          },
          {
            subjectId: profile.id,
            mode: 'quick_edit',
            lang: lang === 'en' ? 'en' : 'ar',
          }
        );
      }

      const pendingId = pendingPublisher?.id;
      onClearNavigationContext?.();
      onAuthSuccess(pendingId);
    },
    [lang, onAuthSuccess, onClearNavigationContext, pendingPublisher]
  );

  const emailAuth = useSovereignEmailAuth({
    role: 'CONTENT_SUPPORTER',
    lang,
    onEmailVerified: (profile) => {
      const isNewReg = wasRegistrationPendingRef.current;
      wasRegistrationPendingRef.current = false;
      finalizeAuthSession(profile, isNewReg);
    },
    onPasswordResetDone: (resetEmail) => {
      setIsLoginMode(true);
      setFormError(null);
      setFieldErrors({});
      if (resetEmail) {
        setFormData((prev) => ({ ...prev, email: resetEmail, password: '' }));
      }
    },
  });

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;

      const trimmedName = formData.name.replace(/[<>]/g, '').trim();
      const trimmedEmail = formData.email.trim().toLowerCase();
      const rawPassword = formData.password;
      const nextErrors: ContentSupporterAuthFieldErrors = {};

      if (!isLoginMode && trimmedName.length < 2) {
        nextErrors.name = t.csAuthErrName;
      }

      if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail) || trimmedEmail === 'guest@noor-alamani.org') {
        nextErrors.email = t.csAuthErrEmail;
      }

      if (rawPassword.length < 8) {
        nextErrors.password = t.csAuthErrPassword;
      }

      if (!isLoginMode && !covenantChecked) {
        nextErrors.covenant = t.csAuthErrCovenant;
      }

      if (Object.keys(nextErrors).length > 0) {
        setFieldErrors(nextErrors);
        setFormError(Object.values(nextErrors)[0] || null);
        return;
      }

      setIsSubmitting(true);
      setFormError(null);
      try {
        const authRes = await governanceAuthService.authenticateContentSupporter({
          mode: isLoginMode ? 'login' : 'register',
          name: !isLoginMode ? trimmedName : undefined,
          email: trimmedEmail,
          password: rawPassword,
          covenantAccepted: !isLoginMode ? covenantChecked : undefined,
          lang,
        });

        if (authRes.verificationRequired || authRes.errorCode === 'EMAIL_NOT_VERIFIED') {
          wasRegistrationPendingRef.current = !isLoginMode;
          emailAuth.openVerificationGate(
            {
              role: 'CONTENT_SUPPORTER',
              email: authRes.profile?.email || trimmedEmail,
              deliveryChannel: authRes.deliveryChannel,
              devPreview: authRes.devPreview,
            },
            authRes.errorCode === 'EMAIL_NOT_VERIFIED' ? 0 : 60
          );
          return;
        }

        if (!authRes.success || !authRes.profile) {
          if (authRes.errorCode === 'ACCOUNT_LOCKED') {
            setFieldErrors({ password: t.authErrAccountLocked });
            setFormError(t.authErrAccountLocked);
          } else if (
            authRes.errorCode === 'HTTP_429' ||
            authRes.errorCode === 'Too Many Requests' ||
            authRes.errorCode === 'RATE_LIMITED'
          ) {
            setFormError(t.authErrRateLimited);
          } else if (authRes.errorCode === 'ACCOUNT_ALREADY_EXISTS') {
            setFieldErrors({ email: t.csAuthErrDuplicateEmail });
            setFormError(t.csAuthErrDuplicateEmail);
          } else if (authRes.errorCode === 'INVALID_CREDENTIALS') {
            setFieldErrors({ password: t.csAuthErrInvalidCreds });
            setFormError(t.csAuthErrInvalidCreds);
          } else if (authRes.errorCode === 'COVENANT_REQUIRED') {
            setFieldErrors({ covenant: t.csAuthErrCovenant });
            setFormError(t.csAuthErrCovenant);
          } else if (authRes.errorCode === 'INVALID_EMAIL') {
            setFieldErrors({ email: t.csAuthErrEmail });
            setFormError(t.csAuthErrEmail);
          } else if (
            authRes.errorCode === 'WEAK_PASSWORD' ||
            authRes.errorCode === 'COMMON_PASSWORD' ||
            authRes.errorCode === 'PASSWORD_TOO_LONG'
          ) {
            setFieldErrors({ password: t.csAuthErrPassword });
            setFormError(t.csAuthErrPassword);
          } else if (authRes.errorCode === 'INVALID_NAME') {
            setFieldErrors({ name: t.csAuthErrName });
            setFormError(t.csAuthErrName);
          } else {
            setFormError(t.csAuthErrServer);
          }
          return;
        }

        finalizeAuthSession(authRes.profile, !isLoginMode);
      } finally {
        setIsSubmitting(false);
      }
    },
    [covenantChecked, emailAuth, finalizeAuthSession, formData, isLoginMode, isSubmitting, lang, t]
  );

  const handleBrowseDirectory = useCallback(() => {
    onClearNavigationContext?.();
    onBrowseCore?.();
  }, [onBrowseCore, onClearNavigationContext]);

  return {
    isLoginMode,
    setMode,
    toggleMode,
    formData,
    updateField,
    covenantChecked,
    setCovenantChecked,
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
  };
}
