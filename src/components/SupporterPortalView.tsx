import React, { useMemo, useCallback } from 'react';
import { SupporterTimeline } from './SupporterTimeline';
import {
  Publisher,
  SupporterAction,
  Language,
  FairEngineWeights,
} from '../types';
import { isRTL } from '../lib/i18n';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a';
import { getBundle3bSupporter } from '../lib/i18n/bundles/bundle3b';
import { useSupporterPortal } from '../hooks/useSupporterPortal';
import { useSupporterActions } from '../hooks/useSupporterActions';
import { SupporterSkeleton } from './SupporterPortal/SupporterSkeleton';
import { SupporterHeader } from './SupporterPortal/SupporterHeader';
import { AdopterSectionRail } from './SupporterPortal/AdopterSectionRail';
import { PortalEntryGuide } from './SupporterPortal/PortalEntryGuide';
import { SupporterRegistrationEntry } from './SupporterPortal/SupporterRegistrationEntry';
import { SupporterOverviewTab } from './SupporterPortal/SupporterOverviewTab';
import { SupporterPortalStages } from './SupporterPortal/SupporterPortalStages';
import { SupporterPortalModalsLayer } from './SupporterPortal/SupporterPortalModalsLayer';
import type { JasmineOnboardingData } from './JasmineOnboardingWizard';
import { OneWayGuidanceNote } from '../services/jasmineService';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';

interface SupporterPortalViewProps {
  supporterActions: SupporterAction[];
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  weights: FairEngineWeights;
  lang: Language;
  onRecordAction: (action: SupporterAction) => void;
  onAddReport?: (report: any) => void;
  isLoading?: boolean;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onBackToHome?: () => void;
}

