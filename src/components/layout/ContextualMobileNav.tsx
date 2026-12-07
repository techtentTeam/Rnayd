import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Compass } from 'lucide-react';

import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import { canAccessTab } from '../../lib/roleGuard';
import { COLOR_THEMES } from '../../config/headerNavConfig';
import {
  dispatchBottomNavTabChange,
  getVisiblePortalSheetItems,
} from '../../lib/headerNavigationUtils';
import { SupporterMobileNav } from './SupporterMobileNav';
import { PublisherMobileNav } from './PublisherMobileNav';
import { AdminMobileNav, AdminMobileSubTab } from './AdminMobileNav';
import { GeneralMobileNav } from './GeneralMobileNav';

export interface ContextualMobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string, context?: Record<string, unknown>) => void;
  lang: Language;
  role?: UserRole;
}

export const ContextualMobileNav: React.FC<ContextualMobileNavProps> = React.memo(({
  currentTab,
  setCurrentTab,
  lang,
  role = 'SUPPORTER',
}) => {
  const t = translations[lang];
  const canViewAdmin = canAccessTab('admin', role);

  const [isPortalsSheetOpen, setIsPortalsSheetOpen] = useState(false);
  const [supporterActiveTab, setSupporterActiveTab] = useState('overview');
  const [adminActiveSubTab, setAdminActiveSubTab] = useState<AdminMobileSubTab>('WEIGHTS');

  const portalSheetItems = useMemo(() => getVisiblePortalSheetItems(role), [role]);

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
          className="md:hidden fixed inset-0 z-50 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-md flex flex-col justify-end p-0 animate-fade-in"
          onClick={() => setIsPortalsSheetOpen(false)}
        >
          <div
            className="bg-white dark:bg-slate-900 border-t border-indigo-200 dark:border-indigo-500/30 rounded-t-3xl p-5 space-y-4 max-h-[85dvh] overflow-y-auto pb-safe shadow-2xl animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {t.mobileNavPortalSheetTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPortalsSheetOpen(false)}
                aria-label={t.mobileNavCloseAria}
                className="rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 p-2 min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-lg cursor-pointer touch-manipulation active:scale-95 transition"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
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
                    className={`p-3.5 rounded-xl border text-start flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                      isActive
                        ? `${theme.bg} ${theme.text} ${theme.border} font-bold`
                        : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold'
                    }`}
                  >
                    <ItemIcon className={`w-4 h-4 shrink-0 ${isActive ? theme.iconColor : 'text-slate-950'}`} />
                    <span className="truncate">{label}</span>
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
