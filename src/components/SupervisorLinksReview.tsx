import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Link2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

import type { Language } from '../types';
import { isRTL } from '../lib/i18n/translator';
import { formatI18nTemplate, resolveUiLang } from '../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../lib/i18n/bundles/bundle3c/opsResolvers';
import { PendingLink, supervisorLinksService } from '../services/supervisorLinksService';
import { HelpTooltip } from './common/HelpTooltip';

interface SupervisorLinksReviewProps {
  lang?: Language;
  isAr?: boolean;
  onApproveSuccess?: (linkId: string) => void;
  onRejectSuccess?: (linkId: string) => void;
}

export const SupervisorLinksReview: React.FC<SupervisorLinksReviewProps> = React.memo(
  ({ lang, isAr, onApproveSuccess, onRejectSuccess }) => {
    const effectiveLang = resolveUiLang(lang, isAr);
    const rtl = isRTL(effectiveLang);
    const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);

    const [links, setLinks] = useState<PendingLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionInProgress, setActionInProgress] = useState<string | null>(null);

    const loadPendingLinks = useCallback(async () => {
      setLoading(true);
      try {
        const data = await supervisorLinksService.fetchPendingLinks();
        setLinks(data);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      loadPendingLinks();
    }, [loadPendingLinks]);

    const handleApprove = async (item: PendingLink) => {
      setActionInProgress(item.id);
      await supervisorLinksService.approveLink(item);
      setLinks((prev) => prev.filter((l) => l.id !== item.id));
      if (onApproveSuccess) onApproveSuccess(item.id);
      setActionInProgress(null);
    };

    const handleReject = async (item: PendingLink) => {
      setActionInProgress(item.id);
      await supervisorLinksService.rejectLink(item.id);
      setLinks((prev) => prev.filter((l) => l.id !== item.id));
      if (onRejectSuccess) onRejectSuccess(item.id);
      setActionInProgress(null);
    };

    return (
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl shadow-stone-900/5 dark:shadow-2xl space-y-6"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800/80 pb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Link2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-base md:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{o.supLinksTitle}</span>
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadPendingLinks}
              className="p-2 text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] rounded-xl border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
              title={o.supLinksRefreshTitle}
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <span className="text-xs bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 px-3 py-1.5 rounded-xl font-bold">
              {formatI18nTemplate(o.supLinksPendingTpl, { count: links.length })}
            </span>
            <HelpTooltip id="cqm-admin-supervisor-links-btn" helpKey="adminSupervisorLinks" lang={effectiveLang} accent="amber" />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 space-y-3">
            <RefreshCw className="w-6 h-6 text-amber-600 dark:text-amber-400 animate-spin mx-auto" />
            <p className="text-slate-600 dark:text-slate-400 text-xs font-medium">{o.supLinksLoading}</p>
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12 space-y-2 bg-[#FAF8F4] dark:bg-slate-950/50 rounded-2xl border border-stone-200 dark:border-slate-800/50 p-6">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <p className="text-slate-800 dark:text-slate-300 text-sm font-bold">{o.supLinksEmptyTitle}</p>
            <p className="text-slate-500 dark:text-slate-500 text-xs">{o.supLinksEmptyDesc}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {links.map((item) => {
              const isProcessing = actionInProgress === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800/80 rounded-2xl p-4 md:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-stone-300 dark:hover:border-slate-700 transition shadow-inner"
                >
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-slate-800">
                        {o.supLinksSupporterLabel} {item.supporterName}
                      </span>

                      {item.securityStatus === 'SAFE' ? (
                        <span className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-lg font-bold">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>{o.supLinksSafe}</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-500/30 px-2.5 py-1 rounded-lg font-bold">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0 animate-pulse" />
                          <span>{o.supLinksUnsafe}</span>
                        </span>
                      )}

                      {item.isDuplicate && (
                        <span className="flex items-center gap-1 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 px-2.5 py-1 rounded-lg font-bold">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          <span>{o.supLinksDuplicate}</span>
                        </span>
                      )}
                    </div>

                    <a
                      href={item.targetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 underline flex items-center gap-1.5 font-mono break-all group max-w-full overflow-hidden"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0 group-hover:scale-110 transition" />
                      <span className="truncate">{item.targetUrl}</span>
                    </a>

                    {item.notes && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                        {o.supLinksNotesLabel} {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-stone-200 dark:border-slate-800">
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleApprove(item)}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-md active:scale-95 cursor-pointer min-h-[40px]"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{o.supLinksApproveBtn}</span>
                    </button>

                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={() => handleReject(item)}
                      className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950 text-slate-700 dark:text-slate-300 hover:text-rose-700 dark:hover:text-rose-300 disabled:opacity-50 text-xs font-bold px-4 py-2.5 rounded-xl border border-stone-300 dark:border-slate-800 hover:border-rose-300 dark:hover:border-rose-800 transition shadow-sm active:scale-95 cursor-pointer min-h-[40px]"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>{o.supLinksRejectBtn}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);

SupervisorLinksReview.displayName = 'SupervisorLinksReview';
