import { useState, useCallback, useMemo, useEffect } from 'react';
import { Language, Publisher } from '../types';
import { governanceAuthService, type SovereignPortalProfile } from '../services/governanceAuthService';
import { v1ApiClient } from '../services/v1ApiClient';
import {
  activateOwnerDevSectorAccess,
  createOwnerDevMockProfile,
  OwnerDevSectorTarget,
} from '../services/publisherDevProfiles';
import { getPublisherDictionary } from '../lib/i18n/publisher';
import { isOwnerDevPortalEnabled } from '../lib/devSandboxGate';
import { canonicalizeEmail, normalizePhoneDigits } from '../lib/identityNormalization';

export const PUB_AUTH_MODE_KEY = 'noor_publisher_auth_mode';
export const PUB_LOGGED_IN_KEY = 'noor_publisher_logged_in';
export const PUB_PROFILE_SESSION_KEY = 'noor_publisher_session_profile';
export const PUB_VERIFIED_ACCOUNT_KEY = 'noor_publisher_verified_account';
export const PUB_ACTIVE_CHANNEL_KEY = 'noor_publisher_active_channel_id';
export const PUB_FORM_DRAFT_KEY = 'noor_publisher_form_draft_v1';

export interface VerifiedPublisherAccount {
  id: string;
  name: string;
  email: string;
  mainRegion?: string;
}

export type PublisherAuthMode = 'OVERVIEW' | 'LOGIN' | 'REGISTER';

export function readStorageJson<T>(storage: Storage | undefined, key: string, fallback: T): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface UsePublisherSessionPortfolioProps {
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  isAr?: boolean;
  lang?: Language;
  defaultLocationGaza?: string;
  pendingSubscribersText?: string;
  onFlashSuccessMsg?: (msg: string, durationMs?: number) => void;
}

