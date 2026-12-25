import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { AuditLog, Publisher, Language, VerificationQueueItem } from '../types';
import { translations } from '../lib/i18n';
import { getPublisherDictionary } from '../lib/i18n/publisher';
import { usePublisherPortalLogic } from '../hooks/usePublisherPortalLogic';
import { usePublisherChannelEdit } from '../hooks/usePublisherChannelEdit';
import { PublisherHeaderEntryCard } from './PublisherPortal/PublisherHeaderEntryCard';
import { PublisherSessionBanner } from './PublisherPortal/PublisherSessionBanner';
import { PublisherLoginForm } from './PublisherPortal/PublisherLoginForm';
import { PublisherLifecyclePipeline } from './PublisherPortal/PublisherLifecyclePipeline';
import { PublisherRegisterForm } from './PublisherPortal/PublisherRegisterForm';
import { PublisherOwnerDevModal } from './PublisherPortal/PublisherOwnerDevModal';
import { PublisherChannelEditModal } from './PublisherPortal/PublisherChannelEditModal';
import { PublisherEmailAuthGate } from './PublisherPortal/PublisherEmailAuthGate';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { HelpTooltip } from './common/HelpTooltip';
import { INITIAL_PUBLISHER_FORM_DATA } from '../services/publisherValidationService';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { isOwnerDevPortalEnabled } from '../lib/devSandboxGate';

interface PublisherPortalViewProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setVerificationQueue?: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  setAuditLogs?: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  lang: Language;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onBackToHome?: () => void;
}

