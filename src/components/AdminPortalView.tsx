import React, { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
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
import { AdminPortalTabContent } from './admin/AdminPortalTabContent';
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

  const ops = useAdminOperations({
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
    enabled: isLoggedInSafe(ops.isLoggedIn),
    localPublishers: publishers,
  });

  const proposals = useChannelUpdateProposals({
    publishers,
    setPublishers,
    setAuditLogs,
  });

  if (!ops.isLoggedIn) {
    return (
      <AdminGatekeeper
        lang={lang}
        adminEmail={ops.adminEmail}
        setAdminEmail={ops.setAdminEmail}
        adminPasscode={ops.adminPasscode}
        setAdminPasscode={ops.setAdminPasscode}
        confirmAdminPasscode={ops.confirmAdminPasscode}
        setConfirmAdminPasscode={ops.setConfirmAdminPasscode}
        setupRequired={ops.setupRequired}
        singleStepPreviewMode={ops.singleStepPreviewMode}
        mfaStep={ops.mfaStep}
        mfaCode={ops.mfaCode}
        setMfaCode={ops.setMfaCode}
        mfaDevPreview={ops.mfaDevPreview}
        onResetMfaStep={ops.resetMfaStep}
        onLogin={ops.handleAdminLogin}
        onBackToHome={onBackToHome}
        authError={ops.authError}
        isSubmitting={ops.isAuthenticating}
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
          activeSubTab={ops.activeSubTab}
          onSelectTab={ops.setActiveSubTab}
          pendingVerificationCount={pendingVerificationCount}
          pendingProposalsCount={proposals.pendingProposalsCount}
          openReportsCount={openReportsCount}
          pendingRecommendationsCount={adminConsole.summary.pendingRecommendationsCount}
          activeRestrictionsCount={adminConsole.summary.activeRestrictionsCount}
          activeDesksCount={adminConsole.summary.activeDesksCount}
          auditLogsCount={auditLogs.length}
          mobileOpen={mobileMenuOpen}
          onToggleMobile={setMobileMenuOpen}
          onRefresh={() => void adminConsole.refreshConsole()}
          isRefreshing={adminConsole.isLoading}
          onLogout={ops.handleAdminLogout}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 space-y-3">
        <header className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="lg:hidden">
              <AdminConsoleSidebar
                activeSubTab={ops.activeSubTab}
                onSelectTab={ops.setActiveSubTab}
                pendingVerificationCount={pendingVerificationCount}
                pendingProposalsCount={proposals.pendingProposalsCount}
                openReportsCount={openReportsCount}
                pendingRecommendationsCount={adminConsole.summary.pendingRecommendationsCount}
                activeRestrictionsCount={adminConsole.summary.activeRestrictionsCount}
                activeDesksCount={adminConsole.summary.activeDesksCount}
                auditLogsCount={auditLogs.length}
                mobileOpen={mobileMenuOpen}
                onToggleMobile={setMobileMenuOpen}
                onRefresh={() => void adminConsole.refreshConsole()}
                isRefreshing={adminConsole.isLoading}
                onLogout={ops.handleAdminLogout}
              />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                الإدارة والحوكمة / {SUBTAB_TITLES[ops.activeSubTab]}
              </div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                {SUBTAB_TITLES[ops.activeSubTab]}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={ops.isCheckingSecurityPosture}
              onClick={ops.handleRefreshSecurityPosture}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{ops.securityPosture.httpsActive ? 'HTTPS نشط' : 'فحص الأمان'}</span>
            </button>
            <HelpTooltip id="cqm-admin-control-room-btn" helpKey="adminControlRoom" accent="amber" />
          </div>
        </header>

        {(ops.adminActionError || adminConsole.consoleError) && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/40 text-rose-800 dark:text-rose-200 text-xs font-medium"
          >
            <span>{ops.adminActionError || adminConsole.consoleError}</span>
            <button
              type="button"
              onClick={() => {
                ops.clearAdminActionError();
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

        <AdminPortalTabContent
          activeSubTab={ops.activeSubTab}
          setActiveSubTab={ops.setActiveSubTab}
          lang={lang}
          t={t}
          o={o}
          weights={weights}
          verificationQueue={verificationQueue}
          pendingVerificationCount={pendingVerificationCount}
          openReportsCount={openReportsCount}
          reports={reports}
          auditLogs={auditLogs}
          publishers={publishers}
          isReadingMode={isReadingMode}
          onToggleReadingMode={onToggleReadingMode}
          ops={ops}
          adminConsole={adminConsole}
          proposals={proposals}
        />
      </div>
    </div>
  );
};

function isLoggedInSafe(val: boolean): boolean {
  return Boolean(val);
}
