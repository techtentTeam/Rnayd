import React, { useState } from 'react';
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
import { useAdminConsole } from '../hooks/useAdminConsole';
import { useChannelUpdateProposals } from '../hooks/useChannelUpdateProposals';
import { AdminGatekeeper } from './admin/AdminGatekeeper';
import { AdminConsoleSidebar } from './admin/AdminConsoleSidebar';
import { AdminOverviewTab } from './admin/AdminOverviewTab';
import { AdminSmartFilterTab } from './admin/AdminSmartFilterTab';
import { AdminAccountsTab } from './admin/AdminAccountsTab';
import { AdminSupervisorDesksTab } from './admin/AdminSupervisorDesksTab';
import { AdminInternationalRecommendationsTab } from './admin/AdminInternationalRecommendationsTab';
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
import type { AdminSubTab } from '../../shared/types';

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

const SUBTAB_TITLES: Record<AdminSubTab, string> = {
  OVERVIEW: 'نظرة عامة',
  SMART_FILTERS: 'محرك الفلترة الذكي الموحّد',
  ACCOUNTS: 'إدارة الحسابات والقيود',
  SUPERVISOR_DESKS: 'مكاتب الإشراف حسب اللغة والإقليم',
  INTL_RECOMMENDATIONS: 'التوصيات الدولية ورادار الأمم المتحدة',
  VERIFICATION: 'طابور التحقق والتوثيق',
  CHANNEL_UPDATES: 'مقترحات تحديث القنوات',
  REPORTS: 'البلاغات والامتثال',
  WEIGHTS: 'أوزان محرك العدالة',
  TAXONOMY: 'تصنيفات صناع المحتوى',
  HUMANITARIAN_TAXONOMY: 'التصنيف الإنساني والميداني',
  BROADCAST: 'بث الإشعارات الموجهة',
  AUDIT: 'سجل التدقيق المتسلسل',
  SWEEPER: 'المكنسة البرمجية',
  ENCRYPTION: 'أمن النقل والجلسات',
  ERRORS: 'دليل الأخطاء',
  FUTURE_EXTENSIONS: 'التوسعات المستقبلية',
};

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const {
    isLoggedIn,
    adminEmail,
    setAdminEmail,
    adminPasscode,
    setAdminPasscode,
    confirmAdminPasscode,
    setConfirmAdminPasscode,
    setupRequired,
    singleStepPreviewMode,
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

  const adminConsole = useAdminConsole({
    enabled: isLoggedIn,
    localPublishers: publishers,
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
        confirmAdminPasscode={confirmAdminPasscode}
        setConfirmAdminPasscode={setConfirmAdminPasscode}
        setupRequired={setupRequired}
        singleStepPreviewMode={singleStepPreviewMode}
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

  const pendingVerificationCount = verificationQueue.filter(
    (v) => v.reviewStatus === 'PENDING' || v.reviewStatus === 'NEEDS_INFO'
  ).length;
  const openReportsCount = reports.filter(
    (r) => r.status === 'OPEN' || r.status === 'INVESTIGATING'
  ).length;

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="w-full min-h-[calc(100vh-4rem)] flex gap-3 pb-10">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <AdminConsoleSidebar
          activeSubTab={activeSubTab}
          onSelectTab={setActiveSubTab}
          pendingVerificationCount={pendingVerificationCount}
          pendingProposalsCount={pendingProposalsCount}
          openReportsCount={openReportsCount}
          pendingRecommendationsCount={adminConsole.summary.pendingRecommendationsCount}
          activeRestrictionsCount={adminConsole.summary.activeRestrictionsCount}
          activeDesksCount={adminConsole.summary.activeDesksCount}
          auditLogsCount={auditLogs.length}
          mobileOpen={mobileMenuOpen}
          onToggleMobile={setMobileMenuOpen}
          onRefresh={() => void adminConsole.refreshConsole()}
          isRefreshing={adminConsole.isLoading}
          onLogout={handleAdminLogout}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 space-y-3">
        {/* Clean Contextual Top Bar */}
        <header className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <AdminConsoleSidebar
                activeSubTab={activeSubTab}
                onSelectTab={setActiveSubTab}
                pendingVerificationCount={pendingVerificationCount}
                pendingProposalsCount={pendingProposalsCount}
                openReportsCount={openReportsCount}
                pendingRecommendationsCount={adminConsole.summary.pendingRecommendationsCount}
                activeRestrictionsCount={adminConsole.summary.activeRestrictionsCount}
                activeDesksCount={adminConsole.summary.activeDesksCount}
                auditLogsCount={auditLogs.length}
                mobileOpen={mobileMenuOpen}
                onToggleMobile={setMobileMenuOpen}
                onRefresh={() => void adminConsole.refreshConsole()}
                isRefreshing={adminConsole.isLoading}
                onLogout={handleAdminLogout}
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                الإدارة والحوكمة / {SUBTAB_TITLES[activeSubTab]}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {SUBTAB_TITLES[activeSubTab]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isCheckingSecurityPosture}
              onClick={handleRefreshSecurityPosture}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{securityPosture.httpsActive ? 'HTTPS نشط' : 'فحص الأمان'}</span>
            </button>
            <HelpTooltip id="cqm-admin-control-room-btn" helpKey="adminControlRoom" accent="amber" />
          </div>
        </header>

        {/* Feedback Banners */}
        {(adminActionError || adminConsole.consoleError) && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-medium"
          >
            <span>{adminActionError || adminConsole.consoleError}</span>
            <button
              type="button"
              onClick={() => {
                clearAdminActionError();
                adminConsole.clearFeedback();
              }}
              className="px-2 py-0.5 rounded bg-rose-200/70 dark:bg-rose-900/60 cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}

        {adminConsole.consoleNotice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 text-xs font-medium"
          >
            <span>{adminConsole.consoleNotice}</span>
            <button
              type="button"
              onClick={adminConsole.clearFeedback}
              className="px-2 py-0.5 rounded bg-emerald-200/70 dark:bg-emerald-900/60 cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* Active Section */}
        {activeSubTab === 'OVERVIEW' && (
          <AdminOverviewTab
            summary={adminConsole.summary}
            pendingVerificationCount={pendingVerificationCount}
            openReportsCount={openReportsCount}
            coverage={adminConsole.coverage}
            restrictions={adminConsole.restrictions}
            recommendations={adminConsole.recommendations}
            isLoading={adminConsole.isLoading}
            onNavigateTab={setActiveSubTab}
          />
        )}

        {activeSubTab === 'SMART_FILTERS' && (
          <AdminSmartFilterTab
            criteria={adminConsole.filterCriteria}
            filteredAccounts={adminConsole.filteredAccounts}
            desks={adminConsole.desks}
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
            restrictions={adminConsole.restrictions}
            desks={adminConsole.desks}
            criteria={adminConsole.filterCriteria}
            isMutating={adminConsole.isMutating}
            onUpdateCriteria={adminConsole.updateFilterCriteria}
            onImposeRestriction={adminConsole.handleImposeRestriction}
            onLiftRestriction={adminConsole.handleLiftRestriction}
          />
        )}

        {activeSubTab === 'SUPERVISOR_DESKS' && (
          <AdminSupervisorDesksTab
            desks={adminConsole.desks}
            assignments={adminConsole.assignments}
            coverage={adminConsole.coverage}
            isMutating={adminConsole.isMutating}
            onSaveDesk={adminConsole.handleSaveDesk}
            onDeleteDesk={adminConsole.handleDeleteDesk}
            onCreateSupervisor={adminConsole.handleCreateSupervisor}
            onUpdateSupervisor={adminConsole.handleUpdateSupervisor}
          />
        )}

        {activeSubTab === 'INTL_RECOMMENDATIONS' && (
          <AdminInternationalRecommendationsTab
            recommendations={adminConsole.recommendations}
            isMutating={adminConsole.isMutating}
            onCreateRecommendation={adminConsole.handleCreateRecommendation}
            onUpdateStatus={adminConsole.handleUpdateRecommendationStatus}
          />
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
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Wifi className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{o.admEncTitle}</span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isCheckingSecurityPosture}
                  onClick={handleRefreshSecurityPosture}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{securityPosture.httpsActive ? o.admEncDisableBtn : o.admEncEnableBtn}</span>
                </button>
                <HelpTooltip id="cqm-admin-encryption-btn" helpKey="adminEncryption" lang={lang} accent="emerald" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncProtoLabel}</div>
                <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {securityPosture.protocol}
                </div>
                <p className="text-[11px] text-slate-500">
                  {o.admEncProtoDesc} (X-Content-Type-Options: {securityPosture.xContentTypeOptions})
                </p>
              </div>

              <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncSigLabel}</div>
                <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                  {securityPosture.sessionSigningConfigured ? 'HMAC-SHA256 (ENV SECRET)' : 'HMAC-SHA256 (EPHEMERAL)'}
                </div>
                <p className="text-[11px] text-slate-500">
                  {o.admEncSigDesc} ({securityPosture.authoritySource})
                </p>
              </div>

              <div className="bg-neutral-50 dark:bg-slate-950 p-4 rounded-lg border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{o.admEncQuantumLabel}</div>
                <div className="text-sm font-bold font-mono text-slate-900 dark:text-white">
                  {securityPosture.mfaRequiredForGovernance ? 'PIN + MFA (ENFORCED)' : 'PIN ONLY'}
                </div>
                <p className="text-[11px] text-slate-500">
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
    </div>
  );
};
