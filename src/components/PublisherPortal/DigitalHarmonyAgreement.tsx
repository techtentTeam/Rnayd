import React from 'react';
import {
  CheckCircle2,
  Eye,
  FileSignature,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { Language, PublisherEntityType } from '../../types';
import { getPublisherDictionary } from '../../lib/i18n/publisher';

export interface DigitalHarmonyAgreementProps {
  isAr: boolean;
  lang?: Language;
  accepted: boolean;
  onToggleAccepted: (accepted: boolean) => void;
  publisherName?: string;
  entityType?: PublisherEntityType;
  disabled?: boolean;
  hasError?: boolean;
}

/**
 * DigitalHarmonyAgreement
 * Dumb UI Presentational Component (Protocol 18 & Zero-Wasted-Pixel Law)
 */
export const DigitalHarmonyAgreement: React.FC<DigitalHarmonyAgreementProps> = ({
  isAr,
  lang,
  accepted,
  onToggleAccepted,
  publisherName,
  entityType = 'INDIVIDUAL_CREATOR',
  disabled = false,
  hasError = false,
}) => {
  const pDict = getPublisherDictionary(lang, isAr);
  const cleanName = publisherName?.trim();
  const entityLabel =
    entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? pDict.charterEntityInitiative
      : pDict.charterEntityCreator;

  const charterClauses = [
    {
      id: 'transparency',
      icon: <Eye className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
      title: pDict.charterClause1Title,
      body: pDict.charterClause1Body,
    },
    {
      id: 'mediator',
      icon: <Scale className="w-3.5 h-3.5 text-teal-400 shrink-0" />,
      title: pDict.charterClause2Title,
      body: pDict.charterClause2Body,
    },
    {
      id: 'quota',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
      title: pDict.charterClause3Title,
      body: pDict.charterClause3Body,
    },
    {
      id: 'audit',
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
      title: pDict.charterClause4Title,
      body: pDict.charterClause4Body,
    },
  ];

  const pledgeText = pDict.charterSignPledgeTemplate
    .replace('{entity}', entityLabel)
    .replace('{name}', cleanName ? ` (${cleanName})` : '');

  const containerBorder = accepted
    ? 'border-emerald-500/60 bg-emerald-950/20'
    : hasError
    ? 'border-rose-500/60 bg-rose-950/20'
    : 'border-slate-800 bg-slate-950/90';

  return (
    <section
      id="digital-harmony-agreement"
      aria-labelledby="digital-harmony-title"
      className={`rounded-xl border p-3.5 space-y-3 transition-colors ${containerBorder}`}
    >
      {/* Header & Live Signature Status */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2">
          <FileSignature className="w-4 h-4 text-emerald-400 shrink-0" />
          <h4 id="digital-harmony-title" className="text-xs font-bold text-white">
            {pDict.charterTitle}
          </h4>
        </div>

        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
            accepted
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : hasError
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
          }`}
        >
          {accepted ? (
            <>
              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              <span>{pDict.charterSignedBadge}</span>
            </>
          ) : (
            <span>{pDict.charterRequiredBadge}</span>
          )}
        </span>
      </div>

      {/* Charter Clauses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {charterClauses.map((clause) => (
          <div
            key={clause.id}
            className="bg-slate-900/90 border border-slate-800/90 rounded-lg p-2.5 space-y-1"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-200">
              {clause.icon}
              <span>{clause.title}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-slate-400">
              {clause.body}
            </p>
          </div>
        ))}
      </div>

      {/* Digital Signature Checkbox Confirmation */}
      <label
        htmlFor="digital-harmony-checkbox"
        className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs transition ${
          disabled
            ? 'opacity-50 cursor-not-allowed border-slate-800 bg-slate-900/50'
            : accepted
            ? 'cursor-pointer border-emerald-500/50 bg-emerald-950/35 text-emerald-100'
            : hasError
            ? 'cursor-pointer border-rose-500/60 bg-rose-950/30 text-rose-100'
            : 'cursor-pointer border-slate-700/80 bg-slate-900/80 hover:border-emerald-500/40 text-slate-200'
        }`}
      >
        <input
          id="digital-harmony-checkbox"
          type="checkbox"
          checked={accepted}
          disabled={disabled}
          aria-required="true"
          onChange={(e) => onToggleAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-950 text-emerald-500 focus:ring-2 focus:ring-emerald-500/40 shrink-0 cursor-pointer disabled:cursor-not-allowed"
        />
        <div className="space-y-1 leading-relaxed">
          <span className="font-bold block">{pledgeText}</span>
          <span className="block text-[10px] text-slate-400">
            {accepted ? pDict.charterSignedTimestampNote : pDict.charterLockedNote}
          </span>
        </div>
      </label>
    </section>
  );
};

DigitalHarmonyAgreement.displayName = 'DigitalHarmonyAgreement';
