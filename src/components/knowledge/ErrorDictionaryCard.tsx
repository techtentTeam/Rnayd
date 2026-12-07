import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Shield,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { SovereignErrorCode } from '../../types';
import type { Bundle3cKnowledgeSchema } from '../../lib/i18n/bundles/bundle3c/knowledgeTypes';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';

interface SeverityBadgeProps {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  k: Bundle3cKnowledgeSchema;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = React.memo(({ severity, k }) => {
  switch (severity) {
    case 'CRITICAL':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
          {k.edSevCritical}
        </span>
      );
    case 'WARNING':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          {k.edSevWarning}
        </span>
      );
    case 'INFO':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30">
          <Info className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          {k.edSevInfo}
        </span>
      );
  }
});
SeverityBadge.displayName = 'SeverityBadge';

interface ErrorDictionaryCardProps {
  item: SovereignErrorCode;
  sectorLabel: string;
  isExpanded: boolean;
  isCopied: boolean;
  k: Bundle3cKnowledgeSchema;
  onToggleExpand: (code: string) => void;
  onCopyCode: (code: string, e: React.MouseEvent) => void;
  onOpenAssistant?: (code: string) => void;
}

export const ErrorDictionaryCard: React.FC<ErrorDictionaryCardProps> = React.memo(
  ({
    item,
    sectorLabel,
    isExpanded,
    isCopied,
    k,
    onToggleExpand,
    onCopyCode,
    onOpenAssistant,
  }) => {
    return (
      <div
        onClick={() => onToggleExpand(item.code)}
        className={`bg-white dark:bg-slate-900/90 rounded-2xl border transition-all duration-200 overflow-hidden cursor-pointer ${
          isExpanded
            ? 'border-emerald-500 dark:border-emerald-500/70 shadow-lg shadow-emerald-900/10 dark:shadow-emerald-950/50 ring-1 ring-emerald-500/30'
            : 'border-stone-200 dark:border-slate-800 hover:border-stone-300 dark:hover:border-slate-700 hover:bg-[#FAF8F4] dark:hover:bg-slate-900'
        }`}
      >
        <div className="p-5 space-y-3.5">
          {/* Header line: Code, Copy, Severity, SSOT Ref */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-1 bg-[#FAF8F4] dark:bg-slate-950 text-emerald-700 dark:text-emerald-300 rounded-lg border border-stone-200 dark:border-slate-800 flex items-center gap-1.5 shadow-inner">
                {item.code}
                <button
                  type="button"
                  onClick={(e) => onCopyCode(item.code, e)}
                  className="text-slate-400 dark:text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 transition cursor-pointer"
                  title={k.edCopyCodeTitle}
                >
                  {isCopied ? <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3 h-3" />}
                </button>
              </span>
              <SeverityBadge severity={item.severity} k={k} />
            </div>
            <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center gap-1 bg-[#FAF8F4] dark:bg-slate-950/70 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800">
              <BookOpen className="w-3 h-3 text-slate-400 dark:text-slate-500" />
              {item.ssotReference}
            </span>
          </div>

          {/* Titles & Sector */}
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">{item.titleAr}</h3>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex-wrap gap-1">
              <span className="font-sans italic text-slate-500 dark:text-slate-400">{item.titleEn}</span>
              <span className="font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded text-[11px]">
                {sectorLabel}
              </span>
            </div>
          </div>

          {/* Detailed Defect Description */}
          <div className="border-t border-stone-200 dark:border-slate-800/80 pt-3">
            <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1 flex items-center gap-1">
              <Info className="w-3 h-3 text-slate-500 dark:text-slate-400" />
              <span>{k.edDefectLabel}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">{item.descriptionAr}</p>
          </div>

          {/* Kinetic Edge Preventive Action */}
          {item.preventiveActionAr && (
            <div className="rounded-xl p-3.5 bg-gradient-to-r from-emerald-50 via-[#FAF8F4] to-teal-50/80 dark:from-emerald-950/50 dark:via-slate-900 dark:to-teal-950/40 border border-emerald-200 dark:border-emerald-500/30 space-y-1.5 shadow-sm relative overflow-hidden">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{k.edEdgeActionLabel}</span>
              </div>
              <p className="text-emerald-900 dark:text-emerald-100 text-xs leading-relaxed ps-4 font-medium">
                {item.preventiveActionAr}
              </p>
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400/80 font-bold flex items-center gap-1 pt-1 border-t border-emerald-200 dark:border-emerald-500/20">
                <ShieldCheck className="w-3 h-3" />
                <span>{k.edEdgeProtectionNote}</span>
              </div>
            </div>
          )}

          {/* Resolution Section */}
          <div className="bg-[#FAF8F4] dark:bg-slate-950/70 rounded-xl p-3 border border-stone-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{k.edResolutionLabel}</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">{item.resolutionAr}</p>
          </div>

          {/* Expand Details Trigger */}
          <div className="pt-2 flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400 border-t border-stone-200 dark:border-slate-800/80">
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              {isExpanded ? k.edCloseDetails : k.edInspectDetails}
            </span>
            <span className="text-slate-500 dark:text-slate-500 font-mono text-[10px]">{item.code}</span>
          </div>

          {/* Expanded Content with Sovereign Stamp and AI Consultation */}
          {isExpanded && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="pt-2 border-t border-stone-200 dark:border-slate-800 space-y-2.5 text-xs text-slate-700 dark:text-slate-300 bg-[#FAF8F4] dark:bg-slate-950/90 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/20 animate-fadeIn"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">{k.edAdrLabel}</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-300 font-bold bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800">
                  {item.ssotReference}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">{k.edCacheStatusLabel}</span>
                <span className="text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {k.edCacheStatusVal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-600 dark:text-slate-400">{k.edImmunityLabel}</span>
                <span className="text-amber-700 dark:text-amber-300 font-semibold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  {k.edImmunityVal}
                </span>
              </div>
              {onOpenAssistant && (
                <div className="pt-2 mt-2 border-t border-stone-200 dark:border-slate-800 flex justify-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenAssistant(item.code);
                    }}
                    className="w-full bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white rounded-xl py-2 px-4 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-[#7030A0]/20 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-amber-200 dark:text-amber-300" />
                    <span>{formatI18nTemplate(k.edConsultAiTpl, { code: item.code })}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);

ErrorDictionaryCard.displayName = 'ErrorDictionaryCard';
