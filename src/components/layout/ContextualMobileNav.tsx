import React, { useState, useEffect, useCallback } from 'react';
import { Award, BarChart3, BookOpen, Bot, Compass, Crown, FileText, Home, LogIn, Radio, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';

import { Language, UserRole } from '../../types';
import { translations } from '../../lib/i18n';
import { canAccessTab } from '../../lib/roleGuard';
import { SupporterMobileNav } from './SupporterMobileNav';
import { PublisherMobileNav } from './PublisherMobileNav';
import { JasmineMobileNav } from './JasmineMobileNav';
import { AdminMobileNav } from './AdminMobileNav';
import { GeneralMobileNav } from './GeneralMobileNav';

export interface ContextualMobileNavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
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
  const isAr = lang === 'ar';
  const canViewAdmin = canAccessTab('admin', role);
  const canViewErrors = canAccessTab('errors', role);

  const [isPortalsSheetOpen, setIsPortalsSheetOpen] = useState(false);
  const [supporterActiveTab, setSupporterActiveTab] = useState('overview');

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

  const handleOpenPortalsSheet = useCallback(() => {
    setIsPortalsSheetOpen(true);
  }, []);

  const handleNavigatePortal = useCallback((tab: string) => {
    setCurrentTab(tab);
    setIsPortalsSheetOpen(false);
  }, [setCurrentTab]);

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
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
        />
      )}

      {currentTab === 'jasmine' && (
        <JasmineMobileNav
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
        />
      )}

      {currentTab === 'admin' && canViewAdmin && (
        <AdminMobileNav
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
        />
      )}

      {!['supporter', 'publisher', 'jasmine'].includes(currentTab) && !(currentTab === 'admin' && canViewAdmin) && (
        <GeneralMobileNav
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          onOpenPortalsSheet={handleOpenPortalsSheet}
          lang={lang}
          role={role}
        />
      )}

      {/* 
        =======================================================================
        📂 SECTORS & PORTALS OFF-CANVAS SHEET (القائمة المنزلقة للقطاعات والبوابات)
        =======================================================================
      */}
      {isPortalsSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex flex-col justify-end p-0 animate-fade-in"
          onClick={() => setIsPortalsSheetOpen(false)}
        >
          <div
            className="bg-slate-900 border-t border-indigo-500/30 rounded-t-3xl p-5 space-y-4 max-h-[85dvh] overflow-y-auto pb-safe shadow-2xl animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-extrabold text-white">
                  {isAr ? 'قائمة القطاعات والبوابات السياقية' : 'Contextual Portals & Sectors'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPortalsSheetOpen(false)}
                className="text-slate-400 hover:text-white p-2 min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-lg cursor-pointer touch-manipulation active:scale-95"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleNavigatePortal('home')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'home'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Home className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isAr ? 'الرئيسية' : 'Home'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('core')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'core'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Radio className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isAr ? 'المنصة' : 'Core Platform'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('jasmine')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'jasmine'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isAr ? 'قطاع الياسمين' : 'Jasmine Sector'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('dalal')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'dalal'
                    ? 'bg-teal-500/20 border-teal-500 text-teal-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <BookOpen className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{isAr ? 'قطاع دلال' : 'Dalal Sector'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('raeda')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'raeda'
                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Award className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{t.raedaSector}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('contentSupporter')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'contentSupporter'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isAr ? 'بوابة الداعم الإنساني' : 'Supporter Portal'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('contentSupporterRegister')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'contentSupporterRegister'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-amber-300/90'
                }`}
              >
                <LogIn className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isAr ? 'دخول / فتح حساب داعم' : 'Supporter Login / Register'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('publisher')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'publisher'
                    ? 'bg-purple-500/20 border-purple-500 text-purple-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <FileText className="w-4 h-4 text-purple-400 shrink-0" />
                <span>{isAr ? 'بوابة الناشر وصناع المحتوى' : 'Publisher & Creators Portal'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('supporter')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'supporter'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{isAr ? 'قطاع المتبني والكفيل' : 'Adoption & Sponsorship Sector'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('celebrityCovenant')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'celebrityCovenant'
                    ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <Crown className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isAr ? 'ميثاق الكفيل والمتبني' : 'Sovereign Covenant'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleNavigatePortal('analytics')}
                className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                  currentTab === 'analytics'
                    ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-300'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{t.analyticsSystem}</span>
              </button>

              {canViewAdmin && (
                <button
                  type="button"
                  onClick={() => handleNavigatePortal('admin')}
                  className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                    currentTab === 'admin'
                      ? 'bg-rose-500/20 border-rose-500 text-rose-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{isAr ? 'لوحة الإدارة والحوكمة' : 'Admin & Governance'}</span>
                </button>
              )}

              {canViewErrors && (
                <button
                  type="button"
                  onClick={() => handleNavigatePortal('errors')}
                  className={`p-3.5 rounded-xl border text-right flex items-center gap-2.5 transition min-h-[44px] touch-manipulation active:scale-95 ${
                    currentTab === 'errors'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  <Bot className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>{isAr ? 'قاموس الأخطاء' : 'Error Dictionary'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
});
