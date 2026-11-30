import { useState, useCallback, useEffect, useMemo } from 'react';
import { AuditLog, ChannelUpdateProposal, Publisher } from '../types';
import {
  applyChannelProposalDecision,
  readChannelUpdateProposals,
  writeChannelUpdateProposals,
} from '../lib/channelUpdateGovernance';
import { apiAdapter } from '../services/apiAdapter';
import { v1ApiClient } from '../services/v1ApiClient';
import { governanceAuthService } from '../services/governanceAuthService';
import { eventBus } from '../services/eventBus';

export type ProposalFilterStatus = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

interface UseChannelUpdateProposalsProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>>;
}

export function useChannelUpdateProposals({
  publishers,
  setPublishers,
  setAuditLogs,
}: UseChannelUpdateProposalsProps) {
  const [proposals, setProposals] = useState<ChannelUpdateProposal[]>(() =>
    readChannelUpdateProposals()
  );
  const [filterStatus, setFilterStatus] = useState<ProposalFilterStatus>('PENDING');
  const [decisionError, setDecisionError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => setProposals(readChannelUpdateProposals());
    const unsub1 = eventBus.subscribe('CHANNEL_UPDATE_PROPOSAL_SUBMITTED', sync);
    const unsub2 = eventBus.subscribe('CHANNEL_UPDATE_PROPOSAL_DECIDED', sync);

    let active = true;
    const hasMfaToken = Boolean(
      governanceAuthService.getAuthToken('ADMIN') || governanceAuthService.getAuthToken('AUDITOR')
    );
    if (hasMfaToken) {
      void v1ApiClient.fetchAllProposalsV1().then((res) => {
        if (!active || !res.success || !Array.isArray(res.proposals) || res.proposals.length === 0) {
          return;
        }
        const serverIds = new Set(res.proposals.map((p) => p.id));
        const local = readChannelUpdateProposals();
        const merged = [...res.proposals, ...local.filter((p) => !serverIds.has(p.id))];
        setProposals(merged);
        writeChannelUpdateProposals(merged);
      });
    }

    return () => {
      active = false;
      unsub1();
      unsub2();
    };
  }, []);

  const counts = useMemo(() => {
    return {
      ALL: proposals.length,
      PENDING: proposals.filter((p) => p.status === 'PENDING').length,
      APPROVED: proposals.filter((p) => p.status === 'APPROVED').length,
      REJECTED: proposals.filter((p) => p.status === 'REJECTED').length,
    };
  }, [proposals]);

  const filteredProposals = useMemo(() => {
    if (filterStatus === 'ALL') return proposals;
    return proposals.filter((p) => p.status === filterStatus);
  }, [filterStatus, proposals]);

  const handleDecision = useCallback(
    (proposalId: string, decision: 'APPROVED' | 'REJECTED', reviewerNotes: string): boolean => {
      setDecisionError(null);
      const result = applyChannelProposalDecision(
        proposals,
        publishers,
        proposalId,
        decision,
        reviewerNotes
      );

      if (result.error) {
        if (result.error === 'REJECTION_REASON_REQUIRED') {
          setDecisionError('يرجى كتابة سبب الرفض الحوكمي (3 أحرف على الأقل) قبل تأكيد الرفض.');
        } else if (result.error === 'PROPOSED_URL_FAILED_SECURITY_CHECK') {
          setDecisionError('فشل الرابط المقترح في الفحص الأمني (HTTPS / نطاق المنصة) وتم منع التطبيق.');
        } else {
          setDecisionError('تعذر العثور على المقترح المطلوب.');
        }
        return false;
      }

      setProposals(result.updatedProposals);
      writeChannelUpdateProposals(result.updatedProposals);

      if (decision === 'APPROVED') {
        setPublishers(result.updatedPublishers);
      }

      if (result.auditLog) {
        setAuditLogs((prev) => [result.auditLog!, ...prev]);
        void apiAdapter.syncAuditLog(result.auditLog);
      }

      const targetProposal = proposals.find((p) => p.id === proposalId);
      if (targetProposal) {
        void v1ApiClient
          .decideChannelProposalV1(targetProposal.publisherId, proposalId, decision, reviewerNotes)
          .then((res) => {
            if (res.conflict) {
              setDecisionError(
                'تعارض إصدار خادمي (ETag 412): تم تحديث هذا الطلب من جلسة أخرى. جاري مزامنة الطابور.'
              );
              void v1ApiClient.fetchAllProposalsV1();
            } else if (
              !res.success &&
              res.error &&
              res.error !== 'NETWORK_FALLBACK' &&
              res.error !== 'ADMIN_MFA_SESSION_REQUIRED'
            ) {
              setDecisionError(res.error);
            }
          });
      }

      eventBus.publish('CHANNEL_UPDATE_PROPOSAL_DECIDED', {
        proposalId,
        decision,
        reviewerNotes,
      });
      return true;
    },
    [proposals, publishers, setAuditLogs, setPublishers]
  );

  const approveProposal = useCallback(
    (proposalId: string, notes: string) => handleDecision(proposalId, 'APPROVED', notes),
    [handleDecision]
  );

  const rejectProposal = useCallback(
    (proposalId: string, reason: string) => handleDecision(proposalId, 'REJECTED', reason),
    [handleDecision]
  );

  return {
    proposals,
    filteredProposals,
    filterStatus,
    setFilterStatus,
    counts,
    pendingProposalsCount: counts.PENDING,
    decisionError,
    clearDecisionError: () => setDecisionError(null),
    approveProposal,
    rejectProposal,
  };
}
