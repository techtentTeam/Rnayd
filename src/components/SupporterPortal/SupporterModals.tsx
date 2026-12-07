import React from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  FileCheck,
  Radio,
  ShieldCheck,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

import { OutboundNoticeModal, OutboundNoticeModalProps } from '../common/OutboundNoticeModal';
export { OutboundNoticeModal, type OutboundNoticeModalProps };

interface ChannelAuditData {
  id: string;
  name: string;
  purityScore: number;
  lastAuditDate: string;
}

interface IntegrityAuditModalProps {
  channel: ChannelAuditData | null;
  onClose: () => void;
  isAr: boolean;
  lang?: Language;
}

export const IntegrityAuditModal: React.FC<IntegrityAuditModalProps> = ({
  channel,
  onClose,
  isAr,
  lang,
}) => {
  if (!channel) return null;
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/45 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border border-cyan-300 dark:border-cyan-500/40 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative text-start"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {s.moAuditTitle}
              </h3>
              <p className="text-xs text-cyan-700 dark:text-cyan-300/80 font-medium">
                {channel.name}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title={s.moCloseTitle}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800/80 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400">{s.moDigitalSealLabel}</span>
            <span className="font-mono text-[11px] font-bold text-cyan-800 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-200 dark:border-cyan-500/30 tracking-wider">
              NA-AUDIT-SEAL-{channel.id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8) || 'SOVEREIGN'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400">{s.moPurityScoreLabel}</span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">{channel.purityScore}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400">{s.moLastAuditLabel}</span>
            <span className="font-mono text-slate-800 dark:text-slate-200">{channel.lastAuditDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 dark:text-slate-400">{s.moGovStatusLabel}</span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/20">
              {s.moCleanVerifiedBadge}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
          <h4 className="font-bold text-slate-900 dark:text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>{s.moAuditResultsTitle}</span>
          </h4>
          <ul className="space-y-1.5 ps-6 list-disc text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
            <li>{s.moAuditBullet1}</li>
            <li>{s.moAuditBullet2}</li>
            <li>{s.moAuditBullet3}</li>
          </ul>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-cyan-50 hover:bg-cyan-100 dark:bg-cyan-950 dark:hover:bg-cyan-900 border border-cyan-300 dark:border-cyan-500/40 text-cyan-800 dark:text-cyan-200 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {s.moCloseAuditBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

interface CertificateData {
  id: string;
  certificateNo: string;
  title: string;
  category: string;
  issuer: string;
  issueDate: string;
  watermarkSeal?: string;
  hashSignature: string;
}

interface CertificatePreviewModalProps {
  certificate: CertificateData | null;
  onClose: () => void;
  onDownload: (id: string) => void;
  isAr: boolean;
  lang?: Language;
}

export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  certificate,
  onClose,
  onDownload,
  isAr,
  lang,
}) => {
  if (!certificate) return null;
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border-2 border-amber-300 dark:border-amber-500/50 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden text-start"
      >
        <div className="absolute -end-12 -bottom-12 opacity-10 dark:opacity-5 pointer-events-none text-amber-500 dark:text-amber-400">
          <Award className="w-64 h-64" />
        </div>

        <div className="flex items-center justify-between border-b border-amber-200 dark:border-amber-500/30 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-inner">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-900 dark:text-amber-200">
                {s.moCertTitle}
              </h3>
              <p className="text-[11px] text-amber-700 dark:text-amber-400/80 font-mono tracking-wider">
                {certificate.certificateNo}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={s.moClosePreviewTitle}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-gradient-to-br from-[#FAF8F4] via-white to-amber-50/70 dark:from-slate-950 dark:via-slate-900 dark:to-amber-950/30 p-5 rounded-xl border border-amber-200 dark:border-amber-500/30 space-y-4 relative z-10 text-xs shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-amber-700 dark:text-amber-400 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {certificate.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {s.moVerified100}
            </span>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{certificate.title}</h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
              {s.moIssuerLabel} <span className="text-slate-900 dark:text-slate-200 font-medium">{certificate.issuer}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-stone-200 dark:border-slate-800/80 text-[11px]">
            <div className="bg-white dark:bg-slate-950/80 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">{s.moIssueDateLabel}</span>
              <span className="font-mono font-bold text-slate-900 dark:text-slate-200">{certificate.issueDate}</span>
            </div>
            <div className="bg-white dark:bg-slate-950/80 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 block text-[10px]">{s.moWatermarkSealLabel}</span>
              <span className="font-mono font-bold text-amber-700 dark:text-amber-400 truncate block">
                {certificate.watermarkSeal || `NA-CERT-2026-${certificate.id.toUpperCase().slice(0, 6)}`}
              </span>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950/90 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800/80 font-mono text-[10px] text-slate-600 dark:text-slate-400 break-all space-y-1">
            <span className="text-amber-700 dark:text-amber-400/80 font-sans block text-[9px] font-bold">
              {s.moHashLabel}
            </span>
            <span className="text-slate-800 dark:text-slate-300">{certificate.hashSignature}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1 relative z-10">
          <button
            type="button"
            onClick={() => {
              onDownload(certificate.id);
              onClose();
            }}
            className="flex-1 bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{s.moDownloadDocBtn}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold px-4 py-3 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {s.moCloseBtn}
          </button>
        </div>
      </div>
    </div>
  );
};

interface VaultNoticeData {
  title: string;
  message: string;
  sealHash: string;
  type?: string;
}

interface VaultNoticeModalProps {
  notice: VaultNoticeData | null;
  onClose: () => void;
  onViewAdopted: () => void;
  isAr: boolean;
  lang?: Language;
}

export const VaultNoticeModal: React.FC<VaultNoticeModalProps> = ({
  notice,
  onClose,
  onViewAdopted,
  isAr,
  lang,
}) => {
  if (!notice) return null;
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-start"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">{notice.title}</h3>
              <p className="text-[10px] text-emerald-700 dark:text-emerald-400/80 font-mono">Protocol 88 · Sovereign Vault</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={s.moCloseTitle}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3 text-xs">
          <p className="text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line">{notice.message}</p>
          <div className="pt-2 border-t border-stone-200 dark:border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-slate-400">{s.moVaultSealLabel}</span>
            <span className="font-mono font-bold text-amber-800 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded border border-amber-200 dark:border-amber-500/30">
              {notice.sealHash}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onViewAdopted}
            className="w-full sm:flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 dark:from-amber-500 dark:to-amber-400 dark:hover:from-amber-400 dark:hover:to-amber-300 text-white dark:text-slate-950 font-black text-xs py-3 rounded-xl shadow-lg transition cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5 active:scale-95 border border-amber-400/50"
          >
            <Radio className="w-4 h-4 text-white dark:text-slate-950" />
            <span>{s.moViewAdoptedBtn}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 font-bold text-xs px-4 py-3 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {s.moContinueBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
