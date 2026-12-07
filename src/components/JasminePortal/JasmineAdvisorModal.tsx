import React from 'react';
import { Bot, HelpCircle, X } from 'lucide-react';
import type { Bundle3bJasmineSchema } from '../../lib/i18n/bundles/bundle3b';

interface JasmineAdvisorModalProps {
  j: Bundle3bJasmineSchema;
  rtl: boolean;
  onClose: () => void;
}

export const JasmineAdvisorModal: React.FC<JasmineAdvisorModalProps> = React.memo(({ j, rtl, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl relative text-start"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h3 className="text-sm font-bold text-amber-800 dark:text-amber-300">{j.wizAdvisorTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <p className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-lg border border-stone-200 dark:border-slate-800">{j.wizAdvisorGreeting}</p>
          <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-lg border border-amber-200 dark:border-amber-500/20 text-amber-900 dark:text-amber-200">
            <h4 className="font-bold mb-1 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{j.wizAdvisorTipTitle}</span>
            </h4>
            <p className="text-[11px]">{j.wizAdvisorTipDesc}</p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold transition cursor-pointer shadow-sm"
          >
            {j.wizAdvisorReturnBtn}
          </button>
        </div>
      </div>
    </div>
  );
});

JasmineAdvisorModal.displayName = 'JasmineAdvisorModal';
