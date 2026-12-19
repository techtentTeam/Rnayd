import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Compass, X } from 'lucide-react';

import { Language, UserRole } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { canAccessTab } from '../../lib/roleGuard';
import { COLOR_THEMES } from '../../config/headerNavConfig';
import {
  dispatchBottomNavTabChange,
  getContextualMoreSheetItems,
} from '../../lib/headerNavigationUtils';
import { SupporterMobileNav } from './SupporterMobileNav';
import { PublisherMobileNav } from './PublisherMobileNav';
import { AdminMobileNav, AdminMobileSubTab } from './AdminMobileNav';
import { GeneralMobileNav } from './GeneralMobileNav';

export interface ContextualMobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string, context?: Record<string, unknown>) => void;
  onOpenAiAssistant?: () => void;
  lang: Language;
  role?: UserRole;
}

export const ContextualMobileNav: React.FC<ContextualMobileNavProps> = React.memo(({
  currentTab,
  setCurrentTab,
  onOpenAiAssistant,
  lang,
  role = 'SUPPORTER',
}) => {
  const t = translations[lang];
  const rtl = isRTL(lang);
  const ChevronIcon = rtl ? ChevronLeft : ChevronRight;
  const canViewAdmin = canAccessTab('admin', role);

  const [isPortalsSheetOpen, setIsPortalsSheetOpen] = useState(false);
  const [supporterActiveTab, setSupporterActiveTab] = useState('overview');
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<AdminMobileSubTab>('WEIGHTS');

  const portalSheetItems = useMemo(
    () => getContextualMoreSheetItems(role, currentTab),
    [role, currentTab]
  );

  // Sync with Supporter Portal active tab via event bus (Protocol 43 & Anti-Echo Guard)
  useEffect(() => {
    const handleActiveTab = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail) {
        // Law 99 & Anti-Echo: Prevent reflective re-renders if tab value is already identical
        setSupporterActiveTab((prev) => (prev === customEvent.detail ? prev : customEvent.detail));
      }
    };

    window.addEventListener('noor_supporter_active_tab', handleActiveTab);
    // Arterial Ping: Ask supporter portal for its current active tab on mount
    window.dispatchEvent(new CustomEvent('noor_supporter_ping_active_tab'));

    return () => {
      window.removeEventListener('noor_supporter_active_tab', handleActiveTab);
    };
  }, []);

  const handleSelectSupporterTab = useCallback((tab: string) => {
    setSupporterActiveTab(tab);
    window.dispatchEvent(new CustomEvent('noor_supporter_tab_change', { detail: tab }));
  }, []);

  const handleBottomNavigate = useCallback(
    (tab: string, context?: Record<string, unknown>) => {
      dispatchBottomNavTabChange(tab, role, setCurrentTab, context);
    },
    [role, setCurrentTab]
  );

  const handleSelectAdminSubTab = useCallback(
    (subTab: AdminMobileSubTab) => {
      setAdminActiveSubTab(subTab);
      handleBottomNavigate('admin', { targetAdminTab: subTab });
    },
    [handleBottomNavigate]
  );

  const handleOpenPortalsSheet = useCallback(() => {
    setIsPortalsSheetOpen(true);
  }, []);

  const handleNavigatePortal = useCallback(
    (tab: string) => {
      handleBottomNavigate(tab);
      setIsPortalsSheetOpen(false);
    },
    [handleBottomNavigate]
  );

  return (
    <>
      {/* 
        =======================================================================
        📱 CONTEXT-AWARE MOBILE NAVIGATION BARS (شريط الملاحة السياقي المعزول للهواتف)
        =======================================================================
      */}
      {currentTab === 'supporter' && (
        <SupporterMobileNav
          activeTab={supporterActiveTab}
          onSelectTab={handleSelectSupporterTab}
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
        />
      )}

      {currentTab === 'publisher' && (
        <PublisherMobileNav
          onNavigateTab={handleBottomNavigate}
          onOpenPortalsSheet={handleOpenPortalsSheet}
          onOpenAiAssistant={onOpenAiAssistant}
          lang={lang}
        />
      )}

      {currentTab === 'admin' && canViewAdmin && (
        <AdminMobileNav
          activeSubTab={adminActiveSubTab}
          onSelectSubTab={handleSelectAdminSubTab}
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
        />
      )}

      {!['supporter', 'publisher'].includes(currentTab) && !(currentTab === 'admin' && canViewAdmin) && (
        <GeneralMobileNav
          currentTab={currentTab}
          setCurrentTab={handleBottomNavigate}
          onOpenPortalsSheet={handleOpenPortalsSheet}
          onOpenAiAssistant={onOpenAiAssistant}
          lang={lang}
          role={role}
        />
      )}

      {/* 
        =======================================================================
        📂 SECTORS & PORTALS OFF-CANVAS SHEET (القائمة المنزلقة الموحدة للقطاعات والبوابات)
        =======================================================================
      */}
      {isPortalsSheetOpen && (
        <div
          dir={rtl ? 'rtl' : 'ltr'}
          className="md:hidden fixed inset-0 z-50 bg-slate-900/45 dark:bg-slate-950/75 backdrop-blur-sm flex flex-col justify-end p-0 animate-fade-in"
          onClick={() => setIsPortalsSheetOpen(false)}
        >
          <div
            className="mobile-modal-viewport bg-white dark:bg-slate-900 border-t border-stone-200 dark:border-slate-800 rounded-t-3xl px-3.5 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] space-y-3 max-h-[82dvh] overflow-y-auto overscroll-contain shadow-2xl animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-stone-300 dark:bg-slate-700 mx-auto" />

            <div className="flex items-center justify-between border-b border-stone-200/80 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t.mobileNavPortalSheetTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPortalsSheetOpen(false)}
                aria-label={t.mobileNavCloseAria}
                className="rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-stone-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 p-2 min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer touch-manipulation active:scale-95 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-semibold">
              {portalSheetItems.map((item) => {
                const ItemIcon = item.icon;
                const theme = COLOR_THEMES[item.color];
                const isActive = currentTab === item.tab;
                const label = item.labelKey ? t[item.labelKey] : item.labelEn;

                return (
                  <button
                    key={item.tab}
                    type="button"
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => handleNavigatePortal(item.tab)}
                    className={`group w-full px-3 py-2.5 rounded-2xl border text-start flex items-center justify-between gap-2.5 transition-all min-h-[52px] cursor-pointer touch-manipulation active:scale-[0.985] ${
                      isActive
                        ? `${theme.bg} ${theme.text} ${theme.border} font-bold shadow-xs`
                        : 'bg-[#FAF8F4]/90 hover:bg-white dark:bg-slate-950/65 dark:hover:bg-slate-800/80 border-stone-200/90 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-stone-300 dark:hover:border-slate-700 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${theme.bg} ${theme.border}`}
                      >
                        <ItemIcon className={`w-4 h-4 ${theme.iconColor}`} />
                      </span>
                      <span className="truncate font-bold">{label}</span>
                    </div>
                    <ChevronIcon className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-colors" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
