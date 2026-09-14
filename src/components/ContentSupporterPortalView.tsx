import React from 'react';
import {
  CheckCircle2,
  Compass,
  Plus,
  Search,
  Snowflake,
  TrendingUp,
  Award,
  X,
} from 'lucide-react';
import { Publisher, Language, SupporterAction } from '../types';
import { eventBus } from '../services/eventBus';
import { useContentSupporterAccount } from '../hooks/useContentSupporterAccount';
import { SupporterAccountChannelCard } from './SupporterPortal/SupporterAccountChannelCard';
import { SupporterCockpitHeader } from './SupporterPortal/SupporterCockpitHeader';

type FilterTabType = 'ALL' | 'ACTIVE' | 'FROZEN' | 'DALAL' | 'RAEDA';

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

  // 1. Sovereign Hook for State and Persistence
  const {
    frozenChannelIds,
    supporterProfile,
    supportedPublishers,
    frozenCount,
    activeCount,
    dalalCandidatesCount,
    raedaSuccessCount,
    feedbackToast,
    handleDismissToast,
    handleToggleFreezeChannel,
    handleRemoveChannel,
    handleOpenChannel,
  } = useContentSupporterAccount({
    publishers,
    supportedChannelIds,
    onToggleSupport,
    onOpenPublisherLink,
    isAr,
  });

  // 2. Toolbar State: Quick filters & Search
  const [filterTab, setFilterTab] = React.useState<FilterTabType>('ALL');
  const [searchQuery, setSearchQuery] = React.useState('');

  const handleSetTab = React.useCallback((tab: FilterTabType) => {
    setFilterTab(tab);
  }, []);

  const handleSearchChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  }, []);

  // 3. Navigation Events
  const handleNavigateToDirectory = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'core' });
  }, []);

  const handleNavigateToSponsorship = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'supporter' });
  }, []);

  // 4. Memoized Filtered Channels
  const displayedPublishers = React.useMemo(() => {
    return supportedPublishers.filter((pub) => {
      const isFrozen = frozenChannelIds.includes(pub.id);
      if (filterTab === 'ACTIVE' && isFrozen) return false;
      if (filterTab === 'FROZEN' && !isFrozen) return false;
      if (filterTab === 'DALAL') {
        const isDalal = pub.lifecycleStage === 'DALAL_TRANSITION' || pub.lifecycleStage === 'GROWTH' || (pub.watchTimeProgressPercent ?? 70) >= 65;
        if (!isDalal) return false;
      }
      if (filterTab === 'RAEDA') {
        const isRaeda = pub.lifecycleStage === 'RAEDA_SUCCESS' || pub.lifecycleStage === 'GRADUATED' || (pub.watchTimeProgressPercent ?? 0) >= 95;
        if (!isRaeda) return false;
      }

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

      {/* Account Cockpit Header Component */}
      <SupporterCockpitHeader
        isAr={isAr}
        supporterProfile={supporterProfile}
        totalSupportedCount={supportedPublishers.length}
        activeCount={activeCount}
        frozenCount={frozenCount}
        dalalCandidatesCount={dalalCandidatesCount}
        raedaSuccessCount={raedaSuccessCount}
        onNavigateToDirectory={handleNavigateToDirectory}
        onNavigateToSponsorship={handleNavigateToSponsorship}
        onFilterDalal={() => handleSetTab('DALAL')}
        onFilterRaeda={() => handleSetTab('RAEDA')}
      />

      {/* Channels Toolbar: Tabs & Search */}
      <div className="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Filters */}
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-2xl overflow-x-auto">
          <button
            type="button"
            onClick={() => handleSetTab('ALL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterTab === 'ALL'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isAr ? `الكل (${supportedPublishers.length})` : `All (${supportedPublishers.length})`}
          </button>

          <button
            type="button"
            onClick={() => handleSetTab('ACTIVE')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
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
            onClick={() => handleSetTab('FROZEN')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
              filterTab === 'FROZEN'
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Snowflake className="w-3 h-3" />
            <span>{isAr ? `المجمّدة (${frozenCount})` : `Frozen (${frozenCount})`}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSetTab('DALAL')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
              filterTab === 'DALAL'
                ? 'bg-amber-600 text-white shadow'
                : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span>{isAr ? `مرشحات دلال (${dalalCandidatesCount})` : `Dalal (${dalalCandidatesCount})`}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSetTab('RAEDA')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
              filterTab === 'RAEDA'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-indigo-400/80 hover:text-indigo-300'
            }`}
          >
            <Award className="w-3 h-3 text-indigo-400" />
            <span>{isAr ? `قصص رائدة (${raedaSuccessCount})` : `Raeda (${raedaSuccessCount})`}</span>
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
