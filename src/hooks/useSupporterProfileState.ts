import React, { useState, useEffect, useCallback } from 'react';
import {
  getInitialSupporterProfile,
  SupporterProfileData,
} from '../components/SupporterPortal/supporterMockData';
import { AccountTabType } from '../types';
import { eventBus } from '../services/eventBus';

export interface UseSupporterProfileStateParams {
  isAr: boolean;
}

export function useSupporterProfileState({ isAr }: UseSupporterProfileStateParams) {
  // Supporter Account / Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [accountTab, setAccountTab] = useState<AccountTabType>('overview');
  const [isConceptGuideOpen, setIsConceptGuideOpen] = useState(false);

  // Listen for custom tab changes from contextual mobile navigation bar (Protocol 43 & Anti-Echo Guard)
  useEffect(() => {
    const handleTabChange = (e: Event) => {
      const customEvent = e as CustomEvent<AccountTabType>;
      if (customEvent.detail) {
        setAccountTab((prev) => (prev === customEvent.detail ? prev : customEvent.detail));
      }
    };
    window.addEventListener('noor_supporter_tab_change', handleTabChange);
    return () => {
      window.removeEventListener('noor_supporter_tab_change', handleTabChange);
    };
  }, []);

  // Broadcast current active tab to contextual mobile navigation bar
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('noor_supporter_active_tab', { detail: accountTab }));
  }, [accountTab]);

  // Arterial Handshake: Respond immediately to inquiry ping from contextual mobile nav
  useEffect(() => {
    const handlePing = () => {
      window.dispatchEvent(new CustomEvent('noor_supporter_active_tab', { detail: accountTab }));
    };
    window.addEventListener('noor_supporter_ping_active_tab', handlePing);
    return () => {
      window.removeEventListener('noor_supporter_ping_active_tab', handlePing);
    };
  }, [accountTab]);

  // Safe Hydration for Next.js SSR
  const [isGhostMode, setIsGhostMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return localStorage.getItem('noor_supporter_ghost_mode') === 'true';
    } catch (err) {
      console.error('Error in Noor Al-Amani Module:', err);
      return false;
    }
  });

  // Supporter Personal Profile State
  const [supporterProfile, setSupporterProfile] = useState<SupporterProfileData>(() => {
    let initial = getInitialSupporterProfile(isAr);
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('noor_supporter_profile');
        if (saved) {
          const parsed = JSON.parse(saved);
          initial = { ...initial, ...parsed };
        }
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }
    }
    // Normalize IDs from pub-1 to pub-001 format
    const normalized = (initial.sponsoredPublisherIds || []).map((id) =>
      id.replace(/^pub-(\d)$/, 'pub-00$1')
    );
    return { ...initial, sponsoredPublisherIds: Array.from(new Set(normalized)) };
  });

  // Debounced profile persistence for custom fields, without triggering echo loops
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const timer = setTimeout(() => {
        try {
          const savedRaw = localStorage.getItem('noor_supporter_profile');
          const currentDisk = savedRaw ? JSON.parse(savedRaw) : {};
          // Only write if name, avatar, or role fields actually differ
          const isIdentical =
            currentDisk.name === supporterProfile.name &&
            currentDisk.titleRole === supporterProfile.titleRole &&
            currentDisk.avatar === supporterProfile.avatar &&
            JSON.stringify(currentDisk.sponsoredPublisherIds || []) ===
              JSON.stringify(supporterProfile.sponsoredPublisherIds || []);

          if (!isIdentical) {
            localStorage.setItem('noor_supporter_profile', JSON.stringify(supporterProfile));
          }
        } catch (err) {
          console.error('Error in Noor Al-Amani Module:', err);
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [supporterProfile]);

  // Synchronize with external changes to supported channels
  useEffect(() => {
    const unsub = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', (event: any) => {
      const channelIds = event.payload?.channelIds;
      if (Array.isArray(channelIds)) {
        setSupporterProfile((prev) => {
          if (
            prev.sponsoredPublisherIds.length === channelIds.length &&
            prev.sponsoredPublisherIds.every((id, idx) => id === channelIds[idx])
          ) {
            return prev;
          }
          return { ...prev, sponsoredPublisherIds: channelIds };
        });
      }
    });
    return () => unsub();
  }, []);

  // Handle Ghost Mode Toggle
  const handleToggleGhostMode = useCallback(() => {
    setIsGhostMode((prev) => {
      const nextVal = !prev;
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('noor_supporter_ghost_mode', String(nextVal));
        } catch (e) {
          console.error('Error in Noor Al-Amani Module:', e);
        }
      }
      return nextVal;
    });
  }, []);

  // Toggle Login state
  const handleToggleLogin = useCallback(() => {
    setIsLoggedIn((prev) => !prev);
  }, []);

  const setSponsorMode = useCallback(() => {
    setIsLoggedIn(true);
  }, []);

  const setSupporterMode = useCallback(() => {
    setIsLoggedIn(false);
  }, []);

  return {
    isLoggedIn,
    handleToggleLogin,
    setSponsorMode,
    setSupporterMode,
    accountTab,
    setAccountTab,
    isConceptGuideOpen,
    setIsConceptGuideOpen,
    isGhostMode,
    handleToggleGhostMode,
    supporterProfile,
    setSupporterProfile,
  };
}
