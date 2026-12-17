import { useState, useEffect, useCallback } from 'react';
import { Language, UserRole } from '../types';
import { canAccessTab } from '../lib/roleGuard';
import { syncBrowserUrlForHeaderNavigation } from '../lib/headerNavigationUtils';
import { clearLegacyGoogTransCookie } from '../lib/appSettingsConfig';

/**
 * Sovereign Header Connectivity, Language & Arterial Navigation Control Hook
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 * [CMD-2026-1118-HEADER-ARTERIAL-NAV-212]
 */
export function useHeaderDropdown() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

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
    handleLanguageSelect,
    dispatchHeaderNavigation,
  };
}
