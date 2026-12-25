import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { Publisher, Language, VerificationQueueItem } from '../types';
import { translations } from '../lib/i18n';
import { getPublisherDictionary } from '../lib/i18n/publisher';
import { useFairEngine } from './useFairEngine';
import {
  PublisherFormData,
  INITIAL_PUBLISHER_FORM_DATA,
  validatePublisherForm,
  resolvePublisherLoginEmail,
  mapPublisherAuthError,
  mapPublisherV1RegisterError,
  loadPublisherFormDraft,
  savePublisherFormDraft,
  clearPublisherFormDraft,
  savePendingPublisherSubmission,
  loadPendingPublisherSubmission,
  clearPendingPublisherSubmission,
  buildPublisherSubmissionBundle,
  type PendingPublisherSubmission,
} from '../services/publisherValidationService';
import { eventBus } from '../services/eventBus';
import { governanceAuthService } from '../services/governanceAuthService';
import { useSovereignEmailAuth } from './useSovereignEmailAuth';
import { v1ApiClient } from '../services/v1ApiClient';
import { PUB_FORM_DRAFT_KEY, usePublisherSessionPortfolio } from './usePublisherSessionPortfolio';

export type { PublisherFormData };

interface UsePublisherPortalLogicProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setVerificationQueue?: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  lang: Language;
}

