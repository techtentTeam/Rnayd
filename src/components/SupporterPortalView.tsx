import React, { useMemo, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { SupporterTimeline } from './SupporterTimeline';
import { SovereignVault } from './features/SovereignVault';
import { ImpactCalculator } from './features/ImpactCalculator';
import { IntegrityHealthRadar } from './features/IntegrityHealthRadar';
import {
  Publisher,
  SupporterAction,
  Language,
  FairEngineWeights,
} from '../types';
import { translations } from '../lib/i18n';
import { useSupporterPortal } from '../hooks/useSupporterPortal';
import { useSupporterActions } from '../hooks/useSupporterActions';
import { ReportModal } from './ReportModal';
import { SupporterSkeleton } from './SupporterPortal/SupporterSkeleton';
import { SupporterHeader } from './SupporterPortal/SupporterHeader';
import { AdopterSectionRail } from './SupporterPortal/AdopterSectionRail';
import { PortalEntryGuide } from './SupporterPortal/PortalEntryGuide';
import { SupporterRegistrationEntry } from './SupporterPortal/SupporterRegistrationEntry';
import { SupporterOverviewTab } from './SupporterPortal/SupporterOverviewTab';
import { SupporterGuidanceTab } from './SupporterPortal/SupporterGuidanceTab';
import { SupporterMediaTab } from './SupporterPortal/SupporterMediaTab';
import { SupporterExploreTab } from './SupporterPortal/SupporterExploreTab';
import {
  OutboundNoticeModal,
  IntegrityAuditModal,
  CertificatePreviewModal,
  VaultNoticeModal,
} from './SupporterPortal/SupporterModals';
import type { JasmineOnboardingData } from './JasmineOnboardingWizard';
import { JasmineOneWayGuidanceModal } from './JasmineOneWayGuidanceModal';
import { OneWayGuidanceNote } from '../services/jasmineService';
import { HelpTooltip } from './common/HelpTooltip';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';

const JasmineOnboardingWizard = React.lazy(() =>
  import('./JasmineOnboardingWizard').then((module) => ({
    default: module.JasmineOnboardingWizard,
  }))
);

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
  const t = translations[lang];
  const { recordActionWithCooldown } = useSupporterActions(onRecordAction);

  const {
    isAr,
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
    guidanceTargetChannelId,
    setGuidanceTargetChannelId,
    isJasmineWizardOpen,
    setIsJasmineWizardOpen,
    isJasmineGuidanceOpen,
    setIsJasmineGuidanceOpen,
    jasmineGuidanceNotes,
    setJasmineGuidanceNotes,
    activeOutboundPublisher,
    setActiveOutboundPublisher,
    reportingPublisher,
    setReportingPublisher,
    inspectedChannel,
    setInspectedChannel,
    inspectedCertificate,
    setInspectedCertificate,
    vaultNoticeModal,
    setVaultNoticeModal,
    sponsoredPublishers,
    radarChannelItems,
    overallPurityPercent,
    supporterCertificates,
    supporterVaultRecords,
    filterState,
    handleExportImpactReport,
    handleInspectChannel,
    handlePreviewCertificate,
    handleDownloadCertificate,
    handleExportVaultArchive,
    getPlatformIcon,
    handleToggleSponsorship,
    handleConfirmOutbound,
    handleReportSubmit,
  } = useSupporterPortal({
    supporterActions,
    publishers,
    setPublishers,
    weights,
    lang,
    onRecordAction: recordActionWithCooldown,
    onAddReport,
  });

  // Consume Arterial Cross-Sector Context cleanly without losing target before auth
  React.useEffect(() => {
    if (!navigationContext || !isLoggedIn) return;

    if (navigationContext.targetSubTab && typeof navigationContext.targetSubTab === 'string') {
      setAccountTab(navigationContext.targetSubTab as any);
    }
    if (navigationContext.targetChannelId && typeof navigationContext.targetChannelId === 'string') {
      setGuidanceTargetChannelId(navigationContext.targetChannelId);
    }
    if (onClearNavigationContext) {
      onClearNavigationContext();
    }
  }, [
    navigationContext,
    isLoggedIn,
    setAccountTab,
    setGuidanceTargetChannelId,
    onClearNavigationContext,
  ]);

  // Protocol 16 / Protocol 88: Memoized performance hygiene & SSOT calculations
  const totalEngagementHours = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 1240;
    const totalPlatformVisits = sponsoredPublishers.reduce(
      (acc, p) => acc + (p.totalVisitsFromPlatform || 0),
      0
    );
    return Math.max(120, Math.round(totalPlatformVisits * 0.35));
  }, [sponsoredPublishers]);

  const totalOutboundVisits = useMemo(() => {
    if (sponsoredPublishers.length === 0) return 3850;
    const totalPlatformVisits = sponsoredPublishers.reduce(
      (acc, p) => acc + (p.totalVisitsFromPlatform || 0),
      0
    );
    return Math.max(380, totalPlatformVisits);
  }, [sponsoredPublishers]);

  // Protocol 16 / Article 3: Memoized callbacks for children to eliminate random re-renders
  const handleOpenConceptGuide = useCallback(() => {
    setIsConceptGuideOpen(true);
  }, [setIsConceptGuideOpen]);

  const handleCloseConceptGuide = useCallback(() => {
    setIsConceptGuideOpen(false);
  }, [setIsConceptGuideOpen]);

  const handleOpenJasmineWizard = useCallback(() => {
    setIsJasmineWizardOpen(true);
  }, [setIsJasmineWizardOpen]);

  const handleCloseJasmineWizard = useCallback(() => {
    setIsJasmineWizardOpen(false);
  }, [setIsJasmineWizardOpen]);

  const handleOpenJasmineGuidance = useCallback(() => {
    setIsJasmineGuidanceOpen(true);
  }, [setIsJasmineGuidanceOpen]);

  const handleCloseJasmineGuidance = useCallback(() => {
    setIsJasmineGuidanceOpen(false);
  }, [setIsJasmineGuidanceOpen]);

  const handleSelectExploreTab = useCallback(() => {
    setAccountTab('explore');
  }, [setAccountTab]);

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
      } else {
        const rawTargetUrl = (action as { publisherUrl?: string; referenceUrl?: string }).publisherUrl
          || (action as { publisherUrl?: string; referenceUrl?: string }).referenceUrl
          || '';
        const verification = sanitizeAndVerifyOutboundUrl(rawTargetUrl, action.platform);
        if (verification.isValid && verification.safeUrl) {
          window.open(verification.safeUrl, '_blank', 'noopener,noreferrer');
        } else {
          setVaultNoticeModal({
            title: isAr ? 'تم حظر رابط غير موثق' : 'Unverified Outbound Link Blocked',
            message: verification.errorAr || (isAr ? 'الرابط لا يطابق معايير الأمان السيادية.' : 'Link failed outbound security validation.'),
            sealHash: 'OUTBOUND-GUARD',
            type: 'archive',
          });
        }
      }
    },
    [publishers, setActiveOutboundPublisher, setVaultNoticeModal, isAr]
  );

  const handleCloseOutboundModal = useCallback(() => {
    setActiveOutboundPublisher(null);
  }, [setActiveOutboundPublisher]);

  // SOVEREIGN-PROTOCOL-110 (Clause 2): Mandatory memoization of Props arrays for PWA mobile performance
  const memoizedVaultCertificates = useMemo(
    () => supporterCertificates || [],
    [supporterCertificates]
  );
  const memoizedVaultRecords = useMemo(
    () => supporterVaultRecords || [],
    [supporterVaultRecords]
  );

  const handleCloseReportModal = useCallback(() => {
    setReportingPublisher(null);
  }, [setReportingPublisher]);

  const handleCloseInspectedChannel = useCallback(() => {
    setInspectedChannel(null);
  }, [setInspectedChannel]);

  const handleCloseInspectedCertificate = useCallback(() => {
    setInspectedCertificate(null);
  }, [setInspectedCertificate]);

  const handleCloseVaultNotice = useCallback(() => {
    setVaultNoticeModal(null);
  }, [setVaultNoticeModal]);

  const handleViewAdoptedFromNotice = useCallback(() => {
    setVaultNoticeModal(null);
    setAccountTab('overview');
  }, [setVaultNoticeModal, setAccountTab]);

  const handleJasmineWizardComplete = useCallback(
    (data: JasmineOnboardingData) => {
      setIsJasmineWizardOpen(false);
      const adoptedCount = data.step1?.adoptedChannels?.length || 0;
      const firstChannel = data.step1?.adoptedChannels?.[0];
      if (recordActionWithCooldown) {
        recordActionWithCooldown({
          id: `act-jas-${Date.now()}`,
          publisherId: firstChannel?.channelId || 'pub-1',
          publisherName:
            firstChannel?.channelName ||
            (isAr ? 'قناة ميدانية مكفولة' : 'Sponsored Field Channel'),
          platform: 'YouTube',
          timestamp: new Date().toISOString(),
        });
      }
      setVaultNoticeModal({
        title: isAr
          ? 'تم انضمام كفيل قطاع الياسمين بنجاح'
          : 'Jasmine Sponsor Onboarding Completed',
        message: isAr
          ? `تم اعتماد طلب الانضمام وتوثيق الرسالة التعريفية للشخصية (${data.celebrityName || 'كفيل محمي'}).\nتم تبني عدد (${adoptedCount}) قناة ميدانية بنجاح.`
          : `Sponsor onboarding request approved for (${data.celebrityName || 'Protected Sponsor'}).\nAdopted ${adoptedCount} field channels.`,
        sealHash: `JASMINE-${Date.now().toString(36).toUpperCase()}`,
        type: 'archive',
      });
    },
    [isAr, recordActionWithCooldown, setIsJasmineWizardOpen, setVaultNoticeModal]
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
    (updated: any) => {
      setSupporterProfile((prev) => ({ ...prev, ...updated }));
    },
    [setSupporterProfile]
  );

  if (isLoading) {
    return <SupporterSkeleton isAr={isAr} />;
  }

  /*
    =============================================================================
    [أمر حراسة المصادقة المطلق - STRICT AUTH GUARD PATTERN]
    (الأمر السيادي: NA-SOV-2026-0808-005)
    حظر وستر جميع بيانات الداعم والكفيل والمعاينات الحساسة تماماً عند عدم المصادقة،
    وإظهار نموذج وبوابة المصادقة والتسجيل فقط للزوار حتى إتمام تسجيل الدخول.
    =============================================================================
  */
  if (!isLoggedIn) {
    return (
      <div
        className="w-full max-w-6xl mx-auto px-0 sm:px-2 py-1 sm:py-2 space-y-4 animate-fade-in text-right pb-safe"
        dir={isAr ? 'rtl' : 'ltr'}
      >
        {/* DEDICATED AUTHENTICATION & REGISTRATION GATEWAY */}
        <SupporterRegistrationEntry
          isAr={isAr}
          lang={lang}
          isLoggedIn={false}
          supporterProfile={supporterProfile}
          onLoginSuccess={setSponsorMode}
          onLogout={setSupporterMode}
          onUpdateProfile={handleUpdateProfile}
          onOpenConceptGuide={handleOpenConceptGuide}
          onBackToHome={onBackToHome}
        />

        {/* Portal Entry Guide Modal - Single Source of Truth for Role Guidance */}
        <PortalEntryGuide
          isAr={isAr}
          isOpen={isConceptGuideOpen}
          onClose={handleCloseConceptGuide}
          onSelectSponsorMode={handleCloseConceptGuide}
          onSelectSupporterMode={() => {
            setSupporterMode();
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
    >
      {/* 1. SUPPORTER HEADER BAR WITH GHOST MODE TOGGLE & NAVIGATION RAIL */}
      <div className="space-y-2.5 sm:space-y-3">
        <SupporterHeader
          supporterProfile={supporterProfile}
          sponsoredPublishers={sponsoredPublishers}
          isGhostMode={isGhostMode}
          isLoggedIn={isLoggedIn}
          isAr={isAr}
          onToggleGhostMode={handleToggleGhostMode}
          onToggleLogin={handleToggleLogin}
          onLogout={setSupporterMode}
          onOpenConceptGuide={handleOpenConceptGuide}
        />

        {/* 2. SOVEREIGN ADOPTER SECTION RAIL (Full-Screen & Zero-Wasted-Pixel Navigation) */}
        <AdopterSectionRail
          activeStage={accountTab}
          onSelectStage={setAccountTab}
          isAr={isAr}
          sponsoredCount={sponsoredPublishers.length}
          availableChannelsCount={filterState.processedPublishers.length}
        />
      </div>

      {/* TAB 1: OVERVIEW & SPONSORED CHANNELS */}
      {accountTab === 'overview' && (
        <>
          <SupporterOverviewTab
            isAr={isAr}
            isLoggedIn={isLoggedIn}
            supporterProfile={supporterProfile}
            sponsoredPublishers={sponsoredPublishers}
            onOpenJasmineWizard={handleOpenJasmineWizard}
            onOpenJasmineGuidance={handleOpenJasmineGuidance}
            onOpenConceptGuide={handleOpenConceptGuide}
            onSetAccountTab={setAccountTab}
            onSendGuidanceClick={handleSendGuidance}
            onCancelSponsorshipClick={handleToggleSponsorship}
            getPlatformIcon={getPlatformIcon}
          />

          {/* Supporter Action Timeline */}
          <SupporterTimeline
            supporterActions={supporterActions}
            publishers={publishers}
            lang={lang}
            onRevisitChannel={handleRevisitChannel}
          />
        </>
      )}

      {/* TAB 2: DIRECT GUIDANCE & TRAFFIC BOOST LAUNCHPAD */}
      {accountTab === 'guidance' &&
        (isLoggedIn ? (
          <SupporterGuidanceTab
            isAr={isAr}
            sponsoredPublishers={sponsoredPublishers}
            initialTargetChannelId={guidanceTargetChannelId}
            onRecordAction={recordActionWithCooldown}
            onShowNotice={setVaultNoticeModal}
          />
        ) : (
          <div className="relative bg-slate-900 border border-amber-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-center space-y-2.5">
            <div className="absolute top-3 end-3">
              <HelpTooltip id="cqm-sup-locked-guidance-btn" helpKey="supLockedTab" lang={lang} accent="amber" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-amber-300">
              {isAr ? 'قمرة التوجيه الإنساني أحادي الاتجاه متوقفة' : 'One-Way Guidance Cockpit Locked'}
            </h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
              {isAr
                ? 'تتطلب كتابة وإرسال التوجيهات الإنسانية إلى القنوات وجود حساب كفيل نشط. يرجى استخدام بوابة فتح/دخول الحساب أعلاه للمتابعة.'
                : 'Dispatching guidance notes requires an active supporter account. Please sign in or register above.'}
            </p>
          </div>
        ))}

      {/* TAB 3: MY MEDIA & HUMANITARIAN STATEMENTS / ONBOARDING DATA SCHEMA */}
      {accountTab === 'my_media' &&
        (isLoggedIn ? (
          <SupporterMediaTab
            isAr={isAr}
            supporterProfile={supporterProfile}
            setSupporterProfile={setSupporterProfile}
            onSaveMediaProfile={saveSupporterMediaProfile}
            fieldErrors={mediaFieldErrors}
            formError={mediaFormError}
            onClearErrors={clearMediaValidationErrors}
            onRecordAction={recordActionWithCooldown}
            setVaultNoticeModal={setVaultNoticeModal}
          />
        ) : (
          <div className="relative bg-slate-900 border border-amber-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-center space-y-2.5">
            <div className="absolute top-3 end-3">
              <HelpTooltip id="cqm-sup-locked-media-btn" helpKey="supLockedTab" lang={lang} accent="amber" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-amber-300">
              {isAr ? 'إدارة البيانات والمستندات الإنسانية مقفلة' : 'Humanitarian Media Management Locked'}
            </h3>
            <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed">
              {isAr
                ? 'إدارة بيانات الكفيل وتحديث السجل الإنساني تتطلب المصادقة أولاً. يرجى فتح أو تسجيل الدخول إلى حسابك من النشرة أعلاه.'
                : 'Managing supporter profile data requires active authentication. Please sign in or register above.'}
            </p>
          </div>
        ))}

      {/* TAB 4: EXPLORE FIELD CHANNELS (Clean Extracted Component) */}
      {accountTab === 'explore' && (
        <SupporterExploreTab
          isAr={isAr}
          lang={lang}
          filterState={filterState}
          supporterProfile={supporterProfile}
          onToggleSponsorship={handleToggleSponsorship}
          onSelectOutboundPublisher={setActiveOutboundPublisher}
          onReportPublisher={setReportingPublisher}
        />
      )}

      {/* TAB 5: SOVEREIGN VAULT & CERTIFICATES LAYER (Protocol 19 / Record 109 & Protocol 110) */}
      {accountTab === 'vault' && (
        <div className="space-y-3.5 sm:space-y-4" id="sovereign-vault-injection-container">
          {isLoading ? (
            <div className="w-full bg-slate-900/60 border border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-5 animate-pulse space-y-3">
              <div className="h-9 bg-slate-800/80 rounded-xl w-1/3" />
              <div className="h-28 bg-slate-800/50 rounded-2xl w-full" />
              <div className="h-20 bg-slate-800/40 rounded-2xl w-full" />
            </div>
          ) : (
            <SovereignVault
              certificates={memoizedVaultCertificates}
              vaultRecords={memoizedVaultRecords}
              isGhostMode={isGhostMode}
              lang={lang}
              onPreviewCertificate={handlePreviewCertificate}
              onDownloadCertificate={handleDownloadCertificate}
              onExportVaultArchive={handleExportVaultArchive}
            />
          )}
        </div>
      )}

      {/* TAB 6: IMPACT & ADOPTION CALCULATOR STAGE */}
      {accountTab === 'calculator' && (
        <div className="space-y-3.5 sm:space-y-4 animate-fade-in" id="adopter-calculator-stage">
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-emerald-400" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-black text-white">
                  {isAr ? 'حاسبة الأثر والتبني الميداني المباشر' : 'Direct Impact & Field Adoption Calculator'}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr
                    ? 'احتساب مخرجات الدعم غير المالي، ساعات الإشهار، ونسب النمو الذاتي دون الحاجة للتمرير.'
                    : 'Calculate non-monetary impact metrics and growth autonomy instantly.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSelectExploreTab}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0 min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap self-stretch sm:self-auto"
            >
              <span>{isAr ? 'دليل القنوات' : 'Explore Channels'}</span>
              <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`} />
            </button>
          </div>

          <ImpactCalculator
            totalEngagementHours={totalEngagementHours}
            totalOutboundVisits={totalOutboundVisits}
            sponsoredChannelsCount={supporterProfile.sponsoredPublisherIds.length}
            integrityHealthPercent={overallPurityPercent}
            autonomyGrowthPercent={78}
            lang={lang}
            onExportReport={handleExportImpactReport}
          />
        </div>
      )}

      {/* TAB 7: INTEGRITY HEALTH RADAR STAGE */}
      {accountTab === 'radar' && (
        <div className="space-y-3.5 sm:space-y-4 animate-fade-in" id="adopter-radar-stage">
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-900 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <ShieldCheck className="w-4.5 h-4.5 text-cyan-400" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-black text-white">
                  {isAr ? 'رادار النقاء وفحص القنوات المتبناة' : 'Integrity Health Radar & Channel Audit'}
                </h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {isAr
                    ? 'مراقبة فورية لنقاء الزيارات، شارات التوثيق الميداني، والتزام القنوات بمعايير الحياد.'
                    : 'Real-time monitoring of traffic purity, verification badges, and neutrality standards.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSelectExploreTab}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0 min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap self-stretch sm:self-auto"
            >
              <span>{isAr ? 'القنوات الميدانية' : 'Field Channels'}</span>
              <ArrowLeft className={`w-3.5 h-3.5 ${isAr ? '' : 'rotate-180'}`} />
            </button>
          </div>

          <IntegrityHealthRadar
            channels={radarChannelItems}
            overallPurityPercent={overallPurityPercent}
            lang={lang}
            onInspectChannel={handleInspectChannel}
          />
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODALS LAYER (Decoupled and cleanly managed)                         */}
      {/* ==================================================================== */}

      {/* Outbound Notice Modal */}
      <OutboundNoticeModal
        publisher={activeOutboundPublisher}
        onClose={handleCloseOutboundModal}
        onConfirm={handleConfirmOutbound}
        isAr={isAr}
        title={t.outboundNoticeTitle}
        desc={t.outboundNoticeDesc}
        confirmText={t.confirmOutbound}
        cancelText={t.cancel}
      />

      {/* Red X Report Modal */}
      <ReportModal
        isOpen={!!reportingPublisher}
        onClose={handleCloseReportModal}
        publisher={reportingPublisher}
        lang={lang}
        onSubmitReport={handleReportSubmit}
      />

      {/* Integrity Audit Inspection Modal */}
      <IntegrityAuditModal
        channel={inspectedChannel}
        onClose={handleCloseInspectedChannel}
        isAr={isAr}
      />

      {/* Sovereign Certificate Digital Preview Modal */}
      <CertificatePreviewModal
        certificate={inspectedCertificate}
        onClose={handleCloseInspectedCertificate}
        onDownload={handleDownloadCertificate}
        isAr={isAr}
      />

      {/* Sovereign Vault Notice / Export Result Modal */}
      <VaultNoticeModal
        notice={vaultNoticeModal}
        onClose={handleCloseVaultNotice}
        onViewAdopted={handleViewAdoptedFromNotice}
        isAr={isAr}
      />

      {/* Portal Entry Guide Modal */}
      <PortalEntryGuide
        isAr={isAr}
        isOpen={isConceptGuideOpen}
        onClose={handleCloseConceptGuide}
        onSelectSponsorMode={() => {
          setSponsorMode();
          handleCloseConceptGuide();
        }}
        onSelectSupporterMode={() => {
          setSupporterMode();
          handleCloseConceptGuide();
        }}
        currentMode={isLoggedIn ? 'SPONSOR' : 'GUEST_SUPPORTER'}
      />

      {/* JASMINE ONBOARDING WIZARD MODAL - LAZY LOADED */}
      {isJasmineWizardOpen && (
        <React.Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
              <div className="text-amber-400 font-bold text-sm flex items-center gap-3 bg-slate-900 border border-amber-500/40 px-6 py-4 rounded-2xl shadow-2xl">
                <Sparkles className="w-5 h-5 animate-spin text-amber-400" />
                <span>{isAr ? 'جاري تحميل معالج كفيل الياسمين...' : 'Loading Jasmine Sponsor Wizard...'}</span>
              </div>
            </div>
          }
        >
          <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 overflow-y-auto animate-fade-in">
            <div className="bg-slate-950 border border-amber-500/40 sm:rounded-3xl w-full max-w-4xl min-h-screen sm:min-h-0 p-3 sm:p-6 shadow-2xl relative my-auto">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={handleCloseJasmineWizard}
                  className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-amber-300 bg-slate-900 hover:bg-slate-800 rounded-xl border border-amber-500/30 transition cursor-pointer min-h-[40px] shadow-sm active:scale-95 touch-manipulation"
                >
                  {isAr ? <ArrowRight className="w-4 h-4 text-amber-400" /> : <ArrowLeft className="w-4 h-4 text-amber-400" />}
                  <span>{isAr ? 'رجوع' : 'Back'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCloseJasmineWizard}
                  className="p-2 text-slate-400 hover:text-white bg-slate-900 rounded-full border border-slate-800 hover:bg-slate-800 transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                  title={isAr ? 'إغلاق' : 'Close'}
                >
                  <XIcon className="w-5 h-5 text-amber-400" />
                </button>
              </div>

              <JasmineOnboardingWizard
                lang={lang === 'en' ? 'en' : 'ar'}
                isAccountVerified={isLoggedIn}
                onClose={handleCloseJasmineWizard}
                onOpenGuidance={() => {
                  setIsJasmineWizardOpen(false);
                  setIsJasmineGuidanceOpen(true);
                }}
                onComplete={handleJasmineWizardComplete}
              />
            </div>
          </div>
        </React.Suspense>
      )}

      {/* JASMINE ONE-WAY GUIDANCE MODAL */}
      {isJasmineGuidanceOpen && (
        <JasmineOneWayGuidanceModal
          lang={lang === 'en' ? 'en' : 'ar'}
          celebrityName={supporterProfile.name}
          celebrityId="jas-supporter-01"
          guidanceNotes={jasmineGuidanceNotes}
          onClose={handleCloseJasmineGuidance}
          onAddGuidanceNote={handleAddGuidanceNote}
        />
      )}
    </div>
  );
});

SupporterPortalView.displayName = 'SupporterPortalView';
