import React from 'react';
import { Calendar, CheckCircle2, Clock, ExternalLink, History, Sparkles } from 'lucide-react';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';
import { Language, Publisher, SupporterAction } from '../../types';
import { getPlatformIcon } from '../../lib/platformIcons';
import { getCategoryLabel } from '../../lib/i18n';
import { getLocalizedPlatformLabel } from '../../lib/i18n/publisher';
import {
  formatTimelineDateTime,
  formatTimelineRelativeTime,
  type Bundle3bSupporterSchema,
} from '../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';

interface SupporterTimelineViewsProps {
  actions: SupporterAction[];
  groupedActions: Array<[string, SupporterAction[]]>;
  publisherMap: Map<string, Publisher>;
  supporterActionsTotal: number;
  viewMode: 'TIMELINE' | 'COMPACT';
  hasFilters: boolean;
  lang: Language;
  s: Bundle3bSupporterSchema;
  onResetFilters: () => void;
  onRevisitChannel?: (action: SupporterAction) => void;
  onSelectPublisher?: (publisherId: string) => void;
}

export const SupporterTimelineViews: React.FC<SupporterTimelineViewsProps> = React.memo(({
  actions,
  groupedActions,
  publisherMap,
  supporterActionsTotal,
  viewMode,
  hasFilters,
  lang,
  s,
  onResetFilters,
  onRevisitChannel,
  onSelectPublisher,
}) => {
  if (actions.length === 0) {
    return (
      <AccordionEmptyState
        title={s.tlEmptyTitle}
        description={supporterActionsTotal === 0 ? s.tlEmptyDescZero : s.tlEmptyDescFiltered}
        icon={History}
        actionLabel={hasFilters ? s.tlEmptyResetAction : undefined}
        onAction={hasFilters ? onResetFilters : undefined}
        badgeText={s.tlEmptyBadge}
        lang={lang}
      />
    );
  }

  if (viewMode === 'COMPACT') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((act) => {
          const publisherDetails = publisherMap.get(act.publisherId);
          return (
            <div
              key={act.id}
              className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-slate-700 transition flex flex-col justify-between space-y-3 shadow-sm dark:shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  {publisherDetails?.avatar ? (
                    <img
                      src={publisherDetails.avatar}
                      alt={act.publisherName}
                      className="w-9 h-9 rounded-lg object-cover border border-stone-300 dark:border-slate-700"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-lg bg-[#FAF8F4] dark:bg-slate-900 border border-stone-200 dark:border-slate-700 flex items-center justify-center">
                      {getPlatformIcon(act.platform)}
                    </div>
                  )}
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[140px]">{act.publisherName}</h5>
                    <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                      {getLocalizedPlatformLabel(act.platform, lang)}
                    </span>
                  </div>
                </div>

                <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-500/20">
                  {s.tlVisitedShortBadge}
                </span>
              </div>

              <div className="text-[10px] text-slate-600 dark:text-slate-400 font-mono flex items-center justify-between border-t border-stone-200 dark:border-slate-900 pt-2">
                <span>{formatTimelineDateTime(new Date(act.timestamp).getTime(), lang)}</span>
                <span className="text-amber-700 dark:text-amber-400 font-bold">+5 {s.tlImpactPtsWord}</span>
              </div>

              <button
                type="button"
                onClick={() => onRevisitChannel && onRevisitChannel(act)}
                className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-[#7030A0] dark:bg-slate-900 dark:hover:bg-[#7030A0] text-emerald-800 hover:text-white dark:text-emerald-300 dark:hover:text-white font-bold text-xs border border-emerald-200 dark:border-emerald-500/30 transition-all duration-200 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] touch-manipulation shadow-sm"
              >
                <span>{s.tlRevisitShortBtn}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-8 relative before:absolute before:top-3 before:bottom-3 before:start-6 md:before:start-8 before:w-0.5 before:bg-stone-200 dark:before:bg-slate-800">
      {groupedActions.map(([dateString, actionsInGroup]) => (
        <div key={dateString} className="space-y-4 relative">
          {/* Date Group Sticky Header Node */}
          <div className="flex items-center gap-3 ps-1">
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-white dark:bg-slate-950 border border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-400 font-bold flex items-center justify-center z-10 shadow-sm dark:shadow-lg dark:shadow-emerald-950/40 shrink-0">
              <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="bg-white dark:bg-slate-950/90 px-3.5 py-1.5 rounded-xl border border-stone-200 dark:border-slate-800 text-xs font-bold text-emerald-800 dark:text-emerald-300 shadow-sm dark:shadow-md">
              {dateString}
            </div>
            <span className="text-[11px] font-mono text-slate-600 dark:text-slate-400">
              ({actionsInGroup.length} {s.tlActionsCountWord})
            </span>
          </div>

          {/* Action Cards inside this Date Group */}
          <div className="space-y-3 ps-12 md:ps-16">
            {actionsInGroup.map((act) => {
              const publisherDetails = publisherMap.get(act.publisherId);
              const tsMs = new Date(act.timestamp).getTime();

              return (
                <div
                  key={act.id}
                  className="bg-white dark:bg-slate-950/80 hover:bg-[#FAF8F4] dark:hover:bg-slate-950 border border-stone-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-slate-700 rounded-xl p-4 transition shadow-sm dark:shadow-md hover:shadow-md dark:hover:shadow-xl space-y-3 group relative overflow-hidden"
                >
                  <div className="absolute top-0 bottom-0 end-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-500" />

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {publisherDetails?.avatar ? (
                        <img
                          src={publisherDetails.avatar}
                          alt={act.publisherName}
                          className="w-10 h-10 rounded-lg object-cover border border-stone-300 dark:border-slate-700 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-[#FAF8F4] dark:bg-slate-900 border border-stone-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                          {getPlatformIcon(act.platform)}
                        </div>
                      )}

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h5
                            onClick={() => onSelectPublisher && onSelectPublisher(act.publisherId)}
                            className={`text-xs md:text-sm font-bold text-slate-900 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-300 transition ${
                              onSelectPublisher ? 'cursor-pointer underline decoration-dotted' : ''
                            }`}
                          >
                            {act.publisherName}
                          </h5>
                          <span className="px-2 py-0.5 rounded bg-[#FAF8F4] dark:bg-slate-900 border border-stone-200 dark:border-slate-800 text-[10px] text-slate-700 dark:text-slate-300 flex items-center gap-1">
                            {getPlatformIcon(act.platform)}
                            <span>{getLocalizedPlatformLabel(act.platform, lang)}</span>
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>{publisherDetails?.location || s.tlDefaultLocation}</span>
                          {publisherDetails?.category && (
                            <span className="text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-transparent px-1.5 py-0.2 rounded text-[10px]">
                              {getCategoryLabel(publisherDetails.category, lang)}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{s.tlRedirectedBadge}</span>
                      </span>

                      <span className="text-[10px] text-slate-600 dark:text-slate-400 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {isNaN(tsMs) ? act.timestamp : formatTimelineRelativeTime(tsMs, lang, s)}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#FAF8F4] dark:bg-slate-900/80 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="font-mono text-slate-800 dark:text-slate-300">
                        {formatI18nTemplate(s.tlActionIdTpl, { id: act.id })}
                      </span>
                    </div>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold font-mono text-[10px]">
                      +5 {s.tlImpactPtsWord}
                    </span>
                  </div>

                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => onRevisitChannel && onRevisitChannel(act)}
                      className="px-4 py-2 rounded-xl bg-emerald-50 hover:bg-[#7030A0] dark:bg-slate-900 dark:hover:bg-[#7030A0] hover:text-white dark:hover:text-white text-emerald-800 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-500/30 transition-all duration-200 active:scale-95 flex items-center gap-1.5 cursor-pointer min-h-[44px] touch-manipulation shadow-sm"
                    >
                      <span>{s.tlRevisitOfficialBtn}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
});

SupporterTimelineViews.displayName = 'SupporterTimelineViews';
