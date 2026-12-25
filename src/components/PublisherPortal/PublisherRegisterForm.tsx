import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Plus, Send, ShieldAlert, ShieldCheck, FileCheck, ExternalLink } from 'lucide-react';

import { Language, PublisherEntityType, FieldProofType } from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { calculateDraftReadiness, sanitizeAndVerifyOutboundUrl } from '../../services/publisherValidationService';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';
import { PublisherEntityTypeSelector } from './PublisherEntityTypeSelector';
import { PublisherGeoCrisisSection } from './PublisherGeoCrisisSection';
import { PublisherTaxonomySection } from './PublisherTaxonomySection';
import { PublisherPlatformUrlSection } from './PublisherPlatformUrlSection';
import { DigitalHarmonyAgreement } from './DigitalHarmonyAgreement';
import { PublisherCredentialsSection } from './PublisherCredentialsSection';
import { HelpTooltip } from '../common/HelpTooltip';
import { AuthReturnHomeButton } from '../auth/AuthReturnHomeButton';

interface PublisherRegisterFormProps {
  isAr?: boolean;
  isNewAccount?: boolean;
  lang: Language;
  formData: PublisherFormData;
  submittedSuccess: boolean;
  formError: string | null;
  isSubmitting: boolean;
  registerPublisherTitle: string;
  officialDataForVerification: string;
  successSubmitMessage: string;
  publisherNameInput: string;
  locationInput: string;
  platformSelect: string;
  categorySelect: string;
  externalUrlInput: string;
  phoneInput: string;
  emailInput: string;
  descriptionInput: string;
  submitApplication: string;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  onClose: () => void;
  onBackToHome?: () => void;
  onSubmit: (e: React.FormEvent) => void;
  existingChannelsCount?: number;
  sessionContact?: { email?: string; phone?: string };
}

function getReadinessWidthClass(score: number): string {
  if (score >= 100) return 'w-full';
  if (score >= 85) return 'w-11/12';
  if (score >= 80) return 'w-4/5';
  if (score >= 75) return 'w-3/4';
  if (score >= 60) return 'w-3/5';
  if (score >= 50) return 'w-1/2';
  if (score >= 40) return 'w-2/5';
  if (score >= 30) return 'w-1/3';
  if (score >= 20) return 'w-1/5';
  if (score > 0) return 'w-1/6';
  return 'w-0';
}

