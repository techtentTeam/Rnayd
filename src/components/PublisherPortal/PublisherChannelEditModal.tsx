import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Loader2, Save, Sparkles, X } from 'lucide-react';
import {
  ChannelUpdateProposal,
  ContinentCode,
  CrisisNatureType,
  GeopoliticalRegionCode,
  Language,
  Publisher,
  SensitiveChannelField,
} from '../../types';
import { ChannelEditDraft, classifyChannelEditDiff } from '../../lib/channelUpdateGovernance';
import { useGeoHierarchy } from '../../hooks/useGeoHierarchy';
import {
  getLocalizedContinentLabel,
  getLocalizedCountryLabel,
  getLocalizedCrisisGroupLabel,
  getLocalizedCrisisNatureLabel,
  getLocalizedRegionLabel,
  getPublisherDictionary,
  resolvePublisherLang,
} from '../../lib/i18n/publisher';
import { ChannelEditSensitiveSection } from './ChannelEditSensitiveSection';

interface PublisherChannelEditModalProps {
  isOpen: boolean;
  isAr: boolean;
  lang?: Language;
  isSubmitting?: boolean;
  channel: Publisher;
  draft: ChannelEditDraft | null;
  fieldErrors: Record<string, string>;
  formError: string | null;
  changedSensitiveFields: SensitiveChannelField[];
  pendingProposal: ChannelUpdateProposal | null;
  onUpdateField: <K extends keyof ChannelEditDraft>(field: K, value: ChannelEditDraft[K]) => void;
  onWithdrawProposal: (proposalId: string) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PublisherChannelEditModal: React.FC<PublisherChannelEditModalProps> = ({
  isOpen,
  isAr,
  lang,
  isSubmitting = false,
  channel,
  draft,
  fieldErrors,
  formError,
  changedSensitiveFields,
  pendingProposal,
  onUpdateField,
  onWithdrawProposal,
  onClose,
  onSubmit,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang, isAr);

  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const isDirty = useMemo(() => {
    if (!draft) return false;
    const d = classifyChannelEditDiff(channel, draft);
    return d.hasSafeChanges || d.hasSensitiveChanges || Boolean(draft.justification.trim());
  }, [channel, draft]);
  const requestClose = useCallback(() => {
    if (isSubmitting) return;
    if (isDirty && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    setConfirmDiscard(false);
    onClose();
  }, [confirmDiscard, isDirty, isSubmitting, onClose]);

  useEffect(() => { if (!isOpen) setConfirmDiscard(false); }, [isOpen]);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') requestClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, requestClose]);

  const { continents, availableRegions, availableCountries, crisisGroups, getRegionsForContinent } =
    useGeoHierarchy({
      continent: draft?.continent ?? channel.continent ?? '',
      geopoliticalRegion: draft?.geopoliticalRegion ?? channel.geopoliticalRegion ?? '',
    });

  if (!isOpen || !draft) return null;

  const sensitiveFieldLabelMap: Record<SensitiveChannelField, string> = {
    name: pDict.fieldLabelName,
    platform: pDict.fieldLabelPlatform,
    externalUrl: pDict.fieldLabelUrl,
    contactEmail: pDict.fieldLabelEmail,
    contactPhone: pDict.fieldLabelPhone,
    entityType: pDict.fieldLabelEntityType,
    fieldProofType: pDict.fieldLabelProofType,
    evidenceLinks: pDict.fieldLabelEvidenceLinks,
  };

  const hasSensitive = changedSensitiveFields.length > 0;
  const fieldClass = (key: string) =>
    `w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none transition min-h-[44px] ${
      fieldErrors[key] ? 'border-rose-500 focus:border-rose-500 dark:focus:border-rose-400' : 'border-stone-200 dark:border-slate-800 focus:border-emerald-500'
    }`;

  const renderError = (key: string) =>
    fieldErrors[key] ? (
      <p id={`pub-edit-err-${key}`} className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-1" role="alert">{fieldErrors[key]}</p>
    ) : null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-channel-edit-title"
    >
      <div className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/40 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-stone-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-3">
          <div>
            <h3 id="pub-channel-edit-title" className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{pDict.editModalTitlePrefix} {channel.name}</span>
            </h3>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{pDict.editModalSubtitle}</p>
          </div>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={requestClose}
            aria-label={pDict.closeBtnLabel}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white flex items-center justify-center cursor-pointer disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-5">
          {pendingProposal && (
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{pDict.pendingProposalNotice}</span>
                </div>
                <p className="text-[11px] text-amber-700 dark:text-amber-200/80">
                  {pDict.pendingFieldsLabel}{' '}
                  {pendingProposal.changedFields
                    .map((f) => sensitiveFieldLabelMap[f])
                    .join(', ')}
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => onWithdrawProposal(pendingProposal.id)}
                className="px-3 py-2 min-h-[38px] rounded-lg bg-white dark:bg-slate-950 border border-amber-300 dark:border-amber-500/40 text-amber-800 hover:text-slate-900 dark:text-amber-300 dark:hover:text-white text-[11px] font-bold cursor-pointer shrink-0 disabled:opacity-50"
              >
                {pDict.withdrawProposalBtn}
              </button>
            </div>
          )}

          {formError && (
            <div
              className="bg-rose-50 dark:bg-rose-950/80 border border-rose-200 dark:border-rose-500/50 text-rose-800 dark:text-rose-200 p-3.5 rounded-xl text-xs flex items-center gap-2.5"
              role="alert"
              aria-live="assertive"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Safe Instant Fields */}
          <section className="bg-[#FAF8F4] dark:bg-slate-950/60 border border-emerald-200 dark:border-emerald-500/25 rounded-xl p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-2">
              <h4 className="text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{pDict.safeSectionTitle}</span>
              </h4>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30 px-2 py-0.5 rounded-md font-bold">
                {pDict.liveBadge}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="edit-continent" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">{pDict.continentLabel}</label>
                <select id="edit-continent" value={draft.continent} className={fieldClass('continent')} onChange={(e) => {
                  const nextCont = e.target.value as ContinentCode;
                  onUpdateField('continent', nextCont);
                  if (!getRegionsForContinent(nextCont).some((r) => r.code === draft.geopoliticalRegion)) {
                    onUpdateField('geopoliticalRegion', '');
                    onUpdateField('countryName', '');
                  }
                }}>
                  <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-500">{pDict.geoSelectPlaceholder}</option>
                  {continents.map((c) => (
                    <option key={c.code} value={c.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{c.icon} {getLocalizedContinentLabel(c.code, effectiveLang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-region" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">{pDict.regionLabel}</label>
                <select id="edit-region" value={draft.geopoliticalRegion} className={fieldClass('geopoliticalRegion')} onChange={(e) => {
                  const nextReg = e.target.value as GeopoliticalRegionCode;
                  onUpdateField('geopoliticalRegion', nextReg);
                  const match = availableRegions.find((r) => r.code === nextReg);
                  if (match?.countries?.length && !match.countries.includes(draft.countryName)) onUpdateField('countryName', '');
                }}>
                  <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-500">{pDict.geoSelectPlaceholder}</option>
                  {availableRegions.map((r) => (
                    <option key={r.code} value={r.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{getLocalizedRegionLabel(r.code, effectiveLang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-country" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">{pDict.countryLabel}</label>
                <select id="edit-country" value={draft.countryName} onChange={(e) => onUpdateField('countryName', e.target.value)} className={fieldClass('countryName')}>
                  <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-500">{pDict.geoSelectPlaceholder}</option>
                  {availableCountries.map((c) => (
                    <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{getLocalizedCountryLabel(c, effectiveLang)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="edit-crisis" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">{pDict.crisisNatureLabel}</label>
                <select id="edit-crisis" value={draft.crisisNature} onChange={(e) => onUpdateField('crisisNature', e.target.value as CrisisNatureType)} className={fieldClass('crisisNature')}>
                  <option value="" disabled className="bg-white dark:bg-slate-900 text-slate-500">{pDict.geoSelectPlaceholder}</option>
                  {crisisGroups.map((grp) => (
                    <optgroup key={grp.group} label={`${grp.icon} ${getLocalizedCrisisGroupLabel(grp.group, effectiveLang)}`} className="bg-[#F4EFE6] dark:bg-slate-900 text-slate-800 dark:text-slate-300 font-bold">
                      {grp.items.map((item) => (
                        <option key={item.code} value={item.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-normal">{getLocalizedCrisisNatureLabel(item.code, effectiveLang)}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="edit-location" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
                {pDict.editLocationLabel}
              </label>
              <input
                id="edit-location"
                type="text"
                maxLength={120}
                value={draft.location}
                aria-invalid={Boolean(fieldErrors.location)}
                aria-describedby={fieldErrors.location ? 'pub-edit-err-location' : undefined}
                onChange={(e) => onUpdateField('location', e.target.value)}
                className={fieldClass('location')}
              />
              {renderError('location')}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="edit-description" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold">
                  {pDict.editDescLabel}
                </label>
                <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">{draft.description.trim().length}/10+</span>
              </div>
              <textarea
                id="edit-description"
                rows={3}
                minLength={10}
                maxLength={1000}
                value={draft.description}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={fieldErrors.description ? 'pub-edit-err-description' : undefined}
                onChange={(e) => onUpdateField('description', e.target.value)}
                className={`w-full bg-white dark:bg-slate-950 border rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:outline-none ${
                  fieldErrors.description ? 'border-rose-500' : 'border-stone-200 dark:border-slate-800 focus:border-emerald-500'
                }`}
              />
              {renderError('description')}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="edit-evidence-notes" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  {pDict.editCoverageNotesLabel}
                </label>
                <input
                  id="edit-evidence-notes"
                  type="text"
                  value={draft.evidenceNotes}
                  onChange={(e) => onUpdateField('evidenceNotes', e.target.value)}
                  className={fieldClass('evidenceNotes')}
                />
              </div>
              <div>
                <label htmlFor="edit-monetization-note" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                  {pDict.editMonetizationNoteLabel}
                </label>
                <input
                  id="edit-monetization-note"
                  type="text"
                  value={draft.monetizationNeedsNote}
                  onChange={(e) => onUpdateField('monetizationNeedsNote', e.target.value)}
                  className={fieldClass('monetizationNeedsNote')}
                />
              </div>
            </div>
          </section>

          {/* Section 2: Sensitive Governed Fields */}
          <ChannelEditSensitiveSection
            isAr={isAr}
            lang={effectiveLang}
            draft={draft}
            fieldErrors={fieldErrors}
            changedSensitiveFields={changedSensitiveFields}
            onUpdateField={onUpdateField}
          />

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-stone-200 dark:border-slate-800">
            {confirmDiscard && (
              <button
                type="button"
                onClick={() => setConfirmDiscard(false)}
                className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold bg-amber-50 border border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-500/40 dark:text-amber-200 cursor-pointer"
              >
                {pDict.keepEditingBtn}
              </button>
            )}
            <button
              type="button"
              disabled={isSubmitting}
              onClick={requestClose}
              className="px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer disabled:opacity-50"
            >
              {confirmDiscard ? `✕ ${pDict.closeBtnLabel}` : pDict.cancelBtnLabel}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 min-h-[44px] rounded-xl text-xs font-black bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>
                {isSubmitting
                  ? pDict.savingBtn
                  : hasSensitive
                  ? pDict.saveAndSubmitProposalBtn
                  : pDict.saveLiveUpdatesBtn}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
