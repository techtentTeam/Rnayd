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
import { isRTL, translations } from '../lib/i18n';
import { eventBus } from '../services/eventBus';
import {
  useContentSupporterAccount,
  SupporterFilterTab,
} from '../hooks/useContentSupporterAccount';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { SupporterCockpitHeader } from './SupporterPortal/SupporterCockpitHeader';
import { ContentSupporterQuickEditModal } from './SupporterPortal/ContentSupporterQuickEditModal';
import { ContentSupporterRegistrationView } from './ContentSupporterRegistrationView';
import { HelpTooltip } from './common/HelpTooltip';

type FilterTabType = SupporterFilterTab;

interface ContentSupporterPortalViewProps {
  lang: Language;
  publishers: Publisher[];
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supporterActions?: SupporterAction[];
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onAuthSuccess?: (pendingPublisherId?: string) => void;
  onAfterLogout?: () => void;
  onBackToHome?: () => void;
}

export const ContentSupporterPortalView: React.FC<ContentSupporterPortalViewProps> = ({
  lang,
  publishers,
  supportedChannelIds,
  onToggleSupport,
  onOpenPublisherLink,
  navigationContext,
  onClearNavigationContext,
  onAuthSuccess,
  onAfterLogout,
  onBackToHome,
}) => {
  const isAr = lang === 'ar';
  const rtl = isRTL(lang);
  const t = translations[lang] || translations.en;

  const {
    filterTab,
    setFilterTab,
    searchQuery,
    handleSearchChange,
    displayedPublishers,
    frozenChannelIds,
    supporterProfile,
    isAccountOpened,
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
    isQuickEditOpen,
    quickEditDraft,
    quickEditFieldErrors,
    quickEditError,
    openQuickEdit,
    closeQuickEdit,
    updateQuickEditField,
    saveQuickEditProfile,
    handleLogoutAccount,
  } = useContentSupporterAccount({
    publishers,
    supportedChannelIds,
    onToggleSupport,
    onOpenPublisherLink,
    lang,
    isAr,
    navigationContext,
    onClearNavigationContext,
    onAfterLogout,
  });

  const handleSetTab = React.useCallback((tab: FilterTabType) => setFilterTab(tab), [setFilterTab]);
  const handleTabAll = React.useCallback(() => handleSetTab('ALL'), [handleSetTab]);
  const handleTabActive = React.useCallback(() => handleSetTab('ACTIVE'), [handleSetTab]);
  const handleTabFrozen = React.useCallback(() => handleSetTab('FROZEN'), [handleSetTab]);
  const handleTabDalal = React.useCallback(() => handleSetTab('DALAL'), [handleSetTab]);
  const handleTabRaeda = React.useCallback(() => handleSetTab('RAEDA'), [handleSetTab]);
  const handleNavigateToDirectory = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'core' });
  }, []);

  const handleAuthCompleted = React.useCallback(
    (pendingPublisherId?: string) => {
      if (onAuthSuccess) onAuthSuccess(pendingPublisherId);
      else if (pendingPublisherId && onToggleSupport) onToggleSupport(pendingPublisherId);
    },
    [onAuthSuccess, onToggleSupport]
  );

  const toastBanner = feedbackToast ? (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/50 text-slate-900 dark:text-white text-xs md:text-sm font-bold py-3 px-5 rounded-2xl shadow-xl dark:shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
      <span>{feedbackToast}</span>
      <button type="button" onClick={handleDismissToast} className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mr-2 cursor-pointer">
        <X className="w-4 h-4" />
      </button>
    </div>
  ) : null;

  // Strict Zero-Guest-Leakage Gate: Visitors see ONLY the unified Login / Create Account card
  if (!isAccountOpened) {
    return (
      <div className="w-full max-w-full mx-auto py-2 sm:py-3 px-0 sm:px-1" dir={rtl ? 'rtl' : 'ltr'}>
        {toastBanner}
        <ContentSupporterRegistrationView
          lang={lang}
          publishers={publishers}
          navigationContext={navigationContext}
          onClearNavigationContext={onClearNavigationContext}
          onRegisterSuccess={handleAuthCompleted}
          onBrowseCore={handleNavigateToDirectory}
          onBackToHome={onBackToHome}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-full mx-auto py-2 sm:py-3 px-0 sm:px-1" dir={rtl ? 'rtl' : 'ltr'}>
      {toastBanner}

      <SupporterCockpitHeader
        lang={lang}
        isAr={isAr}
        isAccountOpened={isAccountOpened}
        supporterProfile={supporterProfile}
        totalSupportedCount={supportedPublishers.length}
        activeCount={activeCount}
        frozenCount={frozenCount}
        dalalCandidatesCount={dalalCandidatesCount}
        raedaSuccessCount={raedaSuccessCount}
        onNavigateToDirectory={handleNavigateToDirectory}
        onOpenQuickEdit={openQuickEdit}
        onLogoutAccount={handleLogoutAccount}
        onFilterDalal={handleTabDalal}
        onFilterRaeda={handleTabRaeda}
      />

      {/* Channels Toolbar: Tabs & Search */}
      <div className="mb-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 bg-[#F4EFE6] dark:bg-slate-900 border border-stone-200 dark:border-slate-800 p-1 rounded-xl sm:rounded-2xl overflow-x-auto tabular-nums">
          <button
            type="button"
            onClick={handleTabAll}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
              filterTab === 'ALL' ? 'bg-[#7030A0] text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.csFilterAll.replace('{count}', String(supportedPublishers.length))}
          </button>

          <button
            type="button"
            onClick={handleTabActive}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
              filterTab === 'ACTIVE' ? 'bg-[#7030A0] text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
            <span>{t.csFilterActive.replace('{count}', String(activeCount))}</span>
          </button>

          {frozenCount > 0 && (
            <button
              type="button"
              onClick={handleTabFrozen}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                filterTab === 'FROZEN' ? 'bg-blue-600 text-white shadow' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Snowflake className="w-3 h-3" />
              <span>{t.csFilterFrozen.replace('{count}', String(frozenCount))}</span>
            </button>
          )}

          {dalalCandidatesCount > 0 && (
            <button
              type="button"
              onClick={handleTabDalal}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                filterTab === 'DALAL' ? 'bg-amber-600 text-white shadow' : 'text-amber-700 dark:text-amber-400/80 hover:text-amber-800 dark:hover:text-amber-300'
              }`}
            >
              <TrendingUp className="w-3 h-3 text-current" />
              <span>{t.csFilterDalal.replace('{count}', String(dalalCandidatesCount))}</span>
            </button>
          )}

          {raedaSuccessCount > 0 && (
            <button
              type="button"
              onClick={handleTabRaeda}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                filterTab === 'RAEDA' ? 'bg-indigo-600 text-white shadow' : 'text-indigo-700 dark:text-indigo-400/80 hover:text-indigo-800 dark:hover:text-indigo-300'
              }`}
            >
              <Award className="w-3 h-3 text-current" />
              <span>{t.csFilterRaeda.replace('{count}', String(raedaSuccessCount))}</span>
            </button>
          )}
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder={t.csSearchPlaceholder}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-800 rounded-2xl py-2 ps-9 pe-4 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Channel Cards Section */}
      {displayedPublishers.length === 0 ? (
        <div className="relative text-center py-8 sm:py-10 bg-white dark:bg-slate-900/60 rounded-xl sm:rounded-2xl border border-stone-200 dark:border-slate-800/80 p-4 sm:p-5 shadow-sm dark:shadow-inner">
          <div className="absolute top-4 end-4">
            <HelpTooltip id="cqm-cs-empty-state-btn" helpKey="csEmptyState" lang={lang} accent="emerald" />
          </div>
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#F4EFE6] dark:bg-slate-800/60 text-slate-500 flex items-center justify-center mx-auto mb-3 border border-stone-200 dark:border-slate-700/50">
            <Compass className="w-6 h-6 sm:w-7 sm:h-7 opacity-70" />
          </div>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-4">
            {searchQuery
              ? t.csEmptySearchTitle
              : filterTab === 'FROZEN'
              ? t.csEmptyFrozenTitle
              : t.csEmptyNoChannelsTitle}
          </h3>
          <button
            type="button"
            onClick={handleNavigateToDirectory}
            className="inline-flex items-center gap-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg dark:shadow-xl cursor-pointer active:scale-95 transition-all min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            <span>{t.csBrowseDirectoryBtn}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {displayedPublishers.map((pub) => (
            <UnifiedPublisherCard
              key={pub.id}
              variant="supporter-portfolio"
              publisher={pub}
              lang={lang}
              isAr={isAr}
              isFrozen={frozenChannelIds.includes(pub.id)}
              onOpen={handleOpenChannel}
              onToggleFreeze={handleToggleFreezeChannel}
              onRemove={handleRemoveChannel}
            />
          ))}
        </div>
      )}

      <ContentSupporterQuickEditModal
        isOpen={isAccountOpened && isQuickEditOpen}
        lang={lang}
        isAr={isAr}
        draft={quickEditDraft}
        fieldErrors={quickEditFieldErrors}
        formError={quickEditError}
        onUpdateField={updateQuickEditField}
        onSubmit={saveQuickEditProfile}
        onClose={closeQuickEdit}
      />
    </div>
  );
};
