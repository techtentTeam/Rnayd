import React from 'react';
import { ShieldCheck, Wifi } from 'lucide-react';
import {
  Publisher,
  FairEngineWeights,
  VerificationQueueItem,
  ReportItem,
  AuditLog,
  RaedaSuccessArchive,
  Language,
} from '../types';
import { translations } from '../lib/i18n';
import { isRTL } from '../lib/i18n/translator';
import { getBundle3cOps } from '../lib/i18n/bundles/bundle3c/opsResolvers';
import { useAdminOperations } from '../hooks/useAdminOperations';
import { useChannelUpdateProposals } from '../hooks/useChannelUpdateProposals';
import { AdminGatekeeper } from './admin/AdminGatekeeper';
import { AdminHeaderControlRoom } from './admin/AdminHeaderControlRoom';
import { FairEngineWeightsTab } from './admin/FairEngineWeightsTab';
import { AuditLogsTab } from './admin/AuditLogsTab';
import { VerificationQueueTab } from './admin/VerificationQueueTab';
import { ChannelUpdateProposalsTab } from './admin/ChannelUpdateProposalsTab';
import { ReportsTab } from './admin/ReportsTab';
import { AdminNotificationsDispatchTab } from './admin/AdminNotificationsDispatchTab';
import { SystemSweeperTab } from './admin/SystemSweeperTab';
import { FutureExtensionsTab } from './admin/FutureExtensionsTab';
import { AdminCreatorTaxonomyManager } from './admin/AdminCreatorTaxonomyManager';
import { AdminHumanitarianTaxonomyManager } from './admin/AdminHumanitarianTaxonomyManager';
import { ErrorDictionaryExplorer } from './ErrorDictionaryExplorer';
import { HelpTooltip } from './common/HelpTooltip';


