import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { FairEngineWeights, Language, Publisher, UserRole } from '../types';
import { canAccessTab, VALID_USER_ROLES } from '../lib/roleGuard';
import { syncBrowserUrlForHeaderNavigation } from '../lib/headerNavigationUtils';
import {
  clearSupporterCacheStorage,
  isContentSupporterAccountOpened,
  readContentSupporterProfileFromDisk,
  readGhostModeStorage,
  SUPPORTER_GHOST_MODE_KEY,
  writeGhostModeStorage,
} from '../lib/supporterStorageSync';
import { eventBus } from '../services/eventBus';
import { cronSterilizationService } from '../services/cronSterilizationService';
import { apiAdapter } from '../services/apiAdapter';
import { v1ApiClient } from '../services/v1ApiClient';
import { governanceAuthService } from '../services/governanceAuthService';
import { triggerGoogleWebTranslate } from '../services/translationService';
import {
  canAccessDevSandbox,
  canSimulateTargetRole,
  DATA_SAVER_KEY,
  getDefaultSettingsTab,
  getProfileEditTargetForRole,
  getVisibleSettingsTabs,
  readDataSaverStorage,
  readNotificationSoundStorage,
  readSupporterNotifyMinStorage,
  resolveLivePublisherSummary,
  SettingsTab,
  SOUND_PREF_KEY,
  SUPPORTER_NOTIFY_MIN_KEY,
  writeDataSaverStorage,
  writeNotificationSoundStorage,
  writeSupporterNotifyMinStorage,
} from '../lib/appSettingsConfig';
import { getAppSettingsLabels } from '../lib/appSettingsLabels';

interface UseAppSettingsArgs {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  setLang?: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole, options?: { fromSandbox?: boolean }) => void;
  currentTab?: string;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  publishers?: Publisher[];
  fairEngineWeights?: FairEngineWeights;
}

/**
 * Yellow-Zone Hook for Header Settings Hub
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 * Isolates all preference persistence, role-gating, eventBus sync, and navigation hygiene
 * so AppSettingsModal remains 100% Pure Dumb UI (Protocol 18/19).
 */
