import React from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ExternalLink,
  FileText,
  XCircle,
} from 'lucide-react';

import type { Language, VerificationQueueItem } from '../../types';
import type { Bundle3cOpsSchema } from '../../lib/i18n/bundles/bundle3c/opsTypes';
import { formatI18nTemplate, getTimeLocaleForLang } from '../../lib/i18n/bundles/bundle3a';

interface VerificationQueueItemCardProps {
  item: VerificationQueueItem;
  lang: Language;
  o: Bundle3cOpsSchema;
  onOpenReject: (item: VerificationQueueItem) => void;
  onOpenNeedsInfo: (item: VerificationQueueItem) => void;
  onOpenApprove: (item: VerificationQueueItem, isIncomplete: boolean) => void;
}

export const VerificationQueueItemCard: React.FC<VerificationQueueItemCardProps> = React.memo(
  ({ item, lang, o, onOpenReject, onOpenNeedsInfo, onOpenApprove }) => {
    const timeLocale = getTimeLocaleForLang(lang);
    const isIncomplete =
      item.dataCompletenessScore < 70 ||
      !item.phoneVerified ||
      !item.emailVerified ||
      !item.channelUrlValid;

    return (
      <div
        className={`p-5 rounded-2xl border transition space-y-4 shadow-sm dark:shadow-none ${
          isIncomplete
            ? 'border-amber-300 bg-amber-50/70 dark:border-amber-500/40 dark:bg-amber-950/10'
            : 'bg-[#FAF8F4] dark:bg-slate-950 border-stone-200 hover:border-stone-300 dark:border-slate-800 dark:hover:border-slate-700'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-black text-slate-900 dark:text-white text-base">{item.publisherName}</h4>
              {item.reviewStatus === 'APPROVED' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
                  {o.vqStatusApproved}
                </span>
              )}
              {item.reviewStatus === 'REJECTED' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30">
                  {o.vqStatusRejected}
                </span>
              )}
              {item.reviewStatus === 'NEEDS_INFO' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30">
                  {o.vqStatusNeedsInfo}
                </span>
              )}
              {(!item.reviewStatus || item.reviewStatus === 'PENDING') && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/30">
                  {o.vqStatusPending}
                </span>
              )}

              {item.dataCompletenessScore < 70 ? (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 flex items-center gap-1 shadow-sm">
                  <AlertTriangle className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0 animate-pulse" />
                  <span>{formatI18nTemplate(o.vqQualityWarnTpl, { score: item.dataCompletenessScore })}</span>
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{formatI18nTemplate(o.vqQualityOkTpl, { score: item.dataCompletenessScore })}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 font-mono">
              {formatI18nTemplate(o.vqMetaTpl, {
                id: item.publisherId,
                date: new Date(item.submittedAt).toLocaleDateString(timeLocale),
              })}
            </p>
          </div>

          <div
            className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border transition ${
              item.dataCompletenessScore >= 70
                ? 'bg-white border-emerald-200 dark:bg-slate-900 dark:border-emerald-500/30'
                : 'bg-amber-50 border-amber-300 shadow-sm dark:bg-amber-950/30 dark:border-amber-500/50 dark:shadow-lg dark:shadow-amber-950/20'
            }`}
          >
            {item.dataCompletenessScore >= 70 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-pulse shrink-0" />
            )}
            <div className="text-start">
              <div className="text-[10px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                <span>{o.vqCompletenessLabel}</span>
                {item.dataCompletenessScore < 70 && (
                  <span className="text-[9px] text-amber-700 dark:text-amber-400 font-black font-mono">{o.vqBelow70}</span>
                )}
              </div>
              <div
                className={`text-sm font-black font-mono ${
                  item.dataCompletenessScore >= 80
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : item.dataCompletenessScore >= 70
                    ? 'text-emerald-600 dark:text-emerald-300'
                    : item.dataCompletenessScore >= 50
                    ? 'text-amber-700 dark:text-amber-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {item.dataCompletenessScore}%
              </div>
            </div>
            <div className="w-12 bg-stone-200 dark:bg-slate-950 h-2 rounded-full overflow-hidden border border-stone-300 dark:border-slate-800">
              <div
                className={`h-full rounded-full ${
                  item.dataCompletenessScore >= 70
                    ? 'bg-emerald-500'
                    : item.dataCompletenessScore >= 50
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${item.dataCompletenessScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              item.dataCompletenessScore >= 70
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-500/30 dark:text-emerald-300'
                : 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/20 dark:border-amber-500/40 dark:text-amber-300'
            }`}
          >
            <span className="font-bold">{o.vqQualityThreshold}</span>
            <span className="font-bold flex items-center gap-1">
              {item.dataCompletenessScore >= 70 ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{formatI18nTemplate(o.vqMetTpl, { score: item.dataCompletenessScore })}</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{formatI18nTemplate(o.vqBelowTpl, { score: item.dataCompletenessScore })}</span>
                </>
              )}
            </span>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              item.phoneVerified
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-500/30 dark:text-emerald-300'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-500/30 dark:text-rose-300'
            }`}
          >
            <span className="font-bold">{o.vqPhoneLabel}</span>
            <span>{item.phoneVerified ? o.vqVerifiedBadge : o.vqUnverifiedBadge}</span>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              item.emailVerified
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-500/30 dark:text-emerald-300'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-500/30 dark:text-rose-300'
            }`}
          >
            <span className="font-bold">{o.vqEmailLabel}</span>
            <span>{item.emailVerified ? o.vqVerifiedBadge : o.vqUnverifiedBadge}</span>
          </div>

          <div
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              item.channelUrlValid
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-500/30 dark:text-emerald-300'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/20 dark:border-rose-500/30 dark:text-rose-300'
            }`}
          >
            <span className="font-bold">{o.vqUrlLabel}</span>
            <span>{item.channelUrlValid ? o.vqValidUrlBadge : o.vqInvalidUrlBadge}</span>
          </div>
        </div>

        {(item.fieldProofType ||
          (item.evidenceLinks && item.evidenceLinks.length > 0) ||
          item.evidenceNotes ||
          item.totalRubricScore !== undefined) && (
          <div className="p-3.5 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="font-bold text-emerald-700 dark:text-emerald-400 text-[11px] flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                <span>{o.vqEvidenceTitle}</span>
              </span>
              {item.totalRubricScore !== undefined && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-500/20 dark:text-indigo-300 dark:border-indigo-500/30">
                  {formatI18nTemplate(o.vqRubricScoreTpl, { score: item.totalRubricScore })}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {item.fieldProofType && (
                <div className="bg-[#FAF8F4] dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="text-slate-500">{o.vqProofTypeLabel}</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {item.fieldProofType === 'GEO_VIDEO' && o.vqProofGeoVideo}
                    {item.fieldProofType === 'COORDINATOR_ENDORSEMENT' && o.vqProofCoordinator}
                    {item.fieldProofType === 'RELIEF_LICENSE' && o.vqProofLicense}
                    {item.fieldProofType === 'SOCIAL_PRESENCE' && o.vqProofSocial}
                  </span>
                </div>
              )}

              {item.evidenceLinks && item.evidenceLinks.length > 0 && (
                <div className="bg-[#FAF8F4] dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span className="text-slate-500">{o.vqEvidenceLinkLabel}</span>
                  <a
                    href={item.evidenceLinks[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-sky-700 hover:text-sky-600 dark:text-sky-400 dark:hover:text-sky-300 underline flex items-center gap-1 max-w-[200px] truncate"
                  >
                    <ExternalLink className="w-3 h-3 shrink-0" />
                    <span className="truncate">{item.evidenceLinks[0]}</span>
                  </a>
                </div>
              )}
            </div>

            {item.evidenceNotes && (
              <div className="bg-[#FAF8F4] dark:bg-slate-950 px-3 py-2 rounded-lg border border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <span className="text-slate-500 font-bold me-1">{o.vqEvidenceNotesLabel}</span>
                <span>{item.evidenceNotes}</span>
              </div>
            )}
          </div>
        )}

        {isIncomplete && (
          <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-xl text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>{o.vqSafetyGatePrefix}</strong> {o.vqSafetyGateDesc}
            </span>
          </div>
        )}

        {item.reviewerNotes && (
          <div className="p-3 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl text-xs space-y-1">
            <span className="font-bold text-indigo-700 dark:text-indigo-300 text-[11px]">{o.vqReviewerNotesLabel}</span>
            <p className="text-slate-700 dark:text-slate-300 font-medium">{item.reviewerNotes}</p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-stone-200 dark:border-slate-900">
          <button
            type="button"
            onClick={() => onOpenReject(item)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>{o.vqRejectBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenNeedsInfo(item)}
            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/10 dark:hover:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/30 transition flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>{o.vqNeedsInfoBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenApprove(item, isIncomplete)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white transition shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>{isIncomplete ? o.vqApproveExBtn : o.vqApproveStdBtn}</span>
          </button>
        </div>
      </div>
    );
  }
);
