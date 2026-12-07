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
import { governanceAuthService } from '../services/governanceAuthService';
import { parseBlogRouteFromSearch, sanitizeBlogSection } from '../lib/blogAddressUtils';
import { canAccessTab, enforceTabRole, isValidUserRole } from '../lib/roleGuard';
import {
  isContentSupporterAccountOpened,
  normalizeChannelId,
  readContentSupporterChannelsStorage,
  readContentSupporterProfileFromDisk,
  readGhostModeStorage,
  readKnownContentSupporterAccount,
  writeContentSupporterChannelsStorage,
  writeGhostModeStorage,
} from '../lib/supporterStorageSync';

const MAX_LOCAL_AUDIT_LOGS = 200;

function normalizeBoundedAuditLogs(logs: AuditLog[]): AuditLog[] {
  const seen = new Set<string>();
  const bounded: AuditLog[] = [];
  for (const entry of logs) {
    if (!entry || !entry.id || seen.has(entry.id)) continue;
    seen.add(entry.id);
    bounded.push(entry);
    if (bounded.length >= MAX_LOCAL_AUDIT_LOGS) break;
  }
  return bounded;
}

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
  const [role, setRoleState] = useState<UserRole>(() => {
    try {
      const saved = localStorage.getItem('noor_role');
      return isValidUserRole(saved) ? saved : 'SUPPORTER';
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

  // 3.5 Sunlit Hope Light-First Theme Mode (defaults to bright daylight; 'dark' optional)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('noor_theme') === 'dark';
    } catch (error) {
      console.error("Error reading theme preference:", error);
      return false;
    }
  });

  // 4. Ghost Mode
  const [isGhostMode, setIsGhostModeState] = useState<boolean>(() => readGhostModeStorage());

  const updateGhostMode = useCallback((nextValue: boolean | ((prev: boolean) => boolean)) => {
    setIsGhostModeState((prev) => {
      const resolved = typeof nextValue === 'function' ? nextValue(prev) : Boolean(nextValue);
      writeGhostModeStorage(resolved);
      return resolved;
    });
  }, []);

  // 5. Navigation Tab & Ephemeral Context (Arterial Sync & Address Spoofing Shield + Role Guard)
  const [currentTab, setCurrentTab] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlTab = urlParams.get('tab');
        if (urlTab && urlTab.trim()) {
          return enforceTabRole(urlTab.trim(), role, VALID_SOVEREIGN_TABS);
        }
      } catch {
        // Fallback to local storage
      }
    }
    try {
      const stored = localStorage.getItem('noor_current_tab');
      return enforceTabRole(stored, role, VALID_SOVEREIGN_TABS);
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
    const safeTab = enforceTabRole(tab, role, VALID_SOVEREIGN_TABS);
    setCurrentTab(safeTab);
    if (context && safeTab === sanitizeTab(tab)) {
      setNavigationContext(context);
    } else {
      setNavigationContext(null);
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
  }, [role]);

  const setRole = useCallback((nextRole: UserRole, options?: { fromSandbox?: boolean }) => {
    if (!isValidUserRole(nextRole)) return;
    setRoleState((prevRole) => {
      if (prevRole !== nextRole) {
        const originRole = governanceAuthService.getSandboxOriginRole();
        if (options?.fromSandbox && originRole) {
          if (nextRole !== originRole) {
            governanceAuthService.clearGovernanceSession({ preserveSandboxOrigin: true });
          }
        } else {
          governanceAuthService.clearGovernanceSession();
        }
        if (nextRole !== 'ADMIN') {
          try {
            localStorage.removeItem('noor_admin_logged_in');
          } catch (err) {
            console.error("Error clearing admin login flag:", err);
          }
        }
      }
      return nextRole;
    });
  }, []);

  // Continuous Role-Tab Enforcement Guard (Redirects immediately when role loses access to currentTab)
  useEffect(() => {
    if (!canAccessTab(currentTab, role)) {
      setCurrentTab('home');
      setNavigationContext(null);
      try {
        localStorage.setItem('noor_current_tab', 'home');
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          if (url.searchParams.get('tab') !== 'home') {
            url.searchParams.set('tab', 'home');
            window.history.replaceState({ tab: 'home' }, '', url.toString());
          }
        }
      } catch (err) {
        console.error("Error redirecting unauthorized tab:", err);
      }
    } else if (
      currentTab !== 'contentSupporterRegister' &&
      currentTab !== 'contentSupporter' &&
      navigationContext?.fromCoreSupport === true
    ) {
      setNavigationContext(null);
    }
  }, [role, currentTab, navigationContext]);

  // Popstate Listener: Seamless Browser Back/Forward Navigation without State Loss & Role Guard
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePopState = (event: PopStateEvent) => {
      try {
        const stateTab = event.state?.tab;
        const urlTab = new URLSearchParams(window.location.search).get('tab');
        const candidateTab = stateTab || urlTab || 'home';
        const targetTab = enforceTabRole(candidateTab, role, VALID_SOVEREIGN_TABS);
        setCurrentTab(targetTab);
        setNavigationContext(null);
        localStorage.setItem('noor_current_tab', targetTab);
        if (targetTab !== sanitizeTab(candidateTab)) {
          const url = new URL(window.location.href);
          url.searchParams.set('tab', targetTab);
          window.history.replaceState({ tab: targetTab }, '', url.toString());
        }
      } catch (err) {
        console.error("Error in popstate handler:", err);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [role]);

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

  const [celebrities, setCelebrities] = useState<JasmineCelebrity[]>(() => {
    try {
      const saved = localStorage.getItem('noor_jasmine_celebrities');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (error) {
      console.error("Error reading jasmine celebrities:", error);
    }
    return initialJasmineCelebrities;
  });

  useEffect(() => {
    try {
      localStorage.setItem('noor_jasmine_celebrities', JSON.stringify(celebrities));
    } catch (error) {
      console.error("Error saving jasmine celebrities:", error);
    }
  }, [celebrities]);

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

  const [auditLogs, setAuditLogsRaw] = useState<AuditLog[]>(() => {
    try {
      const saved = localStorage.getItem('noor_audit_logs');
      if (!saved) return normalizeBoundedAuditLogs(initialAuditLogs);
      const parsed: AuditLog[] = JSON.parse(saved);
      if (!Array.isArray(parsed)) return normalizeBoundedAuditLogs(initialAuditLogs);
      const existingIds = new Set(parsed.map((log) => log.id));
      const newSeedLogs = initialAuditLogs.filter((log) => !existingIds.has(log.id));
      return normalizeBoundedAuditLogs(
        newSeedLogs.length > 0 ? [...newSeedLogs, ...parsed] : parsed
      );
    } catch (error) {
      console.error("Error in Noor Al-Amani Module:", error);
      return normalizeBoundedAuditLogs(initialAuditLogs);
    }
  });

  const setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>> = useCallback((action) => {
    setAuditLogsRaw((prev) =>
      normalizeBoundedAuditLogs(typeof action === 'function' ? action(prev) : action)
    );
  }, []);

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

  // 7.5 Unified Sovereign Sponsorship & Supported Channels SSOT (Zero Guest Channel Leakage)
  const [isContentSupporterOpened, setIsContentSupporterOpened] = useState<boolean>(() =>
    isContentSupporterAccountOpened(readContentSupporterProfileFromDisk())
  );

  const [supportedChannelIds, setSupportedChannelIds] = useState<string[]>(() => {
    try {
      const profile = readContentSupporterProfileFromDisk();
      if (!isContentSupporterAccountOpened(profile)) {
        return [];
      }
      return readContentSupporterChannelsStorage(
        typeof profile.id === 'string' ? profile.id : undefined
      );
    } catch (error) {
      console.error("Error initializing supportedChannelIds in useAppState:", error);
      return [];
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

        // Unified SSOT Sync for Supported Channels (scoped per Content Supporter subjectId)
        if (isContentSupporterOpened) {
          writeContentSupporterChannelsStorage(supportedChannelIds);
        }
      } catch (e) {
        console.error("Local sync prevented:", e);
      }
    }, 300);
    return () => clearTimeout(syncTimeout);
  }, [lang, role, currentTab, publishers, verificationQueue, reports, auditLogs, supporterActions, fairEngineWeights, supportedChannelIds, isContentSupporterOpened]);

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

  // Dual-Theme Root Sync (Light Sunlit Hope default + optional Night Mode)
  useEffect(() => {
    try {
      localStorage.setItem('noor_theme', isDarkMode ? 'dark' : 'light');
    } catch (e) {
      console.error("Error saving theme preference:", e);
    }
    document.documentElement.classList.toggle('dark', isDarkMode);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDarkMode ? '#090d16' : '#FAF8F4');
    }
  }, [isDarkMode]);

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
    const unsubOwnerDev = eventBus.subscribe<{
      targetTab?: string;
      targetRole?: UserRole;
      context?: Record<string, unknown>;
    }>('OWNER_DEV_NAVIGATE', (event) => {
      const payload = event.payload;
      if (!payload?.targetTab || !payload?.targetRole || !isValidUserRole(payload.targetRole)) {
        return;
      }
      const nextRole = payload.targetRole;
      const safeTab = enforceTabRole(payload.targetTab, nextRole, VALID_SOVEREIGN_TABS);

      if (nextRole !== 'ADMIN') {
        governanceAuthService.clearGovernanceSession();
        try {
          localStorage.removeItem('noor_admin_logged_in');
        } catch (err) {
          console.error('Error clearing admin login flag:', err);
        }
      }

      setRoleState(nextRole);
      setCurrentTab(safeTab);
      setNavigationContext(
        payload.context && safeTab === sanitizeTab(payload.targetTab) ? payload.context : null
      );

      try {
        localStorage.setItem('noor_role', nextRole);
        localStorage.setItem('noor_current_tab', safeTab);
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          if (url.searchParams.get('tab') !== safeTab) {
            url.searchParams.set('tab', safeTab);
            window.history.pushState({ tab: safeTab }, '', url.toString());
          }
          if (typeof window.scrollTo === 'function') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      } catch (err) {
        console.error('Error in OWNER_DEV_NAVIGATE:', err);
      }
    });
    return () => {
      unsub();
      unsubOwnerDev();
    };
  }, [handleTabChange]);

  // Cross-Sector Sync for Unified Supported Channels SSOT, Account Gate, Cache Reset, Ghost Mode & Raeda Archive
  useEffect(() => {
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', () => {
      const profile = readContentSupporterProfileFromDisk();
      const opened = isContentSupporterAccountOpened(profile);
      setIsContentSupporterOpened(opened);
      if (!opened) {
        setSupportedChannelIds([]);
      } else {
        const scoped = readContentSupporterChannelsStorage(
          typeof profile.id === 'string' ? profile.id : undefined
        );
        setSupportedChannelIds((prev) => (prev.length > 0 ? prev : scoped));
      }
    });
    const unsubChannels = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', (event: any) => {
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
    const unsubCacheCleared = eventBus.subscribe('SUPPORTER_CACHE_CLEARED', () => {
      setSupportedChannelIds([]);
      setSupporterActions([]);
    });
    const unsubGhost = eventBus.subscribe('GHOST_MODE_UPDATED', (event: any) => {
      if (typeof event.payload?.isGhostMode === 'boolean') {
        setIsGhostModeState(event.payload.isGhostMode);
      }
    });
    const unsubRaeda = eventBus.subscribe('RAEDA_ARCHIVE_UPDATED', (event: any) => {
      if (Array.isArray(event.payload?.archive)) {
        setRaedaArchive(event.payload.archive);
      }
    });
    return () => {
      unsubProfile();
      unsubChannels();
      unsubCacheCleared();
      unsubGhost();
      unsubRaeda();
    };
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
      publisherName: newReport.publisherName,
      reporterType: newReport.reporterType,
      reason: newReport.reason,
      details: newReport.evidenceDetails,
      evidenceDetails: newReport.evidenceDetails,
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

  const addSupportedChannel = useCallback((publisherId: string) => {
    const formattedId = normalizeChannelId(publisherId);
    if (!formattedId) return;
    setSupportedChannelIds((prev) => {
      const next = prev.includes(formattedId) ? prev : [...prev, formattedId];
      writeContentSupporterChannelsStorage(next);
      eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: next });
      return next;
    });
  }, []);

  const handleToggleSupport = useCallback((publisherId: string) => {
    const formattedId = normalizeChannelId(publisherId);
    const hasOpenedAccount =
      isContentSupporterOpened || isContentSupporterAccountOpened(readContentSupporterProfileFromDisk());

    if (!hasOpenedAccount) {
      const targetPub = publishers.find(
        (p) => p.id === publisherId || normalizeChannelId(p.id) === formattedId
      );
      const targetDalal = !targetPub
        ? dalalChannels.find(
            (c) =>
              c.id === publisherId ||
              c.publisherId === publisherId ||
              normalizeChannelId(c.publisherId || c.id) === formattedId
          )
        : undefined;
      const targetRaeda = !targetPub && !targetDalal
        ? raedaArchive.find(
            (r) =>
              r.id === publisherId ||
              r.publisherId === publisherId ||
              normalizeChannelId(r.publisherId || r.id) === formattedId
          )
        : undefined;
      const resolvedId = normalizeChannelId(
        targetPub?.id || targetDalal?.publisherId || targetRaeda?.publisherId || formattedId
      );
      const knownAccount = readKnownContentSupporterAccount();

      handleTabChange('contentSupporterRegister', {
        pendingSupportPublisherId: resolvedId,
        pendingSupportPublisherName:
          targetPub?.name || targetDalal?.publisherName || targetRaeda?.publisherName || '',
        pendingSupportPlatform:
          targetPub?.platform || targetDalal?.platform || targetRaeda?.platform || '',
        fromCoreSupport: true,
        authInitialMode: knownAccount ? 'LOGIN' : 'REGISTER',
        knownEmail: knownAccount?.email || '',
      });
      return;
    }

    const isAlreadySupported = supportedChannelIds.includes(formattedId);
    const next = isAlreadySupported
      ? supportedChannelIds.filter((id) => id !== formattedId)
      : [...supportedChannelIds, formattedId];

    setSupportedChannelIds(next);
    writeContentSupporterChannelsStorage(next);
    eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: next });
  }, [handleTabChange, isContentSupporterOpened, publishers, dalalChannels, raedaArchive, supportedChannelIds]);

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
    isDarkMode,
    setIsDarkMode,
    isGhostMode,
    setIsGhostMode: updateGhostMode,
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
    isContentSupporterOpened,
    supportedChannelIds,
    setSupportedChannelIds,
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
    blogInitialSection,
    setBlogInitialSection,
    handleConfirmPwaInstall,
    handleRecordAction,
    handleAddReport,
    totalVisitsCount,
    spotlightPublisher,
  };
}
