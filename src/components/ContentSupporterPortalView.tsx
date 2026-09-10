import React from 'react';
import {
  Activity,
  CheckCircle2,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Snowflake,
  Trash2,
  TrendingUp,
  Tv,
  X,
} from 'lucide-react';
import { Publisher, Language, SupporterAction } from '../types';
import { eventBus } from '../services/eventBus';

interface SupporterAccountChannelCardProps {
  pub: Publisher;
  isAr: boolean;
  isFrozen: boolean;
  onOpen: (pub: Publisher) => void;
  onToggleFreeze: (channelId: string, channelName: string) => void;
  onRemove: (channelId: string, channelName: string) => void;
}

const SupporterAccountChannelCard: React.FC<SupporterAccountChannelCardProps> = React.memo(({
  pub,
  isAr,
  isFrozen,
  onOpen,
  onToggleFreeze,
  onRemove,
}) => {
  const progress = pub.watchTimeProgressPercent ?? pub.monetizationProgressPercent ?? pub.subscribersProgressPercent ?? 75;

  const handleCardOpen = React.useCallback(() => {
    onOpen(pub);
  }, [onOpen, pub]);

  const handleCardToggleFreeze = React.useCallback(() => {
    onToggleFreeze(pub.id, pub.name);
  }, [onToggleFreeze, pub.id, pub.name]);

  const handleCardRemove = React.useCallback(() => {
    onRemove(pub.id, pub.name);
  }, [onRemove, pub.id, pub.name]);

  return (
    <div
      className={`rounded-3xl p-5 flex flex-col justify-between transition-all duration-200 border shadow-lg relative overflow-hidden ${
        isFrozen
          ? 'bg-slate-950/80 border-slate-800 opacity-80'
          : 'bg-slate-900 border-emerald-500/30 hover:border-emerald-500/60'
      }`}
    >
      {/* Status Indicator Bar */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isFrozen
            ? 'bg-blue-500/50'
            : 'bg-gradient-to-r from-emerald-500 to-teal-400'
        }`}
      />

      <div>
        {/* Card Header: Avatar, Name, Badges */}
        <div className="flex items-start justify-between gap-3 mb-3 pt-1">
          <div className="flex items-center gap-3">
            <img
              src={pub.avatar}
              alt={pub.name}
              className="w-12 h-12 rounded-2xl object-cover border border-slate-700 shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-black text-white line-clamp-1">{pub.name}</h4>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5 text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">{pub.platform}</span>
                <span>•</span>
                <span>{pub.location}</span>
              </div>
            </div>
          </div>

          {/* Status Badge */}
          <div className="shrink-0 flex flex-col items-end gap-1">
            {isFrozen ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30">
                <Snowflake className="w-3 h-3" />
                {isAr ? 'دعم مجمّد' : 'Frozen'}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                {isAr ? 'دعم نشط' : 'Active'}
              </span>
            )}
            <span className="text-[10px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md">
              {pub.category}
            </span>
          </div>
        </div>

        {/* Progress towards Dignity & Self-Sufficiency Threshold */}
        <div className="mb-4 bg-slate-950/70 border border-slate-800/90 rounded-2xl p-3">
          <div className="flex justify-between items-center text-[11px] font-bold mb-1.5">
            <span className="text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'مؤشر عتبة الكرامة والاكتفاء الذاتي' : 'Dignity & Independence Progress'}</span>
            </span>
            <span className="text-emerald-400 font-mono font-black">{progress}%</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/60">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFrozen
                  ? 'bg-blue-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-400'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
            {pub.monetizationNeedsNote || (isAr ? 'القناة قريبة من كسر شروط التسييل والاعتماد على دخلها المستقل.' : 'Channel is close to independent monetization.')}
          </p>
        </div>

        {/* Ad Watching Guidance Tip */}
        {!isFrozen && (
          <div className="mb-4 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2.5 flex items-start gap-2 text-[10px] text-amber-200/90 leading-snug">
            <Tv className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? 'نصيحة الأثر المباشر: شاهد الفواصل الإعلانية كاملة على المنصة الأصلية لتصل أرباحها مباشرة إلى الناشر.'
                : 'Ad tip: Watch ads fully on the original platform to provide direct ad revenue to the publisher.'}
            </span>
          </div>
        )}
      </div>

      {/* Card Action Controls */}
      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-2">
        {/* 1. Open Channel for Watch, Like, Comment */}
        <button
          type="button"
          onClick={handleCardOpen}
          className="flex-1 min-w-[140px] bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black py-2.5 px-3 rounded-xl text-xs text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow active:scale-95"
        >
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          <span>{isAr ? `مشاهدة على ${pub.platform || 'المنصة'}` : `Watch on ${pub.platform || 'Platform'}`}</span>
        </button>

        {/* 2. Freeze / Unfreeze Support Toggle */}
        <button
          type="button"
          onClick={handleCardToggleFreeze}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-colors border flex items-center gap-1.5 cursor-pointer active:scale-95 ${
            isFrozen
              ? 'bg-blue-950/60 hover:bg-blue-900/60 text-blue-200 border-blue-500/40'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
          }`}
          title={
            isFrozen
              ? (isAr ? 'استئناف الدعم' : 'Resume Support')
              : (isAr ? 'تجميد الدعم مؤقتاً' : 'Freeze Support')
          }
        >
          {isFrozen ? (
            <>
              <Play className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'استئناف' : 'Resume'}</span>
            </>
          ) : (
            <>
              <Snowflake className="w-3.5 h-3.5 text-blue-400" />
              <span>{isAr ? 'تجميد' : 'Freeze'}</span>
            </>
          )}
        </button>

        {/* 3. Remove Channel from Account */}
        <button
          type="button"
          onClick={handleCardRemove}
          className="bg-slate-800/80 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 font-bold py-2.5 px-3 rounded-xl text-xs transition-colors border border-slate-700 hover:border-rose-500/30 cursor-pointer active:scale-95"
          title={isAr ? 'إزالة القناة من حسابك' : 'Remove channel from your account'}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
});

