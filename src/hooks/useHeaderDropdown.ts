import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Language, UserRole } from '../types';
import { canAccessTab } from '../lib/roleGuard';
import { syncBrowserUrlForHeaderNavigation } from '../lib/headerNavigationUtils';
import { clearLegacyGoogTransCookie } from '../lib/appSettingsConfig';
import { apiAdapter } from '../services/apiAdapter';
import { cronSterilizationService } from '../services/cronSterilizationService';
import { eventBus } from '../services/eventBus';

export type HeaderImmunityStatus =
  | 'CHECKING'
  | 'VERIFIED_ACTIVE'
  | 'SYNC_PENDING'
  | 'SERVER_UNREACHABLE'
  | 'OFFLINE_RESILIENT'
  | 'STERILIZATION_WARNING';

export interface HeaderImmunitySummary {
  status: HeaderImmunityStatus;
  isOnline: boolean;
  serverReachable: boolean | null;
  isChecking: boolean;
  latencyMs: number | null;
  offlineQueueCount: number;
  hasSterilizationReport: boolean;
  sterilizationFailed: boolean;
}

interface UseHeaderDropdownOptions {
  isCurtainExpanded?: boolean;
}

/**
 * Sovereign Header Connectivity, Live Immunity & Arterial Navigation Control Hook
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-1218-LOWER-HEADER-IMMUNITY-258]
 * Zero idle /api/health boot probing (Protocol 88): probes lazily when curtain opens or on manual recheck.
 */
export function useHeaderDropdown(options: UseHeaderDropdownOptions = {}) {
  const { isCurtainExpanded = false } = options;

  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [serverReachable, setServerReachable] = useState<boolean | null>(null);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(() =>
    apiAdapter.getOfflineQueueCount()
  );
  const [sterilizationState, setSterilizationState] = useState<{
    hasReport: boolean;
    failed: boolean;
  }>(() => {
    const report = cronSterilizationService.getLastReport();
    return {
      hasReport: report !== null,
      failed: report?.status === 'FAILED',
    };
  });

  const probeSeqRef = useRef(0);

  const verifyImmunityNow = useCallback(async () => {
    const seq = ++probeSeqRef.current;
    const browserOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
    setIsOnline(browserOnline);
    setOfflineQueueCount(apiAdapter.getOfflineQueueCount());

    const lastReport = cronSterilizationService.getLastReport();
    setSterilizationState({
      hasReport: lastReport !== null,
      failed: lastReport?.status === 'FAILED',
    });

    if (!browserOnline) {
      setServerReachable(false);
      setLatencyMs(null);
      setIsChecking(false);
      return;
    }

    setIsChecking(true);
    const startedAt = Date.now();
    try {
      const posture = await apiAdapter.fetchSecurityPosture();
      if (probeSeqRef.current !== seq) return;
      const elapsed = Math.max(1, Date.now() - startedAt);
      setServerReachable(posture.reachable);
      setLatencyMs(posture.reachable ? elapsed : null);
    } catch {
      if (probeSeqRef.current !== seq) return;
      setServerReachable(false);
      setLatencyMs(null);
    } finally {
      if (probeSeqRef.current === seq) {
        setIsChecking(false);
        setOfflineQueueCount(apiAdapter.getOfflineQueueCount());
      }
    }
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (isCurtainExpanded) {
        void verifyImmunityNow();
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
      setServerReachable(false);
      setLatencyMs(null);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isCurtainExpanded, verifyImmunityNow]);

  useEffect(() => {
    if (!isCurtainExpanded) return;
    void verifyImmunityNow();
  }, [isCurtainExpanded, verifyImmunityNow]);

  useEffect(() => {
    const unsubAudit = eventBus.subscribe('AUDIT_LOG_ADDED', (event) => {
      const payload = event.payload as { action?: string } | undefined;
      if (payload?.action === 'DATABASE_STERILIZATION_CRON') {
        const lastReport = cronSterilizationService.getLastReport();
        setSterilizationState({
          hasReport: lastReport !== null,
          failed: lastReport?.status === 'FAILED',
        });
        setOfflineQueueCount(apiAdapter.getOfflineQueueCount());
      }
    });
    return () => {
      unsubAudit();
    };
  }, []);

  const immunitySummary = useMemo<HeaderImmunitySummary>(() => {
    let status: HeaderImmunityStatus = 'CHECKING';
    if (!isOnline) {
      status = 'OFFLINE_RESILIENT';
    } else if (isChecking && serverReachable === null) {
      status = 'CHECKING';
    } else if (serverReachable === false) {
      status = 'SERVER_UNREACHABLE';
    } else if (offlineQueueCount > 0) {
      status = 'SYNC_PENDING';
    } else if (sterilizationState.failed) {
      status = 'STERILIZATION_WARNING';
    } else if (serverReachable === true) {
      status = 'VERIFIED_ACTIVE';
    }

    return {
      status,
      isOnline,
      serverReachable,
      isChecking,
      latencyMs,
      offlineQueueCount,
      hasSterilizationReport: sterilizationState.hasReport,
      sterilizationFailed: sterilizationState.failed,
    };
  }, [
    isOnline,
    isChecking,
    serverReachable,
    latencyMs,
    offlineQueueCount,
    sterilizationState.hasReport,
    sterilizationState.failed,
  ]);

  const handleLanguageSelect = useCallback(
    (selectedLang: Language, onSetLang: (lang: Language) => void) => {
      onSetLang(selectedLang);
      clearLegacyGoogTransCookie();
    },
    []
  );

  const dispatchHeaderNavigation = useCallback(
    (
      targetTab: string,
      role: UserRole,
      onNavigate: (tab: string, context?: Record<string, unknown>) => void,
      context?: Record<string, unknown>
    ) => {
      if (!canAccessTab(targetTab, role)) {
        return;
      }
      onNavigate(targetTab, context);
      syncBrowserUrlForHeaderNavigation(targetTab);
    },
    []
  );

  return {
    isOnline,
    immunitySummary,
    verifyImmunityNow,
    handleLanguageSelect,
    dispatchHeaderNavigation,
  };
}
