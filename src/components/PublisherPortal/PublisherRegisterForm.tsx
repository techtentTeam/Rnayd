import React, { useMemo } from 'react';
import { AlertCircle, CheckCircle2, Plus, Send, ShieldAlert, ShieldCheck, FileCheck, ExternalLink, FileText } from 'lucide-react';

import { Language, PublisherEntityType, FieldProofType } from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { PublisherEntityTypeSelector } from './PublisherEntityTypeSelector';
import { PublisherGeoCrisisSection } from './PublisherGeoCrisisSection';
import { PublisherTaxonomySection } from './PublisherTaxonomySection';
import { PublisherPlatformUrlSection } from './PublisherPlatformUrlSection';

interface PublisherRegisterFormProps {
  isAr: boolean;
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
  onSubmit: (e: React.FormEvent) => void;
  existingChannelsCount?: number;
}

/**
 * PublisherRegisterForm
 * Sovereign UI Component - Clean Orchestrator for Channel & Initiative Registration
 * Decomposed in accordance with the Single Responsibility Principle and Zero-Wasted-Pixel Law.
 * Architectural Flow:
 * 1. Entity Type
 * 2. Channel Name
 * 3. Platform & Verified Link (Identity & Origin)
 * 4. Geographic Zone & Crisis Nature
 * 5. Live Card Preview (Real-time Directory Simulation)
 * 6. Taxonomy & Humanitarian Axes
 * 7. Contact Info & Description
 * 8. Verification Readiness Gauge
 */
