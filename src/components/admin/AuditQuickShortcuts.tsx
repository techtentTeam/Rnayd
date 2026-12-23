import React from 'react';
import { Calendar, Filter, User } from 'lucide-react';
import type { AuditActionCategory } from '../../types';

interface AuditQuickShortcutsProps {
  auditSearchQuery: string;
  setAuditSearchQuery: (val: string) => void;
  auditTimeRange: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
  setAuditTimeRange: (range: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH') => void;
  selectedAuditCategory: 'ALL' | AuditActionCategory | 'SENSITIVE';
  setSelectedAuditCategory: (cat: 'ALL' | AuditActionCategory | 'SENSITIVE') => void;
}

export const AuditQuickShortcuts: React.FC<AuditQuickShortcutsProps> = React.memo(({
  auditSearchQuery,
  setAuditSearchQuery,
  auditTimeRange,
  setAuditTimeRange,
  selectedAuditCategory,
  setSelectedAuditCategory,
}) => {
  return (
    <div className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 flex-wrap bg-[#FAF8F4] dark:bg-slate-950/40 p-2.5 rounded-xl border border-stone-200 dark:border-slate-800/60">
      <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1 shrink-0">
        <Filter className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
        <span>اختصارات البحث السريع:</span>
      </span>
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          type="button"
          onClick={() => setAuditSearchQuery('خالد العلي')}
          className="px-2 py-0.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold transition flex items-center gap-1 cursor-pointer"
        >
          <User className="w-2.5 h-2.5 text-slate-950" />
          <span>م. خالد العلي</span>
        </button>
        <button
          type="button"
          onClick={() => setAuditSearchQuery('التحقق الآلي')}
          className="px-2 py-0.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold transition flex items-center gap-1 cursor-pointer"
        >
          <User className="w-2.5 h-2.5 text-slate-950" />
          <span>التحقق الآلي</span>
        </button>
        <button
          type="button"
          onClick={() => setAuditSearchQuery('2026-07-28')}
          className="px-2 py-0.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 font-bold transition flex items-center gap-1 font-mono cursor-pointer"
        >
          <Calendar className="w-2.5 h-2.5 text-slate-950" />
          <span>2026-07-28</span>
        </button>
        {(auditSearchQuery || auditTimeRange !== 'ALL' || selectedAuditCategory !== 'ALL') && (
          <button
            type="button"
            onClick={() => {
              setAuditSearchQuery('');
              setAuditTimeRange('ALL');
              setSelectedAuditCategory('ALL');
            }}
            className="px-2 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30 hover:bg-rose-200 dark:hover:bg-rose-500/20 transition flex items-center gap-1 font-bold cursor-pointer"
            title="تفريغ كافة الخيارات والعودة لعرض كافة سجلات الحوكمة"
          >
            <span>إعادة ضبط كافة الفلاتر ↺</span>
          </button>
        )}
      </div>
    </div>
  );
});

AuditQuickShortcuts.displayName = 'AuditQuickShortcuts';
