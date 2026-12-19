import React from 'react';
import {
  BarChart3, BookAlert, ExternalLink, Heart, Radio, Shield,
  ShieldAlert, ShieldCheck, Sparkles, Trash2, Wrench,
} from 'lucide-react';
import { UserRole } from '../../types';
import { PublisherLiveSummary, SettingsSessionFlags, SettingsTab } from '../../lib/appSettingsConfig';
import { AppSettingsLabels } from '../../lib/appSettingsLabels';
import { SettingsAuditorMfaBox } from './SettingsAuditorMfaBox';

interface SettingsRoleWingsPanelProps {
  activeTab: Exclude<SettingsTab, 'GENERAL'>;
  role: UserRole;
  sessionFlags: SettingsSessionFlags;
  labels: AppSettingsLabels;
  supporterNotifyMinReached: boolean;
  onToggleSupporterNotify: (val: boolean) => void;
  silentGhostMode: boolean;
  onToggleGhostMode: (val: boolean) => void;
  confirmClearSupporterCache: boolean;
  onSetConfirmClearSupporterCache: (val: boolean) => void;
  onExecuteClearContentSupporterCache: () => void;
  onExecuteClearSponsorCache: () => void;
  supporterCachePurgedNotice: boolean;
  onPurgeTempCache: () => void;
  tempCachePurgedNotice: boolean;
  publisherSummary: PublisherLiveSummary;
  isGovernanceVerified: boolean;
  onNavigateFromSettings: (tab: string, context?: Record<string, unknown>) => void;
  sandboxRoles: readonly UserRole[];
  onSelectSandboxRole: (nextRole: UserRole) => void;
  onRunServerSweeper: () => void;
  serverSweeperResult: string | null;
  auditorPin: string;
  onAuditorPinChange: (val: string) => void;
  auditorMfaStep: 'PIN' | 'MFA';
  auditorMfaCode: string;
  onAuditorMfaCodeChange: (val: string) => void;
  auditorMfaDevPreview: string | null;
  auditorAuthError: string | null;
  isAuditorSubmitting: boolean;
  onVerifyAuditorMfa: (e: React.FormEvent) => void;
  onResetAuditorMfa: () => void;
  onLogoutGovernanceSession: () => void;
}

/**
 * Strictly Isolated Role Wings Renderer (Pure Dumb UI)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */
