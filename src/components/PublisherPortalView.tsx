import React from 'react';
import { Sparkles } from 'lucide-react';
import { Publisher, Language, VerificationQueueItem } from '../types';
import { translations } from '../lib/i18n';
import { usePublisherPortalLogic } from '../hooks/usePublisherPortalLogic';
import { PublisherHeaderEntryCard } from './PublisherPortal/PublisherHeaderEntryCard';
import { PublisherSessionBanner } from './PublisherPortal/PublisherSessionBanner';
import { PublisherLoginForm } from './PublisherPortal/PublisherLoginForm';
import { PublisherLifecyclePipeline } from './PublisherPortal/PublisherLifecyclePipeline';
import { PublisherRegisterForm } from './PublisherPortal/PublisherRegisterForm';
import { PublisherOwnerDevModal } from './PublisherPortal/PublisherOwnerDevModal';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { HelpTooltip } from './common/HelpTooltip';

/*
  =============================================================================
  [الأمر السيادي - مكون بوابة الناشرين وصُنّاع الأمل]
  PublisherPortalView Component (Modular Clean Architecture Orchestrator)
  
  يمثل هذا المكون قمرة وبوابة الناشرين الميدانيين وصُنّاع الأمل.
  تمت إعادة هيكلته وفق أعلى المعايير العالمية (Dumb UI + SRP + SSOT Custom Hook).
  =============================================================================
*/

interface PublisherPortalViewProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setVerificationQueue?: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  lang: Language;
}

export const PublisherPortalView: React.FC<PublisherPortalViewProps> = ({
  publishers,
  setPublishers,
  setVerificationQueue,
  lang,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  const {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    loggedInPublisher,
    loginIdentifier,
    setLoginIdentifier,
    loginAccessCode,
    setLoginAccessCode,
    loginError,
    loginSuccessMsg,
    submittedSuccess,
    formError,
    isSubmitting,
    formData,
    setFormData,
    publisherChannels,
    activeChannel,
    setActiveChannel,
    handleUpdateFormField,
    showOwnerDevModal,
    setShowOwnerDevModal,
    handleOwnerQuickLogin,
    handleLoginSubmit,
    handleSubmit,
    handleLogout,
  } = usePublisherPortalLogic({
    publishers,
    setPublishers,
    setVerificationQueue,
    lang,
  });

  const stagesList = [
    { key: 'stage1', title: t.stage1, desc: t.stage1Desc },
    { key: 'stage2', title: t.stage2, desc: t.stage2Desc },
    { key: 'stage3', title: t.stage3, desc: t.stage3Desc },
    { key: 'stage4', title: t.stage4, desc: t.stage4Desc },
    { key: 'stage5', title: t.stage5, desc: t.stage5Desc },
    { key: 'stage6', title: t.stage6, desc: t.stage6Desc },
    { key: 'stage7', title: t.stage7, desc: t.stage7Desc },
    { key: 'stage8', title: t.stage8, desc: t.stage8Desc },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Sovereign Publisher Entry Header Card */}
      <PublisherHeaderEntryCard
        isAr={isAr}
        lang={lang}
        authMode={authMode}
        onOpenOwnerDevModal={() => setShowOwnerDevModal(true)}
        onToggleLogin={() => setAuthMode((prev) => (prev === 'LOGIN' ? 'OVERVIEW' : 'LOGIN'))}
        onOpenRegister={() => {
          setAuthMode('REGISTER');
          setTimeout(() => {
            const formElem = document.getElementById('publisher-register-form');
            if (formElem) formElem.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
      />

      {/* 2. Active Publisher Session Banner & Live Reference Card if Logged In */}
      {isPublisherLoggedIn && loggedInPublisher && (
        <div className="space-y-4">
          <PublisherSessionBanner
            isAr={isAr}
            lang={lang}
            publisher={activeChannel || loggedInPublisher}
            publisherChannels={publisherChannels}
            onSelectChannel={setActiveChannel}
            onAddChannel={() => {
              const currentPub = activeChannel || loggedInPublisher;
              setFormData((prev) => ({
                ...prev,
                name: '',
                externalUrl: '',
                phone: currentPub.contactPhone || prev.phone,
                email: currentPub.contactEmail || prev.email,
                ownerIdentityId: currentPub.ownerIdentityId || currentPub.contactEmail || currentPub.contactPhone || currentPub.id,
              }));
              setAuthMode('REGISTER');
              setTimeout(() => {
                const formElem = document.getElementById('publisher-register-form');
                if (formElem) formElem.scrollIntoView({ behavior: 'smooth' });
              }, 50);
            }}
            onLogout={handleLogout}
          />

          {/* معاينة البطاقة المرجعية الحية لقناة الناشر (Live Reference Card Preview) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  {t.liveCardPreviewTitle || (isAr
                    ? 'معاينة البطاقة المرجعية لقناتك في المنصة (كما تظهر للداعمين):'
                    : 'Live Channel Reference Card (As seen by supporters):')}
                </span>
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-emerald-400 font-mono font-bold">
                  {t.realtimeSsotBadge || (isAr ? 'تحديث لحظي محايد' : 'Real-time SSOT')}
                </span>
                <HelpTooltip id="cqm-pub-preview-btn" helpKey="pubPreview" lang={lang} accent="amber" />
              </div>
            </div>

            <UnifiedPublisherCard
              publisher={activeChannel || loggedInPublisher}
              variant="spotlight"
              lang={lang}
              isAr={isAr}
              onOpenPublisherLink={(pub) => {
                if (pub.externalUrl) {
                  window.open(pub.externalUrl, '_blank', 'noopener,noreferrer');
                }
              }}
            />
          </div>
        </div>
      )}

      {/* 3. Interactive Login Form Box */}
      {authMode === 'LOGIN' && !isPublisherLoggedIn && (
        <PublisherLoginForm
          isAr={isAr}
          lang={lang}
          loginIdentifier={loginIdentifier}
          loginAccessCode={loginAccessCode}
          loginError={loginError}
          loginSuccessMsg={loginSuccessMsg}
          onLoginIdentifierChange={setLoginIdentifier}
          onLoginAccessCodeChange={setLoginAccessCode}
          onClose={() => setAuthMode('OVERVIEW')}
          onOwnerQuickLogin={handleOwnerQuickLogin}
          onSubmit={handleLoginSubmit}
        />
      )}

      {/* 4. Register New Channel Form (Focused display when authMode === 'REGISTER') */}
      {authMode === 'REGISTER' && (
        <PublisherRegisterForm
          isAr={isAr}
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
          onClose={() => setAuthMode('OVERVIEW')}
          onSubmit={handleSubmit}
          existingChannelsCount={publisherChannels?.length || 0}
        />
      )}

      {/* 5. Overview Cards & Widgets (Adaptive Lifecycle Nomenclature based on entityType) */}
      {authMode !== 'REGISTER' && (
        <PublisherLifecyclePipeline
          lifecycleTitle={t.lifecycleTitle}
          currentStage={activeChannel?.lifecycleStage || loggedInPublisher?.lifecycleStage}
          entityType={activeChannel?.entityType || loggedInPublisher?.entityType || formData.entityType}
          lang={lang}
          isAr={isAr}
        />
      )}

      {/* 8. Project Owner Dev Quick Bypass Modal */}
      {showOwnerDevModal && (
        <PublisherOwnerDevModal
          isAr={isAr}
          onClose={() => setShowOwnerDevModal(false)}
          onSelectPersona={handleOwnerQuickLogin}
        />
      )}
    </div>
  );
};
