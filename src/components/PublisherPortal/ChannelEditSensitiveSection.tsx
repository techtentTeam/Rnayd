import React from 'react';
import { Lock, ShieldAlert } from 'lucide-react';
import {
  FieldProofType,
  Language,
  PlatformType,
  PublisherEntityType,
  SensitiveChannelField,
} from '../../types';
import { ChannelEditDraft } from '../../lib/channelUpdateGovernance';
import { GEOGRAPHIC_ZONES, PLATFORMS_REGISTRY } from '../../lib/geoData';
import {
  getLocalizedPlatformLabel,
  getLocalizedPlatformZoneLabel,
  getPublisherDictionary,
  resolvePublisherLang,
} from '../../lib/i18n/publisher';

interface ChannelEditSensitiveSectionProps {
  isAr: boolean;
  lang?: Language;
  draft: ChannelEditDraft;
  fieldErrors: Record<string, string>;
  changedSensitiveFields: SensitiveChannelField[];
  onUpdateField: <K extends keyof ChannelEditDraft>(field: K, value: ChannelEditDraft[K]) => void;
}

export const ChannelEditSensitiveSection: React.FC<ChannelEditSensitiveSectionProps> = ({
  isAr,
  lang,
  draft,
  fieldErrors,
  changedSensitiveFields,
  onUpdateField,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang, isAr);
  const hasSensitive = changedSensitiveFields.length > 0;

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

  const fieldClass = (key: string) =>
    `w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none transition min-h-[44px] ${
      fieldErrors[key] ? 'border-rose-500 focus:border-rose-500 dark:focus:border-rose-400' : 'border-stone-200 dark:border-slate-800 focus:border-emerald-500'
    }`;

  const renderError = (key: string) =>
    fieldErrors[key] ? (
      <p id={`pub-edit-err-${key}`} className="text-[11px] font-bold text-rose-600 dark:text-rose-400 mt-1" role="alert">
        {fieldErrors[key]}
      </p>
    ) : null;

  return (
    <section className="bg-[#FAF8F4] dark:bg-slate-950/60 border border-amber-300 dark:border-amber-500/30 rounded-xl p-4 space-y-3.5">
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-2">
        <h4 className="text-xs font-black text-amber-700 dark:text-amber-400 flex items-center gap-1.5">
          <Lock className="w-4 h-4" />
          <span>{pDict.sensitiveSectionTitle}</span>
        </h4>
        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 px-2 py-0.5 rounded-md font-bold">
          ChannelUpdateProposal
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="edit-name" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitiveNameLabel}
          </label>
          <input
            id="edit-name"
            type="text"
            value={draft.name}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'pub-edit-err-name' : undefined}
            onChange={(e) => onUpdateField('name', e.target.value)}
            className={fieldClass('name')}
          />
          {renderError('name')}
        </div>

        <div>
          <label htmlFor="edit-entity-type" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitiveEntityLabel}
          </label>
          <select
            id="edit-entity-type"
            value={draft.entityType}
            onChange={(e) => onUpdateField('entityType', e.target.value as PublisherEntityType)}
            className={fieldClass('entityType')}
          >
            <option value="INDIVIDUAL_CREATOR" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.entityCreatorShort}</option>
            <option value="COLLECTIVE_VOLUNTEER_INITIATIVE" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.entityInitiativeShort}</option>
          </select>
        </div>

        <div>
          <label htmlFor="edit-platform" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitivePlatformLabel}
          </label>
          <select
            id="edit-platform"
            value={draft.platform}
            onChange={(e) => onUpdateField('platform', e.target.value as PlatformType)}
            className={fieldClass('platform')}
          >
            {GEOGRAPHIC_ZONES.map((zone) => {
              const zonePlatforms = PLATFORMS_REGISTRY.filter((p) => p.geographicZone === zone.id);
              if (!zonePlatforms.length) return null;
              return (
                <optgroup
                  key={zone.id}
                  label={`${zone.icon} ${getLocalizedPlatformZoneLabel(zone.id, effectiveLang)}`}
                  className="bg-[#F4EFE6] dark:bg-slate-900 text-slate-800 dark:text-slate-300 font-bold"
                >
                  {zonePlatforms.map((plt) => (
                    <option key={plt.type} value={plt.type} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-normal">
                      {getLocalizedPlatformLabel(plt.type, effectiveLang)}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
          {renderError('platform')}
        </div>

        <div>
          <label htmlFor="edit-external-url" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitiveUrlLabel}
          </label>
          <input
            id="edit-external-url"
            type="url"
            value={draft.externalUrl}
            aria-invalid={Boolean(fieldErrors.externalUrl)}
            aria-describedby={fieldErrors.externalUrl ? 'pub-edit-err-externalUrl' : undefined}
            onChange={(e) => onUpdateField('externalUrl', e.target.value)}
            dir="ltr"
            className={`${fieldClass('externalUrl')} font-mono`}
          />
          {renderError('externalUrl')}
        </div>

        <div>
          <label htmlFor="edit-contact-email" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitiveEmailLabel}
          </label>
          <input
            id="edit-contact-email"
            type="email"
            value={draft.contactEmail}
            aria-invalid={Boolean(fieldErrors.contactEmail)}
            aria-describedby={fieldErrors.contactEmail ? 'pub-edit-err-contactEmail' : undefined}
            onChange={(e) => onUpdateField('contactEmail', e.target.value)}
            dir="ltr"
            className={fieldClass('contactEmail')}
          />
          {renderError('contactEmail')}
        </div>

        <div>
          <label htmlFor="edit-contact-phone" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold mb-1">
            {pDict.sensitivePhoneLabel}
          </label>
          <input
            id="edit-contact-phone"
            type="text"
            value={draft.contactPhone}
            onChange={(e) => onUpdateField('contactPhone', e.target.value)}
            dir="ltr"
            className={fieldClass('contactPhone')}
          />
        </div>

        <div>
          <label htmlFor="edit-proof-type" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
            {pDict.sensitiveProofLabel}
          </label>
          <select
            id="edit-proof-type"
            value={draft.fieldProofType}
            onChange={(e) => onUpdateField('fieldProofType', e.target.value as FieldProofType)}
            className={fieldClass('fieldProofType')}
          >
            <option value="GEO_VIDEO" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofGeoVideoShort}</option>
            <option value="COORDINATOR_ENDORSEMENT" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofCoordinatorShort}</option>
            <option value="RELIEF_LICENSE" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofLicenseShort}</option>
            <option value="SOCIAL_PRESENCE" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{pDict.proofSocialShort}</option>
          </select>
        </div>

        <div>
          <label htmlFor="edit-evidence-link" className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1">
            {pDict.sensitiveEvidenceUrlLabel}
          </label>
          <input
            id="edit-evidence-link"
            type="url"
            value={draft.evidenceLink}
            aria-invalid={Boolean(fieldErrors.evidenceLink)}
            onChange={(e) => onUpdateField('evidenceLink', e.target.value)}
            placeholder="https://..."
            dir="ltr"
            className={`${fieldClass('evidenceLink')} font-mono`}
          />
          {renderError('evidenceLink')}
        </div>
      </div>

      {hasSensitive && (
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-500/40 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>
              {pDict.sensitiveDetectedPrefix} (
              {changedSensitiveFields.map((f) => sensitiveFieldLabelMap[f]).join(', ')})
            </span>
          </div>
          <label htmlFor="edit-justification" className="block text-[11px] text-slate-700 dark:text-slate-300 font-bold">
            {pDict.justificationLabel}
          </label>
          <textarea
            id="edit-justification"
            rows={2}
            value={draft.justification}
            aria-invalid={Boolean(fieldErrors.justification)}
            aria-describedby={fieldErrors.justification ? 'pub-edit-err-justification' : undefined}
            onChange={(e) => onUpdateField('justification', e.target.value)}
            placeholder={pDict.justificationPlaceholder}
            className={`w-full bg-white dark:bg-slate-950 border rounded-xl p-2.5 text-xs text-slate-900 dark:text-white focus:outline-none ${
              fieldErrors.justification ? 'border-rose-500' : 'border-amber-300 dark:border-amber-500/40 focus:border-amber-500 dark:focus:border-amber-400'
            }`}
          />
          {renderError('justification')}
        </div>
      )}
    </section>
  );
};
