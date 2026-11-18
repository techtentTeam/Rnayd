import React from 'react';
import { Publisher } from '../types';
import { eventBus } from '../services/eventBus';
import { isDalalCandidate, isRaedaSuccess } from '../lib/monetizationEngine';
import { matchesUnifiedPublisherSearch } from '../lib/publisherSearchUtils';
import {
  normalizeChannelId,
  readSupporterProfileFromDisk,
  syncSupportedChannelsStorage,
} from '../lib/supporterStorageSync';

export type SupporterFilterTab = 'ALL' | 'ACTIVE' | 'FROZEN' | 'DALAL' | 'RAEDA';

interface UseContentSupporterAccountProps {
  publishers: Publisher[];
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  isAr: boolean;
}

export function useContentSupporterAccount({
  publishers,
  supportedChannelIds,
  onToggleSupport,
  onOpenPublisherLink,
  isAr,
}: UseContentSupporterAccountProps) {
  // 1. Sync internal supported IDs with local storage and props
  const [internalSupportedIds, setInternalSupportedIds] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('noor_supported_channels');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error in ContentSupporterPortalView localStorage:', e);
    }
    return publishers.length > 0 ? [publishers[0].id] : [];
  });

  // Keep in sync with external prop (including deliberate empty array [])
  const activeSupportedIds = React.useMemo(() => {
    if (Array.isArray(supportedChannelIds)) {
      return supportedChannelIds;
    }
    return internalSupportedIds;
  }, [supportedChannelIds, internalSupportedIds]);

  // 2. Frozen Channels State (تجميد الدعم مؤقتاً)
  const [frozenChannelIds, setFrozenChannelIds] = React.useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('noor_frozen_channels');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Error reading frozen channels:', e);
      return [];
    }
  });

  // 3. Supporter Account Profile (SSOT Live-Synced)
  const [supporterProfile, setSupporterProfile] = React.useState<{
    id?: string;
    name?: string;
    role?: string;
    joinedAt?: string;
    isGuest?: boolean;
  }>(() => {
    const parsed = readSupporterProfileFromDisk();
    if (Object.keys(parsed).length > 0) return parsed as any;
    return {
      id: 'sup-guest',
      name: isAr ? 'داعم إنساني' : 'Humanitarian Supporter',
      isGuest: true,
    };
  });

  React.useEffect(() => {
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', (event: any) => {
      if (event.payload?.profile) {
        setSupporterProfile((prev) => ({ ...prev, ...event.payload.profile }));
      }
    });
    const unsubCleared = eventBus.subscribe('SUPPORTER_CACHE_CLEARED', () => {
      setInternalSupportedIds([]);
      setFrozenChannelIds([]);
      setSupporterProfile((prev) => ({ ...prev }));
    });
    return () => {
      unsubProfile();
      unsubCleared();
    };
  }, []);

  // 4. User Feedback Notification Alert
  const [feedbackToast, setFeedbackToast] = React.useState<string | null>(null);

  // Auto-dismiss toast
  React.useEffect(() => {
    if (!feedbackToast) return;
    const timer = setTimeout(() => setFeedbackToast(null), 4000);
    return () => clearTimeout(timer);
  }, [feedbackToast]);

  const handleDismissToast = React.useCallback(() => {
    setFeedbackToast(null);
  }, []);

  // Resolve supported publishers list
  const supportedPublishers = React.useMemo(() => {
    const set = new Set(activeSupportedIds.map((id) => id.replace(/^pub-(\d)$/, 'pub-00$1')));
    return publishers.filter(
      (p) => set.has(p.id) || set.has(p.id.replace(/^pub-00/, 'pub-'))
    );
  }, [publishers, activeSupportedIds]);

  // Count active vs frozen
  const frozenCount = React.useMemo(() => {
    return supportedPublishers.filter((p) => frozenChannelIds.includes(p.id)).length;
  }, [supportedPublishers, frozenChannelIds]);

  const activeCount = supportedPublishers.length - frozenCount;

  const dalalCandidatesCount = React.useMemo(() => {
    return supportedPublishers.filter(isDalalCandidate).length;
  }, [supportedPublishers]);

  const raedaSuccessCount = React.useMemo(() => {
    return supportedPublishers.filter(isRaedaSuccess).length;
  }, [supportedPublishers]);

  // 5. Toolbar Filter & Search Query State
  const [filterTab, setFilterTab] = React.useState<SupporterFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  // 6. Memoized Displayed Publishers (Decoupled from UI)
  const displayedPublishers = React.useMemo(() => {
    return supportedPublishers.filter((pub) => {
      const isFrozen = frozenChannelIds.includes(pub.id);
      if (filterTab === 'ACTIVE' && isFrozen) return false;
      if (filterTab === 'FROZEN' && !isFrozen) return false;
      if (filterTab === 'DALAL' && !isDalalCandidate(pub)) return false;
      if (filterTab === 'RAEDA' && !isRaedaSuccess(pub)) return false;

      if (searchQuery.trim()) {
        return matchesUnifiedPublisherSearch(pub, searchQuery);
      }
      return true;
    });
  }, [supportedPublishers, frozenChannelIds, filterTab, searchQuery]);

  const handleToggleFreezeChannel = React.useCallback((channelId: string, channelName: string) => {
    setFrozenChannelIds((prev) => {
      const isCurrentlyFrozen = prev.includes(channelId);
      const next = isCurrentlyFrozen
        ? prev.filter((id) => id !== channelId)
        : [...prev, channelId];
      try {
        localStorage.setItem('noor_frozen_channels', JSON.stringify(next));
      } catch (e) {
        console.error('Error saving frozen channels:', e);
      }
      setFeedbackToast(
        isCurrentlyFrozen
          ? (isAr ? `تم استئناف الدعم لقناة "${channelName}" بنجاح!` : `Support resumed for "${channelName}"!`)
          : (isAr ? `تم تجميد الدعم مؤقتاً لقناة "${channelName}". يمكنك استئنافه في أي وقت.` : `Support frozen temporarily for "${channelName}".`)
      );
      return next;
    });
  }, [isAr]);

  const handleRemoveChannel = React.useCallback((channelId: string, channelName: string) => {
    const normalizedTarget = normalizeChannelId(channelId);
    if (onToggleSupport) {
      onToggleSupport(channelId);
    } else {
      const next = syncSupportedChannelsStorage(
        internalSupportedIds.filter((id) => normalizeChannelId(id) !== normalizedTarget)
      );
      setInternalSupportedIds(next);
      eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: next });
    }

    // Also remove from frozen if it was there
    setFrozenChannelIds((prev) => {
      if (!prev.includes(channelId)) return prev;
      const next = prev.filter((id) => id !== channelId);
      try {
        localStorage.setItem('noor_frozen_channels', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });

    setFeedbackToast(
      isAr ? `تمت إزالة قناة "${channelName}" من حسابك.` : `"${channelName}" removed from your account.`
    );
  }, [isAr, onToggleSupport]);

  const handleOpenChannel = React.useCallback((pub: Publisher) => {
    setFeedbackToast(
      isAr 
        ? `جاري فتح قناة "${pub.name}" على ${pub.platform || 'المنصة الأصلية'} لدعمها!` 
        : `Opening "${pub.name}" on ${pub.platform || 'native platform'}!`
    );
    if (onOpenPublisherLink) {
      onOpenPublisherLink(pub);
    } else {
      const url = pub.externalUrl?.trim();
      if (url && /^https?:\/\//i.test(url)) {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    }
  }, [isAr, onOpenPublisherLink]);

  return {
    activeSupportedIds,
    frozenChannelIds,
    supporterProfile,
    supportedPublishers,
    frozenCount,
    activeCount,
    dalalCandidatesCount,
    raedaSuccessCount,
    filterTab,
    setFilterTab,
    searchQuery,
    setSearchQuery,
    handleSearchChange,
    displayedPublishers,
    feedbackToast,
    handleDismissToast,
    handleToggleFreezeChannel,
    handleRemoveChannel,
    handleOpenChannel,
  };
}
