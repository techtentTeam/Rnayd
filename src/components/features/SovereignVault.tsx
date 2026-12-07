import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Download,
  Eye,
  FileCheck,
  FolderArchive,
  History,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';
import { Language, SovereignCertificate, SovereignVaultRecord } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

export type { SovereignCertificate, SovereignVaultRecord };

export interface SovereignVaultProps {
  certificates: SovereignCertificate[];
  vaultRecords: SovereignVaultRecord[];
  isGhostMode: boolean;
  lang: Language;
  onPreviewCertificate?: (certId: string) => void;
  onDownloadCertificate?: (certId: string) => void;
  onExportVaultArchive?: () => void;
}

export const SovereignVault: React.FC<SovereignVaultProps> = React.memo(
  ({
    certificates,
    vaultRecords,
    isGhostMode,
    lang,
    onPreviewCertificate,
    onDownloadCertificate,
    onExportVaultArchive,
  }) => {
    const rtl = isRTL(lang);
    const o = useMemo(() => getBundle3cOps(lang), [lang]);
    const [isOpen, setIsOpen] = useState<boolean>(true);

    return (
      <div
        id="sovereign-vault-pure-container"
        dir={rtl ? 'rtl' : 'ltr'}
        className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/80 rounded-2xl md:rounded-3xl p-4 md:p-6 shadow-xl shadow-stone-900/5 dark:shadow-2xl space-y-4 relative overflow-hidden backdrop-blur-xl transition-all duration-300"
      >
        <div className="absolute top-0 end-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -me-28 -mt-28" />

        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10 ${
            isOpen ? 'border-b border-stone-200 dark:border-slate-800/60 pb-4' : ''
          }`}
        >
          <div
            onClick={() => setIsOpen((prev) => !prev)}
            className="flex items-center gap-3.5 cursor-pointer group select-none flex-1 min-h-[56px]"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
              }
            }}
            aria-expanded={isOpen}
          >
            <div className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-2xl text-amber-600 dark:text-amber-400 shadow-inner group-hover:border-amber-400 dark:group-hover:border-amber-500/60 transition shrink-0">
              <FolderArchive className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base md:text-xl font-black text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition">
                  {o.svTitle}
                </h3>
                <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>NA-PROTOCOL-018</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto flex-wrap sm:flex-nowrap">
            {isGhostMode && (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30 text-xs font-bold min-h-[44px]">
                <Lock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                <span>{o.svGhostBadge}</span>
              </span>
            )}

            {onExportVaultArchive && (
              <button
                type="button"
                onClick={onExportVaultArchive}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl transition cursor-pointer shadow-lg shadow-amber-500/20 min-h-[44px] touch-manipulation active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>{o.svExportBtn}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-label={isOpen ? o.icCollapse : o.icExpand}
              className="p-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:border-amber-300 dark:hover:border-amber-500/30 transition flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
            >
              <ChevronDown className={`w-5 h-5 text-amber-600 dark:text-amber-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <HelpTooltip id="cqm-sup-vault-btn" helpKey="supVault" lang={lang} accent="amber" />
          </div>
        </div>

        {isOpen && (
          <div className="overflow-hidden space-y-6 pt-2 animate-fade-in">
            <div className="space-y-3 relative z-10">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 px-1">
                <span className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>{o.svCertSectionTitle}</span>
                </span>
                <span className="text-slate-500 dark:text-slate-500 text-[11px]">
                  {formatI18nTemplate(o.svTotalCertsTpl, { count: certificates.length })}
                </span>
              </div>

              {certificates.length === 0 ? (
                <AccordionEmptyState
                  title={o.svEmptyTitle}
                  description={o.svEmptyDesc}
                  icon={Award}
                  badgeText={o.svEmptyBadge}
                  lang={lang}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      id={`sovereign-cert-${cert.id}`}
                      className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/40 p-4 rounded-2xl space-y-3 transition group relative overflow-hidden"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl text-amber-600 dark:text-amber-400">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-300 transition">
                              {cert.title}
                            </h4>
                            <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                              <span>{cert.issuer}</span>
                              <span>•</span>
                              <span className="text-slate-500 dark:text-slate-500">{cert.certificateNo}</span>
                              {cert.type === 'JASMINE_ENDORSEMENT' && (
                                <span className="px-1.5 py-0.2 text-[9px] rounded bg-purple-50 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-500/30">
                                  {o.svJasmineEndorsement}
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          <span>{o.svSealed}</span>
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-stone-200 dark:border-slate-800/80 text-[11px]">
                        <span className="text-slate-500 dark:text-slate-500 font-mono text-[10px] truncate max-w-[180px]" title={cert.hashSignature}>
                          {cert.hashSignature}
                        </span>
                        <div className="flex items-center gap-2">
                          {onPreviewCertificate && (
                            <button
                              type="button"
                              onClick={() => onPreviewCertificate(cert.id)}
                              className="p-1.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold rounded-lg transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 flex items-center gap-1 cursor-pointer text-[10px]"
                            >
                              <Eye className="w-3.5 h-3.5 text-slate-950" />
                              <span>{o.svPreviewBtn}</span>
                            </button>
                          )}
                          {onDownloadCertificate && (
                            <button
                              type="button"
                              onClick={() => onDownloadCertificate(cert.id)}
                              className="p-1.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold rounded-lg transition border border-[#5E9639]/60 dark:border-[#7FBC56]/50 flex items-center gap-1 cursor-pointer text-[10px]"
                            >
                              <Download className="w-3.5 h-3.5 text-slate-950" />
                              <span>{o.svDownloadBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 relative z-10 pt-2 border-t border-stone-200 dark:border-slate-800/80">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 px-1">
                <span className="flex items-center gap-2">
                  <History className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>{o.svAuditSectionTitle}</span>
                </span>
                <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{o.svSovereignImpact}</span>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {vaultRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800 hover:border-cyan-400 dark:hover:border-cyan-500/30 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-xl text-cyan-600 dark:text-cyan-400">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">{rec.targetChannel}</span>
                          <span className="text-[10px] px-2 py-0.5 bg-white dark:bg-slate-900 text-cyan-700 dark:text-cyan-300 rounded-full border border-stone-200 dark:border-slate-800">
                            {rec.recordNo}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {rec.type} • {rec.impactMetrics}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-start sm:text-end justify-between sm:justify-end border-t sm:border-t-0 border-stone-200 dark:border-slate-800 pt-2 sm:pt-0">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-slate-500 dark:text-slate-500">{rec.timestamp}</span>
                        <span className="text-[10px] font-mono text-emerald-700 dark:text-emerald-400">{rec.watermarkSeal}</span>
                      </div>
                      <div
                        className="p-1.5 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400"
                        title={o.svSealTooltip}
                      >
                        <QrCode className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800/80 flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300 relative z-10">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <p className="text-[11px]">{o.svFooterNotice}</p>
            </div>
          </div>
        )}
      </div>
    );
  }
);

SovereignVault.displayName = 'SovereignVault';