export const SupporterPortalView: React.FC<SupporterPortalViewProps> = React.memo(({
  supporterActions,
  publishers,
  setPublishers,
  weights,
  lang,
  onRecordAction,
  onAddReport,
  isLoading = false,
  navigationContext,
  onClearNavigationContext,
  onBackToHome,
}) => {
  const rtl = isRTL(lang);
  const s = getBundle3bSupporter(lang);
  const { recordActionWithCooldown } = useSupporterActions(onRecordAction);
  const portal = useSupporterPortal({
    supporterActions,
    publishers,
    setPublishers,
    weights,
    lang,
    onRecordAction: recordActionWithCooldown,
    onAddReport,
  });

  const {
    isAr,
    isLoggedIn,
    accountTab,
    setAccountTab,
    setGuidanceTargetChannelId,
    setIsConceptGuideOpen,
    setIsJasmineWizardOpen,
    setIsJasmineGuidanceOpen,
    setJasmineGuidanceNotes,
    setActiveOutboundPublisher,
    setReportingPublisher,
    setInspectedChannel,
    setInspectedCertificate,
    setVaultNoticeModal,
    setSupporterProfile,
    sponsoredPublishers,
  } = portal;

  React.useEffect(() => {
    if (!navigationContext || !isLoggedIn) return;
    if (navigationContext.targetSubTab && typeof navigationContext.targetSubTab === 'string') {
      setAccountTab(navigationContext.targetSubTab as any);
    }
    if (navigationContext.targetChannelId && typeof navigationContext.targetChannelId === 'string') {
      setGuidanceTargetChannelId(navigationContext.targetChannelId);
    }
    if (onClearNavigationContext) onClearNavigationContext();
  }, [navigationContext, isLoggedIn, setAccountTab, setGuidanceTargetChannelId, onClearNavigationContext]);

  const totalEngagementHours = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 1240;
    const total = sponsoredPublishers.reduce((acc, p) => acc + (p.totalVisitsFromPlatform || 0), 0);
    return Math.max(120, Math.round(total * 0.35));
  }, [sponsoredPublishers]);

  const totalOutboundVisits = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 3850;
    const total = sponsoredPublishers.reduce((acc, p) => acc + (p.totalVisitsFromPlatform || 0), 0);
    return Math.max(380, total);
  }, [sponsoredPublishers]);

  const handleOpenConceptGuide = useCallback(() => setIsConceptGuideOpen(true), [setIsConceptGuideOpen]);
  const handleCloseConceptGuide = useCallback(() => setIsConceptGuideOpen(false), [setIsConceptGuideOpen]);
  const handleOpenJasmineWizard = useCallback(() => setIsJasmineWizardOpen(true), [setIsJasmineWizardOpen]);
  const handleCloseJasmineWizard = useCallback(() => setIsJasmineWizardOpen(false), [setIsJasmineWizardOpen]);
  const handleOpenJasmineGuidance = useCallback(() => setIsJasmineGuidanceOpen(true), [setIsJasmineGuidanceOpen]);
  const handleCloseJasmineGuidance = useCallback(() => setIsJasmineGuidanceOpen(false), [setIsJasmineGuidanceOpen]);
  const handleSwitchWizardToGuidance = useCallback(() => {
    setIsJasmineWizardOpen(false);
    setIsJasmineGuidanceOpen(true);
  }, [setIsJasmineWizardOpen, setIsJasmineGuidanceOpen]);
  const handleSelectExploreTab = useCallback(() => setAccountTab('explore'), [setAccountTab]);

  const handleSendGuidance = useCallback(
    (pubId: string) => {
      setGuidanceTargetChannelId(pubId);
      setAccountTab('guidance');
    },
    [setGuidanceTargetChannelId, setAccountTab]
  );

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

  const handleCloseOutboundModal = useCallback(() => setActiveOutboundPublisher(null), [setActiveOutboundPublisher]);
  const handleCloseReportModal = useCallback(() => setReportingPublisher(null), [setReportingPublisher]);
  const handleCloseInspectedChannel = useCallback(() => setInspectedChannel(null), [setInspectedChannel]);
  const handleCloseInspectedCertificate = useCallback(() => setInspectedCertificate(null), [setInspectedCertificate]);
  const handleCloseVaultNotice = useCallback(() => setVaultNoticeModal(null), [setVaultNoticeModal]);
  const handleViewAdoptedFromNotice = useCallback(() => {
    setVaultNoticeModal(null);
    setAccountTab('overview');
  }, [setVaultNoticeModal, setAccountTab]);

  const memoizedVaultCertificates = useMemo(() => portal.supporterCertificates || [], [portal.supporterCertificates]);
  const memoizedVaultRecords = useMemo(() => portal.supporterVaultRecords || [], [portal.supporterVaultRecords]);

  const handleJasmineWizardComplete = useCallback(
    (data: JasmineOnboardingData) => {
      setIsJasmineWizardOpen(false);
      const adoptedCount = data.step1?.adoptedChannels?.length || 0;
      const firstChannel = data.step1?.adoptedChannels?.[0];
      if (recordActionWithCooldown) {
        recordActionWithCooldown({
          id: `act-jas-${Date.now()}`,
          publisherId: firstChannel?.channelId || 'pub-1',
          publisherName: firstChannel?.channelName || s.pvSponsoredChannelFallback,
          platform: 'YouTube',
          timestamp: new Date().toISOString(),
        });
      }
      setVaultNoticeModal({
        title: s.pvJasmineCompleteTitle,
        message: formatI18nTemplate(s.pvJasmineCompleteMsgTpl, {
          name: data.celebrityName || s.pvProtectedSponsorFallback,
          count: adoptedCount,
        }),
        sealHash: `JASMINE-${Date.now().toString(36).toUpperCase()}`,
        type: 'archive',
      });
    },
    [
      recordActionWithCooldown,
      setIsJasmineWizardOpen,
      setVaultNoticeModal,
      s.pvSponsoredChannelFallback,
      s.pvJasmineCompleteTitle,
      s.pvJasmineCompleteMsgTpl,
      s.pvProtectedSponsorFallback,
    ]
  );

  const handleAddGuidanceNote = useCallback(
    (newNote: OneWayGuidanceNote) => {
      setJasmineGuidanceNotes((prev) => [newNote, ...prev]);
      if (recordActionWithCooldown) {
        recordActionWithCooldown({
          id: `act-guide-${Date.now()}`,
          publisherId: newNote.targetChannelId,
          publisherName: newNote.targetChannelName,
          platform: 'YouTube',
          timestamp: new Date().toISOString(),
        });
      }
    },
    [recordActionWithCooldown, setJasmineGuidanceNotes]
  );

  const handleUpdateProfile = useCallback(
    (updated: any) => setSupporterProfile((prev) => ({ ...prev, ...updated })),
    [setSupporterProfile]
  );

  if (isLoading) {
    return <SupporterSkeleton isAr={isAr} lang={lang} />;
  }

  if (!isLoggedIn) {
    return (
      <div
        className="w-full max-w-6xl mx-auto px-0 sm:px-2 py-1 sm:py-2 space-y-4 animate-fade-in text-start pb-safe"
        dir={rtl ? 'rtl' : 'ltr'}
      >
        <SupporterRegistrationEntry
          isAr={isAr}
          lang={lang}
          isLoggedIn={false}
          supporterProfile={portal.supporterProfile}
          onLoginSuccess={portal.setSponsorMode}
          onLogout={portal.setSupporterMode}
          onUpdateProfile={handleUpdateProfile}
          onOpenConceptGuide={handleOpenConceptGuide}
          onBackToHome={onBackToHome}
        />

        <PortalEntryGuide
          isAr={isAr}
          lang={lang}
          isOpen={portal.isConceptGuideOpen}
          onClose={handleCloseConceptGuide}
          onSelectSponsorMode={handleCloseConceptGuide}
          onSelectSupporterMode={() => {
            portal.setSupporterMode();
            handleCloseConceptGuide();
          }}
          currentMode="GUEST_SUPPORTER"
        />
      </div>
    );
  }

  return (
    <div
      id="supporter-portal-container"
      className="w-full max-w-full mx-auto px-0 py-0.5 space-y-3 sm:space-y-4 animate-fade-in pb-safe"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="space-y-2.5 sm:space-y-3">
        <SupporterHeader
          supporterProfile={portal.supporterProfile}
          sponsoredPublishers={sponsoredPublishers}
          isGhostMode={portal.isGhostMode}
          isLoggedIn={isLoggedIn}
          isAr={isAr}
          lang={lang}
          onToggleGhostMode={portal.handleToggleGhostMode}
          onToggleLogin={portal.handleToggleLogin}
          onLogout={portal.setSupporterMode}
          onOpenConceptGuide={handleOpenConceptGuide}
        />

        <AdopterSectionRail
          activeStage={accountTab}
          onSelectStage={setAccountTab}
          isAr={isAr}
          lang={lang}
          sponsoredCount={sponsoredPublishers.length}
          availableChannelsCount={portal.filterState.processedPublishers.length}
        />
      </div>

      {accountTab === 'overview' && (
        <>
          <SupporterOverviewTab
            isAr={isAr}
            lang={lang}
            isLoggedIn={isLoggedIn}
            supporterProfile={portal.supporterProfile}
            sponsoredPublishers={sponsoredPublishers}
            onOpenJasmineWizard={handleOpenJasmineWizard}
            onOpenJasmineGuidance={handleOpenJasmineGuidance}
            onOpenConceptGuide={handleOpenConceptGuide}
            onSetAccountTab={setAccountTab}
            onSendGuidanceClick={handleSendGuidance}
            onCancelSponsorshipClick={portal.handleToggleSponsorship}
            getPlatformIcon={portal.getPlatformIcon}
          />

          <SupporterTimeline
            supporterActions={supporterActions}
            publishers={publishers}
            lang={lang}
            onRevisitChannel={handleRevisitChannel}
          />
        </>
      )}

      <SupporterPortalStages
        accountTab={accountTab}
        lang={lang}
        isAr={isAr}
        isLoggedIn={isLoggedIn}
        isLoading={isLoading}
        isGhostMode={portal.isGhostMode}
        supporterProfile={portal.supporterProfile}
        setSupporterProfile={setSupporterProfile}
        sponsoredPublishers={sponsoredPublishers}
        guidanceTargetChannelId={portal.guidanceTargetChannelId}
        mediaFieldErrors={portal.mediaFieldErrors}
        mediaFormError={portal.mediaFormError}
        clearMediaValidationErrors={portal.clearMediaValidationErrors}
        saveSupporterMediaProfile={portal.saveSupporterMediaProfile}
        filterState={portal.filterState}
        memoizedVaultCertificates={memoizedVaultCertificates}
        memoizedVaultRecords={memoizedVaultRecords}
        totalEngagementHours={totalEngagementHours}
        totalOutboundVisits={totalOutboundVisits}
        radarChannelItems={portal.radarChannelItems}
        overallPurityPercent={portal.overallPurityPercent}
        onRecordAction={recordActionWithCooldown}
        onSetVaultNoticeModal={setVaultNoticeModal}
        onToggleSponsorship={portal.handleToggleSponsorship}
        onSelectOutboundPublisher={setActiveOutboundPublisher}
        onReportPublisher={setReportingPublisher}
        onPreviewCertificate={portal.handlePreviewCertificate}
        onDownloadCertificate={portal.handleDownloadCertificate}
        onExportVaultArchive={portal.handleExportVaultArchive}
        onExportImpactReport={portal.handleExportImpactReport}
        onInspectChannel={portal.handleInspectChannel}
        onSelectExploreTab={handleSelectExploreTab}
      />

      <SupporterPortalModalsLayer
        lang={lang}
        isAr={isAr}
        isLoggedIn={isLoggedIn}
        celebrityName={portal.supporterProfile.name}
        activeOutboundPublisher={portal.activeOutboundPublisher}
        reportingPublisher={portal.reportingPublisher}
        inspectedChannel={portal.inspectedChannel}
        inspectedCertificate={portal.inspectedCertificate}
        vaultNoticeModal={portal.vaultNoticeModal}
        isConceptGuideOpen={portal.isConceptGuideOpen}
        isJasmineWizardOpen={portal.isJasmineWizardOpen}
        isJasmineGuidanceOpen={portal.isJasmineGuidanceOpen}
        jasmineGuidanceNotes={portal.jasmineGuidanceNotes}
        onCloseOutboundModal={handleCloseOutboundModal}
        onConfirmOutbound={portal.handleConfirmOutbound}
        onCloseReportModal={handleCloseReportModal}
        onReportSubmit={portal.handleReportSubmit}
        onCloseInspectedChannel={handleCloseInspectedChannel}
        onCloseInspectedCertificate={handleCloseInspectedCertificate}
        onDownloadCertificate={portal.handleDownloadCertificate}
        onCloseVaultNotice={handleCloseVaultNotice}
        onViewAdoptedFromNotice={handleViewAdoptedFromNotice}
        onCloseConceptGuide={handleCloseConceptGuide}
        onSelectSponsorMode={portal.setSponsorMode}
        onSelectSupporterMode={portal.setSupporterMode}
        onCloseJasmineWizard={handleCloseJasmineWizard}
        onSwitchWizardToGuidance={handleSwitchWizardToGuidance}
        onJasmineWizardComplete={handleJasmineWizardComplete}
        onCloseJasmineGuidance={handleCloseJasmineGuidance}
        onAddGuidanceNote={handleAddGuidanceNote}
      />
    </div>
  );
});

SupporterPortalView.displayName = 'SupporterPortalView';
