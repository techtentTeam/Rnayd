import React from 'react';
import { Publisher } from './types';
import { useAppState } from './hooks/useAppState';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeScreenView } from './components/HomeScreenView';
import { CorePlatformView } from './components/CorePlatformView';
import { JasmineSectorView } from './components/JasmineSectorView';
import { DalalSectorView } from './components/DalalSectorView';
import { RaedaSectorView } from './components/RaedaSectorView';
import { PublisherPortalView } from './components/PublisherPortalView';
import { SupporterPortalView } from './components/SupporterPortalView';
import { SovereignCelebrityCovenant } from './components/SovereignCelebrityCovenant';
import { AdminPortalView } from './components/AdminPortalView';
import { ContentSupporterRegistrationView } from './components/ContentSupporterRegistrationView';
import { ContentSupporterPortalView } from './components/ContentSupporterPortalView';
import { AnalyticsView } from './components/AnalyticsView';
import { HybridImpactView } from './components/HybridImpactView';
import { ErrorDictionaryExplorer } from './components/ErrorDictionaryExplorer';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { FloatingAIButton } from './components/FloatingAIButton';
import { PwaInstallBanner } from './components/PwaInstallBanner';
import { FairEngineConfigModal } from './components/FairEngineConfigModal';
import { FocusedModeView } from './components/FocusedModeView';
import { BlogArticleModal } from './components/BlogArticleModal';
import { SectorErrorBoundary } from './components/common/SectorErrorBoundary';
import { AppSettingsModal } from './components/AppSettingsModal';
import { ContextualMobileNav } from './components/layout/ContextualMobileNav';
import { usePwaInstall } from './hooks/usePwaInstall';

/**
 * Noor Al-Amani Platform - Main Application Component
 * [Protocol 16: The Diamond Sterilization Code]
 * - Article 1: Structural Hygiene - No inline closures, explicit interfaces, dead-end amputation.
 * - Article 2: Data Hygiene - Single Source of Truth (SSOT).
 * - Article 3: Performance Hygiene - Strict memoization with useCallback/useMemo (Protocol 88).
 */
