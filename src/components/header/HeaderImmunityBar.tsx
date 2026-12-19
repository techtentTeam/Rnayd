import React from 'react';
import { AlertTriangle, RefreshCw, ShieldAlert, ShieldCheck, WifiOff } from 'lucide-react';
import type { HeaderImmunitySummary } from '../../hooks/useHeaderDropdown';
import type { HeaderImmunityLabels } from '../../lib/i18n/bundles/bundle3a/headerImmunityLabels';

interface HeaderImmunityBarProps {
  summary: HeaderImmunitySummary;
  labels: HeaderImmunityLabels;
  onRecheck: () => void;
}

/**
 * Pure Dumb UI Strip for Lower Sliding Header Curtain
 * Displays verified server health, pending sync queue, and sterilization status without fake 100% strings.
 * [CMD-2026-1218-LOWER-HEADER-IMMUNITY-258]
 */
export const HeaderImmunityBar: React.FC<HeaderImmunityBarProps> = React.memo(({
  summary,
  labels,
  onRecheck,
}) => {
  const isHealthy = summary.status === 'VERIFIED_ACTIVE';
  const isWarning =
    summary.status === 'SYNC_PENDING' || summary.status === 'STERILIZATION_WARNING';
  const isOfflineOrDown =
    summary.status === 'OFFLINE_RESILIENT' || summary.status === 'SERVER_UNREACHABLE';

  const containerTone = isHealthy
    ? 'bg-emerald-50/90 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/35'
    : isWarning
      ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/35'
      : isOfflineOrDown
        ? 'bg-rose-50/90 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/35'
        : 'bg-white/90 dark:bg-slate-900/80 border-stone-200 dark:border-slate-700';

  const connectionText = !summary.isOnline
    ? labels.connectionOffline
    : summary.serverReachable === false
      ? labels.connectionDegraded
      : summary.serverReachable === true
        ? labels.connectionActive
        : labels.checking;

  return (
    <div
      id="lower-header-immunity-bar"
      className={`w-full rounded-xl border px-2.5 sm:px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold transition-colors ${containerTone}`}
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0">
        <span
          data-testid="lower-header-connection-status"
          className={`inline-flex items-center gap-1.5 ${
            summary.isOnline && summary.serverReachable === true
              ? 'text-emerald-700 dark:text-emerald-400'
              : !summary.isOnline || summary.serverReachable === false
                ? 'text-rose-700 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          {summary.status === 'OFFLINE_RESILIENT' ? (
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
          ) : summary.status === 'SERVER_UNREACHABLE' ? (
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          ) : isWarning ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>
            {connectionText}
            {summary.latencyMs !== null && summary.serverReachable ? ` (${summary.latencyMs}ms)` : ''}
          </span>
        </span>
      </div>

      <button
        id="header-immunity-recheck-btn"
        type="button"
        onClick={onRecheck}
        disabled={summary.isChecking}
        aria-label={labels.recheckAria}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-950/70 hover:bg-emerald-100/80 dark:hover:bg-slate-800 border border-stone-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold transition cursor-pointer disabled:opacity-60 shrink-0"
      >
        <RefreshCw className={`w-3 h-3 ${summary.isChecking ? 'animate-spin' : ''}`} />
        <span>{labels.recheckBtn}</span>
      </button>
    </div>
  );
});

HeaderImmunityBar.displayName = 'HeaderImmunityBar';
