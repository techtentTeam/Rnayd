import { useCallback, useEffect, useState } from 'react';
import { checkIsStandalone, detectDeviceOS, SupportedOS } from '../lib/pwaGuidance';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => checkIsStandalone());
  const [isConfirmedInstalled, setIsConfirmedInstalled] = useState<boolean>(() => {
    try {
      if (typeof window === 'undefined') return false;
      return localStorage.getItem('noor_pwa_installed') === 'true';
    } catch {
      return false;
    }
  });
  const [deviceOS] = useState<SupportedOS>(() => detectDeviceOS());

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setIsConfirmedInstalled(true);
      try {
        localStorage.setItem('noor_pwa_installed', 'true');
      } catch (err) {
        console.error('Error saving PWA status:', err);
      }
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setIsStandalone(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleDisplayModeChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleDisplayModeChange);
      }
    };
  }, []);

  const triggerNativeInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsConfirmedInstalled(true);
        try {
          localStorage.setItem('noor_pwa_installed', 'true');
        } catch (e) {
          console.warn('Failed to persist PWA state to localStorage', e);
        }
        setDeferredPrompt(null);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error during native install prompt:', err);
      return false;
    }
  }, [deferredPrompt]);

  const confirmInstalledLocally = useCallback(() => {
    setIsConfirmedInstalled(true);
    try {
      localStorage.setItem('noor_pwa_installed', 'true');
    } catch (err) {
      console.error('Error saving PWA confirmation:', err);
    }
  }, []);

  return {
    canNativeInstall: Boolean(deferredPrompt),
    isStandalone,
    isConfirmedInstalled,
    deviceOS,
    triggerNativeInstall,
    confirmInstalledLocally,
  };
}