interface AdminPortalViewProps {
  weights: FairEngineWeights;
  setWeights: React.Dispatch<React.SetStateAction<FairEngineWeights>>;
  verificationQueue: VerificationQueueItem[];
  setVerificationQueue: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  reports: ReportItem[];
  setReports: React.Dispatch<React.SetStateAction<ReportItem[]>>;
  auditLogs: AuditLog[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setRaedaArchive?: React.Dispatch<React.SetStateAction<RaedaSuccessArchive[]>>;
  lang: Language;
  isReadingMode?: boolean;
  onToggleReadingMode?: (active: boolean) => void;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
  onBackToHome?: () => void;
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  weights,
  setWeights,
  verificationQueue,
  setVerificationQueue,
  reports,
  setReports,
  auditLogs,
  setAuditLogs,
  publishers,
  setPublishers,
  setRaedaArchive,
  lang,
  isReadingMode = false,
  onToggleReadingMode,
  navigationContext,
  onClearNavigationContext,
  onBackToHome,
}) => {
  const t = translations[lang];
  const rtl = isRTL(lang);
  const o = React.useMemo(() => getBundle3cOps(lang), [lang]);

  const {
    isLoggedIn,
    adminEmail,
    setAdminEmail,
    adminPasscode,
    setAdminPasscode,
    mfaStep,
    mfaCode,
    setMfaCode,
    mfaDevPreview,
    resetMfaStep,
    authError,
    adminActionError,
    clearAdminActionError,
    isAuthenticating,
    activeSubTab,
    setActiveSubTab,
    securityPosture,
    isCheckingSecurityPosture,
    auditSearchQuery,
    setAuditSearchQuery,
    selectedAuditCategory,
    setSelectedAuditCategory,
    auditTimeRange,
    setAuditTimeRange,
    showSectorChart,
    setShowSectorChart,
    sweeperRunning,
    lastSweeperReport,
    handleAdminLogin,
    handleAdminLogout,
    handleRefreshSecurityPosture,
    handleWeightChange,
    handleResetWeights,
    handleApproveVerification,
    handleRejectVerification,
    handleRequestInfoVerification,
    handleResolveReport,
    handleRunSweeper,
    handleReactivatePublisher,
    isDispatchingNotif,
    notifDispatchStatus,
    dispatchedNotifsLog,
    handleDispatchAdminNotification,
    clearNotifDispatchStatus,
    getLogCategory,
  } = useAdminOperations({
    weights,
    setWeights,
    verificationQueue,
    setVerificationQueue,
    reports,
    setReports,
    auditLogs,
    setAuditLogs,
    publishers,
    setPublishers,
    setRaedaArchive,
    lang,
    navigationContext,
    onClearNavigationContext,
  });

  const {
    filteredProposals,
    filterStatus: proposalFilterStatus,
    setFilterStatus: setProposalFilterStatus,
    counts: proposalCounts,
    pendingProposalsCount,
    decisionError: proposalDecisionError,
    clearDecisionError: clearProposalDecisionError,
    approveProposal,
    rejectProposal,
  } = useChannelUpdateProposals({
    publishers,
    setPublishers,
    setAuditLogs,
  });

  if (!isLoggedIn) {
    return (
      <AdminGatekeeper
        lang={lang}
        adminEmail={adminEmail}
        setAdminEmail={setAdminEmail}
        adminPasscode={adminPasscode}
        setAdminPasscode={setAdminPasscode}
        mfaStep={mfaStep}
        mfaCode={mfaCode}
        setMfaCode={setMfaCode}
        mfaDevPreview={mfaDevPreview}
        onResetMfaStep={resetMfaStep}
        onLogin={handleAdminLogin}
        onBackToHome={onBackToHome}
        authError={authError}
        isSubmitting={isAuthenticating}
      />
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <AdminHeaderControlRoom
        auditLogs={auditLogs}
        verificationQueue={verificationQueue}
        pendingChannelProposalsCount={pendingProposalsCount}
        reports={reports}
        securityPosture={securityPosture}
        isCheckingSecurityPosture={isCheckingSecurityPosture}
        activeSubTab={activeSubTab}
        setActiveSubTab={setActiveSubTab}
        onRefreshSecurityPosture={handleRefreshSecurityPosture}
        onLogout={handleAdminLogout}
      />

      {adminActionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-bold"
        >
          <span>{adminActionError}</span>
          <button
            type="button"
            onClick={clearAdminActionError}
            className="px-2.5 py-1 rounded-lg bg-rose-200/70 dark:bg-rose-900/60 hover:bg-rose-300 dark:hover:bg-rose-800 cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      )}

      {activeSubTab === 'WEIGHTS' && (
        <FairEngineWeightsTab
          weights={weights}
          onWeightChange={handleWeightChange}
          onResetWeights={handleResetWeights}
        />
      )}

      {activeSubTab === 'AUDIT' && (
        <AuditLogsTab
          auditLogs={auditLogs}
          publishers={publishers}
          auditSearchQuery={auditSearchQuery}
          setAuditSearchQuery={setAuditSearchQuery}
          selectedAuditCategory={selectedAuditCategory}
          setSelectedAuditCategory={setSelectedAuditCategory}
          auditTimeRange={auditTimeRange}
          setAuditTimeRange={setAuditTimeRange}
          showSectorChart={showSectorChart}
          setShowSectorChart={setShowSectorChart}
          getLogCategory={getLogCategory}
          isReadingMode={isReadingMode}
          onToggleReadingMode={onToggleReadingMode}
        />
      )}

      {activeSubTab === 'ENCRYPTION' && (
        <div dir={rtl ? 'rtl' : 'ltr'} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl shadow-stone-900/5 dark:shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wifi className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{o.admEncTitle}</span>
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isCheckingSecurityPosture}
                onClick={handleRefreshSecurityPosture}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-lg cursor-pointer ${
                  securityPosture.httpsActive
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                    : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                } disabled:opacity-60`}
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{securityPosture.httpsActive ? o.admEncDisableBtn : o.admEncEnableBtn}</span>
              </button>
              <HelpTooltip id="cqm-admin-encryption-btn" helpKey="adminEncryption" lang={lang} accent="emerald" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">{o.admEncProtoLabel}</div>
              <div className={`text-sm font-black font-mono ${securityPosture.httpsActive ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
                {securityPosture.protocol}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-500">
                {o.admEncProtoDesc} (X-Content-Type-Options: {securityPosture.xContentTypeOptions})
              </p>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">{o.admEncSigLabel}</div>
              <div className={`text-sm font-black font-mono ${securityPosture.sessionSigningConfigured ? 'text-sky-700 dark:text-sky-400' : 'text-amber-700 dark:text-amber-400'}`}>
                {securityPosture.sessionSigningConfigured ? 'HMAC-SHA256 (ENV SECRET)' : 'HMAC-SHA256 (EPHEMERAL)'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-500">
                {o.admEncSigDesc} ({securityPosture.authoritySource})
              </p>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400">{o.admEncQuantumLabel}</div>
              <div className="text-sm font-black text-indigo-700 dark:text-indigo-400 font-mono">
                {securityPosture.mfaRequiredForGovernance ? 'PIN + MFA (ENFORCED)' : 'PIN ONLY'}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-500">
                {o.admEncQuantumDesc} ({securityPosture.checkedAt})
              </p>
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'VERIFICATION' && (
        <VerificationQueueTab
          verificationQueue={verificationQueue}
          publishers={publishers}
          lang={lang}
          onApproveVerification={handleApproveVerification}
          onRejectVerification={handleRejectVerification}
          onRequestInfoVerification={handleRequestInfoVerification}
        />
      )}

      {activeSubTab === 'CHANNEL_UPDATES' && (
        <ChannelUpdateProposalsTab
          proposals={filteredProposals}
          filterStatus={proposalFilterStatus}
          counts={proposalCounts}
          decisionError={proposalDecisionError}
          onFilterChange={setProposalFilterStatus}
          onApproveProposal={approveProposal}
          onRejectProposal={rejectProposal}
          onClearDecisionError={clearProposalDecisionError}
        />
      )}

      {activeSubTab === 'REPORTS' && (
        <ReportsTab reports={reports} t={t} onResolveReport={handleResolveReport} />
      )}

      {activeSubTab === 'BROADCAST' && (
        <AdminNotificationsDispatchTab
          isSubmitting={isDispatchingNotif}
          dispatchStatus={notifDispatchStatus}
          sentHistory={dispatchedNotifsLog}
          onDispatch={handleDispatchAdminNotification}
          onClearStatus={clearNotifDispatchStatus}
        />
      )}

      {activeSubTab === 'SWEEPER' && (
        <SystemSweeperTab
          publishers={publishers}
          sweeperRunning={sweeperRunning}
          lastSweeperReport={lastSweeperReport}
          onRunSweeper={handleRunSweeper}
          onReactivatePublisher={handleReactivatePublisher}
        />
      )}

      {activeSubTab === 'ERRORS' && <ErrorDictionaryExplorer lang={lang} />}

      {activeSubTab === 'TAXONOMY' && <AdminCreatorTaxonomyManager />}

      {activeSubTab === 'HUMANITARIAN_TAXONOMY' && <AdminHumanitarianTaxonomyManager />}

      {activeSubTab === 'FUTURE_EXTENSIONS' && <FutureExtensionsTab />}
    </div>
  );
};
