import React from 'react';
import { Layers, ShieldCheck, FileText, Cpu, ShieldAlert, SlidersHorizontal } from 'lucide-react';
import { AuditActionCategory } from '../../types';

interface AuditFilterToolbarProps {
  selectedAuditCategory: 'ALL' | AuditActionCategory | 'SENSITIVE';
  setSelectedAuditCategory: (cat: 'ALL' | AuditActionCategory | 'SENSITIVE') => void;
  categoryCounts: {
    ALL: number;
    SECURITY: number;
    PROCEDURAL: number;
    TECHNICAL: number;
    SENSITIVE: number;
  };
  filteredLogsCount: number;
  totalLogsCount: number;
}

export const AuditFilterToolbar: React.FC<AuditFilterToolbarProps> = React.memo(({
  selectedAuditCategory,
  setSelectedAuditCategory,
  categoryCounts,
  filteredLogsCount,
  totalLogsCount,
}) => {
  return (
    <div className="bg-[#FAF8F4] dark:bg-slate-950/70 p-3 rounded-xl border border-stone-200 dark:border-slate-800/80 space-y-2">
      <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
        <span className="flex items-center gap-1.5">
          <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
          <span>تصنيف أفعال السجل الحوكمي (Action Category Filter):</span>
        </span>
        <span className="text-[11px] text-slate-600 dark:text-slate-400 font-normal">
          عرض {filteredLogsCount} من أصل {totalLogsCount} سجلاً
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => setSelectedAuditCategory('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
            selectedAuditCategory === 'ALL'
              ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/50 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <Layers className={`w-3.5 h-3.5 ${selectedAuditCategory === 'ALL' ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-950'}`} />
          <span>كافة الأفعال والسجلات ({categoryCounts.ALL})</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedAuditCategory('SECURITY')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
            selectedAuditCategory === 'SECURITY'
              ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/50 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <ShieldCheck className={`w-3.5 h-3.5 ${selectedAuditCategory === 'SECURITY' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-950'}`} />
          <span>سجلات الأمن والتشفير ({categoryCounts.SECURITY})</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedAuditCategory('PROCEDURAL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
            selectedAuditCategory === 'PROCEDURAL'
              ? 'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border-sky-300 dark:border-sky-500/50 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <FileText className={`w-3.5 h-3.5 ${selectedAuditCategory === 'PROCEDURAL' ? 'text-sky-600 dark:text-sky-400' : 'text-slate-950'}`} />
          <span>إجراءات الحوكمة ({categoryCounts.PROCEDURAL})</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedAuditCategory('TECHNICAL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
            selectedAuditCategory === 'TECHNICAL'
              ? 'bg-purple-100 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-500/50 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <Cpu className={`w-3.5 h-3.5 ${selectedAuditCategory === 'TECHNICAL' ? 'text-purple-600 dark:text-purple-400' : 'text-slate-950'}`} />
          <span>صيانة النظام والمكنسة ({categoryCounts.TECHNICAL})</span>
        </button>

        <button
          type="button"
          onClick={() => setSelectedAuditCategory('SENSITIVE')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border cursor-pointer ${
            selectedAuditCategory === 'SENSITIVE'
              ? 'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-500/50 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
        >
          <ShieldAlert className={`w-3.5 h-3.5 ${selectedAuditCategory === 'SENSITIVE' ? 'text-rose-600 dark:text-rose-400' : 'text-slate-950'}`} />
          <span>الأفعال والتعديلات الحساسة ({categoryCounts.SENSITIVE})</span>
        </button>
      </div>
    </div>
  );
});

AuditFilterToolbar.displayName = 'AuditFilterToolbar';
