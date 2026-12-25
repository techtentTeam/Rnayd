import React from 'react';
import { ShieldCheck, Wifi } from 'lucide-react';
import type { AdminSubTab } from '../../../shared/types';
import type {
  AuditLog,
  FairEngineWeights,
  Language,
  Publisher,
  ReportItem,
  VerificationQueueItem,
} from '../../types';
import type { Bundle3cOpsSchema } from '../../lib/i18n/bundles/bundle3c/opsTypes';
import type { TranslationSchema } from '../../lib/i18n/types';
import type { useAdminConsole } from '../../hooks/useAdminConsole';
import type { useAdminOperations } from '../../hooks/useAdminOperations';
import type { useChannelUpdateProposals } from '../../hooks/useChannelUpdateProposals';
import { AdminOverviewTab } from './AdminOverviewTab';
import { AdminSmartFilterTab } from './AdminSmartFilterTab';
import { AdminAccountsTab } from './AdminAccountsTab';
import { AdminSupervisorDesksTab } from './AdminSupervisorDesksTab';
import { AdminInternationalRecommendationsTab } from './AdminInternationalRecommendationsTab';
import { FairEngineWeightsTab } from './FairEngineWeightsTab';
import { AuditLogsTab } from './AuditLogsTab';
import { VerificationQueueTab } from './VerificationQueueTab';
import { ChannelUpdateProposalsTab } from './ChannelUpdateProposalsTab';
import { ReportsTab } from './ReportsTab';
import { AdminNotificationsDispatchTab } from './AdminNotificationsDispatchTab';
import { SystemSweeperTab } from './SystemSweeperTab';
import { FutureExtensionsTab } from './FutureExtensionsTab';
import { AdminCreatorTaxonomyManager } from './AdminCreatorTaxonomyManager';
import { AdminHumanitarianTaxonomyManager } from './AdminHumanitarianTaxonomyManager';
import { ErrorDictionaryExplorer } from '../ErrorDictionaryExplorer';
import { HelpTooltip } from '../common/HelpTooltip';

interface AdminPortalTabContentProps {
  activeSubTab: AdminSubTab;
  setActiveSubTab: (tab: AdminSubTab) => void;
  lang: Language;
  t: TranslationSchema;
  o: Bundle3cOpsSchema;
  weights: FairEngineWeights;
  verificationQueue: VerificationQueueItem[];
  pendingVerificationCount: number;
  openReportsCount: number;
  reports: ReportItem[];
  auditLogs: AuditLog[];
  publishers: Publisher[];
  isReadingMode: boolean;
  onToggleReadingMode?: (active: boolean) => void;
  ops: ReturnType<typeof useAdminOperations>;
  adminConsole: ReturnType<typeof useAdminConsole>;
  proposals: ReturnType<typeof useChannelUpdateProposals>;
}

