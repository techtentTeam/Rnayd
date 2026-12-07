import React from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  XCircle,
} from 'lucide-react';

import type { RubricScores, VerificationQueueItem } from '../../types';
import type { Bundle3cOpsSchema } from '../../lib/i18n/bundles/bundle3c/opsTypes';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';

export type VerificationModalKind =
  | 'APPROVE_STANDARD'
  | 'APPROVE_EXCEPTION'
  | 'REJECT'
  | 'NEEDS_INFO';

interface VerificationDecisionModalProps {
  modalType: VerificationModalKind;
  item: VerificationQueueItem;
  noteInput: string;
  rubricScores: RubricScores;
  o: Bundle3cOpsSchema;
  onNoteChange: (val: string) => void;
  onRubricChange: React.Dispatch<React.SetStateAction<RubricScores>>;
  onClose: () => void;
  onConfirm: () => void;
}

export const VerificationDecisionModal: React.FC<VerificationDecisionModalProps> = React.memo(
  ({
    modalType,
    item,
    noteInput,
    rubricScores,
    o,
    onNoteChange,
    onRubricChange,
    onClose,
    onConfirm,
  }) => {
    const totalRubricScore =
      rubricScores.identityAuthenticity +
      rubricScores.fieldPresenceProof +
      rubricScores.channelIntegrity +
      rubricScores.humanitarianAlignment;

    const getRubricTier = (score: number) => {
      if (score >= 90) {
        return {
          label: o.vqTierPlatinum,
          color: 'text-cyan-800 dark:text-cyan-300 border-cyan-300 dark:border-cyan-500/40 bg-cyan-100 dark:bg-cyan-500/10',
        };
      }
      if (score >= 70) {
        return {
          label: o.vqTierGold,
          color: 'text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 bg-amber-100 dark:bg-amber-500/10',
        };
      }
      return {
        label: o.vqTierBasic,
        color: 'text-slate-700 dark:text-slate-300 border-stone-300 dark:border-slate-600/40 bg-[#F4EFE6] dark:bg-slate-800/10',
      };
    };

    const requiresNote = modalType !== 'APPROVE_STANDARD' && !noteInput.trim();
    const tierInfo = getRubricTier(totalRubricScore);

    return (
      <div className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-2xl p-6 max-w-lg w-full space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
            <h4 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
              {modalType === 'APPROVE_STANDARD' && (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>{formatI18nTemplate(o.vqModalTitleStdTpl, { name: item.publisherName })}</span>
                </>
              )}
              {modalType === 'APPROVE_EXCEPTION' && (
                <>
                  <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span>{formatI18nTemplate(o.vqModalTitleExTpl, { name: item.publisherName })}</span>
                </>
              )}
              {modalType === 'REJECT' && (
                <>
                  <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  <span>{formatI18nTemplate(o.vqModalTitleRejTpl, { name: item.publisherName })}</span>
                </>
              )}
              {modalType === 'NEEDS_INFO' && (
                <>
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span>{formatI18nTemplate(o.vqModalTitleInfoTpl, { name: item.publisherName })}</span>
                </>
              )}
            </h4>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {modalType === 'APPROVE_STANDARD' && o.vqModalPromptStd}
              {modalType === 'APPROVE_EXCEPTION' && o.vqModalPromptEx}
              {modalType === 'REJECT' && o.vqModalPromptRej}
              {modalType === 'NEEDS_INFO' && o.vqModalPromptInfo}
            </label>

            <textarea
              rows={3}
              value={noteInput}
              onChange={(e) => onNoteChange(e.target.value)}
              placeholder={o.vqModalPlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
            />
            {requiresNote && (
              <p className="text-[11px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{o.vqModalNoteWarn}</span>
              </p>
            )}

            {(modalType === 'APPROVE_STANDARD' || modalType === 'APPROVE_EXCEPTION') && (
              <div className="p-3.5 bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl space-y-3 mt-3">
                <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800/80 pb-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>{o.vqRubricMatrixTitle}</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-900 dark:text-white">
                      {totalRubricScore} / 100
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${tierInfo.color}`}>
                      {tierInfo.label}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="space-y-1 bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-700 dark:text-slate-300 font-bold">{o.vqAxis1}</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">{rubricScores.identityAuthenticity}/25</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={rubricScores.identityAuthenticity}
                      onChange={(e) =>
                        onRubricChange((prev) => ({ ...prev, identityAuthenticity: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-600 dark:accent-emerald-500 cursor-pointer h-1.5 bg-stone-200 dark:bg-slate-800 rounded-lg"
                    />
                  </div>

                  <div className="space-y-1 bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-700 dark:text-slate-300 font-bold">{o.vqAxis2}</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">{rubricScores.fieldPresenceProof}/25</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={rubricScores.fieldPresenceProof}
                      onChange={(e) =>
                        onRubricChange((prev) => ({ ...prev, fieldPresenceProof: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-600 dark:accent-emerald-500 cursor-pointer h-1.5 bg-stone-200 dark:bg-slate-800 rounded-lg"
                    />
                  </div>

                  <div className="space-y-1 bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-700 dark:text-slate-300 font-bold">{o.vqAxis3}</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">{rubricScores.channelIntegrity}/25</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={rubricScores.channelIntegrity}
                      onChange={(e) =>
                        onRubricChange((prev) => ({ ...prev, channelIntegrity: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-600 dark:accent-emerald-500 cursor-pointer h-1.5 bg-stone-200 dark:bg-slate-800 rounded-lg"
                    />
                  </div>

                  <div className="space-y-1 bg-white dark:bg-slate-900/60 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-700 dark:text-slate-300 font-bold">{o.vqAxis4}</span>
                      <span className="font-mono text-emerald-700 dark:text-emerald-400 font-bold">{rubricScores.humanitarianAlignment}/25</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={25}
                      value={rubricScores.humanitarianAlignment}
                      onChange={(e) =>
                        onRubricChange((prev) => ({ ...prev, humanitarianAlignment: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-600 dark:accent-emerald-500 cursor-pointer h-1.5 bg-stone-200 dark:bg-slate-800 rounded-lg"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
            >
              {o.vqCancelBtn}
            </button>

            <button
              type="button"
              disabled={requiresNote}
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                requiresNote
                  ? 'bg-[#F4EFE6] dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-50'
                  : modalType === 'REJECT'
                  ? 'bg-rose-600 hover:bg-rose-500 text-white cursor-pointer'
                  : modalType === 'NEEDS_INFO'
                  ? 'bg-amber-400 hover:bg-amber-300 dark:bg-amber-500 dark:hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white cursor-pointer'
              }`}
            >
              {o.vqConfirmBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }
);
