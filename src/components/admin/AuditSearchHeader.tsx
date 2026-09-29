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
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
              : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800'
          }`}
          title="مفتاح وضع القراءة لتقليل تشتت الألوان وتوفير تجربة مريحة للعين"
        >
          <BookOpen className={`w-4 h-4 ${isReadingMode ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
          <span className="hidden sm:inline">{isReadingMode ? 'وضع القراءة مُفعّل' : 'تفعيل وضع القراءة'}</span>
        </button>
      )}

      {/* Time Range Filter Dropdown */}
      <div className="relative w-full sm:w-auto shrink-0">
        <select
          value={auditTimeRange}
          onChange={(e) => setAuditTimeRange(e.target.value as 'ALL' | 'TODAY' | 'WEEK' | 'MONTH')}
          className="w-full sm:w-auto bg-slate-950 border border-slate-800 text-amber-300 font-bold rounded-xl pr-8 pl-8 py-2 text-xs focus:outline-none focus:border-indigo-500 transition cursor-pointer appearance-none shadow-sm hover:border-slate-700"
          title="تصفية سجلات الحوكمة بناءً على النطاق الزمني"
        >
          <option value="ALL" className="bg-slate-900 text-white font-medium">🗓️ كافة الأوقات (الكل)</option>
          <option value="TODAY" className="bg-slate-900 text-white font-medium">⚡ اليوم (آخر 24 ساعة)</option>
          <option value="WEEK" className="bg-slate-900 text-white font-medium">📅 آخر 7 أيام</option>
          <option value="MONTH" className="bg-slate-900 text-white font-medium">📆 آخر 30 يوماً</option>
        </select>
        <Clock className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-amber-400 pointer-events-none" />
        <ChevronDown className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
      </div>

      {/* Search Input Bar */}
      <div className="relative w-full sm:w-72">
        <Search className="w-4 h-4 absolute start-3 rtl:right-3 rtl:left-auto ltr:left-3 ltr:right-auto top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={auditSearchQuery}
          onChange={(e) => setAuditSearchQuery(e.target.value)}
          placeholder="ابحث بهوية الفاعل، التاريخ..."
          className="w-full bg-slate-950 border border-slate-800 rounded-xl ps-9 pe-8 rtl:pr-9 rtl:pl-8 ltr:pl-9 ltr:pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition font-medium"
        />
        {auditSearchQuery && (
          <button
            type="button"
            onClick={() => setAuditSearchQuery('')}
            className="absolute end-2.5 rtl:left-2.5 rtl:right-auto ltr:right-2.5 ltr:left-auto top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded-full hover:bg-slate-800 transition cursor-pointer"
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