/** PublisherRegisterForm — Clean UI orchestrator for channel & initiative registration. */
export const PublisherRegisterForm: React.FC<PublisherRegisterFormProps> = ({
  isAr,
  isNewAccount = true,
  lang,
  formData,
  submittedSuccess,
  formError,
  isSubmitting,
  registerPublisherTitle,
  officialDataForVerification,
  successSubmitMessage,
  publisherNameInput,
  platformSelect,
  externalUrlInput,
  phoneInput,
  emailInput,
  descriptionInput,
  submitApplication,
  onUpdateField,
  onClose,
  onBackToHome,
  onSubmit,
  existingChannelsCount = 0,
  sessionContact,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang);
  const entityType: PublisherEntityType = formData.entityType || 'INDIVIDUAL_CREATOR';
  const isQuotaReached = existingChannelsCount >= 3;
  const lockedEmail = !isNewAccount && Boolean(sessionContact?.email?.trim());
  const lockedPhone = !isNewAccount && Boolean(sessionContact?.phone?.trim());

  const verificationReadiness = useMemo(() => calculateDraftReadiness(formData), [formData]);
  const evidenceUrlCheck = useMemo(() => {
    const raw = formData.evidenceLink?.trim() || '';
    if (!raw) return null;
    return sanitizeAndVerifyOutboundUrl(raw);
  }, [formData.evidenceLink]);

  return (
    <div
      id="publisher-register-form"
      className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg dark:shadow-2xl animate-fade-in w-full"
    >
      {/* Form Header */}
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{registerPublisherTitle}</span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{officialDataForVerification}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold text-slate-950 transition cursor-pointer"
          >
            ✕ {pDict.closeBtnLabel}
          </button>
          <HelpTooltip id="cqm-pub-register-btn" helpKey="pubRegister" lang={effectiveLang} accent="emerald" />
        </div>
      </div>

      {/* Submission Success Notification */}
      {submittedSuccess && (
        <div
          role="status"
          className="bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-200 p-4 rounded-xl text-xs flex items-center gap-3"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>{successSubmitMessage}</span>
        </div>
      )}

      {/* Form Error Banner */}
      {formError && (
        <div
          role="alert"
          aria-live="assertive"
          className="bg-rose-50 dark:bg-rose-950/90 border border-rose-200 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 p-4 rounded-xl text-xs flex items-center gap-3"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Early Channel Quota Warning Banner */}
      {isQuotaReached && (
        <div
          role="status"
          className="bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-500/50 text-amber-800 dark:text-amber-200 p-3.5 rounded-xl text-xs flex items-center gap-3"
        >
          <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
          <div className="space-y-0.5">
            <span className="font-bold block">{pDict.quotaReachedTitle}</span>
            <p className="text-[11px] text-amber-700 dark:text-amber-300/80">{pDict.quotaReachedDesc}</p>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        {/* 1. Sovereign Entity Type Selector */}
        <PublisherEntityTypeSelector
          entityType={entityType}
          onSelectEntityType={(type) => onUpdateField('entityType', type)}
          lang={effectiveLang}
        />

        {/* 2. Channel / Initiative Name Input */}
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? pDict.initiativeNameLabel
              : `${publisherNameInput} *`}
          </label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={formData.name}
            onChange={(e) => onUpdateField('name', e.target.value)}
            placeholder={
              entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                ? pDict.initiativeNamePlaceholder
                : pDict.creatorNamePlaceholder
            }
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* 3. Platform Selection & Real-time Verified External URL */}
        <PublisherPlatformUrlSection
          platform={formData.platform}
          externalUrl={formData.externalUrl}
          platformSelect={platformSelect}
          externalUrlInput={externalUrlInput}
          onUpdateField={onUpdateField}
          lang={effectiveLang}
        />

        {/* 4. Global Geopolitical & Crisis Nature Selectors */}
        <PublisherGeoCrisisSection
          formData={formData}
          onUpdateField={onUpdateField}
          isAr={effectiveLang === 'ar'}
          lang={effectiveLang}
        />

        {/* 6. Taxonomy Selector Section */}
        <PublisherTaxonomySection
          entityType={entityType}
          formData={formData}
          onUpdateField={onUpdateField}
          lang={effectiveLang}
        />

        {/* 7. Contact Information & Account Password */}
        <PublisherCredentialsSection
          isAr={effectiveLang === 'ar'}
          lang={effectiveLang}
          isNewAccount={isNewAccount}
          lockedEmail={lockedEmail}
          lockedPhone={lockedPhone}
          sessionContact={sessionContact}
          phoneInput={phoneInput}
          emailInput={emailInput}
          formData={formData}
          onUpdateField={onUpdateField}
        />

        {/* 8. Description Field */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {descriptionInput}
            </label>
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
              {formData.description.trim().length}/10+
            </span>
          </div>
          <textarea
            rows={3}
            required
            minLength={10}
            maxLength={1000}
            value={formData.description}
            onChange={(e) => onUpdateField('description', e.target.value)}
            placeholder={pDict.descriptionPlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* 8.5 Field Verification & Evidence Gateways */}
        <div className="bg-[#FAF8F4] dark:bg-slate-950/90 border border-emerald-200 dark:border-emerald-500/25 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800/80 pb-2">
            <span className="flex items-center gap-1.5 font-bold text-xs text-emerald-700 dark:text-emerald-400">
              <FileCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{pDict.evidenceGatewayTitle}</span>
            </span>
            <span className="text-[10px] text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800 font-mono">
              {pDict.evidenceRubricBadge}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {pDict.fieldProofTypeLabel}
              </label>
              <select
                value={formData.fieldProofType || 'GEO_VIDEO'}
                onChange={(e) => onUpdateField('fieldProofType', e.target.value as FieldProofType)}
                className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="GEO_VIDEO" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofGeoVideoFull}</option>
                <option value="COORDINATOR_ENDORSEMENT" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofCoordinatorFull}</option>
                <option value="RELIEF_LICENSE" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofLicenseFull}</option>
                <option value="SOCIAL_PRESENCE" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofSocialFull}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {pDict.evidenceUrlOptionalLabel}
              </label>
              <div className="relative">
                <input
                  type="url"
                  maxLength={300}
                  value={formData.evidenceLink || ''}
                  onChange={(e) => onUpdateField('evidenceLink', e.target.value)}
                  placeholder="https://..."
                  dir="ltr"
                  className={`w-full bg-white dark:bg-slate-900 border rounded-xl ps-8 pe-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none ${
                    evidenceUrlCheck && !evidenceUrlCheck.isValid
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-stone-200 dark:border-slate-800 focus:border-emerald-500'
                  }`}
                />
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute start-2.5 top-2.5 pointer-events-none" />
              </div>
              {evidenceUrlCheck && !evidenceUrlCheck.isValid && (
                <p role="alert" className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-1">
                  {effectiveLang === 'ar' ? evidenceUrlCheck.errorAr || pDict.valEvidenceHttps : pDict.valEvidenceHttps}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {pDict.evidenceNotesReviewerLabel}
            </label>
            <input
              type="text"
              maxLength={500}
              value={formData.evidenceNotes || ''}
              onChange={(e) => onUpdateField('evidenceNotes', e.target.value)}
              placeholder={pDict.evidenceNotesPlaceholder}
              className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* 9. Verification Readiness Gauge */}
        <div className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{pDict.readinessGaugeLabel}</span>
            </span>
            <span className={`font-mono font-bold text-xs ${verificationReadiness >= 80 ? 'text-emerald-700 dark:text-emerald-400' : verificationReadiness >= 50 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}`}>
              {verificationReadiness}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={verificationReadiness}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={pDict.readinessGaugeLabel}
            className="w-full bg-stone-200 dark:bg-slate-900 rounded-full h-1.5 overflow-hidden"
          >
            <div
              className={`h-full transition-all duration-500 rounded-full ${getReadinessWidthClass(verificationReadiness)} ${
                verificationReadiness >= 80
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : verificationReadiness >= 50
                  ? 'bg-gradient-to-r from-amber-500 to-emerald-400'
                  : 'bg-stone-400 dark:bg-slate-700'
              }`}
            />
          </div>
        </div>

        <DigitalHarmonyAgreement
          lang={effectiveLang}
          accepted={Boolean(formData.digitalHarmonyAccepted)}
          onToggleAccepted={(val) => onUpdateField('digitalHarmonyAccepted', val)}
          publisherName={formData.name}
          entityType={entityType}
          disabled={isQuotaReached || isSubmitting}
          hasError={Boolean(formError && !formData.digitalHarmonyAccepted)}
        />

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={isSubmitting || isQuotaReached || !formData.digitalHarmonyAccepted}
            className="bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSubmitting
                ? pDict.submittingSovereignBtn
                : isQuotaReached
                ? pDict.quotaReachedBtn
                : !formData.digitalHarmonyAccepted
                ? pDict.signCharterBtn
                : submitApplication}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
          >
            {pDict.cancelBtnLabel}
          </button>
          <AuthReturnHomeButton lang={effectiveLang} onBackToHome={onBackToHome} accent="emerald" />
        </div>
      </form>
    </div>
  );
};
