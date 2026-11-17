import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Publisher,
  JasmineCelebrity,
  DalalTransitionChannel,
  RaedaSuccessArchive,
  VerificationQueueItem,
  ReportItem,
  AuditLog,
  SupporterAction,
  FairEngineWeights,
  Language,
  UserRole,
} from '../types';
import {
  initialPublishers,
  initialJasmineCelebrities,
  initialDalalChannels,
  initialRaedaArchive,
  initialVerificationQueue,
  initialReports,
  initialAuditLogs,
} from '../data/initialData';
import { defaultFairEngineWeights } from '../lib/fairEngine';
import { isRTL } from '../lib/i18n';
import { apiAdapter } from '../services/apiAdapter';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { eventBus } from '../services/eventBus';
import { cronSterilizationService } from '../services/cronSterilizationService';
import { runArchiveSyncJob } from '../services/archiveSyncService';
import { parseBlogRouteFromSearch, sanitizeBlogSection } from '../lib/blogAddressUtils';

/**
 * Sovereign Valid Tabs Whitelist - Anti-Route Spoofing Shield
 * Ensures untrusted or corrupted tab strings fail gracefully back to 'home'
 */
export const VALID_SOVEREIGN_TABS = [
  'home',
  'core',
  'jasmine',
  'dalal',
  'raeda',
  'publisher',
  'supporter',
  'celebrity',
  'celebrityCovenant',
  'impact',
  'analytics',
  'errors',
  'contentSupporterRegister',
  'contentSupporter',
  'admin',
] as const;

export function sanitizeTab(tabCandidate?: string | null): string {
  if (!tabCandidate || typeof tabCandidate !== 'string') return 'home';
  const clean = tabCandidate.trim();
  return (VALID_SOVEREIGN_TABS as readonly string[]).includes(clean) ? clean : 'home';
}