export function useAppSettings({
  isOpen,
  onClose,
  lang,
  setLang,
  role,
  setRole,
  currentTab,
  onNavigateTab,
  publishers,
  fairEngineWeights,
}: UseAppSettingsArgs) {
  const labels = useMemo(() => getAppSettingsLabels(lang), [lang]);
  const visibleTabs = useMemo(() => getVisibleSettingsTabs(role), [role]);
  const [activeTab, setActiveTab] = useState<SettingsTab>(() => getDefaultSettingsTab(role));

  const [dataSaver, setDataSaver] = useState<boolean>(() => readDataSaverStorage());
  const [supporterNotifyMinReached, setSupporterNotifyMinReached] = useState<boolean>(() =>
    readSupporterNotifyMinStorage()
  );
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() =>
    readNotificationSoundStorage()
  );
  const [silentGhostMode, setSilentGhostMode] = useState<boolean>(() => readGhostModeStorage());

  const [confirmClearSupporterCache, setConfirmClearSupporterCache] = useState(false);
  const [supporterCachePurgedNotice, setSupporterCachePurgedNotice] = useState(false);
  const [tempCachePurgedNotice, setTempCachePurgedNotice] = useState(false);
  const [serverSweeperResult, setServerSweeperResult] = useState<string | null>(null);
  const [govSessionNonce, setGovSessionNonce] = useState(0);
  const [auditorPin, setAuditorPin] = useState('');
  const [auditorMfaStep, setAuditorMfaStep] = useState<'PIN' | 'MFA'>('PIN');
  const [auditorMfaCode, setAuditorMfaCode] = useState('');
  const [auditorMfaChallengeId, setAuditorMfaChallengeId] = useState<string | null>(null);
  const [auditorMfaDevPreview, setAuditorMfaDevPreview] = useState<string | null>(null);
  const [auditorAuthError, setAuditorAuthError] = useState<string | null>(null);
  const [isAuditorSubmitting, setIsAuditorSubmitting] = useState(false);

  const isGovernanceVerified = useMemo(
    () => (role === 'ADMIN' || role === 'AUDITOR') && governanceAuthService.isAuthorizedSession(role),
    [role, isOpen, govSessionNonce]
  );

  const sandboxOriginRole = useMemo(
    () => governanceAuthService.getSandboxOriginRole(),
    [role, isOpen, govSessionNonce]
  );

  const showDevSandbox = useMemo(() => canAccessDevSandbox(role), [role, isOpen, govSessionNonce]);

  const sandboxRoles = useMemo(
    () => VALID_USER_ROLES.filter((target) => canSimulateTargetRole(role, target) || role === target),
    [role, isOpen, govSessionNonce]
  );

  const publisherSummary = useMemo(
    () => resolveLivePublisherSummary(publishers, fairEngineWeights),
    [publishers, fairEngineWeights, isOpen]
  );

  // Sync active tab cleanly when role, visibility, or governance auth changes
  useEffect(() => {
    const preferred = getDefaultSettingsTab(role);
    setActiveTab(visibleTabs.includes(preferred) ? preferred : 'GENERAL');
  }, [role, visibleTabs, govSessionNonce]);

  // Real Data Saver DOM class sync (enforces CSS animation/blur throttling)
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('data-saver-active', dataSaver);
    }
  }, [dataSaver]);

  // Resync live storage + V1 server profile ETag whenever modal opens + Escape handler
  useEffect(() => {
    if (!isOpen) return;
    setDataSaver(readDataSaverStorage());
    setSupporterNotifyMinReached(readSupporterNotifyMinStorage());
    setIsSoundEnabled(readNotificationSoundStorage());
    setSilentGhostMode(readGhostModeStorage());
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(false);
    setTempCachePurgedNotice(false);
    setServerSweeperResult(null);
    setAuditorAuthError(null);

    if (governanceAuthService.isProtectedRole(role) && governanceAuthService.isAuthorizedSession(role)) {
      void governanceAuthService.verifyActiveSessionOnServer(role).then((status) => {
        if (!status.authenticated) {
          setGovSessionNonce((n) => n + 1);
        }
      });
    }

    if (!governanceAuthService.isProtectedRole(role) || governanceAuthService.isAuthorizedSession(role)) {
      void v1ApiClient.fetchProfileV1(role, { lang: lang === 'en' ? 'en' : 'ar' }).then((res) => {
        if (res.success && res.profile && typeof res.profile.isGhostMode === 'boolean') {
          setSilentGhostMode(res.profile.isGhostMode);
          writeGhostModeStorage(res.profile.isGhostMode);
        }
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, role, lang]);

  // Cross-module real-time eventBus + multi-tab storage synchronization
  useEffect(() => {
    const unsubGhost = eventBus.subscribe<{ isGhostMode?: boolean }>(
      'GHOST_MODE_UPDATED',
      (evt) => {
        if (typeof evt.payload?.isGhostMode === 'boolean') {
          setSilentGhostMode(evt.payload.isGhostMode);
        }
      }
    );
    const unsubSettings = eventBus.subscribe<{ key?: string; value?: boolean }>(
      'SETTINGS_PREF_UPDATED',
      (evt) => {
        if (evt.payload?.key === 'sound' && typeof evt.payload.value === 'boolean') {
          setIsSoundEnabled(evt.payload.value);
        } else if (evt.payload?.key === 'dataSaver' && typeof evt.payload.value === 'boolean') {
          setDataSaver(evt.payload.value);
        } else if (evt.payload?.key === 'supporterNotifyMin' && typeof evt.payload.value === 'boolean') {
          setSupporterNotifyMinReached(evt.payload.value);
        }
      }
    );
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === SUPPORTER_GHOST_MODE_KEY) setSilentGhostMode(readGhostModeStorage());
      if (!e.key || e.key === DATA_SAVER_KEY) setDataSaver(readDataSaverStorage());
      if (!e.key || e.key === SUPPORTER_NOTIFY_MIN_KEY) {
        setSupporterNotifyMinReached(readSupporterNotifyMinStorage());
      }
      if (!e.key || e.key === SOUND_PREF_KEY) setIsSoundEnabled(readNotificationSoundStorage());
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      unsubGhost();
      unsubSettings();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const handleLanguageChange = useCallback(
    (nextLang: Language) => {
      setLang?.(nextLang);
      if (nextLang !== 'ar') {
        triggerGoogleWebTranslate(nextLang);
      }
    },
    [setLang]
  );

  const handleToggleDataSaver = useCallback((val: boolean) => {
    setDataSaver(val);
    writeDataSaverStorage(val);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'dataSaver', value: val });
  }, []);

  const handleToggleSupporterNotify = useCallback((val: boolean) => {
    setSupporterNotifyMinReached(val);
    writeSupporterNotifyMinStorage(val);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'supporterNotifyMin', value: val });
  }, []);

  const handleToggleSound = useCallback((val: boolean) => {
    setIsSoundEnabled(val);
    writeNotificationSoundStorage(val);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'sound', value: val });
  }, []);

  const handleToggleGhostMode = useCallback((val: boolean) => {
    setSilentGhostMode(val);
    writeGhostModeStorage(val);
    void v1ApiClient.toggleGhostModeV1(role, val).then((res) => {
      if (res.conflict) {
        void v1ApiClient.fetchProfileV1(role, { lang: lang === 'en' ? 'en' : 'ar' }).then((latest) => {
          if (latest.success && latest.profile && typeof latest.profile.isGhostMode === 'boolean') {
            setSilentGhostMode(latest.profile.isGhostMode);
            writeGhostModeStorage(latest.profile.isGhostMode);
          }
        });
      }
    });
  }, [role, lang]);

  const handlePurgeTempCache = useCallback(async () => {
    await cronSterilizationService.executeSterilizationCycle();
    setTempCachePurgedNotice(true);
  }, []);

  const handleExecuteClearSupporterCache = useCallback(() => {
    clearSupporterCacheStorage();
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(true);
  }, []);

  const handleRunServerSweeper = useCallback(async () => {
    if (!canAccessDevSandbox(role)) return;
    const res = await apiAdapter.triggerCronSweeper();
    setServerSweeperResult(res.descriptionAr || res.status);
  }, [role]);

  const handleSelectSandboxRole = useCallback(
    (nextRole: UserRole) => {
      if (!canSimulateTargetRole(role, nextRole)) return;
      if (governanceAuthService.isProtectedRole(role) && !governanceAuthService.getSandboxOriginRole()) {
        governanceAuthService.stashSandboxOrigin(role);
      }
      setRole(nextRole, { fromSandbox: true });
      setGovSessionNonce((n) => n + 1);
      if (currentTab && !canAccessTab(currentTab, nextRole)) {
        onNavigateTab?.('home');
        syncBrowserUrlForHeaderNavigation('home');
      }
    },
    [role, setRole, currentTab, onNavigateTab]
  );

  const handleRestoreSandboxOrigin = useCallback(() => {
    const origin = governanceAuthService.restoreSandboxOrigin();
    if (!origin) return;
    setRole(origin, { fromSandbox: true });
    setGovSessionNonce((n) => n + 1);
  }, [setRole]);

  const handleVerifyAuditorMfa = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (role !== 'AUDITOR') return;
      setAuditorAuthError(null);
      setIsAuditorSubmitting(true);
      try {
        if (auditorMfaStep === 'PIN') {
          const challenge = await governanceAuthService.requestMfaChallenge('AUDITOR', auditorPin);
          if (challenge.mfaRequired && challenge.challengeId) {
            setAuditorMfaChallengeId(challenge.challengeId);
            setAuditorMfaDevPreview(challenge.devOtpPreview || null);
            setAuditorMfaCode('');
            setAuditorMfaStep('MFA');
          } else {
            setAuditorAuthError(challenge.error || 'تعذر بدء تحدي المصادقة الثنائية.');
          }
          return;
        }
        const verified = await governanceAuthService.authenticateGovernanceSession('AUDITOR', auditorPin, {
          challengeId: auditorMfaChallengeId || undefined,
          mfaCode: auditorMfaCode,
        });
        if (verified.success) {
          setAuditorPin('');
          setAuditorMfaCode('');
          setAuditorMfaStep('PIN');
          setAuditorMfaChallengeId(null);
          setAuditorMfaDevPreview(null);
          setGovSessionNonce((n) => n + 1);
        } else {
          setAuditorAuthError(verified.error || 'فشل التحقق الثنائي.');
        }
      } finally {
        setIsAuditorSubmitting(false);
      }
    },
    [role, auditorMfaStep, auditorPin, auditorMfaChallengeId, auditorMfaCode]
  );

  const handleResetAuditorMfa = useCallback(() => {
    setAuditorMfaStep('PIN');
    setAuditorMfaCode('');
    setAuditorMfaChallengeId(null);
    setAuditorMfaDevPreview(null);
    setAuditorAuthError(null);
  }, []);

  const handleLogoutGovernanceSession = useCallback(() => {
    governanceAuthService.clearGovernanceSession(role);
    setAuditorMfaStep('PIN');
    setAuditorMfaCode('');
    setGovSessionNonce((n) => n + 1);
  }, [role]);

  const profileEditTarget = useMemo(() => {
    const target = getProfileEditTargetForRole(role);
    if (role === 'CONTENT_SUPPORTER' && !isContentSupporterAccountOpened(readContentSupporterProfileFromDisk())) {
      return {
        supported: true,
        targetTab: 'contentSupporterRegister',
        navigationContext: { source: 'settings_edit_profile' },
      };
    }
    return target;
  }, [role, isOpen]);

  const navigateFromSettings = useCallback(
    (targetTab: string, context?: Record<string, unknown>) => {
      if (!canAccessTab(targetTab, role)) return;
      onNavigateTab?.(targetTab, context);
      syncBrowserUrlForHeaderNavigation(targetTab);
      if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      onClose();
    },
    [role, onNavigateTab, onClose]
  );

  const handleEditMyProfile = useCallback(() => {
    if (!profileEditTarget.supported) return;
    navigateFromSettings(profileEditTarget.targetTab, profileEditTarget.navigationContext);
  }, [profileEditTarget, navigateFromSettings]);

  return {
    labels,
    visibleTabs,
    activeTab,
    setActiveTab,
    dataSaver,
    supporterNotifyMinReached,
    isSoundEnabled,
    silentGhostMode,
    confirmClearSupporterCache,
    setConfirmClearSupporterCache,
    supporterCachePurgedNotice,
    tempCachePurgedNotice,
    serverSweeperResult,
    isGovernanceVerified,
    sandboxOriginRole,
    showDevSandbox,
    sandboxRoles,
    publisherSummary,
    profileEditTarget,
    auditorPin,
    setAuditorPin,
    auditorMfaStep,
    auditorMfaCode,
    setAuditorMfaCode,
    auditorMfaDevPreview,
    auditorAuthError,
    isAuditorSubmitting,
    handleLanguageChange,
    handleToggleDataSaver,
    handleToggleSupporterNotify,
    handleToggleSound,
    handleToggleGhostMode,
    handlePurgeTempCache,
    handleExecuteClearSupporterCache,
    handleRunServerSweeper,
    handleSelectSandboxRole,
    handleRestoreSandboxOrigin,
    handleVerifyAuditorMfa,
    handleResetAuditorMfa,
    handleLogoutGovernanceSession,
    navigateFromSettings,
    handleEditMyProfile,
    canSimulateRole: (target: UserRole) => canSimulateTargetRole(role, target),
  };
}