export const SettingsRoleWingsPanel: React.FC<SettingsRoleWingsPanelProps> = React.memo(({
  activeTab,
  role,
  sessionFlags,
  labels,
  supporterNotifyMinReached,
  onToggleSupporterNotify,
  silentGhostMode,
  onToggleGhostMode,
  confirmClearSupporterCache,
  onSetConfirmClearSupporterCache,
  onExecuteClearContentSupporterCache,
  onExecuteClearSponsorCache,
  supporterCachePurgedNotice,
  onPurgeTempCache,
  tempCachePurgedNotice,
  publisherSummary,
  isGovernanceVerified,
  onNavigateFromSettings,
  sandboxRoles,
  onSelectSandboxRole,
  onRunServerSweeper,
  serverSweeperResult,
  auditorPin,
  onAuditorPinChange,
  auditorMfaStep,
  auditorMfaCode,
  onAuditorMfaCodeChange,
  auditorMfaDevPreview,
  auditorAuthError,
  isAuditorSubmitting,
  onVerifyAuditorMfa,
  onResetAuditorMfa,
  onLogoutGovernanceSession,
}) => {
  const thumbShift4 = labels.isRtl ? '-translate-x-4' : 'translate-x-4';

  const renderScopedCacheResetBox = (
    title: string,
    desc: string,
    btnLabel: string,
    doneLabel: string,
    onExecute: () => void
  ) => (
    <div className="p-3 rounded-lg bg-white dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white">{title}</h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">{desc}</p>
        </div>
        {!confirmClearSupporterCache ? (
          <button
            type="button"
            onClick={() => onSetConfirmClearSupporterCache(true)}
            className="px-3 py-1.5 rounded-lg bg-[#FAF8F4] hover:bg-rose-50 dark:bg-slate-900 dark:hover:bg-rose-950/60 border border-stone-300 dark:border-slate-700 hover:border-rose-400 text-slate-700 hover:text-rose-700 dark:text-slate-300 dark:hover:text-rose-300 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{btnLabel}</span>
          </button>
        ) : (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onExecute}
              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold cursor-pointer"
            >
              {labels.supporterCacheConfirm}
            </button>
            <button
              type="button"
              onClick={() => onSetConfirmClearSupporterCache(false)}
              className="px-2.5 py-1 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] text-slate-950 text-[11px] font-bold cursor-pointer"
            >
              {labels.supporterCacheCancel}
            </button>
          </div>
        )}
      </div>
      {supporterCachePurgedNotice && (
        <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{doneLabel}</p>
      )}
    </div>
  );

  if (activeTab === 'CONTENT_SUPPORTER') {
    const hasAccount = sessionFlags.hasContentSupporterAccount;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
            <Heart className="w-4 h-4 fill-emerald-500/20 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-xs font-bold">{labels.supporterHeader}</h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{labels.supporterIntro}</p>

          {!hasAccount && (
            <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
              {labels.contentSupporterNoAccountNotice}
            </div>
          )}

          <div className="p-3 rounded-lg bg-white dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.supporterNotifyTitle}</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{labels.supporterNotifyDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={supporterNotifyMinReached}
              aria-label={labels.supporterNotifyTitle}
              onClick={() => onToggleSupporterNotify(!supporterNotifyMinReached)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                supporterNotifyMinReached ? 'bg-[#7030A0]' : 'bg-stone-300 dark:bg-slate-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                  supporterNotifyMinReached ? thumbShift4 : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {hasAccount &&
            renderScopedCacheResetBox(
              labels.contentSupporterCacheTitle,
              labels.contentSupporterCacheDesc,
              labels.contentSupporterCacheBtn,
              labels.contentSupporterCacheDone,
              onExecuteClearContentSupporterCache
            )}

          <button
            type="button"
            onClick={() =>
              onNavigateFromSettings(hasAccount ? 'contentSupporter' : 'contentSupporterRegister')
            }
            className="w-full py-2.5 px-3 min-h-[44px] rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{hasAccount ? labels.openSupporterPortalBtn : labels.openContentSupporterRegisterBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'PUBLISHER') {
    const hasSession = publisherSummary.hasSession;
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-teal-50/70 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-500/30 space-y-3">
          <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
            <Radio className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3 className="text-xs font-bold">{labels.publisherHeader}</h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{labels.publisherIntro}</p>

          {!hasSession && (
            <div className="p-3 rounded-lg bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-200">
              {labels.publisherNoSessionNotice}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="p-3 rounded-lg bg-white dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{labels.publisherVerifLabel}</span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {hasSession
                    ? `${publisherSummary.channelName} (${publisherSummary.verificationLevel || labels.publisherVerifiedActive})`
                    : labels.publisherUnverifiedSession}
                </span>
              </span>
            </div>
            <div className="p-3 rounded-lg bg-white dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800">
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">{labels.publisherFairScoreLabel}</span>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300 font-mono mt-0.5 block">
                {hasSession && typeof publisherSummary.fairScore === 'number'
                  ? `${publisherSummary.fairScore}%`
                  : labels.publisherScoreUnavailable}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigateFromSettings('publisher')}
            className="w-full py-2.5 px-3 min-h-[44px] rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{hasSession ? labels.openPublisherPortalBtn : labels.openPublisherLoginBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'SPONSOR') {
    const isCelebrity = role === 'CELEBRITY';
    const sponsorTargetTab = isCelebrity ? 'celebrityCovenant' : 'supporter';
    const sponsorBtnLabel = isCelebrity ? labels.openCovenantBtn : labels.openSponsorPortalBtn;

    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-500/30 space-y-3">
          <div className="flex items-center gap-2 text-purple-800 dark:text-purple-300">
            <Shield className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <h3 className="text-xs font-bold">{labels.sponsorHeader}</h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{labels.sponsorIntro}</p>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.ghostModeTitle}</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{labels.ghostModeDesc}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={silentGhostMode}
              aria-label={labels.ghostModeTitle}
              onClick={() => onToggleGhostMode(!silentGhostMode)}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                silentGhostMode ? 'bg-purple-600 dark:bg-purple-500' : 'bg-stone-300 dark:bg-slate-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                  silentGhostMode ? thumbShift4 : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {sessionFlags.hasSponsorSession &&
            renderScopedCacheResetBox(
              labels.sponsorCacheTitle,
              labels.sponsorCacheDesc,
              labels.sponsorCacheBtn,
              labels.sponsorCacheDone,
              onExecuteClearSponsorCache
            )}

          <button
            type="button"
            onClick={() => onNavigateFromSettings(sponsorTargetTab)}
            className="w-full py-2.5 px-3 min-h-[44px] rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{sponsorBtnLabel}</span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'AUDITOR') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-teal-200 dark:border-teal-500/30 space-y-3">
          <div className="flex items-center gap-2 text-teal-800 dark:text-teal-300">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            <h3 className="text-xs font-bold">{labels.auditorHeader}</h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{labels.auditorIntro}</p>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300">{labels.auditorSessionStatusLabel}</span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                isGovernanceVerified
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
              }`}
            >
              {isGovernanceVerified ? labels.auditorSessionVerified : labels.auditorSessionPending}
            </span>
          </div>

          {role === 'AUDITOR' && (
            <SettingsAuditorMfaBox
              labels={labels}
              isGovernanceVerified={isGovernanceVerified}
              pin={auditorPin}
              onPinChange={onAuditorPinChange}
              mfaStep={auditorMfaStep}
              mfaCode={auditorMfaCode}
              onMfaCodeChange={onAuditorMfaCodeChange}
              mfaDevPreview={auditorMfaDevPreview}
              authError={auditorAuthError}
              isSubmitting={isAuditorSubmitting}
              onSubmit={onVerifyAuditorMfa}
              onResetStep={onResetAuditorMfa}
              onLogout={onLogoutGovernanceSession}
            />
          )}

          {isGovernanceVerified && (
            <>
              {/* Governance-Only Temporary Cache Sweeper */}
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.tempCacheTitle}</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{labels.tempCacheDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onPurgeTempCache}
                    className="px-3 py-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{labels.tempCacheBtn}</span>
                  </button>
                </div>
                {tempCachePurgedNotice && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{labels.tempCacheDone}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateFromSettings('errors')}
                  className="py-2 px-3 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookAlert className="w-3.5 h-3.5" />
                  <span>{labels.openErrorsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateFromSettings('analytics')}
                  className="py-2 px-3 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>{labels.openAnalyticsBtn}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (activeTab === 'ADMIN') {
    return (
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-rose-200 dark:border-rose-500/30 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300">
            <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <h3 className="text-xs font-bold">{labels.adminHeader}</h3>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{labels.adminIntro}</p>

          <div className="p-3 rounded-lg bg-white dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs text-slate-700 dark:text-slate-300">{labels.auditorSessionStatusLabel}</span>
            <span
              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                isGovernanceVerified
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
              }`}
            >
              {isGovernanceVerified ? labels.auditorSessionVerified : labels.auditorSessionPending}
            </span>
          </div>

          {isGovernanceVerified && (
            <>
              <div className="p-3 rounded-lg bg-white dark:bg-slate-900/70 border border-stone-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.tempCacheTitle}</h4>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">{labels.tempCacheDesc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={onPurgeTempCache}
                    className="px-3 py-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{labels.tempCacheBtn}</span>
                  </button>
                </div>
                {tempCachePurgedNotice && (
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{labels.tempCacheDone}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigateFromSettings('errors')}
                  className="py-2 px-3 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookAlert className="w-3.5 h-3.5" />
                  <span>{labels.openErrorsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateFromSettings('analytics')}
                  className="py-2 px-3 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>{labels.openAnalyticsBtn}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onNavigateFromSettings('admin')}
                className="w-full py-2.5 px-3 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>{labels.openAdminPortalBtn}</span>
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-purple-200 dark:border-purple-500/30 space-y-3">
        <div className="flex items-center gap-2 text-purple-800 dark:text-purple-300">
          <Wrench className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <h3 className="text-xs font-bold">{labels.devHeader}</h3>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400">{labels.devDesc}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {sandboxRoles.map((targetRole) => {
            const isSelected = role === targetRole;
            return (
              <button
                key={targetRole}
                type="button"
                onClick={() => onSelectSandboxRole(targetRole)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-between border cursor-pointer ${
                  isSelected
                    ? 'bg-purple-50 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-500/40 shadow-sm'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <span className="truncate">{labels.roleLabels[targetRole]}</span>
                {isSelected && <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {role === 'ADMIN' && (
        <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-emerald-200 dark:border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">{labels.sweeperTitle}</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{labels.sweeperDesc}</p>
            </div>
            <button
              type="button"
              onClick={onRunServerSweeper}
              className="px-3 py-1.5 rounded-lg bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{labels.sweeperBtn}</span>
            </button>
          </div>
          {serverSweeperResult && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold">{serverSweeperResult}</p>
          )}
        </div>
      )}
    </div>
  );
});

SettingsRoleWingsPanel.displayName = 'SettingsRoleWingsPanel';