export function useAppState() {
  // 1. Language State - Global 15 Locales Persistence (Zero-Loss SSOT)
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('noor_lang') as Language | null;
      const validLanguages: Language[] = [
        'ar', 'en', 'fa', 'ur', 'fr', 'es', 'de', 'tr',
        'id', 'ru', 'ja', 'zh', 'pt', 'hi', 'sw'
      ];
      return (saved && validLanguages.includes(saved)) ? saved : 'ar';
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return 'ar';
    }
  });

  // 2. User Role
  const [role, setRole] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem('noor_role');
      return (saved as UserRole) || 'SUPPORTER';
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return 'SUPPORTER';
    }
  });

  // 3. Accessibility & Reading Mode
  const [isReadingMode, setIsReadingMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('noor_reading_mode') === 'true';
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return false;
    }
  });

  // 4. Ghost Mode
  const [isGhostMode, setIsGhostMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('noor_supporter_ghost_mode') === 'true';
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return false;
    }
  });

  // 5. Navigation Tab & Ephemeral Context (Arterial Sync & Address Spoofing Shield)
  const [currentTab, setCurrentTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlTab = urlParams.get('tab');
        if (urlTab && urlTab.trim()) {
          return sanitizeTab(urlTab.trim());
        }
      } catch {
        // Fallback to local storage
      }
    }
    try {
      const stored = localStorage.getItem('noor_current_tab');
      return sanitizeTab(stored);
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return 'home';
    }
  });

  const [navigationContext, setNavigationContext] = useState<Record<string, unknown> | null>(null);

  const clearNavigationContext = useCallback(() => {
    setNavigationContext(null);
  }, []);

  const handleTabChange = useCallback((tab: string, context?: Record<string, unknown>) => {
    const safeTab = sanitizeTab(tab);
    setCurrentTab(safeTab);
    if (context) {
      setNavigationContext(context);
    }
    try {
      localStorage.setItem('noor_current_tab', safeTab);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (url.searchParams.get('tab') !== safeTab) {
          url.searchParams.set('tab', safeTab);
          window.history.pushState({ tab: safeTab }, '', url.toString());
        }
      }
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }
  }, []);

  // Popstate Listener: Seamless Browser Back/Forward Navigation without State Loss & Anti-Spoofing
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      try {
        const stateTab = event.state?.tab;
        const urlTab = new URLSearchParams(window.location.search).get('tab');
        const candidateTab = stateTab || urlTab || 'home';
        const targetTab = sanitizeTab(candidateTab);
        setCurrentTab(targetTab);
        localStorage.setItem('noor_current_tab', targetTab);
      } catch (err) {
        console.error("Error in popstate handler:", err);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // 6. Publishers & Collections
  const [publishers, setPublishers] = useState<Publisher[]>(() => {
    try {
      const saved = localStorage.getItem('noor_publishers');
      return saved ? JSON.parse(saved) : initialPublishers;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return initialPublishers;
    }
  });

  const [celebrities, setCelebrities] = useState<JasmineCelebrity[]>(initialJasmineCelebrities);
  const [dalalChannels] = useState<DalalTransitionChannel[]>(initialDalalChannels);
  const [raedaArchive, setRaedaArchive] = useState<RaedaSuccessArchive[]>(() => {
    try {
      const saved = localStorage.getItem('noor_raeda_archive');
      return saved ? JSON.parse(saved) : initialRaedaArchive;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return initialRaedaArchive;
    }
  });

  // Persist raedaArchive to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('noor_raeda_archive', JSON.stringify(raedaArchive));
    } catch (error) {
      console.error("Error saving raeda archive:", error);
    }
  }, [raedaArchive]);

  // 7. Operations & Governance Data
  const [verificationQueue, setVerificationQueue] = useState<VerificationQueueItem[]>(() => {
    try {
      const saved = localStorage.getItem('noor_verification_queue');
      return saved ? JSON.parse(saved) : initialVerificationQueue;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return initialVerificationQueue;
    }
  });

  const [reports, setReports] = useState<ReportItem[]>(() => {
    try {
      const saved = localStorage.getItem('noor_reports');
      return saved ? JSON.parse(saved) : initialReports;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return initialReports;
    }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('noor_audit_logs');
      if (!saved) return initialAuditLogs;
      const parsed: AuditLog[] = JSON.parse(saved);
      if (!Array.isArray(parsed)) return initialAuditLogs;
      const existingIds = new Set(parsed.map((log) => log.id));
      const newSeedLogs = initialAuditLogs.filter((log) => !existingIds.has(log.id));
      return newSeedLogs.length > 0 ? [...newSeedLogs, ...parsed] : parsed;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return initialAuditLogs;
    }
  });

  const [supporterActions, setSupporterActions] = useState<SupporterAction[]>(() => {
    try {
      const saved = localStorage.getItem('noor_supporter_actions');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return [];
    }
  });

  const [fairEngineWeights, setFairEngineWeights] = useState<FairEngineWeights>(() => {
    try {
      const saved = localStorage.getItem('noor_fair_weights');
      return saved ? JSON.parse(saved) : defaultFairEngineWeights;
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return defaultFairEngineWeights;
    }
  });

  // 7.5 Unified Sovereign Sponsorship & Supported Channels SSOT (Connecting Core Platform with Supporter Portal)
  const [supportedChannelIds, setSupportedChannelIds] = useState<string[]>(() => {
    try {
      const supportedRaw = localStorage.getItem('noor_supported_channels');
      const supportedList: string[] = supportedRaw ? JSON.parse(supportedRaw) : [];

      const profileRaw = localStorage.getItem('noor_supporter_profile');
      let profileList: string[] = [];
      if (profileRaw) {
        try {
          const parsed = JSON.parse(profileRaw);
          if (Array.isArray(parsed?.sponsoredPublisherIds)) {
            profileList = parsed.sponsoredPublisherIds;
          }
        } catch (err) {
          console.error("Error reading profile sponsoredPublisherIds:", err);
        }
      }

      const merged = Array.from(new Set([...supportedList, ...profileList]))
        .map((id) => id.replace(/^pub-(\d)$/, 'pub-00$1'));

      const hasSupportedKey = supportedRaw !== null;
      const hasProfileKey = profileRaw !== null;
      if (hasSupportedKey || hasProfileKey) {
        return merged;
      }
      return ['pub-001', 'pub-002', 'pub-004'];
    } catch (error) {
      console.error("Error initializing supportedChannelIds in useAppState:", error);
      return ['pub-001', 'pub-002', 'pub-004'];
    }
  });

  // 8. Modals & Dialogs
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [isPwaPromptOpen, setIsPwaPromptOpen] = useState(false);
  const [isFairEngineModalOpen, setIsFairEngineModalOpen] = useState(false);
  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
  const [focusModePublishers, setFocusModePublishers] = useState<Publisher[] | null>(null);
  const [isBlogModalOpen, setIsBlogModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseBlogRouteFromSearch(window.location.search).isOpen;
  });
  const [blogInitialSection, setBlogInitialSection] = useState<string>(() => {
    if (typeof window === 'undefined') return 'sec-title';
    return sanitizeBlogSection(parseBlogRouteFromSearch(window.location.search).sectionId);
  });

  const [pwaInstalled, setPwaInstalled] = useState<boolean>(() => {
    try {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
      if (isStandalone) return true;
      return localStorage.getItem('noor_pwa_installed') === 'true';
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return false;
    }
  });

  // Arterial Sync to localStorage with strict debounced persistence
  useEffect(() => {
    const syncTimeout = setTimeout(() => {
      try {
        localStorage.setItem('noor_lang', lang);
        localStorage.setItem('noor_role', role);
        localStorage.setItem('noor_current_tab', currentTab);
        localStorage.setItem('noor_publishers', JSON.stringify(publishers));
        localStorage.setItem('noor_verification_queue', JSON.stringify(verificationQueue));
        localStorage.setItem('noor_reports', JSON.stringify(reports));
        localStorage.setItem('noor_audit_logs', JSON.stringify(auditLogs));
        localStorage.setItem('noor_supporter_actions', JSON.stringify(supporterActions));
        localStorage.setItem('noor_fair_weights', JSON.stringify(fairEngineWeights));

        // Unified SSOT Sync for Supported & Sponsored Channels
        localStorage.setItem('noor_supported_channels', JSON.stringify(supportedChannelIds));
        const profileRaw = localStorage.getItem('noor_supporter_profile');
        const profile = profileRaw ? JSON.parse(profileRaw) : {};
        profile.sponsoredPublisherIds = supportedChannelIds;
        localStorage.setItem('noor_supporter_profile', JSON.stringify(profile));
      } catch (e) {
        console.error("Local sync prevented:", e);
      }
    }, 300);
    return () => clearTimeout(syncTimeout);
  }, [lang, role, currentTab, publishers, verificationQueue, reports, auditLogs, supporterActions, fairEngineWeights, supportedChannelIds]);

  // 1.1 Global HTML Document Direction & Locale Sync (Protocol 18: Pure Layout Synchronization)
  useEffect(() => {
    const isDirectionRtl = isRTL(lang);
    document.documentElement.dir = isDirectionRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Reading Mode Sync
  useEffect(() => {
    try {
      localStorage.setItem('noor_reading_mode', String(isReadingMode));
    } catch (e) {
      console.error("Error in Noor Al-Amani Module:", e);
    }
    if (isReadingMode) {
      document.documentElement.classList.add('reading-mode-active');
    } else {
      document.documentElement.classList.remove('reading-mode-active');
    }
  }, [isReadingMode]);

  // Sovereign Rule: PWA Prompt triggers on Home Screen if not installed and not dismissed in this session
  useEffect(() => {
    if (pwaInstalled) {
      setIsPwaPromptOpen(false);
      return;
    }
    const hasDismissed = sessionStorage.getItem('noor_pwa_dismissed') === 'true';
    if (!hasDismissed && currentTab === 'home') {
      // Gentle delayed reveal or keep closed until user interaction
      // We do not force-block the home screen hero card
      setIsPwaPromptOpen(false);
    }
  }, [currentTab, pwaInstalled]);

  // PWA Lifecycle Event Listeners
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      if (currentTab === 'home' && !pwaInstalled) {
        setIsPwaPromptOpen(true);
      }
    };

    const handleAppInstalled = () => {
      setPwaInstalled(true);
      setIsPwaPromptOpen(false);
      try {
        localStorage.setItem('noor_pwa_installed', 'true');
      } catch (e) {
        console.error("Error in Noor Al-Amani Module:", e);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [currentTab, pwaInstalled]);

  const handleConfirmPwaInstall = useCallback(() => {
    setPwaInstalled(true);
    setIsPwaPromptOpen(false);
    try {
      localStorage.setItem('noor_pwa_installed', 'true');
    } catch (e) {
      console.error("Error in Noor Al-Amani Module:", e);
    }
  }, []);

  // Sync RTL / LTR document attributes
  useEffect(() => {
    document.documentElement.dir = isRTL(lang) ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  // Interconnector Cross-Sector Navigation Listener (Arterial Sync)
  useEffect(() => {
    const unsub = eventBus.subscribe('SECTOR_TAB_CHANGED', (event: any) => {
      const data = event.payload;
      if (data && data.to) {
        handleTabChange(data.to, data.context);
      }
    });
    return () => unsub();
  }, [handleTabChange]);

  // Cross-Sector Sync for Unified Supported Channels SSOT
  useEffect(() => {
    const unsub = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', (event: any) => {
      const channelIds = event.payload?.channelIds;
      if (Array.isArray(channelIds)) {
        setSupportedChannelIds((prev) => {
          if (
            prev.length === channelIds.length &&
            prev.every((id, idx) => id === channelIds[idx])
          ) {
            return prev;
          }
          return channelIds;
        });
      }
    });
    return () => unsub();
  }, []);

  // Register Cross-Sector Interconnection Listener & Cron Sterilization
  useEffect(() => {
    const cleanup = sectorInterconnector.registerAuditSyncListener((newAuditLog) => {
      setAuditLogs((prev) => [newAuditLog, ...prev]);
    });

    cronSterilizationService.startBackgroundSterilization();

    return () => {
      cleanup();
      cronSterilizationService.stopBackgroundSterilization();
    };
  }, []);

  // Action recording with audit logging
  const handleRecordAction = useCallback((action: SupporterAction) => {
    setSupporterActions((prev) => [action, ...prev]);

    const newAudit: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: lang === 'ar' ? 'داعم إنساني' : 'Supporter',
      role: 'SYSTEM',
      action: 'توجيه خارجي مباشر',
      details: `انتقال مباشر إلى قناة ${action.publisherName} على منصة ${action.platform}`,
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
  }, [lang]);

  // Report submission with decoupled API adapter
  const handleAddReport = useCallback((newReport: ReportItem) => {
    setReports((prev) => [newReport, ...prev]);
    sectorInterconnector.notifyReportSubmitted(newReport);

    apiAdapter.submitReport({
      publisherId: newReport.publisherId,
      reason: newReport.reason,
      details: newReport.evidenceDetails,
    }).catch((err) => {
      console.error("Error in Noor Al-Amani Module:", err);
    });

    const newAudit: AuditLog = {
      id: `aud-rep-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: lang === 'ar' ? 'داعم إنساني' : 'Supporter',
      role: 'SYSTEM',
      action: 'تقديم بلاغ حوكمي (علم أحمر)',
      details: `تقديم بلاغ للتحقق من القناة: ${newReport.publisherName}`,
    };
    setAuditLogs((prev) => [newAudit, ...prev]);
  }, [lang]);

  // Sovereign Raeda Archive Sync & Graduation Handler (Protocol 20 & Protocol 16)
  const handleRunArchiveSync = useCallback(() => {
    const result = runArchiveSyncJob(publishers, raedaArchive);
    if (result.report.migratedCount > 0) {
      setRaedaArchive(result.newArchive);
      setPublishers(result.updatedPublishers);
      const auditLog: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'مزامنة الأرشيف السيادية (Archive Sync)',
        role: 'ADMIN',
        action: 'ترحيل الناشرين المكتفين ذاتياً إلى أرشيف رائدة',
        details: `تم ترحيل ${result.report.migratedCount} ناشر مكتفٍ، وتجاوز ${result.report.skippedDuplicates} مكرر.`,
        category: 'TECHNICAL',
      };
      setAuditLogs((prev) => [auditLog, ...prev]);
    }
    return result.report;
  }, [publishers, raedaArchive, setPublishers]);

  const handleToggleSupport = useCallback((publisherId: string) => {
    const formattedId = publisherId.replace(/^pub-(\d)$/, 'pub-00$1');
    setSupportedChannelIds((prev) => {
      const isAlreadySupported = prev.includes(formattedId);
      const next = isAlreadySupported
        ? prev.filter((id) => id !== formattedId)
        : [...prev, formattedId];

      try {
        localStorage.setItem('noor_supported_channels', JSON.stringify(next));
        const profileRaw = localStorage.getItem('noor_supporter_profile');
        const profile = profileRaw ? JSON.parse(profileRaw) : {};
        profile.sponsoredPublisherIds = next;
        localStorage.setItem('noor_supporter_profile', JSON.stringify(profile));
      } catch (e) {
        console.error("Error syncing supported channels in useAppState:", e);
      }

      eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: next });
      return next;
    });
  }, []);

  const totalVisitsCount = useMemo(() => {
    return publishers.reduce((acc, curr) => acc + curr.totalVisitsFromPlatform, 0);
  }, [publishers]);

  const spotlightPublisher = useMemo(() => {
    if (!publishers || publishers.length === 0) return null;
    return [...publishers].sort((a, b) => (b.fairScore || 0) - (a.fairScore || 0))[0];
  }, [publishers]);

  return {
    lang,
    setLang,
    role,
    setRole,
    isReadingMode,
    setIsReadingMode,
    isGhostMode,
    currentTab,
    handleTabChange,
    navigationContext,
    clearNavigationContext,
    publishers,
    setPublishers,
    celebrities,
    setCelebrities,
    dalalChannels,
    raedaArchive,
    setRaedaArchive,
    handleRunArchiveSync,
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
    setSupportedChannelIds,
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
    blogInitialSection,
    setBlogInitialSection,
    handleConfirmPwaInstall,
    handleRecordAction,
    handleAddReport,
    totalVisitsCount,
    spotlightPublisher,
  };
}
