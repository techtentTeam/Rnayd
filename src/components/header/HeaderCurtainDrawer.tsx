import React from 'react';
import { ChevronDown, Layers } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { HeaderCurtainLabels } from '../../lib/i18n/bundles/bundle3a/headerNavLabels';

interface HeaderCurtainDrawerProps {
  isExpanded: boolean;
  onToggle: () => void;
  labels: HeaderCurtainLabels;
  children?: React.ReactNode;
}

export const HeaderCurtainDrawer: React.FC<HeaderCurtainDrawerProps> = React.memo(({
  isExpanded,
  onToggle,
  labels,
  children,
}) => {
  return (
    <div className="relative z-10 w-full select-none pointer-events-none">
      {/* Curtain Panel sliding smoothly from top to bottom from behind the primary header */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            id="header-curtain-panel"
            key="header-curtain-panel"
            initial={{ height: 0, opacity: 0, y: -14 }}
            animate={{ height: 'auto', opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -14 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto overflow-hidden origin-top bg-gradient-to-b from-[#F4EFE6] via-white to-[#FAF8F4] dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 border-b border-emerald-200/80 dark:border-emerald-500/30 shadow-md"
          >
            <div className="max-w-[1680px] mx-auto px-2 sm:px-3 lg:px-4 px-safe-edge py-2.5 sm:py-3">
              {children || (
                <div className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2.5 text-center rounded-xl border border-dashed border-emerald-300/80 dark:border-emerald-500/30 bg-white/75 dark:bg-slate-900/70 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{labels.hintTitle}</span>
                  </span>
                  <span className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                    {labels.hintSubtitle}
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Thin Peeking Lip hinting that a hidden secondary header sits behind the primary header */}
      <div
        aria-hidden="true"
        className={`w-full transition-all duration-300 ${
          isExpanded
            ? 'h-0 opacity-0'
            : 'h-[7px] bg-gradient-to-b from-emerald-100/90 to-[#F4EFE6] dark:from-slate-900 dark:to-slate-950 border-b border-emerald-300/70 dark:border-emerald-500/30 shadow-xs'
        }`}
      />

      {/* Centered Theatrical Arrow Pull-Tab */}
      <div className="relative flex justify-center w-full h-0">
        <button
          id="header-curtain-toggle-btn"
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          aria-controls="header-curtain-panel"
          aria-label={isExpanded ? labels.closeAria : labels.openAria}
          title={isExpanded ? labels.closeAria : labels.openAria}
          className="pointer-events-auto -mt-[1px] inline-flex items-center justify-center w-14 sm:w-16 h-5 sm:h-[22px] rounded-b-xl bg-gradient-to-b from-white to-emerald-50 dark:from-slate-900 dark:to-slate-950 border border-t-0 border-emerald-300/90 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-900 dark:hover:text-emerald-200 shadow-sm hover:shadow transition-all cursor-pointer touch-manipulation active:scale-95"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-300 ease-out ${
              isExpanded ? 'rotate-180' : 'animate-pulse'
            }`}
          />
        </button>
      </div>
    </div>
  );
});

HeaderCurtainDrawer.displayName = 'HeaderCurtainDrawer';