export default function App() {
  const {
    lang,
    setLang,
    role,
    setRole,
    isReadingMode,
    setIsReadingMode,
    isGhostMode,
    currentTab,
    handleTabChange,
    publishers,
    setPublishers,
    celebrities,
    setCelebrities,
    dalalChannels,
    raedaArchive,
    verificationQueue,
    setVerificationQueue,
    reports,
    setReports,
    auditLogs,
    setAuditLogs,
    supporterActions,
    fairEngineWeights,
    setFairEngineWeights,
    supportedChannelIds,
    handleToggleSupport,
    isSettingsOpen,
    setIsSettingsOpen,
    isAiDrawerOpen,
    setIsAiDrawerOpen,
    isPwaPromptOpen,
    setIsPwaPromptOpen,
    isFairEngineModalOpen,
    setIsFairEngineModalOpen,
    isFocusModeOpen,
    setIsFocusModeOpen,
    focusModePublishers,
    setFocusModePublishers,
    isBlogModalOpen,
    setIsBlogModalOpen,
    handleConfirmPwaInstall,
    handleRecordAction,
    handleAddReport,
    totalVisitsCount,
    spotlightPublisher,
  } = useAppState();

  const {
    canNativeInstall,
    isStandalone: isAppStandalone,
    triggerNativeInstall,
    confirmInstalledLocally,
  } = usePwaInstall();

  // Sterilized Handlers (Protocol 16 & Protocol 88 - Resource Shield)
  const handleOpenPublisherLink = React.useCallback(
    (targetPublisher: Publisher) => {
      const updatedPublisher = {
        ...targetPublisher,
        totalVisitsFromPlatform: (targetPublisher.totalVisitsFromPlatform || 0) + 1,
      };
      setPublishers((prev) =>
        prev.map((p) => (p.id === targetPublisher.id ? updatedPublisher : p))
      );
      handleRecordAction({
        id: `act-${Date.now()}`,
        publisherId: targetPublisher.id,
        publisherName: targetPublisher.name,
        platform: targetPublisher.platform,
        timestamp: new Date().toISOString(),
      });

      const url = targetPublisher.externalUrl?.trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [setPublishers, handleRecordAction]
  );

  const handleOpenSettings = React.useCallback(() => {
    setIsSettingsOpen(true);
  }, [setIsSettingsOpen]);

  const handleCloseSettings = React.useCallback(() => {
    setIsSettingsOpen(false);
  }, [setIsSettingsOpen]);

  const handleOpenAiAssistant = React.useCallback(() => {
    setIsAiDrawerOpen(true);
  }, [setIsAiDrawerOpen]);

  const handleCloseAiAssistant = React.useCallback(() => {
    setIsAiDrawerOpen(false);
  }, [setIsAiDrawerOpen]);

  const handleOpenFocusMode = React.useCallback(
    (filteredList?: Publisher[] | null) => {
      setFocusModePublishers(filteredList || null);
      setIsFocusModeOpen(true);
    },
    [setFocusModePublishers, setIsFocusModeOpen]
  );

  const handleCloseFocusMode = React.useCallback(() => {
    setIsFocusModeOpen(false);
    setFocusModePublishers(null);
  }, [setIsFocusModeOpen, setFocusModePublishers]);

  const handleResetFocusMode = React.useCallback(() => {
    setFocusModePublishers(null);
  }, [setFocusModePublishers]);

  const handleOpenBlogModal = React.useCallback(() => {
    setIsBlogModalOpen(true);
  }, [setIsBlogModalOpen]);

  const handleCloseBlogModal = React.useCallback(() => {
    setIsBlogModalOpen(false);
  }, [setIsBlogModalOpen]);

  const handleOpenPwaModal = React.useCallback(() => {
    setIsPwaPromptOpen(true);
  }, [setIsPwaPromptOpen]);

  const handleClosePwaModal = React.useCallback(() => {
    setIsPwaPromptOpen(false);
  }, [setIsPwaPromptOpen]);

  const handleInstallPwa = React.useCallback(() => {
    confirmInstalledLocally();
    handleConfirmPwaInstall();
  }, [confirmInstalledLocally, handleConfirmPwaInstall]);

  const handleNativeInstallPwa = React.useCallback(async () => {
    const success = await triggerNativeInstall();
    if (success) {
      handleConfirmPwaInstall();
    }
  }, [triggerNativeInstall, handleConfirmPwaInstall]);

  const handleCloseFairEngineModal = React.useCallback(() => {
    setIsFairEngineModalOpen(false);
  }, [setIsFairEngineModalOpen]);

  const handleAcceptCelebrityCovenant = React.useCallback(() => {
    setRole('CELEBRITY');
    handleTabChange('supporter');
  }, [setRole, handleTabChange]);

  const handleNavigateToSupporter = React.useCallback(() => {
    handleTabChange('supporter');
  }, [handleTabChange]);

  const handleNavigateToHome = React.useCallback(() => {
    handleTabChange('home');
  }, [handleTabChange]);

  const handleContentSupporterSuccess = React.useCallback(() => {
    setRole('CONTENT_SUPPORTER');
    handleTabChange('contentSupporter');
  }, [setRole, handleTabChange]);

  const handleOpenErrorAssistant = React.useCallback(() => {
    setIsAiDrawerOpen(true);
  }, [setIsAiDrawerOpen]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Platform Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        lang={lang}
        setLang={setLang}
        role={role}
        setRole={setRole}
        isReadingMode={isReadingMode}
        onToggleReadingMode={setIsReadingMode}
        onOpenSettings={handleOpenSettings}
        onOpenAiAssistant={handleOpenAiAssistant}
        onOpenFocusMode={handleOpenFocusMode}
        supportedChannelsCount={supportedChannelIds.length}
      />

      {/* Main App Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-1 sm:px-4 py-2 md:py-8 pb-28 md:pb-8">
        {currentTab === 'home' && (
          <SectorErrorBoundary moduleName="HomeScreenView" fallbackTitleAr="تعثر مؤقت في عرض الشاشة الرئيسية">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <HomeScreenView
                lang={lang}
                onNavigateTab={handleTabChange}
                totalPublishersCount={publishers.length}
                totalVisitsCount={totalVisitsCount}
                dalalCount={dalalChannels.length}
                raedaCount={raedaArchive.length}
                spotlightPublisher={spotlightPublisher}
                publishers={publishers}
                onOpenBlogModal={handleOpenBlogModal}
                onOpenPublisherLink={handleOpenPublisherLink}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'core' && (
          <SectorErrorBoundary moduleName="CorePlatformView" fallbackTitleAr="تعثر مؤقت في مفاعل التكافؤ النمو">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <CorePlatformView
                publishers={publishers}
                setPublishers={setPublishers}
                weights={fairEngineWeights}
                lang={lang}
                onRecordAction={handleRecordAction}
                supportedChannelIds={supportedChannelIds}
                onToggleSupport={handleToggleSupport}
                onOpenFocusMode={handleOpenFocusMode}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'jasmine' && (
          <SectorErrorBoundary moduleName="JasmineSectorView" fallbackTitleAr="تعثر مؤقت في قطاع الياسمين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <JasmineSectorView
                celebrities={celebrities}
                setCelebrities={setCelebrities}
                lang={lang}
                isGhostMode={isGhostMode}
                onNavigateToSupporterPortal={handleNavigateToSupporter}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'dalal' && (
          <SectorErrorBoundary moduleName="DalalSectorView" fallbackTitleAr="تعثر مؤقت في قطاع دلال">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <DalalSectorView channels={dalalChannels} lang={lang} setCurrentTab={handleTabChange} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'raeda' && (
          <SectorErrorBoundary moduleName="RaedaSectorView" fallbackTitleAr="تعثر مؤقت في قطاع رائدة">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <RaedaSectorView archiveList={raedaArchive} lang={lang} setCurrentTab={handleTabChange} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'publisher' && (
          <SectorErrorBoundary moduleName="PublisherPortalView" fallbackTitleAr="تعثر مؤقت في بوابة الناشرين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <PublisherPortalView
                publishers={publishers}
                setPublishers={setPublishers}
                setVerificationQueue={setVerificationQueue}
                lang={lang}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'supporter' && (
          <SectorErrorBoundary moduleName="SupporterPortalView" fallbackTitleAr="تعثر مؤقت في جناح الكفالة والداعمين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <SupporterPortalView
                supporterActions={supporterActions}
                publishers={publishers}
                setPublishers={setPublishers}
                weights={fairEngineWeights}
                lang={lang}
                onRecordAction={handleRecordAction}
                onAddReport={handleAddReport}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'celebrityCovenant' && (
          <SectorErrorBoundary moduleName="SovereignCelebrityCovenant" fallbackTitleAr="تعثر مؤقت في ميثاق قطاع المتبني والكفيل">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري تحميل ميثاق الكفيل والمتبني السيادي...</div>}>
              <SovereignCelebrityCovenant
                lang={lang}
                onAcceptCovenant={handleAcceptCelebrityCovenant}
                onBackToSupporterPortal={handleNavigateToSupporter}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'impact' && (
          <SectorErrorBoundary moduleName="HybridImpactView" fallbackTitleAr="تعثر مؤقت في شاشة الأثر">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <HybridImpactView publishers={publishers} supporterActions={supporterActions} lang={lang} setCurrentTab={handleTabChange} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'analytics' && (
          <SectorErrorBoundary moduleName="AnalyticsView" fallbackTitleAr="تعثر مؤقت في شاشة التحليلات">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <AnalyticsView publishers={publishers} lang={lang} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'errors' && (
          <SectorErrorBoundary moduleName="ErrorDictionaryExplorer" fallbackTitleAr="تعثر مؤقت في معجم الأخطاء">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ErrorDictionaryExplorer lang={lang} onOpenAssistant={handleOpenErrorAssistant} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'contentSupporterRegister' && (
          <SectorErrorBoundary moduleName="ContentSupporterRegistrationView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterRegistrationView
                lang={lang}
                onRegisterSuccess={handleContentSupporterSuccess}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'contentSupporter' && (
          <SectorErrorBoundary moduleName="ContentSupporterPortalView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterPortalView
                lang={lang}
                publishers={publishers}
                supportedChannelIds={supportedChannelIds}
                onToggleSupport={handleToggleSupport}
                onOpenPublisherLink={handleOpenPublisherLink}
                supporterActions={supporterActions}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'admin' && (
          <SectorErrorBoundary moduleName="AdminPortalView" fallbackTitleAr="تعثر مؤقت في غرفة العمليات والتحكم">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-400 font-medium animate-pulse border border-slate-800/50 rounded-2xl bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <AdminPortalView
                weights={fairEngineWeights}
                setWeights={setFairEngineWeights}
                verificationQueue={verificationQueue}
                setVerificationQueue={setVerificationQueue}
                reports={reports}
                setReports={setReports}
                auditLogs={auditLogs}
                setAuditLogs={setAuditLogs}
                publishers={publishers}
                setPublishers={setPublishers}
                lang={lang}
                isReadingMode={isReadingMode}
                onToggleReadingMode={setIsReadingMode}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}
      </main>

      {/* Platform Footer */}
      <Footer lang={lang} onNavigate={handleTabChange} />

      {/* Drawers & Modals */}
      <FloatingAIButton
        onClick={handleOpenAiAssistant}
        lang={lang}
      />

      <AIAssistantDrawer
        isOpen={isAiDrawerOpen}
        onClose={handleCloseAiAssistant}
        lang={lang}
      />

      <PwaInstallBanner
        isOpen={isPwaPromptOpen}
        onClose={handleClosePwaModal}
        onInstall={handleInstallPwa}
        canNativeInstall={canNativeInstall}
        onNativeInstall={handleNativeInstallPwa}
        isStandalone={isAppStandalone}
        lang={lang}
      />

      <FairEngineConfigModal
        isOpen={isFairEngineModalOpen}
        onClose={handleCloseFairEngineModal}
        weights={fairEngineWeights}
        setWeights={setFairEngineWeights}
        lang={lang}
      />

      {isFocusModeOpen && (
        <FocusedModeView
          publishers={focusModePublishers || publishers}
          weights={fairEngineWeights}
          lang={lang}
          onRecordAction={handleRecordAction}
          isFilteredSubset={Boolean(focusModePublishers)}
          onResetToAll={handleResetFocusMode}
          onClose={handleCloseFocusMode}
        />
      )}

      <BlogArticleModal
        isOpen={isBlogModalOpen}
        onClose={handleCloseBlogModal}
        lang={lang}
        isReadingMode={isReadingMode}
        onToggleReadingMode={setIsReadingMode}
      />

      <AppSettingsModal
        isOpen={isSettingsOpen}
        onClose={handleCloseSettings}
        isReadingMode={isReadingMode}
        onToggleReadingMode={setIsReadingMode}
        lang={lang}
        setLang={setLang}
        role={role}
        setRole={setRole}
        onNavigateTab={handleTabChange}
        onOpenPwaModal={handleOpenPwaModal}
        isPwaInstalled={isAppStandalone}
      />

      {/* Contextual Mobile Bottom Navigation Bar [NA-SOVEREIGN-ORDER-057] */}
      <ContextualMobileNav
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        lang={lang}
      />
    </div>
  );
}
