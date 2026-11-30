import React from 'react';
import { Language, Publisher } from '../types';
import { translations } from '../lib/i18n';
import { eventBus } from '../services/eventBus';
import { isDalalCandidate, isRaedaSuccess } from '../lib/monetizationEngine';
import { matchesUnifiedPublisherSearch } from '../lib/publisherSearchUtils';
import {
  clearContentSupporterAccountOnDisk,
  isContaminatedSponsorProfile,
  isContentSupporterAccountOpened,
  mergeContentSupporterProfileOnDisk,
  normalizeChannelId,
  normalizeChannelIdList,
  readContentSupporterChannelsStorage,
  readContentSupporterFrozenStorage,
  readContentSupporterProfileFromDisk,
  sanitizeContentSupporterProfile,
  writeContentSupporterChannelsStorage,
  writeContentSupporterFrozenStorage,
} from '../lib/supporterStorageSync';
import {
  buildQuickEditDraftFromProfile,
  ContentSupporterProfileState,
  createGuestContentSupporterProfile,
  formatCsTemplate,
} from '../lib/contentSupporterHelpers';
import { ContentSupporterQuickEditInput, validateContentSupporterQuickEdit } from '../lib/profileSchemas';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { v1ApiClient } from '../services/v1ApiClient';
import { governanceAuthService } from '../services/governanceAuthService';

export type SupporterFilterTab = 'ALL' | 'ACTIVE' | 'FROZEN' | 'DALAL' | 'RAEDA';

interface UseContentSupporterAccountProps {
  publishers: Publisher[];
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  lang?: Language;
  isAr?: boolean;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onAfterLogout?: () => void;
}

