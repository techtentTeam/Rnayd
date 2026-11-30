import React, { useMemo } from 'react';
import {
  Check,
  Globe,
  Heart,
  Radio,
  RotateCcw,
  Settings,
  Shield,
  ShieldCheck,
  UserCog,
  Wrench,
  X,
} from 'lucide-react';
import { FairEngineWeights, Language, Publisher, UserRole } from '../types';
import { SettingsTab } from '../lib/appSettingsConfig';
import { useAppSettings } from '../hooks/useAppSettings';
import { SettingsGeneralTab } from './header/SettingsGeneralTab';
import { SettingsRoleWingsPanel } from './header/SettingsRoleWingsPanel';

interface AppSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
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
 * Sovereign Hybrid Settings Hub Shell (Pure Dumb UI <= 140 lines)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export const AppSettingsModal: React.FC<AppSettingsModalProps> = React.memo(({
  isOpen,
  onClose,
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
        { id: 'SUPPORTER' as SettingsTab, label: labels.tabSupporter, icon: Heart },
        { id: 'PUBLISHER' as SettingsTab, label: labels.tabPublisher, icon: Radio },
        { id: 'SPONSOR' as SettingsTab, label: labels.tabSponsor, icon: Shield },
        { id: 'AUDITOR' as SettingsTab, label: labels.tabAuditor, icon: ShieldCheck },
        { id: 'DEV' as SettingsTab, label: labels.tabDev, icon: Wrench },
      ].filter((item) => visibleTabs.includes(item.id)),
    [labels, visibleTabs]
  );

  if (!isOpen) return null;

  return (
    <div
      dir={labels.isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-1 sm:p-3 bg-slate-950/85 backdrop-blur-md animate-fade-in"
    >
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[96dvh] sm:max-h-[92dvh] pb-safe">
        {/* Modal Header */}
        <div className="bg-slate-950 px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <Settings className="w-5 h-5 animate-spin-slow" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white flex items-center gap-2 flex-wrap">
                <span>{labels.modalTitle}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono font-bold bg-slate-800 text-emerald-400 border border-slate-700">
                  {role}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400 font-medium truncate">
                {labels.modalSubtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeAria}
            title={labels.closeAria}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hybrid Core + Isolated Role Wings Tabs */}
        <div
          role="tablist"
          aria-label={labels.modalTitle}
          className="bg-slate-950/90 border-b border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto custom-scrollbar text-xs"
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
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto custom-scrollbar flex-1">
          {/* Sandbox Simulation Restore Banner (prevents operator lockout) */}
          {settings.sandboxOriginRole && settings.sandboxOriginRole !== role && (
            <div className="p-3 rounded-xl bg-purple-950/35 border border-purple-500/40 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-purple-200">
                {labels.sandboxActiveBadge} <code className="text-purple-300">{settings.sandboxOriginRole}</code>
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

          {/* Single Unified Account Profile Edit Bar (SSOT — zero duplication across tabs) */}
          {settings.profileEditTarget.supported && (
            <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/35 via-slate-950/90 to-slate-950 border border-emerald-500/35 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                  <UserCog className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-xs font-bold text-white">{labels.editProfileTitle}</h3>
                  <p className="text-[11px] text-slate-400 truncate">{labels.editProfileDesc}</p>
                </div>
              </div>
              <button
                id="settings-edit-profile-btn"
                type="button"
                onClick={settings.handleEditMyProfile}
                className="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs transition shadow-sm flex items-center gap-1.5 cursor-pointer shrink-0"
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
              isReadingMode={isReadingMode}
              onToggleReadingMode={onToggleReadingMode}
              dataSaver={settings.dataSaver}
              onToggleDataSaver={settings.handleToggleDataSaver}
              isSoundEnabled={settings.isSoundEnabled}
              onToggleSound={settings.handleToggleSound}
              onOpenPwaModal={onOpenPwaModal}
              onCloseModal={onClose}
              isPwaInstalled={isPwaInstalled}
              onPurgeTempCache={settings.handlePurgeTempCache}
              tempCachePurgedNotice={settings.tempCachePurgedNotice}
              confirmClearSupporterCache={settings.confirmClearSupporterCache}
              onSetConfirmClearSupporterCache={settings.setConfirmClearSupporterCache}
              onExecuteClearSupporterCache={settings.handleExecuteClearSupporterCache}
              supporterCachePurgedNotice={settings.supporterCachePurgedNotice}
            />
          ) : (
            <SettingsRoleWingsPanel
              activeTab={activeTab}
              role={role}
              labels={labels}
              supporterNotifyMinReached={settings.supporterNotifyMinReached}
              onToggleSupporterNotify={settings.handleToggleSupporterNotify}
              silentGhostMode={settings.silentGhostMode}
              onToggleGhostMode={settings.handleToggleGhostMode}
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
        <div className="bg-slate-950 px-5 py-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span className="font-mono text-[10px]">NA-SETTINGS-SOV-2026-v3.0</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition shadow-md shadow-emerald-950/40 flex items-center gap-1.5 cursor-pointer"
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
