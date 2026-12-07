import React, { useMemo } from 'react';
import { Crown } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';

interface CovenantCompletionModalProps {
  lang?: Language;
  isAr?: boolean;
  signatureHash: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  onClose: () => void;
  onEnterSector?: () => void;
}

export const CovenantCompletionModal: React.FC<CovenantCompletionModalProps> = ({
  lang,
  isAr,
  signatureHash,
  sponsorType,
  onClose,
  onEnterSector,
}) => {
  const effectiveLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(effectiveLang);
  const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border-2 border-blue-400 dark:border-blue-500 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-5 shadow-2xl shadow-slate-900/20 dark:shadow-blue-950/80 animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-500/20 border-2 border-blue-400 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center shadow-lg">
          <Crown className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 uppercase tracking-widest">
            {o.covModalBadge}
          </span>
          <h3 className="text-xl font-black text-slate-900 dark:text-white">{o.covModalTitle}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{o.covModalDesc}</p>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1 text-start">
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-500">{o.covModalHashLabel}</span>
            <span className="text-blue-700 dark:text-blue-400 font-bold">{signatureHash}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500 dark:text-slate-500">{o.covModalModeLabel}</span>
            <span className="text-amber-700 dark:text-amber-400">
              {sponsorType === 'PHANTOM_SOVEREIGN'
                ? o.covModalPhantomMode
                : o.covModalPublicMode}
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onEnterSector) onEnterSector();
            }}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl text-xs transition shadow-lg cursor-pointer"
          >
            {o.covModalEnterBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