export const PublisherRegisterForm: React.FC<PublisherRegisterFormProps> = ({
  isAr,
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
  onSubmit,
  existingChannelsCount = 0,
}) => {
  const entityType: PublisherEntityType = formData.entityType || 'INDIVIDUAL_CREATOR';
  const isQuotaReached = existingChannelsCount >= 3;

  // Real-time verification readiness gauge (0 to 100%)
  const verificationReadiness = useMemo(() => {
    let score = 0;
    if (formData.name?.trim().length >= 3) score += 20;
    if (formData.countryName?.trim()) score += 20;
    if (formData.location?.trim().length >= 3) score += 15;
    if (formData.externalUrl?.trim().length >= 10) score += 25;
    if (entityType === 'INDIVIDUAL_CREATOR') {
      if (formData.primaryCategoryId) score += 20;
    } else {
      if (formData.humanitarianPrimaryCategoryId) score += 20;
    }
    if (Boolean(formData.evidenceLink && formData.evidenceLink.trim().length >= 10)) score += 15;
    return Math.min(score, 100);
  }, [
    formData.name,
    formData.countryName,
    formData.location,
    formData.externalUrl,
    formData.primaryCategoryId,
    formData.humanitarianPrimaryCategoryId,
    formData.evidenceLink,
    entityType,
  ]);

  return (
    <div
      id="publisher-register-form"
      className="bg-slate-900 border border-emerald-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl animate-fade-in w-full"
    >
      {/* Form Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emerald-400" />
            <span>{registerPublisherTitle}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{officialDataForVerification}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-400 hover:text-white transition cursor-pointer"
        >
          ✕ {isAr ? 'إغلاق' : 'Close'}
        </button>
      </div>

      {/* Submission Success Notification */}
      {submittedSuccess && (
        <div className="bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 p-4 rounded-xl text-xs flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{successSubmitMessage}</span>
        </div>
      )}

      {/* Form Error Banner */}
      {formError && (
        <div className="bg-rose-950/90 border border-rose-500/50 text-rose-200 p-4 rounded-xl text-xs flex items-center gap-3 animate-pulse">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      {/* Early Channel Quota Warning Banner */}
      {isQuotaReached && (
        <div className="bg-amber-950/70 border border-amber-500/50 text-amber-200 p-3.5 rounded-xl text-xs flex items-center gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
          <div className="space-y-0.5">
            <span className="font-bold block">
              {isAr
                ? 'تنبيه الحوكمة السيادية: تم بلوغ السقف الأقصى المسموح به (3 قنوات) لهذا الحساب.'
                : 'Sovereign Governance Alert: Maximum channel quota (3 channels) reached for this identity.'}
            </span>
            <p className="text-[11px] text-amber-300/80">
              {isAr
                ? 'وفق ميثاق منصة نور الأماني، يُسمح بـ 3 قنوات كحد أقصى لكل هوية مالك لضمان العدالة وتكافؤ الفرص.'
                : 'In accordance with HCDS charter, a maximum of 3 channels is permitted per owner identity.'}
            </p>
          </div>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        {/* 1. Sovereign Entity Type Selector - FIRST CHOICE FOR PUBLISHER */}
        <PublisherEntityTypeSelector
          entityType={entityType}
          onSelectEntityType={(type) => onUpdateField('entityType', type)}
          isAr={isAr}
        />

        {/* 2. Channel / Initiative Name Input */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? (isAr ? 'اسم المبادرة / الفريق التطوعي *' : 'Initiative / Volunteer Team Name *')
              : `${publisherNameInput} *`}
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => onUpdateField('name', e.target.value)}
            placeholder={
              entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                ? (isAr ? 'مثال: فريق الإغاثة الميداني / تكية شهداء جباليا' : 'e.g. Field Relief Team / Jabalia Community Kitchen')
                : (isAr ? 'مثال: يوميات غزة / صوت المخيم المستقل' : 'e.g. Gaza Diary / Independent Camp Voice')
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* 3. Platform Selection & Real-time Verified External URL (Prioritized before Taxonomy) */}
        <PublisherPlatformUrlSection
          platform={formData.platform}
          externalUrl={formData.externalUrl}
          platformSelect={platformSelect}
          externalUrlInput={externalUrlInput}
          onUpdateField={onUpdateField}
          isAr={isAr}
        />

        {/* 4. Global Geopolitical & Crisis Nature Selectors + Unified Precision Location */}
        <PublisherGeoCrisisSection
          formData={formData}
          onUpdateField={onUpdateField}
          isAr={isAr}
        />

        {/* 6. Taxonomy Selector Section (Creator Taxonomy or Humanitarian Multi-Axis) */}
        <PublisherTaxonomySection
          entityType={entityType}
          formData={formData}
          onUpdateField={onUpdateField}
        />

        {/* 7. Contact Information */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {phoneInput}
            </label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => onUpdateField('phone', e.target.value)}
              placeholder="+970 599 000 000"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {emailInput}
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => onUpdateField('email', e.target.value)}
              placeholder="contact@gaza-relief.org"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* 8. Description Field */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {descriptionInput}
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => onUpdateField('description', e.target.value)}
            placeholder={
              isAr
                ? 'نبذة مختصرة عن القناة وأعمال التغطية الإنسانية...'
                : 'Overview of channel coverage and relief efforts...'
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* 8.5 Field Verification & Evidence Gateways (Protocol 12 - البوابات السيادية للتوثيق الميداني) */}
        <div className="bg-slate-950/90 border border-emerald-500/25 rounded-xl p-3.5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <span className="flex items-center gap-1.5 font-bold text-xs text-emerald-400">
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>
                {isAr
                  ? 'بوابة التوثيق الميداني وإثبات الأثر (الملف الثبوتي - بروتوكول 12)'
                  : 'Field Verification & Evidence Gateway (Protocol 12)'}
              </span>
            </span>
            <span className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono">
              {isAr ? 'معايير التدقيق الرباعي' : 'Rubric Matrix Ready'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isAr ? 'طبيعة الإثبات الميداني:' : 'Field Proof Type:'}
              </label>
              <select
                value={formData.fieldProofType || 'GEO_VIDEO'}
                onChange={(e) => onUpdateField('fieldProofType', e.target.value as FieldProofType)}
                className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="GEO_VIDEO">
                  {isAr ? '📹 توثيق مرئي ميداني مباشر (فيديو جغرافي / تغطية حية)' : 'Geo-Tagged Field Video / Live Coverage'}
                </option>
                <option value="COORDINATOR_ENDORSEMENT">
                  {isAr ? '🤝 تزكية منسق إغاثي ميداني أو شريك معتمد' : 'Relief Coordinator Endorsement'}
                </option>
                <option value="RELIEF_LICENSE">
                  {isAr ? '📜 ترخيص عمل تطوعي / سجل مبادرة محلي' : 'Volunteer License / Registered Initiative'}
                </option>
                <option value="SOCIAL_PRESENCE">
                  {isAr ? '🌐 سجل نشر مجتمعي مستمر وموثق' : 'Continuous Community Media Presence'}
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                {isAr ? 'رابط ملف الإثبات الميداني (اختياري لتعزيز التحقق):' : 'Evidence Proof URL (Optional):'}
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={formData.evidenceLink || ''}
                  onChange={(e) => onUpdateField('evidenceLink', e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 ltr:pl-8 rtl:pr-8"
                />
                <ExternalLink className="w-3.5 h-3.5 text-slate-500 absolute ltr:left-2.5 rtl:right-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {isAr ? 'ملاحظات التوثيق الميداني للمدقق السيادي:' : 'Evidence Notes for Reviewer:'}
            </label>
            <input
              type="text"
              value={formData.evidenceNotes || ''}
              onChange={(e) => onUpdateField('evidenceNotes', e.target.value)}
              placeholder={
                isAr
                  ? 'مثال: تغطية ميدانية يومية في مخيمات النزوح، أو رقم هاتف المنسق المحلي...'
                  : 'E.g. Daily displacement camp coverage, local coordinator contact...'
              }
              className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* 9. Verification Readiness Gauge (Zero-Wasted-Pixel & Protocol 12 Compliance) */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-bold text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {isAr
                  ? 'مؤشر جاهزية التوثيق الميداني والاعتماد المرجعي:'
                  : 'Field Verification & Trust Readiness:'}
              </span>
            </span>
            <span
              className={`font-mono font-bold text-xs ${
                verificationReadiness >= 80
                  ? 'text-emerald-400'
                  : verificationReadiness >= 50
                  ? 'text-amber-400'
                  : 'text-slate-400'
              }`}
            >
              {verificationReadiness}%
            </span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                verificationReadiness >= 80
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : verificationReadiness >= 50
                  ? 'bg-gradient-to-r from-amber-500 to-emerald-400'
                  : 'bg-slate-700'
              }`}
              style={{ width: `${verificationReadiness}%` }}
            />
          </div>

          <p className="text-[10px] text-slate-400">
            {isAr
              ? 'كلما اكتملت الحقول الميدانية بدقة (الاسم، الموقع، الرابط، والتصنيف المعياري) ارتفعت سرعة التحقق وقوة الترتيب العادل (FairScore).'
              : 'Complete all mandatory field points to maximize early verification and FairScore weighting.'}
          </p>
        </div>

        {/* 10. Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isSubmitting || isQuotaReached}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            <span>
              {isSubmitting
                ? isAr
                  ? 'جاري التحقق والربط السيادي...'
                  : 'Verifying & Linking...'
                : isQuotaReached
                ? isAr
                  ? 'بلغت الحد الأقصى (3 قنوات)'
                  : 'Quota Reached (3 Channels)'
                : submitApplication}
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            {isAr ? 'إلغاء' : 'Cancel'}
          </button>
        </div>
      </form>
    </div>
  );
};

