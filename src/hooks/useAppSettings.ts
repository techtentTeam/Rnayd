import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { FairEngineWeights, Language, Publisher, UserRole } from '../types';
import { canAccessTab, VALID_USER_ROLES } from '../lib/roleGuard';
import { syncBrowserUrlForHeaderNavigation } from '../lib/headerNavigationUtils';
import {
  clearContentSupporterChannelsStorage, clearSupporterCacheStorage, readGhostModeStorage,
  SUPPORTER_GHOST_MODE_KEY, writeGhostModeStorage,
} from '../lib/supporterStorageSync';
import { eventBus } from '../services/eventBus';
import { cronSterilizationService } from '../services/cronSterilizationService';
import { apiAdapter } from '../services/apiAdapter';
import { v1ApiClient } from '../services/v1ApiClient';
import { governanceAuthService } from '../services/governanceAuthService';
import {
  canAccessDevSandbox, canSimulateTargetRole, clearLegacyGoogTransCookie,
  executeAuditorMfaStep, getDefaultSettingsTab, getVisibleSettingsTabs, readDataSaverStorage,
  readNotificationSoundStorage, readSupporterNotifyMinStorage, resolveLivePublisherSummary,
  resolveSettingsPersona, resolveSettingsProfileTarget, resolveSettingsSessionFlags,
  resolveSettingsStorageScope, SETTINGS_SCOPED_PREFIX, SettingsTab, writeDataSaverStorage,
  writeNotificationSoundStorage, writeSupporterNotifyMinStorage,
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
 * Yellow-Zone Hook for Isolated Persona Header Settings
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export function useAppSettings({
  isOpen, onClose, lang, setLang, role, setRole,
  currentTab, onNavigateTab, publishers, fairEngineWeights,
}: UseAppSettingsArgs) {
  const labels = useMemo(() => getAppSettingsLabels(lang), [lang]);
  const [govSessionNonce, setGovSessionNonce] = useState(0);

  const sessionFlags = useMemo(() => resolveSettingsSessionFlags(), [role, isOpen, govSessionNonce]);
  const persona = useMemo(() => resolveSettingsPersona(role, sessionFlags), [role, sessionFlags]);
  const settingsScope = useMemo(
    () => resolveSettingsStorageScope(persona, sessionFlags),
    [persona, sessionFlags]
  );
  const personaBadgeLabel = labels.personaLabels[persona];
  const canShowPwaSetup = persona !== 'VISITOR';
  const editProfileDescription =
    labels.editProfileDescByPersona[persona] || labels.editProfileDesc;
  const visibleTabs = useMemo(
    () => getVisibleSettingsTabs(role, sessionFlags),
    [role, sessionFlags, isOpen, govSessionNonce]
  );

  const [activeTab, setActiveTab] = useState<SettingsTab>(() =>
    getDefaultSettingsTab(role, resolveSettingsSessionFlags())
  );
  const [dataSaver, setDataSaver] = useState<boolean>(() => readDataSaverStorage(settingsScope));
  const [supporterNotifyMinReached, setSupporterNotifyMinReached] = useState<boolean>(() =>
    readSupporterNotifyMinStorage(settingsScope)
  );
  const [isSoundEnabled, setIsSoundEnabled] = useState<boolean>(() =>
    readNotificationSoundStorage(settingsScope)
  );
  const [silentGhostMode, setSilentGhostMode] = useState<boolean>(() => readGhostModeStorage());

  const [confirmClearSupporterCache, setConfirmClearSupporterCache] = useState(false);
  const [supporterCachePurgedNotice, setSupporterCachePurgedNotice] = useState(false);
  const [tempCachePurgedNotice, setTempCachePurgedNotice] = useState(false);
  const [serverSweeperResult, setServerSweeperResult] = useState<string | null>(null);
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
    [publishers, fairEngineWeights, isOpen, govSessionNonce]
  );
  const profileEditTarget = useMemo(
    () => resolveSettingsProfileTarget(role, sessionFlags.hasContentSupporterAccount, sessionFlags),
    [role, sessionFlags]
  );

  // Sync active tab cleanly when persona, visibility, or governance auth changes
  useEffect(() => {
    const preferred = getDefaultSettingsTab(role, sessionFlags);
    setActiveTab(visibleTabs.includes(preferred) ? preferred : 'GENERAL');
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(false);
  }, [role, sessionFlags, visibleTabs, govSessionNonce]);

  useEffect(() => {
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(false);
  }, [activeTab]);

  // Real Data Saver DOM class sync
  useEffect(() => {
    setDataSaver(readDataSaverStorage(settingsScope));
    setSupporterNotifyMinReached(readSupporterNotifyMinStorage(settingsScope));
    setIsSoundEnabled(readNotificationSoundStorage(settingsScope));
  }, [settingsScope]);

  // Real Data Saver DOM class sync
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('data-saver-active', dataSaver);
    }
  }, [dataSaver]);

  // Resync live storage + gated V1 server profile on modal open + Escape handler
  useEffect(() => {
    if (!isOpen) return;
    setDataSaver(readDataSaverStorage(settingsScope));
    setSupporterNotifyMinReached(readSupporterNotifyMinStorage(settingsScope));
    setIsSoundEnabled(readNotificationSoundStorage(settingsScope));
    setSilentGhostMode(readGhostModeStorage());
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(false);
    setTempCachePurgedNotice(false);
    setServerSweeperResult(null);
    setAuditorAuthError(null);

    if (governanceAuthService.isProtectedRole(role) && governanceAuthService.isAuthorizedSession(role)) {
      void governanceAuthService.verifyActiveSessionOnServer(role).then((status) => {
        if (!status.authenticated) setGovSessionNonce((n) => n + 1);
      });
    }

    if (
      (persona === 'SPONSOR' && sessionFlags.hasSponsorSession) ||
      isGovernanceVerified
    ) {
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
  }, [isOpen, onClose, role, persona, lang, settingsScope, sessionFlags.hasSponsorSession, isGovernanceVerified]);

  // Cross-module real-time eventBus + multi-tab storage synchronization
  useEffect(() => {
    const unsubGhost = eventBus.subscribe<{ isGhostMode?: boolean }>('GHOST_MODE_UPDATED', (evt) => {
      if (typeof evt.payload?.isGhostMode === 'boolean') setSilentGhostMode(evt.payload.isGhostMode);
    });
    const unsubSettings = eventBus.subscribe<{ key?: string; value?: boolean; scope?: string }>(
      'SETTINGS_PREF_UPDATED',
      (evt) => {
        if (evt.payload?.scope && evt.payload.scope !== settingsScope) return;
        if (evt.payload?.key === 'sound' && typeof evt.payload.value === 'boolean') {
          setIsSoundEnabled(evt.payload.value);
        } else if (evt.payload?.key === 'dataSaver' && typeof evt.payload.value === 'boolean') {
          setDataSaver(evt.payload.value);
        } else if (evt.payload?.key === 'supporterNotifyMin' && typeof evt.payload.value === 'boolean') {
          setSupporterNotifyMinReached(evt.payload.value);
        }
      }
    );
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', () => {
      setGovSessionNonce((n) => n + 1);
    });
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === SUPPORTER_GHOST_MODE_KEY) setSilentGhostMode(readGhostModeStorage());
      if (!e.key || e.key === `${SETTINGS_SCOPED_PREFIX}${settingsScope}`) {
        setDataSaver(readDataSaverStorage(settingsScope));
        setSupporterNotifyMinReached(readSupporterNotifyMinStorage(settingsScope));
        setIsSoundEnabled(readNotificationSoundStorage(settingsScope));
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => {
      unsubGhost();
      unsubSettings();
      unsubProfile();
      window.removeEventListener('storage', handleStorage);
    };
  }, [settingsScope]);

  const handleLanguageChange = useCallback((nextLang: Language) => {
    setLang?.(nextLang);
    clearLegacyGoogTransCookie();
  }, [setLang]);

  const handleToggleDataSaver = useCallback((val: boolean) => {
    setDataSaver(val);
    writeDataSaverStorage(val, settingsScope);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'dataSaver', value: val, scope: settingsScope });
  }, [settingsScope]);

  const handleToggleSupporterNotify = useCallback((val: boolean) => {
    setSupporterNotifyMinReached(val);
    writeSupporterNotifyMinStorage(val, settingsScope);
    eventBus.publish('SETTINGS_PREF_UPDATED', {
      key: 'supporterNotifyMin',
      value: val,
      scope: settingsScope,
    });
  }, [settingsScope]);

  const handleToggleSound = useCallback((val: boolean) => {
    setIsSoundEnabled(val);
    writeNotificationSoundStorage(val, settingsScope);
    eventBus.publish('SETTINGS_PREF_UPDATED', { key: 'sound', value: val, scope: settingsScope });
  }, [settingsScope]);

  const handleToggleGhostMode = useCallback((val: boolean) => {
    if (persona !== 'SPONSOR' || !sessionFlags.hasSponsorSession) return;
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
      } else if (!res.success && res.error !== 'NETWORK_FALLBACK') {
        setSilentGhostMode(!val);
        writeGhostModeStorage(!val);
      }
    });
  }, [persona, sessionFlags.hasSponsorSession, role, lang]);

  const handlePurgeTempCache = useCallback(async () => {
    if (!isGovernanceVerified || (persona !== 'AUDITOR' && persona !== 'ADMIN')) return;
    await cronSterilizationService.executeSterilizationCycle();
    setTempCachePurgedNotice(true);
  }, [isGovernanceVerified, persona]);

  const handleExecuteClearContentSupporterCache = useCallback(() => {
    if (!sessionFlags.hasContentSupporterAccount) return;
    clearContentSupporterChannelsStorage();
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(true);
  }, [sessionFlags.hasContentSupporterAccount]);

  const handleExecuteClearSponsorCache = useCallback(() => {
    if (!sessionFlags.hasSponsorSession) return;
    clearSupporterCacheStorage();
    setConfirmClearSupporterCache(false);
    setSupporterCachePurgedNotice(true);
  }, [sessionFlags.hasSponsorSession]);

  const handleRunServerSweeper = useCallback(async () => {
    if (!canAccessDevSandbox(role)) return;
    const res = await apiAdapter.triggerCronSweeper();
    setServerSweeperResult(res.descriptionAr || res.status);
  }, [role]);

  const handleSelectSandboxRole = useCallback((nextRole: UserRole) => {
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
  }, [role, setRole, currentTab, onNavigateTab]);

  const handleRestoreSandboxOrigin = useCallback(() => {
    const origin = governanceAuthService.restoreSandboxOrigin();
    if (!origin) return;
    setRole(origin, { fromSandbox: true });
    setGovSessionNonce((n) => n + 1);
  }, [setRole]);

  const handleVerifyAuditorMfa = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'AUDITOR') return;
    setAuditorAuthError(null);
    setIsAuditorSubmitting(true);
    try {
      const res = await executeAuditorMfaStep({
        step: auditorMfaStep, pin: auditorPin, challengeId: auditorMfaChallengeId, mfaCode: auditorMfaCode,
      });
      if (res.outcome === 'MFA_CHALLENGE') {
        setAuditorMfaChallengeId(res.challengeId || null);
        setAuditorMfaDevPreview(res.devOtpPreview || null);
        setAuditorMfaCode('');
        setAuditorMfaStep('MFA');
      } else if (res.outcome === 'AUTHENTICATED') {
        setAuditorPin('');
        setAuditorMfaCode('');
        setAuditorMfaStep('PIN');
        setAuditorMfaChallengeId(null);
        setAuditorMfaDevPreview(null);
        setGovSessionNonce((n) => n + 1);
      } else {
        setAuditorAuthError(res.error || 'فشل التحقق الثنائي.');
      }
    } finally {
      setIsAuditorSubmitting(false);
    }
  }, [role, auditorMfaStep, auditorPin, auditorMfaChallengeId, auditorMfaCode]);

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

  const navigateFromSettings = useCallback((targetTab: string, context?: Record<string, unknown>) => {
    if (!canAccessTab(targetTab, role)) return;
    if ((targetTab === 'admin' || targetTab === 'errors') && !isGovernanceVerified) return;
    onNavigateTab?.(targetTab, context);
    syncBrowserUrlForHeaderNavigation(targetTab);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    onClose();
  }, [role, isGovernanceVerified, onNavigateTab, onClose]);

  const handleEditMyProfile = useCallback(() => {
    if (!profileEditTarget.supported) return;
    navigateFromSettings(profileEditTarget.targetTab, profileEditTarget.navigationContext);
  }, [profileEditTarget, navigateFromSettings]);

  return {
    labels, persona, personaBadgeLabel, settingsScope, canShowPwaSetup, editProfileDescription,
    sessionFlags, visibleTabs, activeTab, setActiveTab,
    dataSaver, supporterNotifyMinReached, isSoundEnabled, silentGhostMode,
    confirmClearSupporterCache, setConfirmClearSupporterCache, supporterCachePurgedNotice,
    tempCachePurgedNotice, serverSweeperResult, isGovernanceVerified, sandboxOriginRole,
    showDevSandbox, sandboxRoles, publisherSummary, profileEditTarget,
    auditorPin, setAuditorPin, auditorMfaStep, auditorMfaCode, setAuditorMfaCode,
    auditorMfaDevPreview, auditorAuthError, isAuditorSubmitting,
    handleLanguageChange, handleToggleDataSaver, handleToggleSupporterNotify,
    handleToggleSound, handleToggleGhostMode, handlePurgeTempCache,
    handleExecuteClearContentSupporterCache, handleExecuteClearSponsorCache,
    handleRunServerSweeper, handleSelectSandboxRole, handleRestoreSandboxOrigin,
    handleVerifyAuditorMfa, handleResetAuditorMfa, handleLogoutGovernanceSession,
    navigateFromSettings, handleEditMyProfile,
    canSimulateRole: (target: UserRole) => canSimulateTargetRole(role, target),
  };
}
