import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Compass, HelpCircle, Info, SlidersHorizontal, X } from 'lucide-react';

export interface CognitiveHelpLabels {
  openTooltip: string;
  closeLabel: string;
  purposeLabel: string;
  controlsLabel: string;
  instructionsLabel: string;
}

export interface CognitiveHelpButtonProps {
  id?: string;
  title: string;
  purpose: string;
  controls: string;
  instructions: string;
  labels: CognitiveHelpLabels;
  isRtl: boolean;
  accent?: 'emerald' | 'amber' | 'blue' | 'teal' | 'indigo' | 'sky';
}

type AccentVariant = 'emerald' | 'amber' | 'blue' | 'teal' | 'indigo' | 'sky';

const ACCENT_STYLES: Record<
  AccentVariant,
  {
    btnActive: string;
    btnIdle: string;
    cardBorder: string;
    topBar: string;
    iconBox: string;
    titleText: string;
    sectionAccent: string;
    sectionTitle: string;
  }
> = {
  emerald: {
    btnActive: 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-[0_0_8px_rgba(112,48,160,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-emerald-300 dark:border-emerald-500/35',
    topBar: 'bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-500',
    iconBox: 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-400',
    titleText: 'text-emerald-800 dark:text-emerald-300',
    sectionAccent: 'border-emerald-200 dark:border-emerald-500/25 bg-emerald-50/70 dark:bg-emerald-950/25',
    sectionTitle: 'text-emerald-800 dark:text-emerald-300',
  },
  amber: {
    btnActive: 'bg-amber-500 text-white dark:text-slate-950 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-amber-300 dark:border-amber-500/35',
    topBar: 'bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-500',
    iconBox: 'bg-amber-50 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30 text-amber-700 dark:text-amber-400',
    titleText: 'text-amber-800 dark:text-amber-300',
    sectionAccent: 'border-amber-200 dark:border-amber-500/25 bg-amber-50/70 dark:bg-amber-950/25',
    sectionTitle: 'text-amber-800 dark:text-amber-300',
  },
  blue: {
    btnActive: 'bg-blue-600 dark:bg-blue-500 text-white dark:text-slate-950 border-blue-500 dark:border-blue-400 shadow-[0_0_8px_rgba(59,130,246,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-blue-300 dark:border-blue-500/35',
    topBar: 'bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500',
    iconBox: 'bg-blue-50 dark:bg-blue-500/15 border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-400',
    titleText: 'text-blue-800 dark:text-blue-300',
    sectionAccent: 'border-blue-200 dark:border-blue-500/25 bg-blue-50/70 dark:bg-blue-950/25',
    sectionTitle: 'text-blue-800 dark:text-blue-300',
  },
  teal: {
    btnActive: 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-[0_0_8px_rgba(112,48,160,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-teal-300 dark:border-teal-500/35',
    topBar: 'bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500',
    iconBox: 'bg-teal-50 dark:bg-teal-500/15 border-teal-200 dark:border-teal-500/30 text-teal-700 dark:text-teal-400',
    titleText: 'text-teal-800 dark:text-teal-300',
    sectionAccent: 'border-teal-200 dark:border-teal-500/25 bg-teal-50/70 dark:bg-teal-950/25',
    sectionTitle: 'text-teal-800 dark:text-teal-300',
  },
  indigo: {
    btnActive: 'bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-500 dark:border-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-indigo-300 dark:border-indigo-500/35',
    topBar: 'bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-500',
    iconBox: 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-400',
    titleText: 'text-indigo-800 dark:text-indigo-300',
    sectionAccent: 'border-indigo-200 dark:border-indigo-500/25 bg-indigo-50/70 dark:bg-indigo-950/25',
    sectionTitle: 'text-indigo-800 dark:text-indigo-300',
  },
  sky: {
    btnActive: 'bg-sky-600 dark:bg-sky-500 text-white dark:text-slate-950 border-sky-500 dark:border-sky-400 shadow-[0_0_8px_rgba(14,165,233,0.4)]',
    btnIdle: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
    cardBorder: 'border-sky-300 dark:border-sky-500/35',
    topBar: 'bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500',
    iconBox: 'bg-sky-50 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30 text-sky-700 dark:text-sky-400',
    titleText: 'text-sky-800 dark:text-sky-300',
    sectionAccent: 'border-sky-200 dark:border-sky-500/25 bg-sky-50/70 dark:bg-sky-950/25',
    sectionTitle: 'text-sky-800 dark:text-sky-300',
  },
};

export const CognitiveHelpButton: React.FC<CognitiveHelpButtonProps> = React.memo(({
  id,
  title,
  purpose,
  controls,
  instructions,
  labels,
  isRtl,
  accent = 'emerald',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const styles = ACCENT_STYLES[accent];

  const handleToggle = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen((prev) => !prev);
  }, []);

  const handleClose = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const modalOverlay = isOpen ? (
    <div
      className="fixed inset-0 z-[100010] bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      dir={isRtl ? 'rtl' : 'ltr'}
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative overflow-hidden w-full max-w-md max-h-[90dvh] flex flex-col rounded-2xl bg-gradient-to-b from-white via-[#FAF8F4] to-[#FAF8F4] dark:from-slate-900 dark:via-slate-950 dark:to-slate-950 border ${styles.cardBorder} shadow-2xl dark:shadow-[0_24px_60px_rgba(2,6,23,0.85)] ${
          isRtl ? 'text-right' : 'text-left'
        }`}
      >
        <div className={`h-[2.5px] w-full shrink-0 ${styles.topBar}`} />

        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-stone-200 dark:border-slate-800/80 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${styles.iconBox}`}>
              <HelpCircle className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <h4 className={`text-xs sm:text-sm font-extrabold leading-snug ${styles.titleText}`}>
                {title}
              </h4>
              <span className="block text-[10px] text-slate-600 dark:text-slate-400 font-medium truncate">
                {labels.openTooltip}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={labels.closeLabel}
            className="p-1.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-2.5 text-xs leading-relaxed">
          <div className={`p-3 rounded-xl border ${styles.sectionAccent}`}>
            <div className={`flex items-center gap-1.5 text-[11px] font-bold mb-1 ${styles.sectionTitle}`}>
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{labels.purposeLabel}</span>
            </div>
            <p className="text-slate-800 dark:text-slate-200 font-normal">{purpose}</p>
          </div>

          <div className="p-3 rounded-xl border border-stone-200 dark:border-slate-800/90 bg-white dark:bg-slate-900/85">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
              <span>{labels.controlsLabel}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 font-normal">{controls}</p>
          </div>

          <div className="p-3 rounded-xl border border-stone-200 dark:border-slate-800/80 bg-[#F4EFE6]/70 dark:bg-slate-900/50">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-900 dark:text-slate-100 mb-1">
              <Compass className="w-3.5 h-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
              <span>{labels.instructionsLabel}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 font-normal">{instructions}</p>
          </div>
        </div>

        <div className="px-4 py-3 border-t border-stone-200 dark:border-slate-800/80 bg-[#F4EFE6] dark:bg-slate-950/90 shrink-0">
          <button
            type="button"
            onClick={handleClose}
            className="w-full py-2 px-4 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition-colors cursor-pointer"
          >
            {labels.closeLabel}
          </button>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      <button
        id={id}
        type="button"
        aria-label={`${labels.openTooltip}: ${title}`}
        aria-expanded={isOpen}
        onClick={handleToggle}
        title={labels.openTooltip}
        className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7030A0]/40 ${
          isOpen ? styles.btnActive : styles.btnIdle
        }`}
      >
        <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
      </button>

      {modalOverlay &&
        (typeof document !== 'undefined' ? createPortal(modalOverlay, document.body) : modalOverlay)}
    </>
  );
});

CognitiveHelpButton.displayName = 'CognitiveHelpButton';
