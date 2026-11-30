import React, { useState, useMemo, useCallback, useRef } from 'react';
import { apiAdapter } from '../services/apiAdapter';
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

  // 1. Profile, Auth, and Tab State Management (Protocol 43 Loose Coupling)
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
  } = useSupporterProfileState({ isAr });

  // 2. Guidance & Jasmine Sector State
  const [guidanceTargetChannelId, setGuidanceTargetChannelId] = useState<string>('pub-001');
  const [isJasmineWizardOpen, setIsJasmineWizardOpen] = useState(false);
  const [isJasmineGuidanceOpen, setIsJasmineGuidanceOpen] = useState(false);
  const [jasmineGuidanceNotes, setJasmineGuidanceNotes] = useState<OneWayGuidanceNote[]>(INITIAL_GUIDANCE_NOTES);

  // 3. Active Outbound & Reporting State + Cooldown Shield
  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);
  const [reportingPublisher, setReportingPublisher] = useState<Publisher | null>(null);
  const outboundCooldownRef = useRef<Map<string, number>>(new Map());

  // 4. Fair Engine & Search / Filters
  const { calculateScore, calculateTrust } = useFairEngine(publishers, weights);
  const filterState = useSupporterFilters({
    publishers,
    calculateScore,
    calculateTrust,
  });

  // 5. Sponsored Publishers Memoization
  const sponsoredPublishers = useMemo(() => {
    const set = new Set(supporterProfile.sponsoredPublisherIds);
    return publishers.filter(
      (p) => set.has(p.id) || set.has(p.id.replace(/^pub-00/, 'pub-'))
    );
  }, [publishers, supporterProfile.sponsoredPublisherIds]);

  // 6. Sovereign Vault & Integrity Health Radar Delegation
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
    handleExportImpactReport,
    handleInspectChannel,
    handlePreviewCertificate,
    handleDownloadCertificate,
    handleExportVaultArchive,
  } = useSupporterVault({
    isAr,
    isGhostMode,
    supporterName: supporterProfile.name,
    sponsoredPublisherIds: supporterProfile.sponsoredPublisherIds,
    sponsoredPublishers,
  });

  // 7. Sponsorship Toggle Handler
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
      const sealHash = `NA-SPONSOR-2026-${publisherId.toUpperCase().slice(0, 6)}`;
      setTimeout(() => {
        setVaultNoticeModal({
          title: isAr ? 'بطاقة التوثيق التأكيدية للكفالة السيادية' : 'Sovereign Sponsorship Confirmation Card',
          message: isAr
            ? `تم تأكيد كفالة القناة الميدانية (${targetPub.name}) بنجاح.\nانضمت القناة رسمياً لكبسولة كفالاتك غير المالية وتأكيد شارة النقاء الرقمي.`
            : `Channel (${targetPub.name}) successfully adopted under non-monetary sovereign sponsorship.`,
          sealHash,
          type: 'report',
        });
      }, 20);
    }
  }, [publishers, supporterProfile.sponsoredPublisherIds, isAr, setSupporterProfile, setVaultNoticeModal]);

  // 8. Outbound Visit Confirmation Handler with 5-Second Cooldown Shield (Law 99)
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

    const updatedPublisher = {
      ...activeOutboundPublisher,
      totalVisitsFromPlatform: activeOutboundPublisher.totalVisitsFromPlatform + 1,
      lastImpressionTime: new Date().toISOString(),
    };

    setPublishers((prev) =>
      prev.map((p) => (p.id === activeOutboundPublisher.id ? updatedPublisher : p))
    );

    onRecordAction({
      id: `act-${Date.now()}`,
      publisherId: activeOutboundPublisher.id,
      publisherName: activeOutboundPublisher.name,
      platform: activeOutboundPublisher.platform,
      timestamp: new Date().toISOString(),
    });

    // Arterial Cross-Sector Broadcast (Protocol 18 & Protocol 43)
    sectorInterconnector.notifyPublisherVisited(updatedPublisher, activeOutboundPublisher.platform);

    const targetUrl = activeOutboundPublisher.externalUrl?.trim();
    if (targetUrl && /^https:\/\//i.test(targetUrl)) {
      apiAdapter.recordOutboundVisit({
        publisherId: activeOutboundPublisher.id,
        platform: activeOutboundPublisher.platform,
        targetUrl: targetUrl,
      }).catch((err) => {
        console.error('Error in Noor Al-Amani Module:', err);
      });

      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    setActiveOutboundPublisher(null);
  }, [activeOutboundPublisher, onRecordAction, setPublishers]);

  // 9. Report Submission Handler
  const handleReportSubmit = useCallback(
    (publisherId: string, _publisherName: string, reason: string, evidence: string) => {
      setPublishers((prev) =>
        prev.map((p) => (p.id === publisherId ? { ...p, reportsCount: p.reportsCount + 1 } : p))
      );

      if (onAddReport) {
        onAddReport({
          id: `rep-${Date.now()}`,
          publisherId,
          publisherName: _publisherName,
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
    overallPurityPercent, supporterCertificates, supporterVaultRecords, filterState,
    handleExportImpactReport, handleInspectChannel, handlePreviewCertificate,
    handleDownloadCertificate, handleExportVaultArchive, getPlatformIcon,
    handleToggleSponsorship, handleConfirmOutbound, handleReportSubmit,
  };
}
