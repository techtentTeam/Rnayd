import React from 'react';
import { ShieldCheck } from 'lucide-react';

import type { Language, Publisher } from '../../types';
import type { Bundle3cOpsSchema } from '../../lib/i18n/bundles/bundle3c/opsTypes';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { HelpTooltip } from '../common/HelpTooltip';

interface AdminRegisteredPublishersListProps {
  publishers: Publisher[];
  lang: Language;
  o: Bundle3cOpsSchema;
}

export const AdminRegisteredPublishersList: React.FC<AdminRegisteredPublishersListProps> = React.memo(
  ({ publishers, lang, o }) => {
    if (!publishers || publishers.length === 0) return null;

    return (
      <div
        id="publisher-active-channels"
        className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{o.vqRegTitle}</span>
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-emerald-800 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-full border border-emerald-300 dark:border-emerald-800 font-bold">
              {formatI18nTemplate(o.vqChannelsUnitTpl, { count: publishers.length })}
            </span>
            <HelpTooltip id="cqm-admin-publishers-dir-btn" helpKey="adminPublishersDir" lang={lang} accent="emerald" />
          </div>
        </div>

        <div className="divide-y divide-stone-200 dark:divide-slate-800">
          {publishers.map((p) => (
            <div
              key={p.id}
              className="py-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-3">
                {p.avatar?.trim() ? (
                  <img src={p.avatar} alt={p.name} className="w-9 h-9 rounded-lg object-cover border border-stone-200 dark:border-slate-700 shrink-0" />
                ) : (
                  <div
                    role="img"
                    aria-label={p.name}
                    className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-stone-200 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0"
                  >
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
                    <span>{p.name}</span>
                    <span className="text-[10px] bg-[#FAF8F4] dark:bg-slate-950 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded border border-stone-200 dark:border-slate-800 font-mono">
                      {p.verificationLevel}
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {p.platform} • {p.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="bg-[#FAF8F4] dark:bg-slate-950 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-slate-800 text-[11px]">
                  {p.lifecycleStage}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                    p.status === 'VERIFIED'
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : p.status === 'DORMANT_CHANNEL'
                      ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800/80'
                      : 'bg-[#FAF8F4] dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-800'
                  }`}
                >
                  {p.status === 'DORMANT_CHANNEL' ? o.vqDormantStatus : p.status}
                </span>
              </div>

              {p.status === 'DORMANT_CHANNEL' && (
                <div className="w-full mt-1 p-2 bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 rounded-lg text-[11px] text-amber-800 dark:text-amber-300">
                  ⚠️ <strong>{o.vqDormantAlertPrefix}</strong> {o.vqDormantAlertDesc}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }
);
