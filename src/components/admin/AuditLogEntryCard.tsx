import React from 'react';
import { AuditLog, AuditActionCategory } from '../../types';
import { Clock, Lock } from 'lucide-react';

interface AuditLogEntryCardProps {
  log: AuditLog;
  category: AuditActionCategory;
  isSec: boolean;
  isSens: boolean;
}

export const AuditLogEntryCard: React.FC<AuditLogEntryCardProps> = React.memo(({
  log,
  category,
  isSec,
  isSens,
}) => {
  return (
    <div
      className={`p-4 rounded-xl border transition space-y-2 shadow-sm ${
        isSec
          ? 'bg-[#FAF8F4] dark:bg-slate-950 border-emerald-300 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/50'
          : isSens
          ? 'bg-[#FAF8F4] dark:bg-slate-950 border-rose-300 dark:border-rose-500/30 hover:border-rose-400 dark:hover:border-rose-500/50'
          : 'bg-[#FAF8F4] dark:bg-slate-950/80 border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/60 pb-2">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 rounded-md font-mono text-[10px] font-black uppercase ${
              category === 'SECURITY'
                ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30'
                : category === 'TECHNICAL'
                ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-400 border border-purple-300 dark:border-purple-500/30'
                : 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/30'
            }`}
          >
            {category}
          </span>

          {isSens && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30 flex items-center gap-1">
              <Lock className="w-2.5 h-2.5 text-rose-600 dark:text-rose-400" />
              <span>SENSITIVE</span>
            </span>
          )}

          <span className="font-bold text-slate-900 dark:text-white text-xs">{log.actor}</span>
          <span className="text-[10px] bg-[#F4EFE6] dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono">
            {log.role}
          </span>
        </div>

        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-mono flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-500" />
          <span>{new Date(log.timestamp).toLocaleString('ar-EG')}</span>
        </div>
      </div>

      <div className="space-y-1">
        <p className="font-bold text-slate-800 dark:text-slate-200 text-xs">{log.action}</p>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-mono">{log.details}</p>
      </div>
    </div>
  );
});

AuditLogEntryCard.displayName = 'AuditLogEntryCard';
