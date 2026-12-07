import React, { useCallback, useMemo, useState } from 'react';
import { CheckCircle2, UserCheck } from 'lucide-react';

import { VerificationQueueItem, Publisher, RubricScores, Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { SupervisorLinksReview } from '../SupervisorLinksReview';
import { HelpTooltip } from '../common/HelpTooltip';
import { VerificationQueueItemCard } from './VerificationQueueItemCard';
import {
  VerificationDecisionModal,
  type VerificationModalKind,
} from './VerificationDecisionModal';
import { AdminRegisteredPublishersList } from './AdminRegisteredPublishersList';

interface VerificationQueueTabProps {
  verificationQueue: VerificationQueueItem[];
  publishers?: Publisher[];
  lang: Language;
  onApproveVerification: (item: VerificationQueueItem, note?: string, rubricScores?: RubricScores) => void;
  onRejectVerification: (item: VerificationQueueItem, note: string) => void;
  onRequestInfoVerification: (item: VerificationQueueItem, note: string) => void;
}

export const VerificationQueueTab: React.FC<VerificationQueueTabProps> = React.memo(
  ({
    verificationQueue,
    publishers = [],
    lang,
    onApproveVerification,
    onRejectVerification,
    onRequestInfoVerification,
  }) => {
    const resolvedLang = resolveUiLang(lang);
    const rtl = isRTL(resolvedLang);
    const o = useMemo(() => getBundle3cOps(resolvedLang), [resolvedLang]);

    const [activeVerificationItem, setActiveVerificationItem] = useState<VerificationQueueItem | null>(null);
    const [verificationModalType, setVerificationModalType] = useState<VerificationModalKind | null>(null);
    const [verificationNoteInput, setVerificationNoteInput] = useState('');
    const [rubricScores, setRubricScores] = useState<RubricScores>({
      identityAuthenticity: 20,
      fieldPresenceProof: 20,
      channelIntegrity: 20,
      humanitarianAlignment: 20,
    });

    const handleOpenReject = useCallback((item: VerificationQueueItem) => {
      setActiveVerificationItem(item);
      setVerificationModalType('REJECT');
      setVerificationNoteInput('');
    }, []);

    const handleOpenNeedsInfo = useCallback((item: VerificationQueueItem) => {
      setActiveVerificationItem(item);
      setVerificationModalType('NEEDS_INFO');
      setVerificationNoteInput(item.reviewerNotes || '');
    }, []);

    const handleOpenApprove = useCallback(
      (item: VerificationQueueItem, isIncomplete: boolean) => {
        setActiveVerificationItem(item);
        setRubricScores(
          item.rubricScores || {
            identityAuthenticity: 20,
            fieldPresenceProof: 20,
            channelIntegrity: 20,
            humanitarianAlignment: 20,
          }
        );
        if (isIncomplete) {
          setVerificationModalType('APPROVE_EXCEPTION');
          setVerificationNoteInput('');
        } else {
          setVerificationModalType('APPROVE_STANDARD');
          setVerificationNoteInput(o.vqDefaultStdNote);
        }
      },
      [o.vqDefaultStdNote]
    );

    const handleCloseModal = useCallback(() => {
      setVerificationModalType(null);
      setActiveVerificationItem(null);
    }, []);

    const handleConfirmModal = useCallback(() => {
      if (!verificationModalType || !activeVerificationItem) return;
      if (verificationModalType !== 'APPROVE_STANDARD' && !verificationNoteInput.trim()) return;

      if (verificationModalType === 'APPROVE_STANDARD' || verificationModalType === 'APPROVE_EXCEPTION') {
        onApproveVerification(
          activeVerificationItem,
          verificationNoteInput.trim() || undefined,
          rubricScores
        );
      } else if (verificationModalType === 'REJECT') {
        onRejectVerification(activeVerificationItem, verificationNoteInput);
      } else if (verificationModalType === 'NEEDS_INFO') {
        onRequestInfoVerification(activeVerificationItem, verificationNoteInput);
      }

      setVerificationModalType(null);
      setActiveVerificationItem(null);
    }, [
      verificationModalType,
      activeVerificationItem,
      verificationNoteInput,
      rubricScores,
      onApproveVerification,
      onRejectVerification,
      onRequestInfoVerification,
    ]);

    return (
      <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-6">
        <SupervisorLinksReview lang={resolvedLang} />

        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-sm dark:shadow-xl">
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{formatI18nTemplate(o.vqTitleTpl, { count: verificationQueue.length })}</span>
            </h3>
            <HelpTooltip id="cqm-admin-verification-btn" helpKey="adminVerification" lang={resolvedLang} accent="emerald" />
          </div>

          {verificationQueue.length === 0 ? (
            <div className="text-center py-12 bg-[#FAF8F4] dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
              <p className="font-bold text-slate-900 dark:text-white text-sm">{o.vqEmptyTitle}</p>
              <p className="text-slate-500 text-[11px]">{o.vqEmptyDesc}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {verificationQueue.map((item) => (
                <VerificationQueueItemCard
                  key={item.id}
                  item={item}
                  lang={resolvedLang}
                  o={o}
                  onOpenReject={handleOpenReject}
                  onOpenNeedsInfo={handleOpenNeedsInfo}
                  onOpenApprove={handleOpenApprove}
                />
              ))}
            </div>
          )}

          {verificationModalType && activeVerificationItem && (
            <VerificationDecisionModal
              modalType={verificationModalType}
              item={activeVerificationItem}
              noteInput={verificationNoteInput}
              rubricScores={rubricScores}
              o={o}
              onNoteChange={setVerificationNoteInput}
              onRubricChange={setRubricScores}
              onClose={handleCloseModal}
              onConfirm={handleConfirmModal}
            />
          )}
        </div>

        <AdminRegisteredPublishersList publishers={publishers} lang={resolvedLang} o={o} />
      </div>
    );
  }
);

VerificationQueueTab.displayName = 'VerificationQueueTab';
