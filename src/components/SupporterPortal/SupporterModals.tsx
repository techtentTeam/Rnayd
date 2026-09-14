import React from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck,
  Info,
  Radio,
  ShieldCheck,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { Publisher } from '../../types';

// ============================================================================
// 1. Outbound Notice Modal (سياسات التوجيه المباشر والانتقال للمنصة الأصلية)
// ============================================================================
interface OutboundNoticeModalProps {
  publisher: Publisher | null;
  onClose: () => void;
  onConfirm: () => void;
  isAr: boolean;
  title: string;
  desc: string;
  confirmText: string;
  cancelText: string;
}

export const OutboundNoticeModal: React.FC<OutboundNoticeModalProps> = ({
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
};

// ============================================================================
// 2. Integrity Audit Inspection Modal (فحص النقاء الجنائي الرقمي والتدقيق السيادي)
// ============================================================================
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
}

export const IntegrityAuditModal: React.FC<IntegrityAuditModalProps> = ({
  channel,
  onClose,
  isAr,
}) => {
  if (!channel) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isAr ? 'تقرير فحص النقاء والتدقيق السيادي' : 'Integrity Audit Inspection Log'}
              </h3>
              <p className="text-xs text-cyan-300/80 font-medium">
                {channel.name}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer"
            title={isAr ? 'إغلاق' : 'Close'}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 bg-slate-950 p-4 rounded-xl border border-slate-800/80 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{isAr ? 'الختم المائي الرقمي:' : 'Digital Audit Seal:'}</span>
            <span className="font-mono text-[11px] font-bold text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30 tracking-wider">
              NA-AUDIT-SEAL-{channel.id.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 8) || 'SOVEREIGN'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{isAr ? 'درجة النقاء الرقمي:' : 'Purity Score:'}</span>
            <span className="font-bold text-emerald-400 text-sm">{channel.purityScore}%</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{isAr ? 'تاريخ آخر فحص أوتوماتيكي:' : 'Last Automated Audit:'}</span>
            <span className="font-mono text-slate-200">{channel.lastAuditDate}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{isAr ? 'حالة الحوكمة والامتثال:' : 'Governance Status:'}</span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              {isAr ? 'نقي وموثق 100%' : '100% Clean & Verified'}
            </span>
          </div>
        </div>

        <div className="space-y-2 text-xs text-slate-300">
          <h4 className="font-bold text-slate-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{isAr ? 'نتائج الفحص الجنائي الرقمي' : 'Digital Audit Results'}</span>
          </h4>
          <ul className="space-y-1.5 pl-6 list-disc text-slate-400 text-[11px] leading-relaxed">
            <li>{isAr ? 'خالٍ تماماً من التلوث الإعلاني المباشر وغير المباشر.' : 'Zero advertising pollution detected.'}</li>
            <li>{isAr ? 'لا توجد سكربتات تتبع خارجية أو برمجيات تجسس.' : 'No third-party tracking scripts or telemetry.'}</li>
            <li>{isAr ? 'امتثال كامل لقيد الواجهات الصامتة بروتوكول 88.' : 'Fully compliant with Silent UI constraint & Protocol 88.'}</li>
          </ul>
        </div>

        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 text-xs font-bold py-2.5 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {isAr ? 'إغلاق سجل الفحص' : 'Close Audit Log'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. Certificate Preview Modal (معاينة الشهادة الرقمية المائية السيادية)
// ============================================================================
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
}

export const CertificatePreviewModal: React.FC<CertificatePreviewModalProps> = ({
  certificate,
  onClose,
  onDownload,
  isAr,
}) => {
  if (!certificate) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        {/* Watermark Crest Background */}
        <div className="absolute -right-12 -bottom-12 opacity-5 pointer-events-none text-amber-400">
          <Award className="w-64 h-64" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-inner">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-200">
                {isAr ? 'معاينة الشهادة الرقمية المائية السيادية' : 'Sovereign Watermarked Certificate Preview'}
              </h3>
              <p className="text-[11px] text-amber-400/80 font-mono tracking-wider">
                {certificate.certificateNo}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={isAr ? 'إغلاق المعاينة' : 'Close Preview'}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Core Card */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/30 p-5 rounded-xl border border-amber-500/30 space-y-4 relative z-10 text-xs shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-amber-400 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {certificate.category}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              {isAr ? 'موثق 100%' : '100% Verified'}
            </span>
          </div>

          <div>
            <h4 className="text-sm font-bold text-white leading-snug">{certificate.title}</h4>
            <p className="text-[11px] text-slate-400 mt-1">
              {isAr ? 'جهة الإصدار المعتمدة:' : 'Issuer Authority:'} <span className="text-slate-200 font-medium">{certificate.issuer}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-[11px]">
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">{isAr ? 'تاريخ الإصدار:' : 'Issue Date:'}</span>
              <span className="font-mono font-bold text-slate-200">{certificate.issueDate}</span>
            </div>
            <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-400 block text-[10px]">{isAr ? 'الختم المائي الرقمي:' : 'Watermark Seal:'}</span>
              <span className="font-mono font-bold text-amber-400 truncate block">
                {certificate.watermarkSeal || `NA-CERT-2026-${certificate.id.toUpperCase().slice(0, 6)}`}
              </span>
            </div>
          </div>

          <div className="bg-slate-950/90 p-2.5 rounded-lg border border-slate-800/80 font-mono text-[10px] text-slate-400 break-all space-y-1">
            <span className="text-amber-400/80 font-sans block text-[9px] font-bold">
              {isAr ? 'التوقيع المشفر (Cryptographic Hash):' : 'Cryptographic Hash:'}
            </span>
            <span className="text-slate-300">{certificate.hashSignature}</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center gap-3 pt-1 relative z-10">
          <button
            onClick={() => {
              onDownload(certificate.id);
              onClose();
            }}
            className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs py-3 rounded-xl shadow-lg transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'تحميل الوثيقة المائية' : 'Download Document'}</span>
          </button>
          <button
            onClick={onClose}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium px-4 py-3 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 4. Vault Notice / Export Result Modal (إشعار الخزانة السيادية ونتائج الأرشفة)
// ============================================================================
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
}

export const VaultNoticeModal: React.FC<VaultNoticeModalProps> = ({
  notice,
  onClose,
  onViewAdopted,
  isAr,
}) => {
  if (!notice) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-300">{notice.title}</h3>
              <p className="text-[10px] text-emerald-400/80 font-mono">Protocol 88 • Sovereign Vault</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={isAr ? 'إغلاق' : 'Close'}
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 text-xs">
          <p className="text-slate-200 leading-relaxed whitespace-pre-line">{notice.message}</p>
          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">{isAr ? 'رمز الختم المائي:' : 'Watermark Seal:'}</span>
            <span className="font-mono font-bold text-amber-400 bg-amber-950/50 px-2.5 py-1 rounded border border-amber-500/30">
              {notice.sealHash}
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
          <button
            onClick={onViewAdopted}
            className="w-full sm:flex-1 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs py-3 rounded-xl shadow-lg transition cursor-pointer min-h-[44px] flex items-center justify-center gap-1.5 active:scale-95 border border-amber-300/50"
          >
            <Radio className="w-4 h-4 text-slate-950" />
            <span>{isAr ? 'عرض القنوات المتبناة في لوحة التحكم' : 'View My Adopted Channels Grid'}</span>
          </button>

          <button
            onClick={onClose}
            className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs px-4 py-3 rounded-xl transition cursor-pointer min-h-[44px]"
          >
            {isAr ? 'متابعة الاستكشاف' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
};
