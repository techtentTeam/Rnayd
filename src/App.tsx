import React from 'react';
import { Publisher } from './types';
import { useAppState } from './hooks/useAppState';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeScreenView } from './components/HomeScreenView';
import { SectorErrorBoundary } from './components/common/SectorErrorBoundary';
import { ContextualMobileNav } from './components/layout/ContextualMobileNav';
import { usePwaInstall } from './hooks/usePwaInstall';
import { sanitizeAndVerifyOutboundUrl } from './lib/outboundSecurity';
import {
  BLOG_CANONICAL_SLUG,
  BlogSlug,
  getBlogCatalogEntry,
  sanitizeBlogSection,
  sanitizeBlogSlug,
} from './lib/blogAddressUtils';
import { canAccessTab } from './lib/roleGuard';
import { mergeSupporterProfileOnDisk } from './lib/supporterStorageSync';
import type { CelebrityCovenantData } from './hooks/useCelebrityCovenant';
import { apiAdapter } from './services/apiAdapter';
import { sectorInterconnector } from './services/sectorInterconnector';
import { initialRescuedStories } from './data/initialData';
import { LanguageProvider } from './lib/i18n';

const CorePlatformView = React.lazy(() =>
  import('./components/CorePlatformView').then((m) => ({ default: m.CorePlatformView }))
);
const JasmineSectorView = React.lazy(() =>
  import('./components/JasmineSectorView').then((m) => ({ default: m.JasmineSectorView }))
);
const DalalSectorView = React.lazy(() =>
  import('./components/DalalSectorView').then((m) => ({ default: m.DalalSectorView }))
);
const RaedaSectorView = React.lazy(() =>
  import('./components/RaedaSectorView').then((m) => ({ default: m.RaedaSectorView }))
);
const PublisherPortalView = React.lazy(() =>
  import('./components/PublisherPortalView').then((m) => ({ default: m.PublisherPortalView }))
);
const SupporterPortalView = React.lazy(() =>
  import('./components/SupporterPortalView').then((m) => ({ default: m.SupporterPortalView }))
);
const SovereignCelebrityCovenant = React.lazy(() =>
  import('./components/SovereignCelebrityCovenant').then((m) => ({ default: m.SovereignCelebrityCovenant }))
);
const AdminPortalView = React.lazy(() =>
  import('./components/AdminPortalView').then((m) => ({ default: m.AdminPortalView }))
);
const ContentSupporterRegistrationView = React.lazy(() =>
  import('./components/ContentSupporterRegistrationView').then((m) => ({ default: m.ContentSupporterRegistrationView }))
);
const ContentSupporterPortalView = React.lazy(() =>
  import('./components/ContentSupporterPortalView').then((m) => ({ default: m.ContentSupporterPortalView }))
);
const AnalyticsView = React.lazy(() =>
  import('./components/AnalyticsView').then((m) => ({ default: m.AnalyticsView }))
);
const HybridImpactView = React.lazy(() =>
  import('./components/HybridImpactView').then((m) => ({ default: m.HybridImpactView }))
);
const ErrorDictionaryExplorer = React.lazy(() =>
  import('./components/ErrorDictionaryExplorer').then((m) => ({ default: m.ErrorDictionaryExplorer }))
);
const AIAssistantDrawer = React.lazy(() =>
  import('./components/AIAssistantDrawer').then((m) => ({ default: m.AIAssistantDrawer }))
);
const PwaInstallBanner = React.lazy(() =>
  import('./components/PwaInstallBanner').then((m) => ({ default: m.PwaInstallBanner }))
);
const FairEngineConfigModal = React.lazy(() =>
  import('./components/FairEngineConfigModal').then((m) => ({ default: m.FairEngineConfigModal }))
);
const FocusedModeView = React.lazy(() =>
  import('./components/FocusedModeView').then((m) => ({ default: m.FocusedModeView }))
);
const BlogArticleModal = React.lazy(() =>
  import('./components/BlogArticleModal').then((m) => ({ default: m.BlogArticleModal }))
);
const AppSettingsModal = React.lazy(() =>
  import('./components/AppSettingsModal').then((m) => ({ default: m.AppSettingsModal }))
);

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
    isDarkMode,
    setIsDarkMode,
    isGhostMode,
    setIsGhostMode,
    currentTab,
    handleTabChange,
    publishers,
    setPublishers,
    celebrities,
    setCelebrities,
    dalalChannels,
    raedaArchive,
    setRaedaArchive,
    verificationQueue,
    setVerificationQueue,
    reports,
    setReports,
    auditLogs,
    setAuditLogs,
    supporterActions,
    fairEngineWeights,
    setFairEngineWeights,
    isContentSupporterOpened,
    canUnlockPwa,
    supportedChannelIds,
    addSupportedChannel,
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
    blogSlug,
    setBlogSlug,
    blogInitialSection,
    setBlogInitialSection,
    handleRecordAction,
    handleAddReport,
    totalVisitsCount,
    spotlightPublisher,
    navigationContext,
    clearNavigationContext,
  } = useAppState();

  const {
    canNativeInstall,
    isStandalone: isAppStandalone,
    isConfirmedInstalled,
    triggerNativeInstall,
  } = usePwaInstall();

  React.useEffect(() => {
    if (isAppStandalone || isConfirmedInstalled || !canUnlockPwa) {
      setIsPwaPromptOpen(false);
    }
  }, [isAppStandalone, isConfirmedInstalled, canUnlockPwa, setIsPwaPromptOpen]);

  React.useEffect(() => {
    if (!canUnlockPwa || !canNativeInstall || currentTab !== 'home' || isAppStandalone || isConfirmedInstalled) {
      return;
    }
    try {
      if (sessionStorage.getItem('noor_pwa_dismissed') !== 'true') {
        setIsPwaPromptOpen(true);
      }
    } catch {
      setIsPwaPromptOpen(true);
    }
  }, [canUnlockPwa, canNativeInstall, currentTab, isAppStandalone, isConfirmedInstalled, setIsPwaPromptOpen]);

  // Local click cooldown memory (Map<publisherId, lastClickTimestamp>) to shield against click spamming (Protocol 88)
  const lastClickMapRef = React.useRef<Map<string, number>>(new Map());

  // Sterilized Handlers (Protocol 16 & Protocol 88 - Resource Shield)
  const handleOpenPublisherLink = React.useCallback(
    async (targetPublisher: Publisher) => {
      // 1. SOVP-SEC-OUTBOUND-URL-INTEGRITY-002: Click-time Forensic Verification & Sanitization
      const validation = sanitizeAndVerifyOutboundUrl(targetPublisher.externalUrl, targetPublisher.platform);
      if (!validation.isValid || !validation.safeUrl) {
        console.error('[SECURITY BLOCK] Outbound navigation aborted: Tampered or malicious URL detected', validation.violationType);
        return;
      }

      // Always open link safely for the supporter (Zero-Friction Sovereign Mediator)
      window.open(validation.safeUrl, '_blank', 'noopener,noreferrer');

      // 2. Client-Side Click Spam Gate (5-second local cooldown per specification)
      const now = Date.now();
      const lastClick = lastClickMapRef.current.get(targetPublisher.id) || 0;
      if (now - lastClick < 5000) {
        console.warn(`[ANTI-SPAM SHIELD] Suppressing rapid consecutive click on "${targetPublisher.name}"`);
        return;
      }
      lastClickMapRef.current.set(targetPublisher.id, now);

      // 3. Server-Authoritative Anti-Fraud Registration
      try {
        const visitResult = await apiAdapter.recordOutboundVisit({
          publisherId: targetPublisher.id,
          platform: targetPublisher.platform,
          targetUrl: validation.safeUrl,
        });

        // Increment local counter and create audit log ONLY if server verifies (fail-closed)
        if (visitResult.success && visitResult.incrementCount !== false) {
          const updatedPublisher = {
            ...targetPublisher,
            totalVisitsFromPlatform:
              typeof visitResult.totalVisitsFromPlatform === 'number'
                ? visitResult.totalVisitsFromPlatform
                : (targetPublisher.totalVisitsFromPlatform || 0) + 1,
            lastImpressionTime: new Date().toISOString(),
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
          sectorInterconnector.notifyPublisherVisited(updatedPublisher, targetPublisher.platform);
        } else {
          console.info(`[ANTI-FRAUD] Visit not counted (${visitResult.status || 'THROTTLED'}) for "${targetPublisher.name}"`);
        }
      } catch (err) {
        console.error('[ANTI-FRAUD] Failed to dispatch visit verification', err);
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

  // State for AI Assistant initial prompt across sectors
  const [aiDrawerInitialPrompt, setAiDrawerInitialPrompt] = React.useState<string>('');

  const handleOpenAiAssistant = React.useCallback((promptText?: string) => {
    if (typeof promptText === 'string') {
      setAiDrawerInitialPrompt(promptText);
    } else {
      setAiDrawerInitialPrompt('');
    }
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

  const handleOpenBlogModal = React.useCallback((sectionId?: string, slug?: BlogSlug) => {
    const safeSlug = sanitizeBlogSlug(slug);
    setBlogSlug(safeSlug);
    setBlogInitialSection(sanitizeBlogSection(sectionId, safeSlug));
    setIsBlogModalOpen(true);
  }, [setBlogSlug, setBlogInitialSection, setIsBlogModalOpen]);

  const handleSelectBlogArticle = React.useCallback((slug: BlogSlug) => {
    const safeSlug = sanitizeBlogSlug(slug);
    const entry = getBlogCatalogEntry(safeSlug);
    setBlogSlug(safeSlug);
    setBlogInitialSection(entry.defaultSectionId);
  }, [setBlogSlug, setBlogInitialSection]);

  const handleCloseBlogModal = React.useCallback(() => {
    setIsBlogModalOpen(false);
    setBlogSlug(BLOG_CANONICAL_SLUG);
    setBlogInitialSection('sec-title');
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('blog') || url.searchParams.has('section')) {
          url.searchParams.delete('blog');
          url.searchParams.delete('section');
          window.history.replaceState(window.history.state, '', url.toString());
        }
      } catch {
        // Ignore URL cleanup errors
      }
    }
  }, [setBlogSlug, setBlogInitialSection, setIsBlogModalOpen]);

  const handleOpenPwaModal = React.useCallback(() => {
    if (!canUnlockPwa) return;
    setIsPwaPromptOpen(true);
  }, [canUnlockPwa, setIsPwaPromptOpen]);

  const handleClosePwaModal = React.useCallback(() => {
    setIsPwaPromptOpen(false);
    try {
      sessionStorage.setItem('noor_pwa_dismissed', 'true');
    } catch {
      // Ignore storage error
    }
  }, [setIsPwaPromptOpen]);

  const handleNativeInstallPwa = React.useCallback(async () => {
    const success = await triggerNativeInstall();
    if (success) {
      setIsPwaPromptOpen(false);
    }
  }, [triggerNativeInstall, setIsPwaPromptOpen]);

  const handleCloseFairEngineModal = React.useCallback(() => {
    setIsFairEngineModalOpen(false);
  }, [setIsFairEngineModalOpen]);

  const handleAcceptCelebrityCovenant = React.useCallback(
    (covenantPayload?: CelebrityCovenantData) => {
      setRole('CELEBRITY');
      const phantomMode = covenantPayload?.sponsorType === 'PHANTOM_SOVEREIGN';
      setIsGhostMode(phantomMode);

      if (covenantPayload) {
        const displayName = phantomMode
          ? (covenantPayload.pseudonym || (lang === 'ar' ? 'كفيل سيادي مجهول' : 'Anonymous Sovereign Sponsor'))
          : covenantPayload.sponsorName;

        mergeSupporterProfileOnDisk({
          name: displayName,
          titleRole:
            covenantPayload.organization ||
            (lang === 'ar' ? 'سفير مؤثر — ميثاق المشاهير' : 'Celebrity Ambassador'),
          role: 'CELEBRITY',
          isGuest: false,
          covenantAccepted: true,
          covenantHash: covenantPayload.signatureHash,
          sponsorType: covenantPayload.sponsorType,
        });

        try {
          sessionStorage.setItem('noor_supporter_logged_in', 'true');
        } catch (err) {
          console.error('Error persisting supporter session from covenant:', err);
        }

        setCelebrities((prev) => {
          const alreadyExists = prev.some(
            (c) => c.id === covenantPayload.signatureHash || c.celebrityName === displayName
          );
          if (alreadyExists) return prev;
          const newEntry = {
            id: `jas-cov-${Date.now()}`,
            celebrityName: displayName,
            titleRole: phantomMode
              ? (lang === 'ar' ? 'كفيل سيادي (وضع الشبح)' : 'Sovereign Sponsor (Ghost Mode)')
              : (covenantPayload.organization || (lang === 'ar' ? 'سفير ميثاق الياسمين' : 'Jasmine Covenant Ambassador')),
            avatar: '',
            videoThumbnail: '',
            videoUrl: '',
            humanitarianStatement:
              lang === 'ar'
                ? `توقيع ميثاق الكفالة المعنوية الخالصة (${covenantPayload.specialties.slice(0, 2).join(' • ') || 'الدعم الإنساني'}) عبر منصة نور الأماني.`
                : `Signed the moral non-commercial sponsorship covenant (${covenantPayload.specialties.slice(0, 2).join(' • ') || 'Humanitarian Support'}).`,
            verifiedBadge: true,
            sharedReferenceBioLink: `https://noor-al-amani.org/ref/${covenantPayload.signatureHash}`,
            endorsedCampaign: covenantPayload.specialties[0] || (lang === 'ar' ? 'مبادرة الدعم الإنساني' : 'Humanitarian Support'),
            date: covenantPayload.timestamp.slice(0, 10),
            country: 'دولية',
            countryCode: 'دولية',
            category: 'إنساني وإغاثي',
            categoryKey: 'إنساني وإغاثي',
            supporterTypeKey: phantomMode ? 'كفيل مؤسسي' : 'سفير إنساني',
            isAnonymous: phantomMode,
          };
          return [newEntry, ...prev];
        });
      }

      handleTabChange('supporter', {
        fromCovenant: true,
        targetSubTab: 'overview',
        covenantHash: covenantPayload?.signatureHash,
        sponsorType: covenantPayload?.sponsorType,
        isGhostMode: phantomMode,
      });
    },
    [setRole, setIsGhostMode, setCelebrities, handleTabChange, lang]
  );

  const handleNavigateToSupporter = React.useCallback(() => {
    handleTabChange('supporter');
  }, [handleTabChange]);

  const handleNavigateToHome = React.useCallback(() => {
    handleTabChange('home');
  }, [handleTabChange]);

  const handleNavigateToCore = React.useCallback(() => {
    handleTabChange('core');
  }, [handleTabChange]);

  const handleContentSupporterSuccess = React.useCallback(
    (pendingPublisherId?: string) => {
      if (pendingPublisherId) {
        addSupportedChannel(pendingPublisherId);
      }
      setRole('CONTENT_SUPPORTER');
      handleTabChange('contentSupporter');
    },
    [addSupportedChannel, setRole, handleTabChange]
  );

  const handleContentSupporterLogout = React.useCallback(() => {
    if (role === 'CONTENT_SUPPORTER') {
      setRole('SUPPORTER');
    }
    setIsGhostMode(false);
    handleTabChange('contentSupporterRegister');
  }, [role, setRole, setIsGhostMode, handleTabChange]);

  const handleOpenErrorAssistant = React.useCallback((code?: string) => {
    if (code) {
      setAiDrawerInitialPrompt(lang === 'ar' ? `استشارة بخصوص رمز الخطأ السيادي: ${code}` : `Inquiry about sovereign error code: ${code}`);
    } else {
      setAiDrawerInitialPrompt('');
    }
    setIsAiDrawerOpen(true);
  }, [setIsAiDrawerOpen, lang]);

  const handleToggleDarkMode = React.useCallback((next?: boolean) => {
    setIsDarkMode((prev) => (typeof next === 'boolean' ? next : !prev));
  }, [setIsDarkMode]);

  return (
    <LanguageProvider lang={lang}>
      <div className="min-h-[100dvh] w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-emerald-200/70 dark:selection:bg-emerald-500/30 selection:text-emerald-950 dark:selection:text-emerald-200 overflow-x-clip relative">
        {/* Warm Sunlit Horizon Aura (Light Mode Only) */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,_rgba(251,191,36,0.16),_rgba(16,185,129,0.08)_45%,_transparent_75%)] dark:opacity-0 transition-opacity duration-500 z-0"
        />
      {/* Platform Header */}
      <Header
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        lang={lang}
        setLang={setLang}
        role={role}
        onOpenSettings={handleOpenSettings}
        isSettingsOpen={isSettingsOpen}
        onOpenAiAssistant={handleOpenAiAssistant}
        onOpenFocusMode={handleOpenFocusMode}
        supportedChannelsCount={isContentSupporterOpened ? supportedChannelIds.length : 0}
        isDarkMode={isDarkMode}
        onToggleDarkMode={handleToggleDarkMode}
      />

      {/* Main App Content Viewport (Zero-Wasted-Pixel Edge-to-Edge) */}
      <main className="relative z-10 flex-1 w-full max-w-[1920px] mx-auto px-1.5 sm:px-2.5 md:px-3 lg:px-4 px-safe-edge py-1.5 sm:py-2 lg:py-2.5 pb-2 md:pb-3 min-w-0">
        {currentTab === 'home' && (
          <SectorErrorBoundary moduleName="HomeScreenView" fallbackTitleAr="تعثر مؤقت في عرض الشاشة الرئيسية">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <HomeScreenView
                lang={lang}
                onNavigateTab={handleTabChange}
                totalPublishersCount={publishers.length}
                totalVisitsCount={totalVisitsCount}
                dalalCount={dalalChannels.length}
                raedaCount={raedaArchive.length}
                stories={initialRescuedStories}
                onOpenBlogModal={handleOpenBlogModal}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'core' && (
          <SectorErrorBoundary moduleName="CorePlatformView" fallbackTitleAr="تعثر مؤقت في مفاعل التكافؤ النمو">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <CorePlatformView
                publishers={publishers}
                setPublishers={setPublishers}
                weights={fairEngineWeights}
                lang={lang}
                onRecordAction={handleRecordAction}
                supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
                onToggleSupport={handleToggleSupport}
                onOpenFocusMode={handleOpenFocusMode}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'jasmine' && (
          <SectorErrorBoundary moduleName="JasmineSectorView" fallbackTitleAr="تعثر مؤقت في قطاع الياسمين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري تحميل مكونات القطاع السيادي...</div>}>
              <JasmineSectorView
                celebrities={celebrities}
                lang={lang}
                isGhostMode={isGhostMode}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'dalal' && (
          <SectorErrorBoundary moduleName="DalalSectorView" fallbackTitleAr="تعثر مؤقت في قطاع دلال">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <DalalSectorView
                channels={dalalChannels}
                publishers={publishers}
                lang={lang}
                setCurrentTab={handleTabChange}
                onOpenPublisherLink={handleOpenPublisherLink}
                supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
                onToggleSupport={handleToggleSupport}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'raeda' && (
          <SectorErrorBoundary moduleName="RaedaSectorView" fallbackTitleAr="تعثر مؤقت في قطاع رائدة">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <RaedaSectorView
                archiveList={raedaArchive}
                publishers={publishers}
                lang={lang}
                setCurrentTab={handleTabChange}
                onOpenPublisherLink={handleOpenPublisherLink}
                supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
                onToggleSupport={handleToggleSupport}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'publisher' && (
          <SectorErrorBoundary moduleName="PublisherPortalView" fallbackTitleAr="تعثر مؤقت في بوابة الناشرين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <PublisherPortalView
                publishers={publishers}
                setPublishers={setPublishers}
                setVerificationQueue={setVerificationQueue}
                setAuditLogs={setAuditLogs}
                lang={lang}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'supporter' && (
          <SectorErrorBoundary moduleName="SupporterPortalView" fallbackTitleAr="تعثر مؤقت في جناح الكفالة والداعمين">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <SupporterPortalView
                supporterActions={supporterActions}
                publishers={publishers}
                setPublishers={setPublishers}
                weights={fairEngineWeights}
                lang={lang}
                onRecordAction={handleRecordAction}
                onAddReport={handleAddReport}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {(currentTab === 'celebrityCovenant' || currentTab === 'celebrity') && (
          <SectorErrorBoundary moduleName="SovereignCelebrityCovenant" fallbackTitleAr="تعثر مؤقت في ميثاق قطاع المتبني والكفيل">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري تحميل ميثاق الكفيل والمتبني السيادي...</div>}>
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
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <HybridImpactView
                publishers={publishers}
                supporterActions={supporterActions}
                lang={lang}
                setCurrentTab={handleTabChange}
                onOpenPublisherLink={handleOpenPublisherLink}
                supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
                onToggleSupport={handleToggleSupport}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'analytics' && (
          <SectorErrorBoundary moduleName="AnalyticsView" fallbackTitleAr="تعثر مؤقت في شاشة التحليلات">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <AnalyticsView publishers={publishers} lang={lang} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'errors' && canAccessTab('errors', role) && (
          <SectorErrorBoundary moduleName="ErrorDictionaryExplorer" fallbackTitleAr="تعثر مؤقت في معجم الأخطاء">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ErrorDictionaryExplorer lang={lang} onOpenAssistant={handleOpenErrorAssistant} />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'contentSupporterRegister' && (
          <SectorErrorBoundary moduleName="ContentSupporterRegistrationView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterRegistrationView
                lang={lang}
                publishers={publishers}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
                onRegisterSuccess={handleContentSupporterSuccess}
                onBrowseCore={handleNavigateToCore}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'contentSupporter' && (
          <SectorErrorBoundary moduleName="ContentSupporterPortalView" fallbackTitleAr="تعثر مؤقت">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
              <ContentSupporterPortalView
                lang={lang}
                publishers={publishers}
                supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
                onToggleSupport={handleToggleSupport}
                onOpenPublisherLink={handleOpenPublisherLink}
                supporterActions={supporterActions}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
                onAuthSuccess={handleContentSupporterSuccess}
                onAfterLogout={handleContentSupporterLogout}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}

        {currentTab === 'admin' && (
          <SectorErrorBoundary moduleName="AdminPortalView" fallbackTitleAr="تعثر مؤقت في غرفة العمليات والتحكم">
            <React.Suspense fallback={<div className="flex h-[40vh] items-center justify-center text-slate-600 dark:text-slate-400 font-medium animate-pulse border border-stone-200 dark:border-slate-800/50 rounded-2xl bg-white/80 dark:bg-slate-900/20 mt-4">جاري التحميل...</div>}>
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
                setRaedaArchive={setRaedaArchive}
                lang={lang}
                isReadingMode={isReadingMode}
                onToggleReadingMode={setIsReadingMode}
                navigationContext={navigationContext}
                onClearNavigationContext={clearNavigationContext}
                onBackToHome={handleNavigateToHome}
              />
            </React.Suspense>
          </SectorErrorBoundary>
        )}
      </main>

      {/* Platform Footer */}
      <Footer
        currentTab={currentTab}
        lang={lang}
        onOpenBlogModal={handleOpenBlogModal}
        onOpenAdminLogin={() => handleTabChange('admin')}
      />

      {/* Drawers & Modals (Lazy-mounted only when opened to minimize initial HTTP module requests) */}
      {isAiDrawerOpen && (
        <SectorErrorBoundary moduleName="AIAssistantDrawer" fallbackTitleAr="تعثر مؤقت في المساعد التوجيهي">
          <React.Suspense fallback={null}>
            <AIAssistantDrawer
              isOpen={isAiDrawerOpen}
              onClose={handleCloseAiAssistant}
              lang={lang}
              initialPrompt={aiDrawerInitialPrompt}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {isPwaPromptOpen && canUnlockPwa && (
        <SectorErrorBoundary moduleName="PwaInstallBanner" fallbackTitleAr="تعثر مؤقت في نافذة التثبيت">
          <React.Suspense fallback={null}>
            <PwaInstallBanner
              isOpen={isPwaPromptOpen}
              onClose={handleClosePwaModal}
              canNativeInstall={canNativeInstall}
              onNativeInstall={handleNativeInstallPwa}
              isStandalone={isAppStandalone}
              lang={lang}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {isFairEngineModalOpen && (
        <SectorErrorBoundary moduleName="FairEngineConfigModal" fallbackTitleAr="تعثر مؤقت في إعدادات العدالة">
          <React.Suspense fallback={null}>
            <FairEngineConfigModal
              isOpen={isFairEngineModalOpen}
              onClose={handleCloseFairEngineModal}
              weights={fairEngineWeights}
              setWeights={setFairEngineWeights}
              lang={lang}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {isFocusModeOpen && (
        <SectorErrorBoundary moduleName="FocusedModeView" fallbackTitleAr="تعثر مؤقت في وضع التركيز">
          <React.Suspense fallback={null}>
            <FocusedModeView
              publishers={Array.isArray(focusModePublishers) && focusModePublishers.length > 0 ? focusModePublishers : (Array.isArray(publishers) ? publishers : [])}
              weights={fairEngineWeights}
              lang={lang}
              onRecordAction={handleRecordAction}
              isFilteredSubset={Boolean(focusModePublishers)}
              onResetToAll={handleResetFocusMode}
              supportedChannelIds={isContentSupporterOpened ? supportedChannelIds : []}
              onToggleSupport={handleToggleSupport}
              isContentSupporterOpened={isContentSupporterOpened}
              onClose={handleCloseFocusMode}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {isBlogModalOpen && (
        <SectorErrorBoundary moduleName="BlogArticleModal" fallbackTitleAr="تعثر مؤقت في عرض المدونة">
          <React.Suspense fallback={null}>
            <BlogArticleModal
              isOpen={isBlogModalOpen}
              onClose={handleCloseBlogModal}
              lang={lang}
              isReadingMode={isReadingMode}
              onToggleReadingMode={setIsReadingMode}
              initialSection={blogInitialSection}
              articleSlug={blogSlug}
              onSelectArticle={handleSelectBlogArticle}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {isSettingsOpen && (
        <SectorErrorBoundary moduleName="AppSettingsModal" fallbackTitleAr="تعثر مؤقت في الإعدادات">
          <React.Suspense fallback={null}>
            <AppSettingsModal
              isOpen={isSettingsOpen}
              onClose={handleCloseSettings}
              isReadingMode={isReadingMode}
              onToggleReadingMode={setIsReadingMode}
              isDarkMode={isDarkMode}
              onToggleDarkMode={handleToggleDarkMode}
              lang={lang}
              setLang={setLang}
              role={role}
              setRole={setRole}
              currentTab={currentTab}
              onNavigateTab={handleTabChange}
              onOpenPwaModal={handleOpenPwaModal}
              isPwaInstalled={isAppStandalone}
              publishers={publishers}
              fairEngineWeights={fairEngineWeights}
            />
          </React.Suspense>
        </SectorErrorBoundary>
      )}

      {/* Contextual Mobile Bottom Navigation Bar [NA-SOVEREIGN-ORDER-057] */}
      <ContextualMobileNav
        currentTab={currentTab}
        setCurrentTab={handleTabChange}
        onOpenAiAssistant={handleOpenAiAssistant}
        lang={lang}
        role={role}
      />
      </div>
    </LanguageProvider>
  );
}
