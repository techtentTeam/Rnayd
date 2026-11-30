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
import { validateSupporterMediaProfile } from '../lib/profileSchemas';
import { v1ApiClient } from '../services/v1ApiClient';
import { governanceAuthService } from '../services/governanceAuthService';
import { parseAuthIntentFromUrl } from './useSovereignEmailAuth';

const SUPPORTER_LOGGED_IN_KEY = 'noor_supporter_logged_in';
const SUPPORTER_ACCOUNT_TAB_KEY = 'noor_supporter_account_tab';
const VALID_ACCOUNT_TABS: readonly AccountTabType[] = [
  'overview',
  'guidance',
  'my_media',
  'explore',
  'vault',
  'calculator',
  'radar',
];

export interface UseSupporterProfileStateParams {
  isAr: boolean;
}

export function useSupporterProfileState({ isAr }: UseSupporterProfileStateParams) {
  // Supporter Account / Auth State (persisted per session across tab switches)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      if (parseAuthIntentFromUrl('SUPPORTER')?.token) {
        window.sessionStorage.setItem(SUPPORTER_LOGGED_IN_KEY, 'false');
        return false;
      }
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
      if (parsed.role === 'CONTENT_SUPPORTER') {
        if (parsed.sponsoredPublisherIds !== undefined) {
          initial.sponsoredPublisherIds = normalizeChannelIdList(parsed.sponsoredPublisherIds);
        }
      } else {
        initial = { ...initial, ...parsed };
      }
    }
    return {
      ...initial,
      sponsoredPublisherIds: normalizeChannelIdList(initial.sponsoredPublisherIds),
    };
  });

  // Merge all 11+ custom supporter profile fields safely without clobbering external attributes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = setTimeout(() => {
      try {
        const currentDisk = readSupporterProfileFromDisk();
        const trackedFields: Array<keyof SupporterProfileData> = [
          'name',
          'email',
          'titleRole',
          'avatar',
          'publicChannelName',
          'platform',
          'contentCategory',
          'introVideoUrl',
          'videoUrl',
          'mainRegion',
          'targetTerritory',
          'statement',
          'country',
          'supporterCategory',
        ];
        const scalarChanged = trackedFields.some(
          (key) => (currentDisk[key] ?? '') !== (supporterProfile[key] ?? '')
        );
        const channelsChanged =
          JSON.stringify(currentDisk.sponsoredPublisherIds || []) !==
          JSON.stringify(supporterProfile.sponsoredPublisherIds || []);

        if (scalarChanged || channelsChanged) {
          mergeSupporterProfileOnDisk(
            {
              role: isLoggedIn ? 'CELEBRITY' : 'SUPPORTER',
              name: supporterProfile.name,
              email: supporterProfile.email,
              titleRole: supporterProfile.titleRole,
              avatar: supporterProfile.avatar,
              publicChannelName: supporterProfile.publicChannelName,
              platform: supporterProfile.platform,
              contentCategory: supporterProfile.contentCategory,
              introVideoUrl: supporterProfile.introVideoUrl,
              videoUrl: supporterProfile.videoUrl,
              mainRegion: supporterProfile.mainRegion,
              targetTerritory: supporterProfile.targetTerritory,
              statement: supporterProfile.statement,
              country: supporterProfile.country,
              supporterCategory: supporterProfile.supporterCategory,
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
      const sectorRole = event.payload?.sectorRole || updated?.role;
      if (updated && typeof updated === 'object') {
        if (sectorRole === 'CONTENT_SUPPORTER') {
          if (updated.sponsoredPublisherIds !== undefined) {
            setSupporterProfile((prev) => ({
              ...prev,
              sponsoredPublisherIds: normalizeChannelIdList(updated.sponsoredPublisherIds),
            }));
          }
          return;
        }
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

  // Hydrate server V1 profile & initial ETag on mount / auth change
  useEffect(() => {
    let active = true;
    const roleScope = isLoggedIn ? 'CELEBRITY' : 'SUPPORTER';
    void v1ApiClient
      .fetchProfileV1(roleScope, { lang: isAr ? 'ar' : 'en' })
      .then((res) => {
        if (!active || !res.success || !res.profile) return;
        const srv = res.profile as Record<string, unknown>;
        if (typeof srv.isGhostMode === 'boolean') {
          setIsGhostMode(srv.isGhostMode);
          writeGhostModeStorage(srv.isGhostMode);
        }
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn, isAr]);

  // Handle Ghost Mode Toggle (syncs both local SSOT & server redaction state with ETag reconciliation)
  const handleToggleGhostMode = useCallback(() => {
    const roleScope = isLoggedIn ? 'CELEBRITY' : 'SUPPORTER';
    setIsGhostMode((prev) => {
      const nextVal = !prev;
      writeGhostModeStorage(nextVal);
      void v1ApiClient.toggleGhostModeV1(roleScope, nextVal).then((res) => {
        if (res.conflict) {
          setMediaFormError(
            isAr
              ? 'تعارض إصدار (ETag 412): تم تحديث وضع الشبح من جلسة أخرى، جاري المزامنة.'
              : 'Version conflict (ETag 412): Ghost Mode updated elsewhere, syncing.'
          );
          void v1ApiClient.fetchProfileV1(roleScope, { lang: isAr ? 'ar' : 'en' });
        }
      });
      return nextVal;
    });
  }, [isAr, isLoggedIn]);

  const handleToggleLogin = useCallback(() => {
    setIsLoggedIn((prev) => {
      if (!prev) return false;
      governanceAuthService.clearGovernanceSession('SUPPORTER');
      governanceAuthService.clearGovernanceSession('CELEBRITY');
      return false;
    });
  }, []);

  const setSponsorMode = useCallback(() => {
    setIsLoggedIn(true);
  }, []);

  const setSupporterMode = useCallback(() => {
    setIsLoggedIn(false);
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.setItem(SUPPORTER_LOGGED_IN_KEY, 'false');
      }
    } catch {
      // Ignore restricted session storage
    }
    governanceAuthService.clearGovernanceSession('SUPPORTER');
    governanceAuthService.clearGovernanceSession('CELEBRITY');
  }, []);

  const [mediaFieldErrors, setMediaFieldErrors] = useState<Record<string, string>>({});
  const [mediaFormError, setMediaFormError] = useState<string | null>(null);

  const clearMediaValidationErrors = useCallback(() => {
    setMediaFieldErrors({});
    setMediaFormError(null);
  }, []);

  const saveSupporterMediaProfile = useCallback(
    (draft: SupporterProfileData): { success: boolean; profile?: SupporterProfileData } => {
      const validation = validateSupporterMediaProfile(
        draft as unknown as Record<string, unknown>,
        isAr
      );
      if (!validation.success || !validation.data) {
        setMediaFieldErrors(validation.fieldErrors);
        setMediaFormError(
          validation.firstError ||
            (isAr ? 'يرجى التحقق من الحقول المدخلة قبل الحفظ.' : 'Please check the highlighted fields.')
        );
        return { success: false };
      }

      setMediaFieldErrors({});
      setMediaFormError(null);

      const nextProfile: SupporterProfileData = {
        ...supporterProfile,
        ...draft,
        name: validation.data.name,
        email: validation.data.email,
        titleRole: validation.data.titleRole,
        publicChannelName: validation.data.publicChannelName,
        platform: validation.data.platform,
        contentCategory: validation.data.contentCategory,
        introVideoUrl: validation.data.introVideoUrl,
        videoUrl: validation.data.videoUrl,
        mainRegion: validation.data.mainRegion,
        targetTerritory: validation.data.targetTerritory,
        statement: validation.data.statement,
      };

      setSupporterProfile(nextProfile);
      mergeSupporterProfileOnDisk({
        name: nextProfile.name,
        email: nextProfile.email,
        titleRole: nextProfile.titleRole,
        avatar: nextProfile.avatar,
        publicChannelName: nextProfile.publicChannelName,
        platform: nextProfile.platform,
        contentCategory: nextProfile.contentCategory,
        introVideoUrl: nextProfile.introVideoUrl,
        videoUrl: nextProfile.videoUrl,
        mainRegion: nextProfile.mainRegion,
        targetTerritory: nextProfile.targetTerritory,
        statement: nextProfile.statement,
        country: nextProfile.country,
        supporterCategory: nextProfile.supporterCategory,
        sponsoredPublisherIds: nextProfile.sponsoredPublisherIds,
        updatedAt: new Date().toISOString(),
      });

      const roleScope = isLoggedIn ? 'CELEBRITY' : 'SUPPORTER';
      void v1ApiClient
        .syncProfileV1(roleScope, nextProfile as unknown as Record<string, unknown>, {
          mode: 'full_media',
          isGhostMode,
          lang: isAr ? 'ar' : 'en',
        })
        .then((res) => {
          if (res.conflict) {
            setMediaFormError(
              isAr
                ? 'تعارض إصدار (ETag 412): تم تعديل الملف من جلسة أخرى. يرجى إعادة المراجعة والحفظ.'
                : 'Version conflict (ETag 412): profile modified elsewhere. Refreshing latest version.'
            );
            void v1ApiClient.fetchProfileV1(roleScope, { lang: isAr ? 'ar' : 'en' });
          } else if (
            !res.success &&
            res.error &&
            res.error !== 'NETWORK_FALLBACK' &&
            res.error !== 'NO_SESSION_TOKEN'
          ) {
            setMediaFormError(res.error);
          }
        });

      return { success: true, profile: nextProfile };
    },
    [isAr, isGhostMode, isLoggedIn, supporterProfile]
  );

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
    mediaFieldErrors,
    mediaFormError,
    clearMediaValidationErrors,
    saveSupporterMediaProfile,
  };
}