SupporterAccountChannelCard.displayName = 'SupporterAccountChannelCard';

interface ContentSupporterPortalViewProps {
  lang: Language;
  publishers: Publisher[];
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supporterActions?: SupporterAction[];
}

export const ContentSupporterPortalView: React.FC<ContentSupporterPortalViewProps> = ({
  lang,
  publishers,
  supportedChannelIds,
  onToggleSupport,
  onOpenPublisherLink,
}) => {
  const isAr = lang === 'ar';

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

  // Keep in sync with external prop if provided
  const activeSupportedIds = React.useMemo(() => {
    if (Array.isArray(supportedChannelIds) && supportedChannelIds.length > 0) {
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

  // 3. Supporter Account Profile
  const [supporterProfile] = React.useState<{
    id?: string;
    name?: string;
    role?: string;
    joinedAt?: string;
    isGuest?: boolean;
  }>(() => {
    try {
      const saved = localStorage.getItem('noor_supporter_profile');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error reading supporter profile:', e);
    }
    return {
      id: 'sup-guest',
      name: isAr ? 'داعم إنساني' : 'Humanitarian Supporter',
      isGuest: true,
    };
  });

  // 4. Quick filter tabs: ALL, ACTIVE, FROZEN
  const [filterTab, setFilterTab] = React.useState<'ALL' | 'ACTIVE' | 'FROZEN'>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  // 5. User Feedback Notification Alert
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

  const handleFilterAll = React.useCallback(() => {
    setFilterTab('ALL');
  }, []);

  const handleFilterActive = React.useCallback(() => {
    setFilterTab('ACTIVE');
  }, []);

  const handleFilterFrozen = React.useCallback(() => {
    setFilterTab('FROZEN');
  }, []);

  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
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
    return supportedPublishers.filter(
      (p) => (p.lifecycleStage === 'DALAL_TRANSITION' || p.lifecycleStage === 'GROWTH' || (p.watchTimeProgressPercent ?? 70) >= 65)
    ).length;
  }, [supportedPublishers]);

  // Filtered publishers according to tab and search
  const displayedPublishers = React.useMemo(() => {
    return supportedPublishers.filter((pub) => {
      const isFrozen = frozenChannelIds.includes(pub.id);
      if (filterTab === 'ACTIVE' && isFrozen) return false;
      if (filterTab === 'FROZEN' && !isFrozen) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = pub.name.toLowerCase().includes(q);
        const matchesCat = pub.category.toLowerCase().includes(q);
        const matchesPlatform = pub.platform?.toLowerCase().includes(q);
        return matchesName || matchesCat || matchesPlatform;
      }
      return true;
    });
  }, [supportedPublishers, frozenChannelIds, filterTab, searchQuery]);

  // Actions
  const handleNavigateToDirectory = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'core' });
  }, []);

  const handleNavigateToSponsorship = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'supporter' });
  }, []);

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
    if (onToggleSupport) {
      onToggleSupport(channelId);
    } else {
      setInternalSupportedIds((prev) => {
        const next = prev.filter((id) => id !== channelId);
        try {
          localStorage.setItem('noor_supported_channels', JSON.stringify(next));
        } catch (e) {
          console.error('Error removing channel:', e);
        }
        eventBus.publish('SUPPORTED_CHANNELS_UPDATED', { channelIds: next });
        return next;
      });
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

  return (
    <div className="w-full max-w-6xl mx-auto py-6 px-3 sm:px-4" dir={isAr ? 'rtl' : 'ltr'}>
      {/* Toast Alert */}
      {feedbackToast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-emerald-500/50 text-white text-xs md:text-sm font-bold py-3 px-5 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{feedbackToast}</span>
          <button 
            type="button" 
            onClick={handleDismissToast} 
            className="text-slate-400 hover:text-white mr-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Account Cockpit Header */}
      <div className="mb-6 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
              <LayoutDashboard className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="text-base sm:text-lg font-black text-white">
                  {supporterProfile.name || (isAr ? 'حساب الداعم الإنساني' : 'Humanitarian Supporter Account')}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  {isAr ? 'لوحة تحكم القنوات المختارة' : 'Selected Channels Cockpit'}
                </span>
              </div>
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                {isAr
                  ? 'شاشة حسابك المباشرة لإدارة ومتابعة القنوات التي اخترت دعمها من شاشة المنصة الرئيسية، للوصول السريع إليها، وتجميد الدعم أو إضافة قنوات جديدة.'
                  : 'Your supporter dashboard to manage and access the channels you selected from the main platform, freeze/unfreeze support, and add more channels.'}
              </p>
            </div>
          </div>

          {/* Action: Add Channel Button & Cross-Sector Sponsorship Link */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
            <button
              type="button"
              onClick={handleNavigateToDirectory}
              className="w-full sm:w-auto px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-black transition-all shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'إضافة قناة جديدة من المنصة' : 'Add Channel from Directory'}</span>
            </button>

            <button
              type="button"
              onClick={handleNavigateToSponsorship}
              className="w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-blue-300 hover:text-blue-200 border border-blue-500/30 hover:border-blue-500/50 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              title={isAr ? 'الانتقال لقطاع المتبني والكفيل (للمشاهير والمؤسسات وميثاق الشرف)' : 'Switch to Sponsorship & Adoption Sector'}
            >
              <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{isAr ? 'قطاع الكفالة والمتبني' : 'Sponsorship Sector'}</span>
            </button>
          </div>
        </div>

        {/* Compact Account Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-800/80">
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 flex flex-col items-center sm:items-start">
            <span className="text-[11px] text-slate-400 font-bold mb-0.5">{isAr ? 'إجمالي قنوات حسابك' : 'Total Supported'}</span>
            <span className="text-xl sm:text-2xl font-black text-white">{supportedPublishers.length}</span>
          </div>

          <div className="bg-slate-950/70 border border-emerald-500/20 rounded-2xl p-3 flex flex-col items-center sm:items-start">
            <span className="text-[11px] text-emerald-400 font-bold mb-0.5 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {isAr ? 'دعم نشط حالياً' : 'Active Support'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-300">{activeCount}</span>
          </div>

          <div className="bg-slate-950/70 border border-blue-500/20 rounded-2xl p-3 flex flex-col items-center sm:items-start">
            <span className="text-[11px] text-blue-400 font-bold mb-0.5 flex items-center gap-1">
              <Snowflake className="w-3 h-3 text-blue-400" />
              {isAr ? 'مجمّد مؤقتاً' : 'Temporarily Frozen'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-blue-300">{frozenCount}</span>
          </div>

          <div className="bg-slate-950/70 border border-amber-500/20 rounded-2xl p-3 flex flex-col items-center sm:items-start">
            <span className="text-[11px] text-amber-400 font-bold mb-0.5 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-amber-400" />
              {isAr ? 'مرشحة لدلال (قريبة للاكتفاء)' : 'Dalal Candidates'}
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-300">{dalalCandidatesCount}</span>
          </div>
        </div>
      </div>

      {/* Channels Toolbar: Tabs & Search */}
      <div className="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-2xl">
          <button
            type="button"
            onClick={handleFilterAll}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filterTab === 'ALL'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isAr ? `الكل (${supportedPublishers.length})` : `All (${supportedPublishers.length})`}
          </button>

          <button
            type="button"
            onClick={handleFilterActive}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterTab === 'ACTIVE'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{isAr ? `النشطة (${activeCount})` : `Active (${activeCount})`}</span>
          </button>

          <button
            type="button"
            onClick={handleFilterFrozen}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
              filterTab === 'FROZEN'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Snowflake className="w-3 h-3" />
            <span>{isAr ? `المجمّدة (${frozenCount})` : `Frozen (${frozenCount})`}</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-500 absolute top-1/2 -translate-y-1/2 right-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={isAr ? 'بحث في قنوات حسابك...' : 'Search your channels...'}
            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-2 pr-9 pl-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Channel Cards Section */}
      {displayedPublishers.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/60 rounded-3xl border border-slate-800/80 p-6 shadow-inner">
          <div className="w-16 h-16 rounded-3xl bg-slate-800/60 text-slate-500 flex items-center justify-center mx-auto mb-4 border border-slate-700/50">
            <Compass className="w-8 h-8 opacity-60" />
          </div>
          <h3 className="text-lg font-black text-white mb-2">
            {searchQuery
              ? (isAr ? 'لا توجد نتائج تطابق بحثك في قنوات حسابك' : 'No matching channels found')
              : filterTab === 'FROZEN'
              ? (isAr ? 'لا توجد قنوات مجمّدة حالياً في حسابك' : 'No frozen channels')
              : (isAr ? 'لم تختر أي قنوات بعد من شاشة المنصة الرئيسية' : 'No channels in your supporter account')}
          </h3>
          <p className="text-slate-400 text-xs sm:text-sm mb-6 max-w-md mx-auto leading-relaxed">
            {isAr
              ? 'تصفح شاشة المنصة الرئيسية واكتشف القنوات الإنسانية الميدانية واضغط على زر "دعم القناة" لتنضم مباشرة إلى حسابك هنا وتتابعها بكل سهولة.'
              : 'Explore the main platform directory and select humanitarian channels to support them and track them here.'}
          </p>
          <button
            type="button"
            onClick={handleNavigateToDirectory}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-xl cursor-pointer active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'تصفح المنصة واختيار قنوات لحسابك' : 'Browse Directory to Add Channels'}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedPublishers.map((pub) => (
            <SupporterAccountChannelCard
              key={pub.id}
              pub={pub}
              isAr={isAr}
              isFrozen={frozenChannelIds.includes(pub.id)}
              onOpen={handleOpenChannel}
              onToggleFreeze={handleToggleFreezeChannel}
              onRemove={handleRemoveChannel}
            />
          ))}
        </div>
      )}
    </div>
  );
};
