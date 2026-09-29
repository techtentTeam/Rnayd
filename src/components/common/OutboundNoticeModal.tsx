import React from 'react';
import { ExternalLink, Info } from 'lucide-react';
import { Publisher } from '../../types';

/**
 * OutboundNoticeModal (مودال التوجيه المباشر والانتقال للمنصة الأصلية)
 * [CMD-2026-0923-OUTBOUND-NOTICE-MODAL-SSOT-032]
 * 
 * المكون العام المشترك لإشعار الداعم بالخروج الآمن للمنصة الأصلية.
 * تم عزله في المجلد المشترك common لتحقيق العزل القطاعي الكامل (Protocol 43).
 */
export interface OutboundNoticeModalProps {
  publisher: Publisher | null;
  onClose: () => void;
  onConfirm: () => void;
  isAr: boolean;
  title: string;
  desc: string;
  confirmText: string;
  cancelText: string;
}

export const OutboundNoticeModal: React.FC<OutboundNoticeModalProps> = React.memo(({
  publisher,
  onClose,
  onConfirm,
  isAr,
  title,
  desc,
  confirmText,
  cancelText,
}) => {
  if (!publisher) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-emerald-400">{title}</h3>
            <p className="text-xs text-slate-400">
              {isAr ? 'سياسات التوجيه المباشر بمنصة نور الأماني' : 'Direct Redirection Policy'}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          {desc}
        </p>

        <div className="flex items-center gap-3 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80">
          <img
            src={publisher.avatar}
            alt={publisher.name}
            className="w-10 h-10 rounded-lg object-cover shrink-0"
          />
          <div className="text-xs">
            <h4 className="font-bold text-white">{publisher.name}</h4>
            <p className="text-slate-400 font-mono text-[11px]">
              {publisher.platform} • {publisher.externalUrl}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={onConfirm}
            className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-emerald-300 hover:text-emerald-200 text-xs font-black py-2.5 rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <span className="text-emerald-300 font-black">{confirmText}</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 text-emerald-300" />
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium px-4 py-2.5 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
});

OutboundNoticeModal.displayName = 'OutboundNoticeModal';
