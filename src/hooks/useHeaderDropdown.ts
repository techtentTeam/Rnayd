import { useState, useEffect, useCallback } from 'react';
import { Language } from '../types';
import { triggerGoogleWebTranslate } from '../services/translationService';

/**
 * Sovereign Header Connectivity & Language Control Hook
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * [CMD-2026-1117-HEADER-NOTIF-P12-L99-206]
 * Amputated unused role dropdown dead state; retains network status & service language dispatch.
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
      if (selectedLang !== 'ar') {
        triggerGoogleWebTranslate(selectedLang);
      }
    },
    []
  );

  return {
    isOnline,
    handleLanguageSelect,
  };
}