export function useContentSupporterAccount({
  publishers,
  supportedChannelIds,
  onToggleSupport,
  onOpenPublisherLink,
  lang,
  isAr: isArProp,
  navigationContext,
  onClearNavigationContext,
  onAfterLogout,
}: UseContentSupporterAccountProps) {
  const resolvedLang: Language = lang || (isArProp === false ? 'en' : 'ar');
  const isAr = resolvedLang === 'ar';
  const t = translations[resolvedLang] || translations.en;
  const apiLang: 'ar' | 'en' = isAr ? 'ar' : 'en';

  const [internalSupportedIds, setInternalSupportedIds] = React.useState<string[]>(() => {
    const disk = readContentSupporterProfileFromDisk();
    if (!isContentSupporterAccountOpened(disk)) return [];
    return readContentSupporterChannelsStorage(typeof disk.id === 'string' ? disk.id : undefined);
  });

  const [frozenChannelIds, setFrozenChannelIds] = React.useState<string[]>(() => {
    const disk = readContentSupporterProfileFromDisk();
    if (!isContentSupporterAccountOpened(disk)) return [];
    return readContentSupporterFrozenStorage(typeof disk.id === 'string' ? disk.id : undefined);
  });

  const [supporterProfile, setSupporterProfile] = React.useState<ContentSupporterProfileState>(() => {
    const parsed = readContentSupporterProfileFromDisk();
    return Object.keys(parsed).length > 0 ? (parsed as ContentSupporterProfileState) : createGuestContentSupporterProfile();
  });

  React.useEffect(() => {
    let active = true;
    if (isContentSupporterAccountOpened(supporterProfile)) {
      void v1ApiClient.fetchProfileV1('CONTENT_SUPPORTER', { subjectId: supporterProfile.id, lang: apiLang }).then((res) => {
        if (!active || !res.success || !res.profile) return;
        const srv = res.profile as Record<string, unknown>;
        if ((srv.role && srv.role !== 'CONTENT_SUPPORTER') || isContaminatedSponsorProfile(srv)) return;
        if (typeof srv.name === 'string' && srv.name.trim()) {
          setSupporterProfile((prev) => ({
            ...prev,
            name: String(srv.name),
            email: typeof srv.email === 'string' ? srv.email : prev.email,
            titleRole: typeof srv.titleRole === 'string' ? srv.titleRole : prev.titleRole,
            mainRegion: typeof srv.mainRegion === 'string' ? srv.mainRegion : prev.mainRegion,
            isGuest: typeof srv.isGuest === 'boolean' ? srv.isGuest : prev.isGuest,
          }));
        }
        if (Array.isArray(srv.supportedChannelIds) && !Array.isArray(supportedChannelIds)) {
          const synced = writeContentSupporterChannelsStorage(normalizeChannelIdList(srv.supportedChannelIds), supporterProfile.id);
          setInternalSupportedIds(synced);
        }
        if (Array.isArray(srv.frozenChannelIds)) {
          setFrozenChannelIds(writeContentSupporterFrozenStorage(normalizeChannelIdList(srv.frozenChannelIds), supporterProfile.id));
        }
      });
    }
    const unsubProfile = eventBus.subscribe('SUPPORTER_PROFILE_UPDATED', (event: any) => {
      const incoming = event.payload?.profile;
      if (!incoming || (event.payload?.sectorRole || incoming?.role) !== 'CONTENT_SUPPORTER' || isContaminatedSponsorProfile(incoming)) return;
      const clean = sanitizeContentSupporterProfile(incoming) as ContentSupporterProfileState;
      if (Object.keys(clean).length === 0) return;
      setSupporterProfile((prev) => ({ ...prev, ...clean }));
      if (!isContentSupporterAccountOpened(clean)) {
        setInternalSupportedIds([]);
        setFrozenChannelIds([]);
      } else {
        setInternalSupportedIds(readContentSupporterChannelsStorage(clean.id));
        setFrozenChannelIds(readContentSupporterFrozenStorage(clean.id));
      }
    });
    const unsubCleared = eventBus.subscribe('SUPPORTER_CACHE_CLEARED', () => {
      setInternalSupportedIds([]);
      setFrozenChannelIds([]);
    });
    return () => { active = false; unsubProfile(); unsubCleared(); };
  }, [apiLang, supporterProfile.id, supporterProfile.isGuest, supporterProfile.email, supportedChannelIds]);

  const [feedbackToast, setFeedbackToast] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!feedbackToast) return;
    const timer = setTimeout(() => setFeedbackToast(null), 4000);
    return () => clearTimeout(timer);
  }, [feedbackToast]);

  const handleDismissToast = React.useCallback(() => setFeedbackToast(null), []);
  const isAccountOpened = React.useMemo(() => isContentSupporterAccountOpened(supporterProfile), [supporterProfile]);
  const activeSupportedIds = React.useMemo(
    () => (!isAccountOpened ? [] : Array.isArray(supportedChannelIds) ? supportedChannelIds : internalSupportedIds),
    [isAccountOpened, supportedChannelIds, internalSupportedIds]
  );

  const supportedPublishers = React.useMemo(() => {
    if (!isAccountOpened) return [];
    const set = new Set(activeSupportedIds.map((id) => normalizeChannelId(id)));
    return publishers.filter((p) => set.has(p.id) || set.has(normalizeChannelId(p.id)));
  }, [isAccountOpened, publishers, activeSupportedIds]);

  const frozenCount = React.useMemo(
    () => (isAccountOpened ? supportedPublishers.filter((p) => frozenChannelIds.includes(p.id)).length : 0),
    [isAccountOpened, supportedPublishers, frozenChannelIds]
  );
  const activeCount = supportedPublishers.length - frozenCount;
  const dalalCandidatesCount = React.useMemo(() => supportedPublishers.filter(isDalalCandidate).length, [supportedPublishers]);
  const raedaSuccessCount = React.useMemo(() => supportedPublishers.filter(isRaedaSuccess).length, [supportedPublishers]);

  const [filterTab, setFilterTab] = React.useState<SupporterFilterTab>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');
  React.useEffect(() => {
    if ((filterTab === 'FROZEN' && frozenCount === 0) || (filterTab === 'DALAL' && dalalCandidatesCount === 0) || (filterTab === 'RAEDA' && raedaSuccessCount === 0)) {
      setFilterTab('ALL');
    }
  }, [filterTab, frozenCount, dalalCandidatesCount, raedaSuccessCount]);

  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value), []);
  const displayedPublishers = React.useMemo(() => {
    return supportedPublishers.filter((pub) => {
      const isFrozen = frozenChannelIds.includes(pub.id);
      if (filterTab === 'ACTIVE' && isFrozen) return false;
      if (filterTab === 'FROZEN' && !isFrozen) return false;
      if (filterTab === 'DALAL' && !isDalalCandidate(pub)) return false;
      if (filterTab === 'RAEDA' && !isRaedaSuccess(pub)) return false;
      return searchQuery.trim() ? matchesUnifiedPublisherSearch(pub, searchQuery) : true;
    });
  }, [supportedPublishers, frozenChannelIds, filterTab, searchQuery]);

  const syncChannelsToServer = React.useCallback(
    (nextSupported: string[], nextFrozen: string[]) => {
      if (!isAccountOpened || !supporterProfile.id) return;
      void v1ApiClient.syncProfileV1(
        'CONTENT_SUPPORTER',
        { ...supporterProfile, isGuest: false, covenantAccepted: true, supportedChannelIds: nextSupported, frozenChannelIds: nextFrozen },
        { subjectId: supporterProfile.id, mode: 'quick_edit', lang: apiLang }
      );
    },
    [apiLang, isAccountOpened, supporterProfile]
  );

  const handleToggleFreezeChannel = React.useCallback((channelId: string, channelName: string) => {
    if (!isAccountOpened) return;
    setFrozenChannelIds((prev) => {
      const isCurrentlyFrozen = prev.includes(channelId);
      const next = writeContentSupporterFrozenStorage(
        isCurrentlyFrozen ? prev.filter((id) => id !== channelId) : [...prev, channelId],
        supporterProfile.id
      );
      syncChannelsToServer(activeSupportedIds, next);
      setFeedbackToast(formatCsTemplate(isCurrentlyFrozen ? t.csToastSupportResumed : t.csToastSupportFrozen, channelName));
      return next;
    });
  }, [activeSupportedIds, isAccountOpened, supporterProfile.id, syncChannelsToServer, t]);

  const handleRemoveChannel = React.useCallback((channelId: string, channelName: string) => {
    if (!isAccountOpened) return;
    const normalizedTarget = normalizeChannelId(channelId);
    const nextSupported = activeSupportedIds.filter((id) => normalizeChannelId(id) !== normalizedTarget);
    if (onToggleSupport) {
      onToggleSupport(channelId);
    } else {
      const saved = writeContentSupporterChannelsStorage(nextSupported, supporterProfile.id);
      setInternalSupportedIds(saved);
      eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: saved });
    }
    let nextFrozen = frozenChannelIds;
    if (frozenChannelIds.includes(channelId)) {
      nextFrozen = writeContentSupporterFrozenStorage(frozenChannelIds.filter((id) => id !== channelId), supporterProfile.id);
      setFrozenChannelIds(nextFrozen);
    }
    syncChannelsToServer(nextSupported, nextFrozen);
    setFeedbackToast(formatCsTemplate(t.csToastChannelRemoved, channelName));
  }, [activeSupportedIds, frozenChannelIds, isAccountOpened, onToggleSupport, supporterProfile.id, syncChannelsToServer, t]);

  const handleOpenChannel = React.useCallback((pub: Publisher) => {
    if (frozenChannelIds.includes(pub.id)) {
      setFeedbackToast(formatCsTemplate(t.csToastFrozenBlocked, pub.name));
      return;
    }
    const verification = sanitizeAndVerifyOutboundUrl(pub.externalUrl, pub.platform);
    if (!verification.isValid || !verification.safeUrl) {
      setFeedbackToast((isAr ? verification.errorAr : undefined) || t.csToastUrlBlocked);
      return;
    }
    setFeedbackToast(formatCsTemplate(t.csToastOpeningChannel, pub.name, pub.platform || ''));
    if (onOpenPublisherLink) onOpenPublisherLink(pub);
    else window.open(verification.safeUrl, '_blank', 'noopener,noreferrer');
  }, [frozenChannelIds, isAr, onOpenPublisherLink, t]);

  const [isQuickEditOpen, setIsQuickEditOpen] = React.useState(false);
  const [quickEditDraft, setQuickEditDraft] = React.useState<ContentSupporterQuickEditInput>(() =>
    buildQuickEditDraftFromProfile(supporterProfile, 'الشرق الأوسط')
  );
  const [quickEditFieldErrors, setQuickEditFieldErrors] = React.useState<Record<string, string>>({});
  const [quickEditError, setQuickEditError] = React.useState<string | null>(null);

  const openQuickEdit = React.useCallback(() => {
    if (!isAccountOpened) {
      setFeedbackToast(t.csToastLoginRequiredEdit);
      eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporterRegister' });
      return;
    }
    setQuickEditDraft(buildQuickEditDraftFromProfile(supporterProfile, 'الشرق الأوسط'));
    setQuickEditFieldErrors({});
    setQuickEditError(null);
    setIsQuickEditOpen(true);
  }, [isAccountOpened, supporterProfile, t]);

  const closeQuickEdit = React.useCallback(() => {
    setIsQuickEditOpen(false);
    setQuickEditFieldErrors({});
    setQuickEditError(null);
  }, []);

  const updateQuickEditField = React.useCallback(<K extends keyof ContentSupporterQuickEditInput>(field: K, value: ContentSupporterQuickEditInput[K]) => {
    setQuickEditDraft((prev) => ({ ...prev, [field]: value }));
    setQuickEditFieldErrors((prev) => { if (!prev[field as string]) return prev; const next = { ...prev }; delete next[field as string]; return next; });
    setQuickEditError(null);
  }, []);

  const saveQuickEditProfile = React.useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!isAccountOpened) { setIsQuickEditOpen(false); return; }
    const validation = validateContentSupporterQuickEdit(quickEditDraft as unknown as Record<string, unknown>, isAr);
    if (!validation.success || !validation.data) {
      setQuickEditFieldErrors(validation.fieldErrors);
      setQuickEditError(validation.firstError || t.csAuthErrServer);
      return;
    }
    const patch = {
      name: validation.data.name, email: validation.data.email, titleRole: validation.data.titleRole || t.csDefaultSupporterName,
      mainRegion: validation.data.mainRegion || 'الشرق الأوسط', isGuest: false, covenantAccepted: true, role: 'CONTENT_SUPPORTER',
      supportedChannelIds: activeSupportedIds, frozenChannelIds, updatedAt: new Date().toISOString(),
    };
    mergeContentSupporterProfileOnDisk(patch);
    void v1ApiClient.syncProfileV1('CONTENT_SUPPORTER', patch, { subjectId: supporterProfile.id, mode: 'quick_edit', lang: apiLang }).then((res) => {
      if (res.conflict) {
        setFeedbackToast(t.csToastProfileConflict);
        void v1ApiClient.fetchProfileV1('CONTENT_SUPPORTER', { subjectId: supporterProfile.id, lang: apiLang });
      } else if (!res.success && res.error && res.error !== 'NETWORK_FALLBACK' && res.error !== 'NO_SESSION_TOKEN') {
        setFeedbackToast(res.error);
      }
    });
    setSupporterProfile((prev) => ({ ...prev, ...patch }));
    setIsQuickEditOpen(false);
    setQuickEditFieldErrors({});
    setQuickEditError(null);
    setFeedbackToast(formatCsTemplate(t.csToastProfileUpdated, validation.data.name));
  }, [activeSupportedIds, apiLang, frozenChannelIds, isAccountOpened, isAr, quickEditDraft, supporterProfile.id, t]);

  React.useEffect(() => {
    if (navigationContext?.openQuickEdit !== true) return;
    onClearNavigationContext?.();
    if (isAccountOpened) openQuickEdit();
    else { setFeedbackToast(t.csToastLoginRequiredEdit); eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporterRegister' }); }
  }, [navigationContext, isAccountOpened, openQuickEdit, onClearNavigationContext, t]);

  const handleLogoutAccount = React.useCallback(() => {
    clearContentSupporterAccountOnDisk(supporterProfile.id);
    governanceAuthService.clearGovernanceSession('CONTENT_SUPPORTER');
    setInternalSupportedIds([]);
    setFrozenChannelIds([]);
    setFilterTab('ALL');
    setSearchQuery('');
    setSupporterProfile(createGuestContentSupporterProfile());
    setIsQuickEditOpen(false);
    setQuickEditFieldErrors({});
    setQuickEditError(null);
    setFeedbackToast(t.csToastLogoutSuccess);
    onAfterLogout?.();
  }, [onAfterLogout, supporterProfile.id, t]);

  return {
    activeSupportedIds, frozenChannelIds, supporterProfile, isAccountOpened, supportedPublishers,
    frozenCount, activeCount, dalalCandidatesCount, raedaSuccessCount, filterTab, setFilterTab,
    searchQuery, setSearchQuery, handleSearchChange, displayedPublishers, feedbackToast,
    handleDismissToast, handleToggleFreezeChannel, handleRemoveChannel, handleOpenChannel,
    isQuickEditOpen, quickEditDraft, quickEditFieldErrors, quickEditError, openQuickEdit,
    closeQuickEdit, updateQuickEditField, saveQuickEditProfile, handleLogoutAccount,
  };
}
