import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { AuditLog, ChannelUpdateProposal, Language, Publisher, SensitiveChannelField } from '../types';
import {
  buildChannelUpdateProposal,
  buildDraftFromPublisher,
  ChannelEditDraft,
  classifyChannelEditDiff,
  readChannelUpdateProposals,
  validateChannelEditDraft,
  writeChannelUpdateProposals,
} from '../lib/channelUpdateGovernance';
import { getPublisherDictionary } from '../lib/i18n/publisher';
import { v1ApiClient } from '../services/v1ApiClient';
import { eventBus } from '../services/eventBus';
import { mapPublisherServerError } from '../services/publisherValidationService';

interface UsePublisherChannelEditProps {
  activeChannel: Publisher | null;
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  onSyncSessionPublisher: (updated: Publisher) => void;
  setAuditLogs?: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  isAr: boolean;
  lang?: Language;
}

export function usePublisherChannelEdit({
  activeChannel,
  publishers,
  setPublishers,
  onSyncSessionPublisher,
  setAuditLogs,
  isAr,
  lang,
}: UsePublisherChannelEditProps) {
  const pDict = useMemo(() => getPublisherDictionary(lang, isAr), [lang, isAr]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [draft, setDraft] = useState<ChannelEditDraft | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'SUCCESS' | 'INFO';
    message: string;
  } | null>(null);
  const [proposals, setProposals] = useState<ChannelUpdateProposal[]>(() =>
    readChannelUpdateProposals()
  );
  const submittingRef = useRef(false);

  const refreshChannelProposalsFromServer = useCallback(async (publisherId: string) => {
    const res = await v1ApiClient.fetchChannelProposalsV1(publisherId);
    if (!res.success || !Array.isArray(res.proposals)) return;
    const serverList = res.proposals;
    const local = readChannelUpdateProposals();
    const merged = [...serverList, ...local.filter((p) => p.publisherId !== publisherId)];
    setProposals(merged);
    writeChannelUpdateProposals(merged);
  }, []);

  useEffect(() => {
    const sync = () => setProposals(readChannelUpdateProposals());
    const unsub1 = eventBus.subscribe('CHANNEL_UPDATE_PROPOSAL_SUBMITTED', sync);
    const unsub2 = eventBus.subscribe('CHANNEL_UPDATE_PROPOSAL_DECIDED', sync);

    let active = true;
    if (activeChannel?.id) {
      void v1ApiClient.fetchChannelProposalsV1(activeChannel.id).then((res) => {
        if (!active || !res.success || !Array.isArray(res.proposals)) return;
        const serverList = res.proposals;
        const local = readChannelUpdateProposals();
        const merged = [
          ...serverList,
          ...local.filter((p) => p.publisherId !== activeChannel.id),
        ];
        setProposals(merged);
        writeChannelUpdateProposals(merged);
      });
    }

    return () => {
      active = false;
      unsub1();
      unsub2();
    };
  }, [activeChannel?.id]);

  const channelProposals = useMemo(() => {
    if (!activeChannel) return [];
    return proposals.filter((p) => p.publisherId === activeChannel.id);
  }, [activeChannel, proposals]);

  const pendingProposal = useMemo(
    () => channelProposals.find((p) => p.status === 'PENDING') || null,
    [channelProposals]
  );

  const latestProposal = useMemo(() => channelProposals[0] || null, [channelProposals]);

  const liveChangedSensitiveFields: SensitiveChannelField[] = useMemo(() => {
    if (!activeChannel || !draft) return [];
    return classifyChannelEditDiff(activeChannel, draft).changedSensitiveFields;
  }, [activeChannel, draft]);

  const openEditModal = useCallback(() => {
    if (!activeChannel) return;
    setDraft(buildDraftFromPublisher(activeChannel));
    setFieldErrors({});
    setFormError(null);
    setFeedbackBanner(null);
    setIsEditModalOpen(true);
  }, [activeChannel]);

  const closeEditModal = useCallback(() => {
    setIsEditModalOpen(false);
    setFieldErrors({});
    setFormError(null);
  }, []);

  const updateDraftField = useCallback(
    <K extends keyof ChannelEditDraft>(field: K, value: ChannelEditDraft[K]) => {
      setDraft((prev) => (prev ? { ...prev, [field]: value } : prev));
      setFieldErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
      setFormError(null);
    },
    []
  );

  const syncPublisherVersionOnly = useCallback(
    (publisherId: string, nextVersion: number) => {
      setPublishers((prev) =>
        prev.map((p) => (p.id === publisherId ? { ...p, version: nextVersion } : p))
      );
      if (activeChannel && activeChannel.id === publisherId) {
        onSyncSessionPublisher({ ...activeChannel, version: nextVersion });
      }
    },
    [activeChannel, onSyncSessionPublisher, setPublishers]
  );

  const submitChannelEdit = useCallback(async (): Promise<boolean> => {
    if (!activeChannel || !draft || submittingRef.current) return false;
    setFieldErrors({});
    setFormError(null);
    setFeedbackBanner(null);

    const validation = validateChannelEditDraft(draft, activeChannel, publishers, isAr, lang);
    if (!validation.success || !validation.cleanedDraft || !validation.diff) {
      setFieldErrors(validation.fieldErrors);
      setFormError(validation.firstError || pDict.editErrCheckFields);
      return false;
    }

    const { diff, cleanedDraft } = validation;
    if (!diff.hasSafeChanges && !diff.hasSensitiveChanges) {
      setFormError(pDict.editErrNoChanges);
      return false;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const apiRes = await v1ApiClient.submitChannelProposalV1(activeChannel, {
        safePatch: diff.hasSafeChanges ? diff.safePatch : undefined,
        changedFields: diff.hasSensitiveChanges ? diff.changedSensitiveFields : [],
        currentSnapshot: diff.hasSensitiveChanges ? diff.currentSnapshot : {},
        proposedChanges: diff.hasSensitiveChanges ? diff.proposedSensitiveChanges : {},
        justification: cleanedDraft.justification,
      });

      if (!apiRes.success) {
        if (apiRes.conflict) {
          setFormError(pDict.editErrConflict);
          await refreshChannelProposalsFromServer(activeChannel.id);
          void v1ApiClient.fetchMyPublishersV1();
        } else {
          setFormError(mapPublisherServerError(apiRes.errorCode, apiRes.error, pDict.editErrPersistFailed, lang, isAr));
        }
        return false;
      }

      const nowIso = new Date().toISOString();
      const nextVersion = apiRes.success && apiRes.version ? apiRes.version : (activeChannel.version || 1) + 1;

      if (diff.hasSafeChanges) {
        const updatedPublisher: Publisher = {
          ...activeChannel,
          ...diff.safePatch,
          version: nextVersion,
          updatedAt: nowIso,
        };
        setPublishers((prev) =>
          prev.some((p) => p.id === activeChannel.id)
            ? prev.map((p) => (p.id === activeChannel.id ? updatedPublisher : p))
            : prev
        );
        onSyncSessionPublisher(updatedPublisher);

        const safeAudit: AuditLog = {
          id: `aud-pub-edit-${Date.now()}`,
          timestamp: nowIso,
          actor: `الناشر (${activeChannel.name})`,
          role: 'SYSTEM',
          action: `تحديث مباشر للحقول غير الحساسة للقناة (${activeChannel.name})`,
          details: `الحقول المحدثة مباشرة: [${Object.keys(diff.safePatch).join(', ')}].`,
          category: 'PROCEDURAL',
          targetId: activeChannel.id,
          targetType: 'PUBLISHER',
        };
        setAuditLogs?.((prev) => [safeAudit, ...prev]);
      } else if (apiRes.success && apiRes.version) {
        syncPublisherVersionOnly(activeChannel.id, apiRes.version);
      }

      if (diff.hasSensitiveChanges) {
        const proposal: ChannelUpdateProposal =
          apiRes.success && apiRes.proposal
            ? apiRes.proposal
            : buildChannelUpdateProposal(
                activeChannel,
                diff,
                cleanedDraft.justification,
                activeChannel.contactEmail || activeChannel.contactPhone || activeChannel.name
              );

        const nextProposals: ChannelUpdateProposal[] = [
          proposal,
          ...proposals.map((p) =>
            p.publisherId === activeChannel.id && p.status === 'PENDING'
              ? {
                  ...p,
                  status: 'REJECTED' as const,
                  reviewedBy: 'SYSTEM_SUPERSEDED',
                  reviewedAt: nowIso,
                  reviewerNotes: pDict.proposalSupersededNote,
                }
              : p
          ),
        ];
        setProposals(nextProposals);
        writeChannelUpdateProposals(nextProposals);
        eventBus.publish('CHANNEL_UPDATE_PROPOSAL_SUBMITTED', { proposal });

        const propAudit: AuditLog = {
          id: `aud-prop-sub-${Date.now()}`,
          timestamp: nowIso,
          actor: `الناشر (${activeChannel.name})`,
          role: 'SYSTEM',
          action: `تقديم مقترح تعديل حساس للقناة (${activeChannel.name})`,
          details: `الحقول الحساسة المطلوبة للمراجعة: [${diff.changedSensitiveFields.join(', ')}]. المبرر: ${proposal.justification}`,
          category: 'SECURITY',
          targetId: activeChannel.id,
          targetType: 'CHANNEL_UPDATE_PROPOSAL',
        };
        setAuditLogs?.((prev) => [propAudit, ...prev]);
      }

      const msg =
        diff.hasSafeChanges && diff.hasSensitiveChanges
          ? pDict.editSuccessSafeAndProposal
          : diff.hasSensitiveChanges
          ? pDict.editSuccessProposalOnly
          : pDict.editSuccessSafeOnly;

      setFeedbackBanner({ type: diff.hasSensitiveChanges ? 'INFO' : 'SUCCESS', message: msg });
      setIsEditModalOpen(false);
      return true;
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    activeChannel,
    draft,
    isAr,
    lang,
    onSyncSessionPublisher,
    pDict,
    proposals,
    publishers,
    refreshChannelProposalsFromServer,
    setAuditLogs,
    setPublishers,
    syncPublisherVersionOnly,
  ]);

  const withdrawPendingProposal = useCallback(
    async (proposalId: string): Promise<void> => {
      if (!activeChannel || submittingRef.current) return;
      submittingRef.current = true;
      setIsSubmitting(true);
      setFormError(null);

      try {
        const res = await v1ApiClient.withdrawChannelProposalV1(
          activeChannel.id,
          proposalId,
          activeChannel.version
        );
        if (!res.success) {
          if (res.conflict) {
            setFormError(pDict.editErrWithdrawConflict);
            await refreshChannelProposalsFromServer(activeChannel.id);
          } else {
            setFormError(mapPublisherServerError(res.errorCode, res.error, pDict.editErrWithdrawFailed, lang, isAr));
          }
          return;
        }

        if (res.success && res.version) {
          syncPublisherVersionOnly(activeChannel.id, res.version);
        }

        const next = proposals.filter((p) => p.id !== proposalId);
        setProposals(next);
        writeChannelUpdateProposals(next);
        eventBus.publish('CHANNEL_UPDATE_PROPOSAL_DECIDED', { proposalId, decision: 'WITHDRAWN' });
        setFeedbackBanner({
          type: 'INFO',
          message: pDict.editProposalWithdrawn,
        });
      } finally {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    },
    [activeChannel, isAr, lang, pDict, proposals, refreshChannelProposalsFromServer, syncPublisherVersionOnly]
  );

  const dismissFeedbackBanner = useCallback(() => setFeedbackBanner(null), []);

  return {
    isEditModalOpen,
    isSubmitting,
    openEditModal,
    closeEditModal,
    draft,
    updateDraftField,
    fieldErrors,
    formError,
    feedbackBanner,
    dismissFeedbackBanner,
    liveChangedSensitiveFields,
    pendingProposal,
    latestProposal,
    submitChannelEdit,
    withdrawPendingProposal,
  };
}
