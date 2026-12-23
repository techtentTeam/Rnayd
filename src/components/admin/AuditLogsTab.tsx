import React, { Suspense, lazy, useMemo } from 'react';
import { FileText } from 'lucide-react';
import { AuditLog, AuditActionCategory, Publisher, IntegrityChannelItem } from '../../types';
import { AuditSectorCharts } from './AuditSectorCharts';
import { AuditLogEntryCard } from './AuditLogEntryCard';
import { AuditFilterToolbar } from './AuditFilterToolbar';
import { AuditSearchHeader } from './AuditSearchHeader';
import { AuditQuickShortcuts } from './AuditQuickShortcuts';
import { useAuditLogFilters } from '../../hooks/useAuditLogFilters';
import { HelpTooltip } from '../common/HelpTooltip';

const IntegrityHealthRadar = lazy(() =>
  import('../features/IntegrityHealthRadar').then((module) => ({
    default: module.IntegrityHealthRadar,
  }))
);

interface AuditLogsTabProps {
  auditLogs: AuditLog[];
  publishers: Publisher[];
  auditSearchQuery: string;
  setAuditSearchQuery: (val: string) => void;
  selectedAuditCategory: 'ALL' | AuditActionCategory | 'SENSITIVE';
  setSelectedAuditCategory: (cat: 'ALL' | AuditActionCategory | 'SENSITIVE') => void;
  auditTimeRange: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
  setAuditTimeRange: (range: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH') => void;
  showSectorChart: boolean;
  setShowSectorChart: (show: boolean) => void;
  getLogCategory: (log: AuditLog) => AuditActionCategory;
  isReadingMode?: boolean;
  onToggleReadingMode?: (active: boolean) => void;
}

export const AuditLogsTab: React.FC<AuditLogsTabProps> = React.memo(({
  auditLogs,
  publishers,
  auditSearchQuery,
  setAuditSearchQuery,
  selectedAuditCategory,
  setSelectedAuditCategory,
  auditTimeRange,
  setAuditTimeRange,
  showSectorChart,
  setShowSectorChart,
  getLogCategory,
  isReadingMode = false,
  onToggleReadingMode,
}) => {
  const { isSecurityLog, isSensitiveProcedural, categoryCounts, filteredLogs } =
    useAuditLogFilters({
      auditLogs,
      auditSearchQuery,
      selectedAuditCategory,
      auditTimeRange,
      getLogCategory,
    });

  const { radarChannels, overallPurityPercent } = useMemo(() => {
    const channels: IntegrityChannelItem[] = publishers.map((p) => ({
      id: p.id,
      name: p.name,
      status: (p.status === 'VERIFIED' ? 'clean' : p.status === 'SUSPENDED' ? 'warning' : 'shielded') as IntegrityChannelItem['status'],
      purityScore: p.status === 'SUSPENDED' ? 60 : p.status === 'VERIFIED' ? 100 : 90,
      lastAuditDate: p.updatedAt || p.lastPublishDate || p.joinedDate,
      violationsCount: p.reportsCount || 0,
    }));
    const avgPurity =
      channels.length > 0
        ? Math.round((channels.reduce((sum, ch) => sum + ch.purityScore, 0) / channels.length) * 10) / 10
        : 100;
    return { radarChannels: channels, overallPurityPercent: avgPurity };
  }, [publishers]);

  return (
    <div
      className={`border rounded-2xl p-6 space-y-5 shadow-xl transition-colors duration-300 ${
        isReadingMode
          ? 'bg-amber-50/90 dark:bg-slate-950/90 border-amber-300 dark:border-amber-900/40 reading-content-card'
          : 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800'
      }`}
    >
      {/* Top Header & Search Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className={`w-5 h-5 ${isReadingMode ? 'text-amber-600 dark:text-amber-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
              <span>سجل التدقيق الأمني والحوكمي المباشر (SSOT Governance Ledger)</span>
            </h3>
            {isReadingMode && (
              <span className="text-[10px] bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 px-2 py-0.5 rounded-full font-bold">
                وضع القراءة المريح 📖
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap w-full sm:w-auto justify-end">
          <AuditSearchHeader
            isReadingMode={isReadingMode}
            onToggleReadingMode={onToggleReadingMode}
            auditTimeRange={auditTimeRange}
            setAuditTimeRange={setAuditTimeRange}
            auditSearchQuery={auditSearchQuery}
            setAuditSearchQuery={setAuditSearchQuery}
          />
          <HelpTooltip id="cqm-admin-audit-btn" helpKey="adminAudit" accent="indigo" />
        </div>
      </div>

      {/* Quick Search Shortcuts */}
      <AuditQuickShortcuts
        auditSearchQuery={auditSearchQuery}
        setAuditSearchQuery={setAuditSearchQuery}
        auditTimeRange={auditTimeRange}
        setAuditTimeRange={setAuditTimeRange}
        selectedAuditCategory={selectedAuditCategory}
        setSelectedAuditCategory={setSelectedAuditCategory}
      />

      {/* Recharts Analytics Panel */}
      <AuditSectorCharts
        auditLogs={auditLogs}
        publishers={publishers}
        auditTimeRange={auditTimeRange}
        showSectorChart={showSectorChart}
        setShowSectorChart={setShowSectorChart}
      />

      {/* Sovereign Integrity & Anti-Fraud Radar */}
      <Suspense fallback={<div className="h-44 bg-[#FAF8F4] dark:bg-slate-900/50 rounded-2xl animate-pulse border border-stone-200 dark:border-slate-800 flex items-center justify-center text-xs text-slate-500">جاري تحميل رادار النزاهة والحماية...</div>}>
        <IntegrityHealthRadar
          channels={radarChannels}
          overallPurityPercent={overallPurityPercent}
          lang="ar"
        />
      </Suspense>

      {/* Category Filter Toolbar */}
      <AuditFilterToolbar
        selectedAuditCategory={selectedAuditCategory}
        setSelectedAuditCategory={setSelectedAuditCategory}
        categoryCounts={categoryCounts}
        filteredLogsCount={filteredLogs.length}
        totalLogsCount={auditLogs.length}
      />

      {/* Audit Log Entries List */}
      {filteredLogs.length === 0 ? (
        <div className="text-center py-12 bg-[#FAF8F4] dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs space-y-2">
          <FileText className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
          <p>لا توجد سجلات تدقيق تطابق معايير التصفية والبحث الحالية.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1 text-xs">
          {filteredLogs.map((log) => {
            const cat = getLogCategory(log);
            const isSec = isSecurityLog(log);
            const isSens = isSensitiveProcedural(log);

            return (
              <AuditLogEntryCard
                key={log.id}
                log={log}
                category={cat}
                isSec={isSec}
                isSens={isSens}
              />
            );
          })}
        </div>
      )}
    </div>
  );
});

AuditLogsTab.displayName = 'AuditLogsTab';
