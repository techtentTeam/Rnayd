import React from 'react';
import { Sliders, RotateCcw, ChevronDown } from 'lucide-react';

interface FilterPanelHeaderProps {
  isAr: boolean;
  totalChannelsCount: number;
  isFilterAccordionOpen: boolean;
  isAnyFilterActive: boolean;
  onToggleAccordion: () => void;
  onResetFilters: () => void;
}

export const FilterPanelHeader: React.FC<FilterPanelHeaderProps> = React.memo(({
  isAr,
  totalChannelsCount,
  isFilterAccordionOpen,
  isAnyFilterActive,
  onToggleAccordion,
  onResetFilters,
}) => {
  return (
    <div
      id="supporter-filter-accordion-header"
      role="button"
      tabIndex={0}
      aria-expanded={isFilterAccordionOpen}
      aria-controls="supporter-filter-accordion-panel"
      onClick={onToggleAccordion}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleAccordion();
        }
      }}
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-slate-900/90 hover:bg-slate-850/80 cursor-pointer select-none transition min-h-[52px]"
    >
      <div className="flex items-center gap-3 flex-wrap">
        <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
          <Sliders className="w-4 h-4 text-amber-400" />
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-black text-emerald-400 flex items-center gap-2">
            <span>{isAr ? 'لوحة الفلترة والفرز التفاعلية' : 'Interactive Filter & Search Cockpit'}</span>
            <span
              aria-live="polite"
              aria-atomic="true"
              className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono px-2 py-0.5 rounded-full font-bold"
            >
              {totalChannelsCount} {isAr ? 'قناة' : 'Channels'}
            </span>
          </h3>
          <p className="text-[11px] text-slate-400 font-medium">
            {isAr
              ? 'تصفية القنوات حسب البحث، الأقاليم الجيوسياسية، تخصصات العمل، الأزمات الحادة (IPC-5)، والمنصات'
              : 'Filter channels by live search, geopolitical regions, domains, IPC-5 crises, and platforms'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
        {isAnyFilterActive && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
            title={isAr ? 'تصفير كافة الفلاتر' : 'Reset all filters'}
          >
            <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
            <span>{isAr ? 'تصفير الفلاتر' : 'Reset'}</span>
          </button>
        )}

        <button
          type="button"
          aria-expanded={isFilterAccordionOpen}
          aria-controls="supporter-filter-accordion-panel"
          onClick={onToggleAccordion}
          className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 hover:text-amber-300 hover:border-amber-500/40 transition flex items-center justify-center min-h-[38px] min-w-[38px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
          title={isFilterAccordionOpen ? (isAr ? 'طَي الفلاتر' : 'Collapse Filters') : (isAr ? 'توسيع الفلاتر' : 'Expand Filters')}
        >
          <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${isFilterAccordionOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );
});

FilterPanelHeader.displayName = 'FilterPanelHeader';
