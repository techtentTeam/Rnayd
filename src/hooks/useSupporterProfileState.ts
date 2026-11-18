import { useState, useEffect, useCallback } from 'react';
import {
  getInitialSupporterProfile,
  SupporterProfileData,
} from '../components/SupporterPortal/supporterMockData';
import { AccountTabType } from '../types';
import { eventBus } from '../services/eventBus';
import {
  mergeSupporterProfileOnDisk,
  normalizeChannelIdList,
  readGhostModeStorage,
  readSupporterProfileFromDisk,
  writeGhostModeStorage,
} from '../lib/supporterStorageSync';

const SUPPORTER_LOGGED_IN_KEY = 'noor_supporter_logged_in';
const SUPPORTER_ACCOUNT_TAB_KEY = 'noor_supporter_account_tab';
const VALID_ACCOUNT_TABS: readonly AccountTabType[] = [
  'overview',
  'explore',
  'media',
  'guidance',
  'timeline',
  'impact',
  'certificates',
  'vault',
];

export interface UseSupporterProfileStateParams {
  isAr: boolean;
}

export function useSupporterProfileState({ isAr }: UseSupporterProfileStateParams) {
  // Supporter Account / Auth State (persisted per session across tab switches)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SUPPORTER_LOGGED_IN_KEY) === 'true';
    } catch (err) {
      console.error('Error reading supporter auth session:', err);
      return false;
    }
  });

  const [accountTab, setAccountTab] = useState<AccountTabType>(() => {
    if (typeof window === 'undefined') return 'overview';
    try {
      const saved = window.sessionStorage.getItem(SUPPORTER_ACCOUNT_TAB_KEY) as AccountTabType | null;
      return saved && VALID_ACCOUNT_TABS.includes(saved) ? saved : 'overview';
    } catch (err) {
      console.error('Error reading supporter tab session:', err);
      return 'overview';
    }
  });

  const [isConceptGuideOpen, setIsConceptGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(SUPPORTER_LOGGED_IN_KEY, String(isLoggedIn));
    } catch (err) {
      console.error('Error persisting supporter auth session:', err);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(SUPPORTER_ACCOUNT_TAB_KEY, accountTab);
    } catch (err) {
      console.error('Error persisting supporter tab session:', err);
    }
  }, [accountTab]);

  // Listen for custom tab changes from contextual mobile navigation bar (Protocol 43 & Anti-Echo Guard)
  useEffect(() => {
    const handleTabChange = (e: Event) => {
      const customEvent = e as CustomEvent<AccountTabType>;
      if (customEvent.detail && VALID_ACCOUNT_TABS.includes(customEvent.detail)) {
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

  // Safe Hydration for Ghost Mode SSOT
  const [isGhostMode, setIsGhostMode] = useState<boolean>(() => readGhostModeStorage());

  // Supporter Personal Profile State
  const [supporterProfile, setSupporterProfile] = useState<SupporterProfileData>(() => {
    let initial = getInitialSupporterProfile(isAr);
    const parsed = readSupporterProfileFromDisk();
    if (Object.keys(parsed).length > 0) {
      initial = { ...initial, ...parsed };
    }
    return {
      ...initial,
      sponsoredPublisherIds: normalizeChannelIdList(initial.sponsoredPublisherIds),
    };
  });

  // Merge custom fields safely without clobbering external profile attributes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      try {
        const currentDisk = readSupporterProfileFromDisk();
        const isIdentical =
          currentDisk.name === supporterProfile.name &&
          currentDisk.titleRole === supporterProfile.titleRole &&
          currentDisk.avatar === supporterProfile.avatar &&
          JSON.stringify(currentDisk.sponsoredPublisherIds || []) ===
            JSON.stringify(supporterProfile.sponsoredPublisherIds || []);

        if (!isIdentical) {
          mergeSupporterProfileOnDisk(
            {
              name: supporterProfile.name,
              titleRole: supporterProfile.titleRole,
              avatar: supporterProfile.avatar,
              sponsoredPublisherIds: supporterProfile.sponsoredPublisherIds,
            },
            { silent: true }
          );
        }
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [supporterProfile]);

  // Cross-sector synchronization for channels, profile updates, cache reset & ghost mode
  useEffect(() => {
    const unsubChannels = eventBus.subscribe('SUPPORTED_CHANNELS_UPDATED', (event: any) => {
      const channelIds = event.payload?.channelIds;
      if (Array.isArray(channelIds)) {
        const normalized = normalizeChannelIdList(channelIds);
        setSupporterProfile((prev) => {
          if (
            prev.sponsoredPublisherIds.length === normalized.length &&
            prev.sponsoredPublisherIds.every((id, idx) => id === normalized[idx])
          ) {
            return prev;
          }
          return { ...prev, sponsoredPublisherIds: normalized };
        });
      }
    });

    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', (event: any) => {
      const updated = event.payload?.profile;
      if (updated && typeof updated === 'object') {
        setSupporterProfile((prev) => ({
          ...prev,
          ...updated,
          sponsoredPublisherIds:
            updated.sponsoredPublisherIds !== undefined
              ? normalizeChannelIdList(updated.sponsoredPublisherIds)
              : prev.sponsoredPublisherIds,
        }));
      }
    });

    const unsubCacheCleared = eventBus.subscribe('SUPPORTER_CACHE_CLEARED', () => {
      setSupporterProfile((prev) => ({ ...prev, sponsoredPublisherIds: [] }));
    });

    const unsubGhost = eventBus.subscribe('GHOST_MODE_UPDATED', (event: any) => {
      if (typeof event.payload?.isGhostMode === 'boolean') {
        setIsGhostMode(event.payload.isGhostMode);
      }
    });

    return () => {
      unsubChannels();
      unsubProfile();
      unsubCacheCleared();
      unsubGhost();
    };
  }, []);

  // Handle Ghost Mode Toggle
  const handleToggleGhostMode = useCallback(() => {
    setIsGhostMode((prev) => {
      const nextVal = !prev;
      writeGhostModeStorage(nextVal);
      return nextVal;
    });
  }, []);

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
