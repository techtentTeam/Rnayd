import React, { useMemo } from 'react';
import { Bot, CheckCircle2, Info, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import type { Language } from '../types';
import { isRTL } from '../lib/i18n';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../lib/i18n/bundles/bundle3b';
import { JasmineOnboardingData } from '../services/jasmineService';
import { useJasmineWizard, OnboardingStepId } from '../hooks/useJasmineWizard';
import { DynamicExplainer, DynamicExplainerProps } from './shared/DynamicExplainer';
import { WizardHeader, WizardHeaderProps } from './shared/WizardHeader';
import { JasmineStep1Identity } from './JasminePortal/JasmineStep1Identity';
import { JasmineStep2Pledge } from './JasminePortal/JasmineStep2Pledge';
import { JasmineStep3Guidance } from './JasminePortal/JasmineStep3Guidance';
import { JasmineAdvisorModal } from './JasminePortal/JasmineAdvisorModal';

export type { JasmineOnboardingData, OnboardingStepId, DynamicExplainerProps, WizardHeaderProps };
export { DynamicExplainer, WizardHeader };

export interface JasmineOnboardingWizardProps {
  onComplete: (data: JasmineOnboardingData) => void;
  onClose?: () => void;
  onOpenGuidance?: () => void;
  lang?: Language;
  isAccountVerified?: boolean;
}

export const JasmineOnboardingWizard: React.FC<JasmineOnboardingWizardProps> = ({
  onComplete,
  onClose,
  lang = 'ar',
  isAccountVerified = true,
}) => {
  const rtl = isRTL(lang);
  const j = useMemo(() => getBundle3bJasmine(lang), [lang]);

  const wizard = useJasmineWizard({
    onComplete,
    lang,
    isAccountVerified,
  });

  const {
    isAr,
    activeTab,
    setActiveTab,
    celebrityName,
    setCelebrityName,
    titleRole,
    setTitleRole,
    isAnonymous,
    setIsAnonymous,
    aliasName,
    setAliasName,
    videoUrl,
    setVideoUrl,
    oEmbedPreview,
    isCheckingOEmbed,
    socialLinks,
    setSocialLinks,
    humanitarianPledgeAgreed,
    setHumanitarianPledgeAgreed,
    humanitarianStatement,
    setHumanitarianStatement,
    endorsedCampaign,
    setEndorsedCampaign,
    adoptedChannels,
    channelDurationPolicies,
    communicationPref,
    setCommunicationPref,
    reciprocalSynergy,
    setReciprocalSynergy,
    showManualSettings,
    setShowManualSettings,
    linkCopiedFeedback,
    setLinkCopiedFeedback,
    guidanceNotes,
    noteTargetChannelId,
    setNoteTargetChannelId,
    noteCategory,
    setNoteCategory,
    noteContent,
    setNoteContent,
    noteSuccessMsg,
    noteFormError,
    stepError,
    setStepError,
    showAssistantModal,
    setShowAssistantModal,
    videoValidation,
    isStep1Complete,
    isStep2Complete,
    isReadyToOpenAccount,
    stepsInfo,
    handleSendGuidanceNote,
    handleApplySmartDefaultsAndApprove,
    handleUpdateDurationPolicy,
    handleUpdateChannelSelection,
    handleToggleSupportType,
    handleAddChannelSlot,
    handleRemoveChannelSlot,
    handleFinalSubmit,
  } = wizard;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="w-full max-w-6xl mx-auto bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-3 sm:p-4 md:p-6 shadow-xl text-slate-900 dark:text-slate-100 text-start font-sans relative overflow-hidden noor-full-bleed-container noor-smooth-scroll-viewport gpu-accelerated min-w-0"
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-24 bg-amber-400/15 dark:bg-amber-500/10 blur-3xl rounded-full pointer-events-none" />

      <WizardHeader
        currentStep={activeTab}
        onBack={() => {
          if (activeTab > 1) {
            setActiveTab((prev) => (prev - 1) as OnboardingStepId);
            setStepError(null);
          } else if (onClose) {
            onClose();
          }
        }}
        title={stepsInfo[activeTab - 1].subtitle}
        lang={lang}
      />

      <div className="flex items-start justify-between border-b border-stone-200 dark:border-slate-800/80 pb-4 mb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 text-xs font-semibold rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{j.wizHeaderPill}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{j.wizHeaderTitle}</span>
            <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">{j.wizHeaderDesc}</p>
        </div>

        <div className="flex items-center gap-2">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-6">
        {stepsInfo.map((step) => {
          const isSelected = activeTab === step.id;

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                setActiveTab(step.id as OnboardingStepId);
                setStepError(null);
              }}
              className={`p-4 rounded-xl border text-start transition-all duration-200 flex flex-col justify-between relative overflow-hidden cursor-pointer ${
                isSelected
                  ? 'bg-amber-50/90 dark:bg-slate-800/90 border-amber-400 dark:border-amber-500 shadow-md ring-1 ring-amber-400/40 dark:ring-amber-500/50'
                  : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 hover:bg-stone-50 dark:hover:bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-2">
                <span
                  className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                    isSelected
                      ? 'bg-amber-500 text-white dark:text-slate-950'
                      : step.isComplete
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30'
                      : 'bg-stone-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {formatI18nTemplate(j.wizStepNumTpl, { step: step.id })}
                </span>
                {step.isComplete && (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{j.wizStepReady}</span>
                  </span>
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{step.subtitle}</h3>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">{step.title}</p>
              </div>
            </button>
          );
        })}
      </div>

      {stepError && (
        <div className="mb-5 p-3.5 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
          <span>{stepError}</span>
        </div>
      )}

      <div className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 rounded-xl p-5 md:p-6 min-h-[340px] flex flex-col justify-between backdrop-blur">
        <div>
          <div className="border-b border-stone-200 dark:border-slate-800/80 pb-3 mb-5 flex items-center justify-between">
            <h3 className="text-base font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <Zap className="w-4 h-4 fill-current text-amber-600 dark:text-amber-400" />
              <span>
                {stepsInfo[activeTab - 1].title}: {stepsInfo[activeTab - 1].subtitle}
              </span>
            </h3>
            <div className="flex items-center gap-2">
              {activeTab >= 2 && (
                <button
                  type="button"
                  onClick={() => setShowAssistantModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-500/20 transition cursor-pointer shadow-sm"
                  title={j.wizAiGuideTitle}
                >
                  <Bot className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{j.wizAiGuideBtn}</span>
                </button>
              )}
              <span className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                {j.wizUnifiedBadge}
              </span>
            </div>
          </div>

          {activeTab === 1 && (
            <JasmineStep1Identity
              isAr={isAr}
              lang={lang}
              desc={stepsInfo[0].desc}
              celebrityName={celebrityName}
              setCelebrityName={setCelebrityName}
              titleRole={titleRole}
              setTitleRole={setTitleRole}
              isAnonymous={isAnonymous}
              setIsAnonymous={setIsAnonymous}
              aliasName={aliasName}
              setAliasName={setAliasName}
              videoUrl={videoUrl}
              setVideoUrl={setVideoUrl}
              videoValidation={videoValidation}
              oEmbedPreview={oEmbedPreview}
              isCheckingOEmbed={isCheckingOEmbed}
              socialLinks={socialLinks}
              setSocialLinks={setSocialLinks}
              adoptedChannels={adoptedChannels}
              handleUpdateChannelSelection={handleUpdateChannelSelection}
              handleToggleSupportType={handleToggleSupportType}
              handleAddChannelSlot={handleAddChannelSlot}
              handleRemoveChannelSlot={handleRemoveChannelSlot}
              setStepError={setStepError}
            />
          )}

          {activeTab === 2 && (
            <JasmineStep2Pledge
              isAr={isAr}
              lang={lang}
              desc={stepsInfo[1].desc}
              celebrityName={celebrityName}
              showManualSettings={showManualSettings}
              setShowManualSettings={setShowManualSettings}
              handleApplySmartDefaultsAndApprove={handleApplySmartDefaultsAndApprove}
              adoptedChannels={adoptedChannels}
              channelDurationPolicies={channelDurationPolicies}
              handleUpdateDurationPolicy={handleUpdateDurationPolicy}
              communicationPref={communicationPref}
              setCommunicationPref={setCommunicationPref}
              reciprocalSynergy={reciprocalSynergy}
              setReciprocalSynergy={setReciprocalSynergy}
              humanitarianPledgeAgreed={humanitarianPledgeAgreed}
              setHumanitarianPledgeAgreed={setHumanitarianPledgeAgreed}
              humanitarianStatement={humanitarianStatement}
              setHumanitarianStatement={setHumanitarianStatement}
              endorsedCampaign={endorsedCampaign}
              setEndorsedCampaign={setEndorsedCampaign}
              videoUrl={videoUrl}
              videoValidation={videoValidation}
              linkCopiedFeedback={linkCopiedFeedback}
              setLinkCopiedFeedback={setLinkCopiedFeedback}
              setStepError={setStepError}
            />
          )}

          {activeTab === 3 && (
            <JasmineStep3Guidance
              isAr={isAr}
              lang={lang}
              desc={stepsInfo[2].desc}
              celebrityName={celebrityName}
              adoptedChannels={adoptedChannels}
              noteTargetChannelId={noteTargetChannelId}
              setNoteTargetChannelId={setNoteTargetChannelId}
              noteCategory={noteCategory}
              setNoteCategory={setNoteCategory}
              noteContent={noteContent}
              setNoteContent={setNoteContent}
              noteFormError={noteFormError}
              noteSuccessMsg={noteSuccessMsg}
              handleSendGuidanceNote={handleSendGuidanceNote}
              guidanceNotes={guidanceNotes}
              handleFinalSubmit={handleFinalSubmit}
              isReadyToOpenAccount={isReadyToOpenAccount}
              isStep1Complete={isStep1Complete}
              isStep2Complete={isStep2Complete}
            />
          )}
        </div>

        {activeTab < 3 && (
          <div className="pt-6 mt-6 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between">
            {activeTab > 1 ? (
              <button
                type="button"
                onClick={() => {
                  setActiveTab((prev) => (prev - 1) as OnboardingStepId);
                  setStepError(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 cursor-pointer min-h-[40px]"
              >
                {j.wizPrevBtn}
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => {
                setStepError(null);
                if (activeTab === 1 && !isStep1Complete) {
                  setStepError(j.wizStep1Err);
                  return;
                }
                setActiveTab((prev) => (prev + 1) as OnboardingStepId);
              }}
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-extrabold transition cursor-pointer shadow-md active:scale-95 min-h-[40px]"
            >
              {j.wizNextBtn}
            </button>
          </div>
        )}
      </div>

      {showAssistantModal && (
        <JasmineAdvisorModal j={j} rtl={rtl} onClose={() => setShowAssistantModal(false)} />
      )}
    </div>
  );
};