export const PublisherPortalView: React.FC<PublisherPortalViewProps> = ({
  publishers,
  setPublishers,
  setVerificationQueue,
  setAuditLogs,
  lang,
  onOpenPublisherLink,
  navigationContext,
  onClearNavigationContext,
  onBackToHome,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const pDict = getPublisherDictionary(lang, isAr);

  const {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    loggedInPublisher,
    verifiedAccount,
    setLoggedInPublisher,
    loginIdentifier, setLoginIdentifier, loginAccessCode, setLoginAccessCode,
    loginError, loginSuccessMsg, submittedSuccess, formError, isSubmitting,
    formData, setFormData, publisherChannels, activeChannel, setActiveChannel,
    handleUpdateFormField, showOwnerDevModal, setShowOwnerDevModal,
    devBypassLoadingSector, handleOwnerDevSectorEnter, handleLoginSubmit,
    handleSubmit, handleLogout, emailAuth,
  } = usePublisherPortalLogic({ publishers, setPublishers, setVerificationQueue, lang });

  const currentLiveChannel = activeChannel || loggedInPublisher;
  const hasVerifiedAccountOnly = isPublisherLoggedIn && !currentLiveChannel && Boolean(verifiedAccount);

  const {
    isEditModalOpen,
    isSubmitting: isEditSubmitting,
    openEditModal,
    closeEditModal,
    draft,
    updateDraftField,
    fieldErrors,
    formError: editFormError,
    feedbackBanner,
    dismissFeedbackBanner,
    liveChangedSensitiveFields,
    pendingProposal,
    latestProposal,
    submitChannelEdit,
    withdrawPendingProposal,
  } = usePublisherChannelEdit({
    activeChannel: currentLiveChannel,
    publishers,
    setPublishers,
    onSyncSessionPublisher: setLoggedInPublisher,
    setAuditLogs,
    isAr,
    lang,
  });

  const [pendingEditAfterLogin, setPendingEditAfterLogin] = useState(false);
  useEffect(() => {
    if (!navigationContext) return;
    if (
      navigationContext.source === 'settings_edit_profile' ||
      navigationContext.openEditChannel === true
    ) {
      if (isPublisherLoggedIn && currentLiveChannel) {
        openEditModal();
      } else {
        setPendingEditAfterLogin(true);
        setAuthMode('LOGIN');
      }
      onClearNavigationContext?.();
    }
  }, [navigationContext, isPublisherLoggedIn, currentLiveChannel, openEditModal, setAuthMode, onClearNavigationContext]);

  useEffect(() => {
    if (pendingEditAfterLogin && isPublisherLoggedIn && currentLiveChannel) {
      openEditModal();
      setPendingEditAfterLogin(false);
    }
  }, [pendingEditAfterLogin, isPublisherLoggedIn, currentLiveChannel, openEditModal]);

  const handleOpenDevModal = useCallback(() => setShowOwnerDevModal(true), [setShowOwnerDevModal]);
  const handleCloseDevModal = useCallback(() => setShowOwnerDevModal(false), [setShowOwnerDevModal]);
  const handleToggleLogin = useCallback(
    () => setAuthMode((prev) => (prev === 'LOGIN' ? 'OVERVIEW' : 'LOGIN')),
    [setAuthMode]
  );
  const handleCloseAuth = useCallback(() => setAuthMode('OVERVIEW'), [setAuthMode]);
  const handleBackToLogin = useCallback(() => setAuthMode('LOGIN'), [setAuthMode]);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current); }, []);
  const handleOpenRegister = useCallback(() => {
    setAuthMode('REGISTER');
    if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
    scrollTimerRef.current = setTimeout(() => document.getElementById('publisher-register-form')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [setAuthMode]);

  const handleAddChannel = useCallback(() => {
    const currentPub = activeChannel || loggedInPublisher;
    if (!currentPub) return;
    setFormData({
      ...INITIAL_PUBLISHER_FORM_DATA,
      entityType: currentPub.entityType || 'INDIVIDUAL_CREATOR',
      email: currentPub.contactEmail || verifiedAccount?.email || '',
      phone: currentPub.contactPhone || '',
    });
    handleOpenRegister();
  }, [activeChannel, handleOpenRegister, loggedInPublisher, setFormData, verifiedAccount?.email]);

  const handleOpenPreviewLink = useCallback(
    (pub: Publisher) => {
      const validation = sanitizeAndVerifyOutboundUrl(pub.externalUrl, pub.platform);
      if (!validation.isValid || !validation.safeUrl || !onOpenPublisherLink) return;
      onOpenPublisherLink({ ...pub, externalUrl: validation.safeUrl });
    },
    [onOpenPublisherLink]
  );

  const handleOpenForgotPwd = useCallback(() => {
    emailAuth.openForgotPassword(loginIdentifier.includes('@') ? loginIdentifier : '');
  }, [emailAuth, loginIdentifier]);

  const handleEditFormSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      void submitChannelEdit();
    },
    [submitChannelEdit]
  );

  return (
    <div className="space-y-8">
      <PublisherHeaderEntryCard
        isAr={isAr}
        lang={lang}
        authMode={authMode}
        isLoggedIn={isPublisherLoggedIn}
        onOpenOwnerDevModal={isOwnerDevPortalEnabled() ? handleOpenDevModal : undefined}
        onToggleLogin={handleToggleLogin}
        onLogout={handleLogout}
        onBackToHome={onBackToHome}
        onOpenRegister={handleOpenRegister}
      />

      {loginSuccessMsg && authMode !== 'LOGIN' && (
        <div
          role="status"
          className="rounded-xl p-3.5 border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-200 text-xs font-bold flex items-center gap-2 animate-fade-in"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{loginSuccessMsg}</span>
        </div>
      )}

      {hasVerifiedAccountOnly && (
        <div
          role="status"
          className="rounded-xl p-3.5 border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200 text-xs flex flex-wrap items-center justify-between gap-3"
        >
          <div>
            <p className="font-bold">{pDict.verifiedAccountNoChannelTitle}</p>
            <p className="text-[11px] opacity-90 mt-0.5">{pDict.verifiedAccountNoChannelDesc}</p>
          </div>
          {authMode !== 'REGISTER' && (
            <button
              type="button"
              onClick={handleOpenRegister}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer"
            >
              {pDict.completeFirstChannelBtn}
            </button>
          )}
        </div>
      )}

      {isPublisherLoggedIn && loggedInPublisher && (
        <div className="space-y-4">
          <PublisherSessionBanner
            isAr={isAr}
            lang={lang}
            publisher={currentLiveChannel!}
            publisherChannels={publisherChannels}
            onSelectChannel={setActiveChannel}
            onEditChannel={openEditModal}
            hasPendingProposal={Boolean(pendingProposal)}
            onAddChannel={handleAddChannel}
            onLogout={handleLogout}
          />

          {feedbackBanner && (
            <div
              className={`rounded-xl p-3.5 border text-xs flex items-center justify-between gap-3 ${
                feedbackBanner.type === 'SUCCESS'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-500/40 dark:text-emerald-200'
                  : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-500/40 dark:text-amber-200'
              }`}
              role="status"
            >
              <div className="flex items-center gap-2">
                {feedbackBanner.type === 'SUCCESS' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                )}
                <span>{feedbackBanner.message}</span>
              </div>
              <button
                type="button"
                onClick={dismissFeedbackBanner}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                aria-label={pDict.dismissAria}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {!feedbackBanner && latestProposal && latestProposal.status !== 'PENDING' && latestProposal.reviewerNotes && latestProposal.reviewedBy !== 'SYSTEM_SUPERSEDED' && (
            <div
              className={`rounded-xl p-3 border text-xs flex items-center justify-between gap-2 ${
                latestProposal.status === 'APPROVED'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-200'
                  : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-500/30 dark:text-rose-200'
              }`}
            >
              <span>
                <strong>
                  {latestProposal.status === 'APPROVED'
                    ? pDict.lastProposalApprovedPrefix
                    : pDict.lastProposalRejectedPrefix}{' '}
                </strong>
                {latestProposal.reviewerNotes}
              </span>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{t.liveCardPreviewTitle || pDict.livePreviewTitleFallback}</span>
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono font-bold">
                  {t.realtimeSsotBadge || pDict.realtimeSsotFallback}
                </span>
                <HelpTooltip id="cqm-pub-preview-btn" helpKey="pubPreview" lang={lang} accent="amber" />
              </div>
            </div>

            <UnifiedPublisherCard
              publisher={activeChannel || loggedInPublisher}
              variant="spotlight"
              lang={lang}
              isAr={isAr}
              onOpenPublisherLink={handleOpenPreviewLink}
            />
          </div>
        </div>
      )}

      {(emailAuth.pendingVerification || emailAuth.forgotStep !== 'NONE') ? (
        <PublisherEmailAuthGate
          lang={lang}
          emailAuth={emailAuth}
          onBackToLogin={handleBackToLogin}
          onBackToHome={onBackToHome}
        />
      ) : (
        <>
          {authMode === 'LOGIN' && !isPublisherLoggedIn && (
            <PublisherLoginForm
              isAr={isAr}
              lang={lang}
              loginIdentifier={loginIdentifier}
              loginAccessCode={loginAccessCode}
              loginError={loginError}
              loginSuccessMsg={loginSuccessMsg}
              isSubmitting={isSubmitting}
              onLoginIdentifierChange={setLoginIdentifier}
              onLoginAccessCodeChange={setLoginAccessCode}
              onClose={handleCloseAuth}
              onForgotPassword={handleOpenForgotPwd}
              onBackToHome={onBackToHome}
              onSubmit={handleLoginSubmit}
            />
          )}

          {authMode === 'REGISTER' && (
            <PublisherRegisterForm
              isAr={isAr}
              isNewAccount={!isPublisherLoggedIn}
              lang={lang}
              formData={formData}
              submittedSuccess={submittedSuccess}
              formError={formError}
              isSubmitting={isSubmitting}
              registerPublisherTitle={t.registerPublisherTitle}
              officialDataForVerification={t.officialDataForVerification}
              successSubmitMessage={t.successSubmitMessage}
              publisherNameInput={t.publisherNameInput}
              locationInput={t.locationInput}
              platformSelect={t.platformSelect}
              categorySelect={t.categorySelect}
              externalUrlInput={t.externalUrlInput}
              phoneInput={t.phoneInput}
              emailInput={t.emailInput}
              descriptionInput={t.descriptionInput}
              submitApplication={t.submitApplication}
              onUpdateField={handleUpdateFormField}
              onClose={handleCloseAuth}
              onBackToHome={onBackToHome}
              onSubmit={handleSubmit}
              existingChannelsCount={publisherChannels?.length || 0}
              sessionContact={isPublisherLoggedIn ? { email: currentLiveChannel?.contactEmail || verifiedAccount?.email, phone: currentLiveChannel?.contactPhone } : undefined}
            />
          )}
        </>
      )}

      {authMode !== 'REGISTER' && (
        <PublisherLifecyclePipeline
          lifecycleTitle={t.lifecycleTitle}
          currentStage={activeChannel?.lifecycleStage || loggedInPublisher?.lifecycleStage}
          entityType={activeChannel?.entityType || loggedInPublisher?.entityType || formData.entityType}
          lang={lang}
          isAr={isAr}
        />
      )}

      {isOwnerDevPortalEnabled() && showOwnerDevModal && (
        <PublisherOwnerDevModal
          isAr={isAr}
          lang={lang}
          loadingSector={devBypassLoadingSector}
          onClose={handleCloseDevModal}
          onSelectSector={handleOwnerDevSectorEnter}
        />
      )}

      {currentLiveChannel && (
        <PublisherChannelEditModal
          isOpen={isEditModalOpen}
          isAr={isAr}
          lang={lang}
          isSubmitting={isEditSubmitting}
          channel={currentLiveChannel}
          draft={draft}
          fieldErrors={fieldErrors}
          formError={editFormError}
          changedSensitiveFields={liveChangedSensitiveFields}
          pendingProposal={pendingProposal}
          onUpdateField={updateDraftField}
          onWithdrawProposal={withdrawPendingProposal}
          onClose={closeEditModal}
          onSubmit={handleEditFormSubmit}
        />
      )}
    </div>
  );
};