export const AdminPortalTabContent: React.FC<AdminPortalTabContentProps> = ({
  activeSubTab,
  setActiveSubTab,
  lang,
  t,
  o,
  weights,
  verificationQueue,
  pendingVerificationCount,
  openReportsCount,
  reports,
  auditLogs,
  publishers,
  isReadingMode,
  onToggleReadingMode,
  ops,
  adminConsole,
  proposals,
}) => {
  const { coverage, restrictions, recommendations, desks, assignments } = adminConsole;

  return (
    <>
      {activeSubTab === 'OVERVIEW' && (
        <AdminOverviewTab
          summary={adminConsole.summary}
          pendingVerificationCount={pendingVerificationCount}
          openReportsCount={openReportsCount}
          coverage={coverage}
          restrictions={restrictions}
          recommendations={recommendations}
          isLoading={adminConsole.isLoading}
          onNavigateTab={setActiveSubTab}
        />
      )}

      {activeSubTab === 'SMART_FILTERS' && (
        <AdminSmartFilterTab
          criteria={adminConsole.filterCriteria}
          filteredAccounts={adminConsole.filteredAccounts}
          desks={desks}
          savedPresets={adminConsole.filterPresets}
          isMutating={adminConsole.isMutating}
          onSelectScreenProfile={adminConsole.selectScreenProfile}
          onUpdateCriteria={adminConsole.updateFilterCriteria}
          onResetCriteria={adminConsole.resetFilterCriteria}
          onSavePreset={adminConsole.handleSaveFilterPreset}
          onApplyPreset={adminConsole.applySavedPreset}
          onDeletePreset={adminConsole.handleDeleteFilterPreset}
          onOpenAccountsWithFilter={() => setActiveSubTab('ACCOUNTS')}
          defaultExtendedOpen
        />
      )}

      {activeSubTab === 'ACCOUNTS' && (
        <AdminAccountsTab
          accounts={adminConsole.filteredAccounts}
          restrictions={restrictions}
          desks={desks}
          criteria={adminConsole.filterCriteria}
          isMutating={adminConsole.isMutating}
          onUpdateCriteria={adminConsole.updateFilterCriteria}
          onImposeRestriction={adminConsole.handleImposeRestriction}
          onLiftRestriction={adminConsole.handleLiftRestriction}
        />
      )}

      {activeSubTab === 'SUPERVISOR_DESKS' && (
        <AdminSupervisorDesksTab
          desks={desks}
          assignments={assignments}
          coverage={coverage}
          isMutating={adminConsole.isMutating}
          onSaveDesk={adminConsole.handleSaveDesk}
          onDeleteDesk={adminConsole.handleDeleteDesk}
          onCreateSupervisor={adminConsole.handleCreateSupervisor}
          onUpdateSupervisor={adminConsole.handleUpdateSupervisor}
        />
      )}

      {activeSubTab === 'INTL_RECOMMENDATIONS' && (
        <AdminInternationalRecommendationsTab
          recommendations={recommendations}
          isMutating={adminConsole.isMutating}
          onCreateRecommendation={adminConsole.handleCreateRecommendation}
          onUpdateStatus={adminConsole.handleUpdateRecommendationStatus}
        />
      )}

      {activeSubTab === 'WEIGHTS' && (
        <FairEngineWeightsTab
          weights={weights}
          onWeightChange={ops.handleWeightChange}
          onResetWeights={ops.handleResetWeights}
        />
      )}

      {activeSubTab === 'AUDIT' && (
        <AuditLogsTab
          auditLogs={auditLogs}
          publishers={publishers}
          auditSearchQuery={ops.auditSearchQuery}
          setAuditSearchQuery={ops.setAuditSearchQuery}
          selectedAuditCategory={ops.selectedAuditCategory}
          setSelectedAuditCategory={ops.setSelectedAuditCategory}
          auditTimeRange={ops.auditTimeRange}
          setAuditTimeRange={ops.setAuditTimeRange}
          showSectorChart={ops.showSectorChart}
          setShowSectorChart={ops.setShowSectorChart}
          getLogCategory={ops.getLogCategory}
          isReadingMode={isReadingMode}
          onToggleReadingMode={onToggleReadingMode}
        />
      )}

      {activeSubTab === 'ENCRYPTION' && (
        <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wifi className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>{o.admEncTitle}</span>
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={ops.isCheckingSecurityPosture}
                onClick={ops.handleRefreshSecurityPosture}
                className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 cursor-pointer disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{ops.securityPosture.httpsActive ? o.admEncDisableBtn : o.admEncEnableBtn}</span>
              </button>
              <HelpTooltip id="cqm-admin-encryption-btn" helpKey="adminEncryption" lang={lang} accent="emerald" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncProtoLabel}</div>
              <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {ops.securityPosture.protocol}
              </div>
              <p className="text-[11px] text-slate-500">
                {o.admEncProtoDesc} (X-Content-Type-Options: {ops.securityPosture.xContentTypeOptions})
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncSigLabel}</div>
              <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                {ops.securityPosture.sessionSigningConfigured ? 'HMAC-SHA256 (ENV SECRET)' : 'HMAC-SHA256 (EPHEMERAL)'}
              </div>
              <p className="text-[11px] text-slate-500">
                {o.admEncSigDesc} ({ops.securityPosture.authoritySource})
              </p>
            </div>

            <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncQuantumLabel}</div>
              <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                {ops.securityPosture.mfaRequiredForGovernance ? 'PIN + MFA (ENFORCED)' : 'PIN ONLY'}
              </div>
              <p className="text-[11px] text-slate-500">
                {o.admEncQuantumDesc} ({ops.securityPosture.checkedAt})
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
          onApproveVerification={ops.handleApproveVerification}
          onRejectVerification={ops.handleRejectVerification}
          onRequestInfoVerification={ops.handleRequestInfoVerification}
        />
      )}

      {activeSubTab === 'CHANNEL_UPDATES' && (
        <ChannelUpdateProposalsTab
          proposals={proposals.filteredProposals}
          filterStatus={proposals.filterStatus}
          counts={proposals.counts}
          decisionError={proposals.decisionError}
          onFilterChange={proposals.setFilterStatus}
          onApproveProposal={proposals.approveProposal}
          onRejectProposal={proposals.rejectProposal}
          onClearDecisionError={proposals.clearDecisionError}
        />
      )}

      {activeSubTab === 'REPORTS' && (
        <ReportsTab reports={reports} t={t} onResolveReport={ops.handleResolveReport} />
      )}

      {activeSubTab === 'BROADCAST' && (
        <AdminNotificationsDispatchTab
          isSubmitting={ops.isDispatchingNotif}
          dispatchStatus={ops.notifDispatchStatus}
          sentHistory={ops.dispatchedNotifsLog}
          onDispatch={ops.handleDispatchAdminNotification}
          onClearStatus={ops.clearNotifDispatchStatus}
        />
      )}

      {activeSubTab === 'SWEEPER' && (
        <SystemSweeperTab
          publishers={publishers}
          sweeperRunning={ops.sweeperRunning}
          lastSweeperReport={ops.lastSweeperReport}
          onRunSweeper={ops.handleRunSweeper}
          onReactivatePublisher={ops.handleReactivatePublisher}
        />
      )}

      {activeSubTab === 'ERRORS' && <ErrorDictionaryExplorer lang={lang} />}
      {activeSubTab === 'TAXONOMY' && <AdminCreatorTaxonomyManager />}
      {activeSubTab === 'HUMANITARIAN_TAXONOMY' && <AdminHumanitarianTaxonomyManager />}
      {activeSubTab === 'FUTURE_EXTENSIONS' && <FutureExtensionsTab />}
    </>
  );
};