export function usePublisherPortalLogic({
  publishers,
  setPublishers,
  setVerificationQueue,
  lang,
}: UsePublisherPortalLogicProps) {
  const { calculateScore, calculateTrust } = useFairEngine(publishers);
  const t = translations[lang];
  const isAr = lang === 'ar';
  const pDict = useMemo(() => getPublisherDictionary(lang, isAr), [lang, isAr]);

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginAccessCode, setLoginAccessCode] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccessMsg, setLoginSuccessMsg] = useState<string | null>(null);

  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const submitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flashSuccessMsg = useCallback((msg: string, durationMs = 2500) => {
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    setLoginSuccessMsg(msg);
    successTimerRef.current = setTimeout(() => setLoginSuccessMsg(null), durationMs);
  }, []);

  useEffect(() => () => {
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
  }, []);

  const {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    setIsPublisherLoggedIn,
    loggedInPublisher,
    setLoggedInPublisher,
    verifiedAccount,
    setActiveChannelId,
    publisherChannels,
    activeChannel,
    setActiveChannel,
    clearPublisherSessionKeys,
    markVerifiedAccountSession,
    activateVerifiedPublisherSession,
    showOwnerDevModal,
    setShowOwnerDevModal,
    devBypassLoadingSector,
    handleOwnerQuickLogin,
    handleOwnerDevSectorEnter,
  } = usePublisherSessionPortfolio({
    publishers,
    setPublishers,
    isAr,
    lang,
    defaultLocationGaza: t.defaultLocationGaza,
    onFlashSuccessMsg: flashSuccessMsg,
  });

  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<PublisherFormData>(() =>
    loadPublisherFormDraft(PUB_FORM_DRAFT_KEY)
  );

  useEffect(() => {
    savePublisherFormDraft(PUB_FORM_DRAFT_KEY, formData);
  }, [formData]);

  const wasLoggedInRef = useRef(isPublisherLoggedIn);
  useEffect(() => {
    if (wasLoggedInRef.current && !isPublisherLoggedIn) {
      setFormData(INITIAL_PUBLISHER_FORM_DATA);
      clearPublisherFormDraft(PUB_FORM_DRAFT_KEY);
    }
    wasLoggedInRef.current = isPublisherLoggedIn;
  }, [isPublisherLoggedIn]);

  const pendingSubmissionRef = useRef<PendingPublisherSubmission | null>(null);

  const commitSubmittedChannel = useCallback(
    async (submission: PendingPublisherSubmission): Promise<boolean> => {
      let finalPub = submission.newPub;
      let finalQueueItem = submission.queueItem;

      const regRes = await v1ApiClient.registerPublisherV1(submission.registerPayload);
      if (regRes.success && regRes.publisher) {
        finalPub = {
          ...submission.newPub,
          ...regRes.publisher,
          trustScore: regRes.publisher.trustScore ?? submission.newPub.trustScore,
          fairScore: regRes.publisher.fairScore ?? submission.newPub.fairScore,
        };
        finalQueueItem = regRes.verificationQueueItem || {
          ...submission.queueItem,
          id: `vq-${finalPub.id}`,
          publisherId: finalPub.id,
        };
      } else if (!regRes.success) {
        setFormError(
          mapPublisherV1RegisterError(regRes.errorCode, regRes.error, isAr, t.csAuthErrServer, lang)
        );
        return false;
      }

      setPublishers((prev) => [finalPub, ...prev.filter((p) => p.id !== finalPub.id)]);
      if (setVerificationQueue) {
        setVerificationQueue((prev) => [
          finalQueueItem,
          ...prev.filter((item) => item.id !== finalQueueItem.id),
        ]);
      }
      eventBus.publish('VERIFICATION_REQUEST_ADDED', {
        id: finalQueueItem.id,
        publisherName: finalQueueItem.publisherName,
      });

      setSubmittedSuccess(true);
      setIsPublisherLoggedIn(true);
      setLoggedInPublisher(finalPub);
      setActiveChannelId(finalPub.id);
      setFormData(INITIAL_PUBLISHER_FORM_DATA);
      clearPublisherFormDraft(PUB_FORM_DRAFT_KEY);
      clearPendingPublisherSubmission();
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
      submitTimerRef.current = setTimeout(() => {
        setSubmittedSuccess(false);
        setAuthMode((prev) => (prev === 'REGISTER' ? 'OVERVIEW' : prev));
      }, 2500);
      return true;
    },
    [isAr, lang, setActiveChannelId, setAuthMode, setIsPublisherLoggedIn, setLoggedInPublisher, setPublishers, setVerificationQueue, t.csAuthErrServer]
  );

  const emailAuth = useSovereignEmailAuth({
    role: 'PUBLISHER',
    lang,
    onEmailVerified: async (profile) => {
      markVerifiedAccountSession(profile);
      const pending = pendingSubmissionRef.current || loadPendingPublisherSubmission();
      pendingSubmissionRef.current = null;
      clearPendingPublisherSubmission();
      if (pending) {
        const syncedPending: PendingPublisherSubmission = {
          ...pending,
          queueItem: {
            ...pending.queueItem,
            emailVerified: Boolean(
              profile.emailVerified && pending.newPub.contactEmail?.includes('@')
            ),
          },
        };
        const committed = await commitSubmittedChannel(syncedPending);
        if (!committed) {
          setAuthMode('REGISTER');
        }
      } else {
        await activateVerifiedPublisherSession(profile);
      }
    },
    onPasswordResetDone: (resetEmail) => {
      setAuthMode('LOGIN');
      setLoginError(null);
      if (resetEmail) setLoginIdentifier(resetEmail);
      setLoginAccessCode('');
    },
  });

  const handleLoginSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;
      setLoginError(null);

      const rawQuery = loginIdentifier.trim();
      const rawPwd = loginAccessCode;
      if (!rawQuery) {
        setLoginError(t.csAuthErrEmail);
        return;
      }

      const resolvedEmail = resolvePublisherLoginEmail(rawQuery);
      if (!resolvedEmail) {
        setLoginError(pDict.loginErrVerifiedEmail);
        return;
      }
      if (rawPwd.length < 8) {
        setLoginError(t.csAuthErrPassword);
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await governanceAuthService.loginAccount({
          role: 'PUBLISHER',
          email: resolvedEmail,
          password: rawPwd,
        });
        if (res.verificationRequired || res.errorCode === 'EMAIL_NOT_VERIFIED') {
          emailAuth.openVerificationGate({ role: 'PUBLISHER', email: resolvedEmail }, 0);
          return;
        }
        if (!res.success || !res.profile) {
          setLoginError(mapPublisherAuthError(res.errorCode, 'LOGIN', t));
          return;
        }
        await activateVerifiedPublisherSession(res.profile);
      } finally {
        setIsSubmitting(false);
      }
    },
    [activateVerifiedPublisherSession, emailAuth, isSubmitting, loginAccessCode, loginIdentifier, pDict.loginErrVerifiedEmail, t]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;
      setFormError(null);

      const sessionEmail = loggedInPublisher?.contactEmail?.trim() || verifiedAccount?.email?.trim();
      const sessionPhone = loggedInPublisher?.contactPhone?.trim();
      const sessionOwnerId =
        loggedInPublisher?.ownerIdentityId?.trim() ||
        loggedInPublisher?.id?.trim() ||
        verifiedAccount?.id?.trim();
      const effectiveFormData: PublisherFormData =
        isPublisherLoggedIn && (loggedInPublisher || verifiedAccount)
          ? {
              ...formData,
              email: sessionEmail || formData.email,
              phone: sessionPhone || formData.phone,
              ownerIdentityId: sessionOwnerId || formData.ownerIdentityId,
            }
          : formData;

      const validation = validatePublisherForm(effectiveFormData, publishers, isAr, lang);
      if (!validation.isValid || !validation.cleanData) {
        setFormError(validation.error);
        return;
      }

      const clean = validation.cleanData;
      const cleanEmail = clean.email.trim().toLowerCase();
      const rawPwd = effectiveFormData.accountPassword || '';

      if (!isPublisherLoggedIn) {
        if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
          setFormError(t.csAuthErrEmail);
          return;
        }
        if (rawPwd.length < 8) {
          setFormError(t.csAuthErrPassword);
          return;
        }
        if (rawPwd.length > 128) {
          setFormError(t.authErrPasswordTooLong);
          return;
        }
      }

      setIsSubmitting(true);
      try {
        const submission = buildPublisherSubmissionBundle(
          effectiveFormData,
          clean,
          isAr,
          t.verificationPendingSubscribers,
          calculateTrust,
          calculateScore,
          lang,
          Boolean(isPublisherLoggedIn && (verifiedAccount?.email || loggedInPublisher?.contactEmail))
        );

        if (!isPublisherLoggedIn) {
          const authRes = await governanceAuthService.registerAccount({
            role: 'PUBLISHER',
            name: clean.name,
            email: cleanEmail,
            password: rawPwd,
            covenantAccepted: Boolean(formData.digitalHarmonyAccepted),
            mainRegion: clean.location,
            metadata: {
              externalUrl: clean.url,
              platform: formData.platform,
              ownerIdentityId: submission.newPub.ownerIdentityId,
            },
            lang,
          });

          if (authRes.verificationRequired) {
            pendingSubmissionRef.current = submission;
            savePendingPublisherSubmission(submission);
            emailAuth.openVerificationGate({
              role: 'PUBLISHER',
              email: authRes.profile?.email || cleanEmail,
              deliveryChannel: authRes.deliveryChannel,
              devPreview: authRes.devPreview,
            });
            return;
          }

          if (!authRes.success) {
            setFormError(mapPublisherAuthError(authRes.errorCode, 'REGISTER', t));
            return;
          }
          if (authRes.profile) {
            markVerifiedAccountSession(authRes.profile);
          }
        }

        const committed = await commitSubmittedChannel(submission);
        if (!committed) {
          setAuthMode('REGISTER');
        }
      } catch (err) {
        console.error('Error submitting channel listing:', err);
        setFormError(t.csAuthErrServer);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      calculateScore, calculateTrust, commitSubmittedChannel, emailAuth, formData,
      isAr, isPublisherLoggedIn, isSubmitting, lang, loggedInPublisher,
      markVerifiedAccountSession, publishers, setAuthMode, t, verifiedAccount,
    ]
  );

  const handleLogout = useCallback(() => {
    if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
    if (successTimerRef.current) clearTimeout(successTimerRef.current);
    pendingSubmissionRef.current = null;
    clearPendingPublisherSubmission();
    clearPublisherSessionKeys();
    setFormData(INITIAL_PUBLISHER_FORM_DATA);
    clearPublisherFormDraft(PUB_FORM_DRAFT_KEY);
    setLoginIdentifier('');
    setLoginAccessCode('');
    setLoginError(null);
    setFormError(null);
    setSubmittedSuccess(false);
    governanceAuthService.clearGovernanceSession('PUBLISHER');
    flashSuccessMsg(pDict.logoutSuccessToast);
  }, [clearPublisherSessionKeys, flashSuccessMsg, pDict.logoutSuccessToast]);

  const handleUpdateFormField = useCallback(
    <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  return {
    authMode, setAuthMode, isPublisherLoggedIn, loggedInPublisher, verifiedAccount,
    setLoggedInPublisher, loginIdentifier, setLoginIdentifier, loginAccessCode,
    setLoginAccessCode, loginError, loginSuccessMsg, submittedSuccess, formError,
    isSubmitting, formData, setFormData, publisherChannels, activeChannel,
    setActiveChannel, handleUpdateFormField, showOwnerDevModal, setShowOwnerDevModal,
    devBypassLoadingSector, handleOwnerQuickLogin, handleOwnerDevSectorEnter,
    handleLoginSubmit, handleSubmit, handleLogout, emailAuth,
  };
}
