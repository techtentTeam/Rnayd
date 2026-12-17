import React, { useState, useMemo, useCallback, useRef } from 'react';
import { apiAdapter } from '../services/apiAdapter';
import { vaultV1Api } from '../services/vaultV1Api';
import {
  Publisher,
  SupporterAction,
  Language,
  FairEngineWeights,
} from '../types';
import { useFairEngine } from './useFairEngine';
import { useSupporterFilters } from './useSupporterFilters';
import { useSupporterProfileState } from './useSupporterProfileState';
import { useSupporterVault } from './useSupporterVault';
import { INITIAL_GUIDANCE_NOTES, OneWayGuidanceNote } from '../services/jasmineService';
import { eventBus } from '../services/eventBus';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { getPlatformIcon } from '../lib/platformIcons';
import { normalizeChannelId, syncSupportedChannelsStorage } from '../lib/supporterStorageSync';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { getBundle3bSupporter } from '../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a';

export interface UseSupporterPortalParams {
  supporterActions: SupporterAction[];
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  lang: Language;
  onRecordAction: (action: SupporterAction) => void;
  onAddReport?: (report: any) => void;
}

export function useSupporterPortal({
  supporterActions: _supporterActions,
  publishers,
  setPublishers,
  weights,
  lang,
  onRecordAction,
  onAddReport,
}: UseSupporterPortalParams) {
  const isAr = lang === 'ar';
  const s = getBundle3bSupporter(lang);

  const {
    isLoggedIn,
    handleToggleLogin,
    setSponsorMode,
    setSupporterMode,
    accountTab,
    setAccountTab,
    isConceptGuideOpen,
    setIsConceptGuideOpen,
    isGhostMode,
    handleToggleGhostMode,
    supporterProfile,
    setSupporterProfile,
    mediaFieldErrors,
    mediaFormError,
    clearMediaValidationErrors,
    saveSupporterMediaProfile,
  } = useSupporterProfileState({ isAr, lang });

  const [guidanceTargetChannelId, setGuidanceTargetChannelId] = useState<string>('pub-001');
  const [isJasmineWizardOpen, setIsJasmineWizardOpen] = useState(false);
  const [isJasmineGuidanceOpen, setIsJasmineGuidanceOpen] = useState(false);
  const [jasmineGuidanceNotes, setJasmineGuidanceNotes] = useState<OneWayGuidanceNote[]>(INITIAL_GUIDANCE_NOTES);

  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);
  const [reportingPublisher, setReportingPublisher] = useState<Publisher | null>(null);
  const outboundCooldownRef = useRef<Map<string, number>>(new Map());

  const { calculateScore, calculateTrust } = useFairEngine(publishers, weights);
  const filterState = useSupporterFilters({
    publishers,
    calculateScore,
    calculateTrust,
  });

  const sponsoredPublishers = useMemo(() => {
    const set = new Set(supporterProfile.sponsoredPublisherIds);
    return publishers.filter(
      (p) => set.has(p.id) || set.has(p.id.replace(/^pub-00/, 'pub-'))
    );
  }, [publishers, supporterProfile.sponsoredPublisherIds]);

  const totalOutboundVisits = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 0;
    return sponsoredPublishers.reduce((acc, p) => acc + (p.totalVisitsFromPlatform || 0), 0);
  }, [sponsoredPublishers]);

  const totalEngagementHours = useMemo(() => {
    if (sponsoredPublishers.length === 0 || totalOutboundVisits === 0) return 0;
    return Math.round((totalOutboundVisits * 4.5) / 60);
  }, [sponsoredPublishers.length, totalOutboundVisits]);

  const autonomyGrowthPercent = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 0;
    const sumProgress = sponsoredPublishers.reduce((acc, p) => {
      const ratio =
        typeof p.monetizationProgressPercent === 'number'
          ? Math.min(100, Math.max(0, Math.round(p.monetizationProgressPercent)))
          : Math.min(100, Math.round(((p.totalVisitsFromPlatform || 0) / 1000) * 100));
      return acc + ratio;
    }, 0);
    return Math.min(100, Math.round(sumProgress / sponsoredPublishers.length));
  }, [sponsoredPublishers]);

  const {
    inspectedChannel,
    setInspectedChannel,
    inspectedCertificate,
    setInspectedCertificate,
    vaultNoticeModal,
    setVaultNoticeModal,
    radarChannelItems,
    overallPurityPercent,
    supporterCertificates,
    supporterVaultRecords,
    refreshVaultFromServer,
    handleExportImpactReport,
    handleInspectChannel,
    handlePreviewCertificate,
    handleDownloadCertificate,
    handleExportVaultArchive,
  } = useSupporterVault({
    isAr,
    lang,
    isGhostMode,
    isLoggedIn,
    supporterName: supporterProfile.name,
    sponsoredPublisherIds: supporterProfile.sponsoredPublisherIds,
    sponsoredPublishers,
    totalEngagementHours,
    totalOutboundVisits,
    autonomyGrowthPercent,
  });

  const handleToggleSponsorship = useCallback(async (publisherId: string) => {
    const normalizedId = normalizeChannelId(publisherId);
    const targetPub = publishers.find(
      (p) => p.id === publisherId || normalizeChannelId(p.id) === normalizedId
    );
    const exists = supporterProfile.sponsoredPublisherIds.some(
      (id) => id === publisherId || normalizeChannelId(id) === normalizedId
    );
    const isNowAdopted = !exists;
    const nextIds = exists
      ? supporterProfile.sponsoredPublisherIds.filter(
          (id) => id !== publisherId && normalizeChannelId(id) !== normalizedId
        )
      : Array.from(new Set([...supporterProfile.sponsoredPublisherIds, normalizedId]));

    setSupporterProfile((prev) => ({ ...prev, sponsoredPublisherIds: nextIds }));
    const synced = syncSupportedChannelsStorage(nextIds);
    eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: synced });

    if (targetPub && isNowAdopted) {
      const roleScope = isLoggedIn ? 'CELEBRITY' : 'SUPPORTER';
      const issued = await vaultV1Api.issueCertificate(roleScope, {
        title: targetPub.name,
        category: s.hkDefaultCertCategory,
        issuer: s.hkDefaultIssuer,
        type: 'CHANNEL_ADOPTION',
        endorsedChannelId: targetPub.id,
        isGhostMode,
      });
      await refreshVaultFromServer();
      setVaultNoticeModal({
        title: s.hkSponsorNoticeTitle,
        message: formatI18nTemplate(s.hkSponsorNoticeMsgTpl, { name: targetPub.name }),
        sealHash: issued.certificate?.watermarkSeal || 'LEDGER-PENDING',
        type: 'report',
      });
    }
  }, [
    publishers,
    supporterProfile.sponsoredPublisherIds,
    isLoggedIn,
    isGhostMode,
    s,
    setSupporterProfile,
    refreshVaultFromServer,
    setVaultNoticeModal,
  ]);

  const handleConfirmOutbound = useCallback(() => {
    if (!activeOutboundPublisher) return;

    const publisherId = activeOutboundPublisher.id;
    const now = Date.now();
    const lastVisit = outboundCooldownRef.current.get(publisherId) || 0;
    if (now - lastVisit < 5000) {
      setActiveOutboundPublisher(null);
      return;
    }
    outboundCooldownRef.current.set(publisherId, now);

    const currentPublisher = activeOutboundPublisher;
    const targetUrl = currentPublisher.externalUrl?.trim();
    if (targetUrl && /^https:\/\//i.test(targetUrl)) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');

      void apiAdapter
        .recordOutboundVisit({
          publisherId: currentPublisher.id,
          platform: currentPublisher.platform,
          targetUrl: targetUrl,
        })
        .then((res) => {
          if (!res.success || res.incrementCount === false) {
            return;
          }
          const updatedPublisher = {
            ...currentPublisher,
            totalVisitsFromPlatform:
              typeof res.totalVisitsFromPlatform === 'number'
                ? res.totalVisitsFromPlatform
                : currentPublisher.totalVisitsFromPlatform + 1,
            lastImpressionTime: new Date().toISOString(),
          };
          setPublishers((prev) =>
            prev.map((p) => (p.id === currentPublisher.id ? updatedPublisher : p))
          );
          onRecordAction({
            id: `act-${Date.now()}`,
            publisherId: currentPublisher.id,
            publisherName: currentPublisher.name,
            platform: currentPublisher.platform,
            timestamp: new Date().toISOString(),
          });
          sectorInterconnector.notifyPublisherVisited(updatedPublisher, currentPublisher.platform);
        })
        .catch((err) => {
          console.error('Error recording outbound visit:', err);
        });
    }
    setActiveOutboundPublisher(null);
  }, [activeOutboundPublisher, onRecordAction, setPublishers]);

  const handleRevisitChannel = useCallback(
    (action: SupporterAction) => {
      const pub = publishers.find((p) => p.id === action.publisherId);
      if (pub) {
        setActiveOutboundPublisher(pub);
        return;
      }
      const rawUrl =
        (action as { publisherUrl?: string; referenceUrl?: string }).publisherUrl ||
        (action as { publisherUrl?: string; referenceUrl?: string }).referenceUrl ||
        '';
      const verification = sanitizeAndVerifyOutboundUrl(rawUrl, action.platform);
      if (verification.isValid && verification.safeUrl) {
        window.open(verification.safeUrl, '_blank', 'noopener,noreferrer');
      } else {
        setVaultNoticeModal({
          title: s.pvUnverifiedTitle,
          message: s.pvUnverifiedFallback,
          sealHash: 'OUTBOUND-GUARD',
          type: 'archive',
        });
      }
    },
    [publishers, setActiveOutboundPublisher, setVaultNoticeModal, s.pvUnverifiedTitle, s.pvUnverifiedFallback]
  );

  const handleReportSubmit = useCallback(
    (publisherId: string, publisherName: string, reason: string, evidence: string) => {
      setPublishers((prev) =>
        prev.map((p) => (p.id === publisherId ? { ...p, reportsCount: p.reportsCount + 1 } : p))
      );

      if (onAddReport) {
        onAddReport({
          id: `rep-${Date.now()}`,
          publisherId,
          publisherName,
          reporterType: 'SUPPORTER',
          reason,
          evidenceDetails: evidence,
          status: 'OPEN',
          createdAt: new Date().toISOString(),
        });
      }
    },
    [onAddReport, setPublishers]
  );

  return {
    isAr, isLoggedIn, handleToggleLogin, setSponsorMode, setSupporterMode,
    accountTab, setAccountTab, isConceptGuideOpen, setIsConceptGuideOpen,
    isGhostMode, handleToggleGhostMode, supporterProfile, setSupporterProfile,
    mediaFieldErrors, mediaFormError, clearMediaValidationErrors, saveSupporterMediaProfile,
    guidanceTargetChannelId, setGuidanceTargetChannelId,
    isJasmineWizardOpen, setIsJasmineWizardOpen, isJasmineGuidanceOpen, setIsJasmineGuidanceOpen,
    jasmineGuidanceNotes, setJasmineGuidanceNotes,
    activeOutboundPublisher, setActiveOutboundPublisher,
    reportingPublisher, setReportingPublisher,
    inspectedChannel, setInspectedChannel, inspectedCertificate, setInspectedCertificate,
    vaultNoticeModal, setVaultNoticeModal, sponsoredPublishers, radarChannelItems,
    overallPurityPercent, totalEngagementHours, totalOutboundVisits, autonomyGrowthPercent,
    supporterCertificates, supporterVaultRecords, filterState, refreshVaultFromServer,
    handleExportImpactReport, handleInspectChannel, handlePreviewCertificate,
    handleDownloadCertificate, handleExportVaultArchive, getPlatformIcon,
    handleToggleSponsorship, handleConfirmOutbound, handleRevisitChannel, handleReportSubmit,
  };
}
