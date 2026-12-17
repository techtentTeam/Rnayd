import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { isRTL } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

/**
 * OutboundNoticeModal (مودال التوجيه المباشر والانتقال للمنصة الأصلية)
 * [CMD-2026-0923-OUTBOUND-NOTICE-MODAL-SSOT-032]
 */
export interface OutboundNoticeModalProps {
  publisher: Publisher | null;
  onClose: () => void;
  onConfirm: () => void;
  isAr?: boolean;
  lang?: Language;
  title: string;
  desc: string;
  confirmText: string;
  cancelText: string;
}

export const OutboundNoticeModal: React.FC<OutboundNoticeModalProps> = React.memo(({
  publisher,
  onClose,
  onConfirm,
  isAr = true,
  lang,
  title,
  desc,
  confirmText,
  cancelText,
}) => {
  if (!publisher) return null;

  const resolvedLang = resolveUiLang(lang, isAr);
  const c = getBundle3cCore(resolvedLang);
  const rtl = isRTL(resolvedLang);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in text-start">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-emerald-700 dark:text-emerald-400">{title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">{c.obPolicySubtitle}</p>
          </div>
        </div>

        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-[#F4EFE6] dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800">
          {desc}
        </p>

        <div className="flex items-center gap-3 bg-[#FAF8F4] dark:bg-slate-950/80 p-3 rounded-xl border border-stone-200 dark:border-slate-800/80">
          {publisher.avatar?.trim() ? (
            <img
              src={publisher.avatar}
              alt={publisher.name}
              className="w-10 h-10 rounded-lg object-cover shrink-0 border border-stone-200 dark:border-slate-800"
            />
          ) : (
            <div
              role="img"
              aria-label={publisher.name}
              className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-stone-200 dark:border-slate-800 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
            </div>
          )}
          <div className="text-xs min-w-0">
            <h4 className="font-bold text-slate-900 dark:text-white truncate">{publisher.name}</h4>
            <p className="text-slate-600 dark:text-slate-400 font-mono text-[11px] truncate">
              {publisher.platform} • {publisher.externalUrl}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-black py-2.5 rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <span className="text-white font-black">{confirmText}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 text-white" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
});

OutboundNoticeModal.displayName = 'OutboundNoticeModal';
