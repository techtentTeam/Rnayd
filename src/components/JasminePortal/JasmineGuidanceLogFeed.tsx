import React from 'react';
import { Bell, Calendar, Clock, Lightbulb, Link, Volume2 } from 'lucide-react';
import type { OneWayGuidanceNote } from '../../services/jasmineService';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getJasmineGuidanceCategories, type Bundle3bJasmineSchema } from '../../lib/i18n/bundles/bundle3b';

interface JasmineGuidanceLogFeedProps {
  guidanceNotes: OneWayGuidanceNote[];
  j: Bundle3bJasmineSchema;
}

export const JasmineGuidanceLogFeed: React.FC<JasmineGuidanceLogFeedProps> = React.memo(({
  guidanceNotes,
  j,
}) => {
  const categoryMeta = React.useMemo(() => {
    const map = new Map(getJasmineGuidanceCategories(j).map((c) => [c.id, c.fullLabel]));
    return map;
  }, [j]);

  const getCategoryBadge = (cat: OneWayGuidanceNote['category']) => {
    const label = categoryMeta.get(cat) || cat;
    switch (cat) {
      case 'PROMOTION_SCHEDULE':
        return {
          label,
          color: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
          icon: <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />,
        };
      case 'TECHNICAL_FEEDBACK':
        return {
          label,
          color: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
          icon: <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />,
        };
      case 'GENERAL_RECOMMENDATION':
        return {
          label,
          color: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
          icon: <Lightbulb className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />,
        };
      case 'EXTERNAL_LINK_REQUEST':
        return {
          label,
          color: 'bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
          icon: <Link className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />,
        };
    }
  };

  return (
    <div className="space-y-3 pt-2">
      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-300 flex items-center justify-between">
        <span className="flex items-center gap-1.5">
          <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{j.gmLogTitle}</span>
        </span>
        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-normal">
          ({formatI18nTemplate(j.gmLogCountTpl, { count: guidanceNotes.length })})
        </span>
      </h4>

      <div className="space-y-2.5 max-h-56 overflow-y-auto pe-1">
        {guidanceNotes.map((note) => {
          const badge = getCategoryBadge(note.category);

          return (
            <div
              key={note.id}
              className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800 space-y-2 text-xs hover:border-stone-300 dark:hover:border-slate-700 transition shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border flex items-center gap-1 ${badge.color}`}>
                    {badge.icon}
                    <span>{badge.label}</span>
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-200">
                    {j.gmToPrefix} {note.targetChannelName}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                  <Clock className="w-3 h-3" />
                  <span>{note.createdAt}</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-transparent font-semibold">
                    {note.status}
                  </span>
                </div>
              </div>

              <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed bg-[#FAF8F4] dark:bg-slate-900/60 p-2.5 rounded-lg border border-stone-200 dark:border-slate-800/80">
                "{note.content}"
              </p>

              {note.externalContactRequested && (
                <div className="text-[11px] text-purple-800 dark:text-purple-300 bg-purple-50 dark:bg-purple-500/10 p-2 rounded-lg border border-purple-200 dark:border-purple-500/20 flex items-center gap-1.5">
                  <Link className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>{j.gmExternalAttachedBadge}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
});

JasmineGuidanceLogFeed.displayName = 'JasmineGuidanceLogFeed';