export function usePublisherSessionPortfolio({
  publishers,
  setPublishers,
  isAr = true,
  lang,
  defaultLocationGaza = 'غزة',
  onFlashSuccessMsg,
}: UsePublisherSessionPortfolioProps) {
  const pDict = useMemo(() => getPublisherDictionary(lang, isAr), [lang, isAr]);
  const [authMode, setAuthMode] = useState<PublisherAuthMode>(() => {
    if (typeof window === 'undefined') return 'OVERVIEW';
    try {
      const saved = window.sessionStorage.getItem(PUB_AUTH_MODE_KEY);
      return saved === 'LOGIN' || saved === 'REGISTER' ? saved : 'OVERVIEW';
    } catch {
      return 'OVERVIEW';
    }
  });

  const [isPublisherLoggedIn, setIsPublisherLoggedIn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
      return hasToken && window.sessionStorage.getItem(PUB_LOGGED_IN_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [loggedInPublisher, setLoggedInPublisher] = useState<Publisher | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
      if (!hasToken || window.sessionStorage.getItem(PUB_LOGGED_IN_KEY) !== 'true') {
        return null;
      }
      return readStorageJson<Publisher | null>(window.sessionStorage, PUB_PROFILE_SESSION_KEY, null);
    } catch {
      return null;
    }
  });

  const [activeChannelId, setActiveChannelId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
      if (!hasToken || window.sessionStorage.getItem(PUB_LOGGED_IN_KEY) !== 'true') {
        return null;
      }
      return window.sessionStorage.getItem(PUB_ACTIVE_CHANNEL_KEY);
    } catch {
      return null;
    }
  });

  const [verifiedAccount, setVerifiedAccount] = useState<VerifiedPublisherAccount | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
      if (!hasToken || window.sessionStorage.getItem(PUB_LOGGED_IN_KEY) !== 'true') {
        return null;
      }
      return readStorageJson<VerifiedPublisherAccount | null>(window.sessionStorage, PUB_VERIFIED_ACCOUNT_KEY, null);
    } catch {
      return null;
    }
  });

  const [showOwnerDevModal, setShowOwnerDevModal] = useState(false);
  const [devBypassLoadingSector, setDevBypassLoadingSector] = useState<OwnerDevSectorTarget | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(PUB_AUTH_MODE_KEY, authMode);
      window.sessionStorage.setItem(PUB_LOGGED_IN_KEY, String(isPublisherLoggedIn));
      if (loggedInPublisher) {
        window.sessionStorage.setItem(PUB_PROFILE_SESSION_KEY, JSON.stringify(loggedInPublisher));
      } else {
        window.sessionStorage.removeItem(PUB_PROFILE_SESSION_KEY);
      }
      if (verifiedAccount) {
        window.sessionStorage.setItem(PUB_VERIFIED_ACCOUNT_KEY, JSON.stringify(verifiedAccount));
      } else {
        window.sessionStorage.removeItem(PUB_VERIFIED_ACCOUNT_KEY);
      }
      if (activeChannelId) {
        window.sessionStorage.setItem(PUB_ACTIVE_CHANNEL_KEY, activeChannelId);
      } else {
        window.sessionStorage.removeItem(PUB_ACTIVE_CHANNEL_KEY);
      }
    } catch {
      // Ignore restricted session storage
    }
  }, [authMode, isPublisherLoggedIn, loggedInPublisher, verifiedAccount, activeChannelId]);

  const clearPublisherSessionKeys = useCallback(() => {
    setIsPublisherLoggedIn(false);
    setLoggedInPublisher(null);
    setVerifiedAccount(null);
    setActiveChannelId(null);
    setAuthMode('OVERVIEW');
    try {
      if (typeof window !== 'undefined' && window.sessionStorage) {
        window.sessionStorage.removeItem(PUB_LOGGED_IN_KEY);
        window.sessionStorage.removeItem(PUB_PROFILE_SESSION_KEY);
        window.sessionStorage.removeItem(PUB_VERIFIED_ACCOUNT_KEY);
        window.sessionStorage.removeItem(PUB_ACTIVE_CHANNEL_KEY);
        window.sessionStorage.removeItem(PUB_FORM_DRAFT_KEY);
        window.sessionStorage.removeItem('noor_publisher_pending_submission_v1');
        window.sessionStorage.setItem(PUB_AUTH_MODE_KEY, 'OVERVIEW');
      }
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(PUB_FORM_DRAFT_KEY);
      }
    } catch {
      // Ignore restricted storage
    }
  }, []);

  const markVerifiedAccountSession = useCallback((profile: SovereignPortalProfile) => {
    setVerifiedAccount({
      id: profile.id,
      name: profile.name,
      email: profile.email,
      mainRegion: profile.mainRegion,
    });
    setIsPublisherLoggedIn(true);
  }, []);

  const hydrateMyChannelsFromServer = useCallback(
    async (fallbackProfileId?: string): Promise<{ success: boolean; publishers: Publisher[] }> => {
      const res = await v1ApiClient.fetchMyPublishersV1();
      if (!res.success || !Array.isArray(res.publishers)) {
        return { success: false, publishers: [] };
      }
      if (res.publishers.length === 0) {
        setLoggedInPublisher(null);
        setActiveChannelId(null);
        return { success: true, publishers: [] };
      }
      const serverChannels = res.publishers;
      setPublishers((prev) => {
        const byId = new Map(serverChannels.map((item) => [item.id, item]));
        const merged = prev.map((existing) =>
          byId.has(existing.id) ? { ...existing, ...byId.get(existing.id)! } : existing
        );
        const existingIds = new Set(prev.map((item) => item.id));
        const additions = serverChannels.filter((item) => !existingIds.has(item.id));
        return [...additions, ...merged];
      });

      setLoggedInPublisher((prev) => {
        if (!prev) return serverChannels[0];
        const exactMatch = serverChannels.find((c) => c.id === prev.id);
        if (exactMatch) return { ...prev, ...exactMatch };
        if (fallbackProfileId && prev.id === fallbackProfileId) return serverChannels[0];
        return serverChannels[0];
      });
      setActiveChannelId((prevId) => {
        if (!prevId || (fallbackProfileId && prevId === fallbackProfileId)) {
          return serverChannels[0].id;
        }
        return serverChannels.some((c) => c.id === prevId) ? prevId : serverChannels[0].id;
      });
      return { success: true, publishers: serverChannels };
    },
    [setPublishers]
  );

  useEffect(() => {
    if (!isPublisherLoggedIn) return;
    let active = true;
    const token = governanceAuthService.getAuthToken('PUBLISHER');
    if (!token) {
      clearPublisherSessionKeys();
      return;
    }

    void governanceAuthService.verifyActiveSessionOnServer('PUBLISHER').then((status) => {
      if (!active) return;
      if (!status.authenticated) {
        clearPublisherSessionKeys();
        return;
      }
      if (!status.unreachable) {
        void hydrateMyChannelsFromServer(loggedInPublisher?.id);
      }
    });

    return () => {
      active = false;
    };
  }, [clearPublisherSessionKeys, hydrateMyChannelsFromServer, isPublisherLoggedIn, loggedInPublisher?.id]);

  const publisherChannels = useMemo(() => {
    if (!loggedInPublisher) return [];
    const ownerId = loggedInPublisher.ownerIdentityId?.trim() || '';
    const email = canonicalizeEmail(loggedInPublisher.contactEmail);
    const phone = normalizePhoneDigits(loggedInPublisher.contactPhone);

    const matched = publishers.filter((p) => {
      if (p.id === loggedInPublisher.id) return true;
      if (ownerId && p.ownerIdentityId?.trim() === ownerId) return true;
      if (email && canonicalizeEmail(p.contactEmail) === email) return true;
      if (phone && normalizePhoneDigits(p.contactPhone) === phone) return true;
      return false;
    });

    if (!matched.some((p) => p.id === loggedInPublisher.id)) {
      matched.unshift(loggedInPublisher);
    }
    return matched.slice(0, 3);
  }, [loggedInPublisher, publishers]);

  const activeChannel = useMemo(() => {
    if (!loggedInPublisher) return null;
    const targetId = activeChannelId || loggedInPublisher.id;
    return publisherChannels.find((c) => c.id === targetId) || loggedInPublisher;
  }, [activeChannelId, loggedInPublisher, publisherChannels]);

  const setActiveChannel = useCallback((channel: Publisher) => {
    setActiveChannelId(channel.id);
    setLoggedInPublisher(channel);
  }, []);

  const handleOwnerQuickLogin = useCallback(
    async (role: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT' = 'OWNER') => {
      if (!isOwnerDevPortalEnabled()) return;
      const ownerPub = createOwnerDevMockProfile(role, isAr, defaultLocationGaza);
      try {
        await activateOwnerDevSectorAccess('PUBLISHER', { isAr, publisherId: ownerPub.id });
      } catch {
        return;
      }
      setIsPublisherLoggedIn(true);
      setLoggedInPublisher(ownerPub);
      setActiveChannelId(ownerPub.id);
      onFlashSuccessMsg?.(`👑 ${pDict.devSessionActivated} (${ownerPub.name})`, 3500);
      setAuthMode('OVERVIEW');
      setShowOwnerDevModal(false);
    },
    [defaultLocationGaza, isAr, onFlashSuccessMsg, pDict.devSessionActivated]
  );

  const handleOwnerDevSectorEnter = useCallback(
    async (sector: OwnerDevSectorTarget) => {
      if (!isOwnerDevPortalEnabled()) return;
      setDevBypassLoadingSector(sector);
      try {
        if (sector === 'PUBLISHER') {
          const ownerPub = createOwnerDevMockProfile('OWNER', isAr, defaultLocationGaza);
          await activateOwnerDevSectorAccess('PUBLISHER', { isAr, publisherId: ownerPub.id });
          setIsPublisherLoggedIn(true);
          setLoggedInPublisher(ownerPub);
          setActiveChannelId(ownerPub.id);
          setAuthMode('OVERVIEW');
          onFlashSuccessMsg?.(`👑 ${pDict.devPublisherActivated} (${ownerPub.name})`, 3500);
          setShowOwnerDevModal(false);
          return;
        }
        await activateOwnerDevSectorAccess(sector, { isAr });
        setShowOwnerDevModal(false);
      } catch {
        return;
      } finally {
        setDevBypassLoadingSector(null);
      }
    },
    [defaultLocationGaza, isAr, onFlashSuccessMsg, pDict.devPublisherActivated]
  );

  const activateVerifiedPublisherSession = useCallback(
    async (profile: SovereignPortalProfile): Promise<void> => {
      markVerifiedAccountSession(profile);
      const targetEmail = canonicalizeEmail(profile.email);
      const localMatch = publishers.find(
        (p) =>
          p.ownerIdentityId === profile.id ||
          (targetEmail && canonicalizeEmail(p.contactEmail) === targetEmail)
      );

      if (localMatch) {
        setLoggedInPublisher(localMatch);
        setActiveChannelId(localMatch.id);
        setAuthMode('OVERVIEW');
      }

      const hydrated = await hydrateMyChannelsFromServer(profile.id);
      if (hydrated.publishers.length > 0) {
        setAuthMode('OVERVIEW');
        onFlashSuccessMsg?.(`${pDict.loginSuccessWelcome} ${hydrated.publishers[0].name}`);
        return;
      }

      if (!hydrated.success && localMatch) {
        onFlashSuccessMsg?.(`${pDict.loginSuccessWelcome} ${localMatch.name}`);
        return;
      }

      setLoggedInPublisher(null);
      setActiveChannelId(null);
      setAuthMode('REGISTER');
      onFlashSuccessMsg?.(pDict.verifiedAccountNoChannelTitle, 4500);
    },
    [
      hydrateMyChannelsFromServer,
      markVerifiedAccountSession,
      onFlashSuccessMsg,
      pDict.loginSuccessWelcome,
      pDict.verifiedAccountNoChannelTitle,
      publishers,
    ]
  );

  return {
    authMode,
    setAuthMode,
    isPublisherLoggedIn,
    setIsPublisherLoggedIn,
    loggedInPublisher,
    setLoggedInPublisher,
    verifiedAccount,
    activeChannelId,
    setActiveChannelId,
    publisherChannels,
    activeChannel,
    setActiveChannel,
    clearPublisherSessionKeys,
    markVerifiedAccountSession,
    hydrateMyChannelsFromServer,
    activateVerifiedPublisherSession,
    showOwnerDevModal,
    setShowOwnerDevModal,
    devBypassLoadingSector,
    handleOwnerQuickLogin,
    handleOwnerDevSectorEnter,
  };
}
