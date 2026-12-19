import React, { useMemo } from 'react';
import {
  Check, Globe, Heart, Radio, RotateCcw,
  Settings, Shield, ShieldAlert, ShieldCheck, UserCog, Wrench, X,
} from 'lucide-react';
import { FairEngineWeights, Language, Publisher, UserRole } from '../types';
import { SettingsTab } from '../lib/appSettingsConfig';
import { useAppSettings } from '../hooks/useAppSettings';
import { SettingsGeneralTab } from './header/SettingsGeneralTab';
import { SettingsRoleWingsPanel } from './header/SettingsRoleWingsPanel';

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
  onToggleDarkMode?: () => void;
  isReadingMode: boolean;
  onToggleReadingMode: (active: boolean) => void;
  lang: Language;
  setLang?: (lang: Language) => void;
  role: UserRole;
  setRole: (role: UserRole, options?: { fromSandbox?: boolean }) => void;
  currentTab?: string;
  onNavigateTab?: (tab: string, context?: Record<string, unknown>) => void;
  onOpenPwaModal?: () => void;
  isPwaInstalled?: boolean;
  publishers?: Publisher[];
  fairEngineWeights?: FairEngineWeights;
}

/**
 * Isolated Persona Settings Hub Shell (Pure Dumb UI)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export const AppSettingsModal: React.FC<AppSettingsModalProps> = React.memo(({
  isOpen,
  onClose,
  isDarkMode = false,
  onToggleDarkMode,
  isReadingMode,
  onToggleReadingMode,
  lang,
  setLang,
  role,
  setRole,
  currentTab,
  onNavigateTab,
  onOpenPwaModal,
  isPwaInstalled = false,
  publishers,
  fairEngineWeights,
}) => {
  const settings = useAppSettings({
    isOpen,
    onClose,
    lang,
    setLang,
    role,
    setRole,
    currentTab,
    onNavigateTab,
    publishers,
    fairEngineWeights,
  });

  const { labels, visibleTabs, activeTab, setActiveTab } = settings;

  const tabMeta = useMemo(
    () =>
      [
        { id: 'GENERAL' as SettingsTab, label: labels.tabGeneral, icon: Globe },
        { id: 'CONTENT_SUPPORTER' as SettingsTab, label: labels.tabContentSupporter, icon: Heart },
        { id: 'PUBLISHER' as SettingsTab, label: labels.tabPublisher, icon: Radio },
        { id: 'SPONSOR' as SettingsTab, label: labels.tabSponsor, icon: Shield },
        { id: 'AUDITOR' as SettingsTab, label: labels.tabAuditor, icon: ShieldCheck },
        { id: 'ADMIN' as SettingsTab, label: labels.tabAdmin, icon: ShieldAlert },
        { id: 'DEV' as SettingsTab, label: labels.tabDev, icon: Wrench },
      ].filter((item) => visibleTabs.includes(item.id)),
    [labels, visibleTabs]
  );

  if (!isOpen) return null;

  return (
    <div
      dir={labels.isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-3 bg-slate-900/45 dark:bg-slate-950/85 backdrop-blur-md animate-fade-in"
    >
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 w-full max-w-2xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[96dvh] sm:max-h-[92dvh] pb-safe">
        {/* Modal Header */}
        <div className="bg-[#FAF8F4] dark:bg-slate-950 px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <Settings className="w-5 h-5 animate-spin-slow" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{labels.modalTitle}</span>
                <span
                  data-testid="settings-persona-badge"
                  className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-slate-700"
                >
                  {settings.personaBadgeLabel}
                </span>
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate">
                {labels.modalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeAria}
            title={labels.closeAria}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Persona-Specific Tabs (Hidden when Visitor sees only GENERAL) */}
        {tabMeta.length > 1 && (
          <div
            role="tablist"
            aria-label={labels.modalTitle}
            className="bg-[#F4EFE6] dark:bg-slate-950/90 border-b border-stone-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar text-xs"
          >
            {tabMeta.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 min-h-[36px] rounded-xl font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-white dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/60 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Modal Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1 bg-white dark:bg-slate-900">
          {settings.sandboxOriginRole && settings.sandboxOriginRole !== role && (
            <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-500/40 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-purple-900 dark:text-purple-200">
                {labels.sandboxActiveBadge} <code className="text-purple-700 dark:text-purple-300">{settings.sandboxOriginRole}</code>
              </span>
              <button
                type="button"
                onClick={settings.handleRestoreSandboxOrigin}
                className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{labels.exitSandboxBtn}</span>
              </button>
            </div>
          )}

          {settings.profileEditTarget.supported && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50/70 to-amber-50/40 dark:from-emerald-950/35 dark:via-slate-950/90 dark:to-slate-950 border border-emerald-200 dark:border-emerald-500/35 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 shrink-0">
                  <UserCog className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">{labels.editProfileTitle}</h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{settings.editProfileDescription}</p>
                </div>
              </div>
              <button
                id="settings-edit-profile-btn"
                type="button"
                onClick={settings.handleEditMyProfile}
                className="px-3 py-2 min-h-[40px] rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-black text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <UserCog className="w-3.5 h-3.5 shrink-0" />
                <span>{labels.editProfileBtn}</span>
              </button>
            </div>
          )}

          {activeTab === 'GENERAL' ? (
            <SettingsGeneralTab
              labels={labels}
              lang={lang}
              hasLangSetter={Boolean(setLang)}
              onLanguageChange={settings.handleLanguageChange}
              isDarkMode={isDarkMode}
              onToggleDarkMode={onToggleDarkMode}
              isReadingMode={isReadingMode}
              onToggleReadingMode={onToggleReadingMode}
              dataSaver={settings.dataSaver}
              onToggleDataSaver={settings.handleToggleDataSaver}
              isSoundEnabled={settings.isSoundEnabled}
              onToggleSound={settings.handleToggleSound}
              canShowPwaSetup={settings.canShowPwaSetup}
              onOpenPwaModal={onOpenPwaModal}
              onCloseModal={onClose}
              isPwaInstalled={isPwaInstalled}
            />
          ) : (
            <SettingsRoleWingsPanel
              activeTab={activeTab}
              role={role}
              sessionFlags={settings.sessionFlags}
              labels={labels}
              supporterNotifyMinReached={settings.supporterNotifyMinReached}
              onToggleSupporterNotify={settings.handleToggleSupporterNotify}
              silentGhostMode={settings.silentGhostMode}
              onToggleGhostMode={settings.handleToggleGhostMode}
              confirmClearSupporterCache={settings.confirmClearSupporterCache}
              onSetConfirmClearSupporterCache={settings.setConfirmClearSupporterCache}
              onExecuteClearContentSupporterCache={settings.handleExecuteClearContentSupporterCache}
              onExecuteClearSponsorCache={settings.handleExecuteClearSponsorCache}
              supporterCachePurgedNotice={settings.supporterCachePurgedNotice}
              onPurgeTempCache={settings.handlePurgeTempCache}
              tempCachePurgedNotice={settings.tempCachePurgedNotice}
              publisherSummary={settings.publisherSummary}
              isGovernanceVerified={settings.isGovernanceVerified}
              onNavigateFromSettings={settings.navigateFromSettings}
              sandboxRoles={settings.sandboxRoles}
              onSelectSandboxRole={settings.handleSelectSandboxRole}
              onRunServerSweeper={settings.handleRunServerSweeper}
              serverSweeperResult={settings.serverSweeperResult}
              auditorPin={settings.auditorPin}
              onAuditorPinChange={settings.setAuditorPin}
              auditorMfaStep={settings.auditorMfaStep}
              auditorMfaCode={settings.auditorMfaCode}
              onAuditorMfaCodeChange={settings.setAuditorMfaCode}
              auditorMfaDevPreview={settings.auditorMfaDevPreview}
              auditorAuthError={settings.auditorAuthError}
              isAuditorSubmitting={settings.isAuditorSubmitting}
              onVerifyAuditorMfa={settings.handleVerifyAuditorMfa}
              onResetAuditorMfa={settings.handleResetAuditorMfa}
              onLogoutGovernanceSession={settings.handleLogoutGovernanceSession}
            />
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-[#FAF8F4] dark:bg-slate-950 px-5 py-3 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="text-[11px] font-medium">{labels.autoSaveNote}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-[#7030A0] text-white hover:bg-[#5E2888] dark:hover:bg-[#823CB8] font-bold transition shadow-sm dark:shadow-md dark:shadow-[#7030A0]/30 flex items-center gap-1.5 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            <span>{labels.saveCloseBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
});

AppSettingsModal.displayName = 'AppSettingsModal';
