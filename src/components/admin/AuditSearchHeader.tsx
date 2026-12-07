import React from 'react';
import { BookOpen, ChevronDown, Clock, Search, X } from 'lucide-react';

interface AuditSearchHeaderProps {
  isReadingMode: boolean;
  onToggleReadingMode?: (active: boolean) => void;
  auditTimeRange: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
  setAuditTimeRange: (range: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH') => void;
  auditSearchQuery: string;
  setAuditSearchQuery: (val: string) => void;
}

export const AuditSearchHeader: React.FC<AuditSearchHeaderProps> = React.memo(({
  isReadingMode,
  onToggleReadingMode,
  auditTimeRange,
  setAuditTimeRange,
  auditSearchQuery,
  setAuditSearchQuery,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
      {onToggleReadingMode && (
        <button
          type="button"
          onClick={() => onToggleReadingMode(!isReadingMode)}
          className={`px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            isReadingMode
              ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 shadow-sm'
              : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
          }`}
          title="مفتاح وضع القراءة لتقليل تشتت الألوان وتوفير تجربة مريحة للعين"
        >
          <BookOpen className={`w-4 h-4 ${isReadingMode ? 'text-amber-600 dark:text-amber-400 animate-pulse' : 'text-slate-950'}`} />
          <span className="hidden sm:inline">{isReadingMode ? 'وضع القراءة مُفعّل' : 'تفعيل وضع القراءة'}</span>
        </button>
      )}

      {/* Time Range Filter Dropdown */}
      <div className="relative w-full sm:w-auto shrink-0">
        <select
          value={auditTimeRange}
          onChange={(e) => setAuditTimeRange(e.target.value as 'ALL' | 'TODAY' | 'WEEK' | 'MONTH')}
          className="w-full sm:w-auto bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 text-amber-800 dark:text-amber-300 font-bold rounded-xl pr-8 pl-8 py-2 text-xs focus:outline-none focus:border-indigo-500 transition cursor-pointer appearance-none shadow-sm hover:border-stone-400 dark:hover:border-slate-700"
          title="تصفية سجلات الحوكمة بناءً على النطاق الزمني"
        >
          <option value="ALL" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">🗓️ كافة الأوقات (الكل)</option>
          <option value="TODAY" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">⚡ اليوم (آخر 24 ساعة)</option>
          <option value="WEEK" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">📅 آخر 7 أيام</option>
          <option value="MONTH" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-medium">📆 آخر 30 يوماً</option>
        </select>
        <Clock className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-amber-600 dark:text-amber-400 pointer-events-none" />
        <ChevronDown className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none" />
      </div>

      {/* Search Input Bar */}
      <div className="relative w-full sm:w-72">
        <Search className="w-4 h-4 absolute start-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={auditSearchQuery}
          onChange={(e) => setAuditSearchQuery(e.target.value)}
          placeholder="ابحث بهوية الفاعل، التاريخ..."
          className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl ps-9 pe-8 rtl:pr-9 rtl:pl-8 ltr:pl-9 ltr:pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition font-medium"
        />
        {auditSearchQuery && (
          <button
            type="button"
            onClick={() => setAuditSearchQuery('')}
            className="absolute end-2.5 rtl:left-2.5 rtl:right-auto ltr:right-2.5 ltr:left-auto top-1/2 -translate-y-1/2 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 p-0.5 rounded-full transition cursor-pointer"
            title="مسح محتوى البحث"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
});

AuditSearchHeader.displayName = 'AuditSearchHeader';
