import React, { useState, useMemo, useCallback } from 'react';
import {
  ArrowUpDown,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  History,
  Layers,
  Search,
} from 'lucide-react';
import {
  SupporterAction,
  Publisher,
  Language,
  PlatformType,
} from '../types';
import { HelpTooltip } from './common/HelpTooltip';
import { SupporterTimelineViews } from './SupporterPortal/SupporterTimelineViews';
import { formatTimelineGroupDate, getBundle3bSupporter } from '../lib/i18n/bundles/bundle3b';
import { getLocalizedPlatformLabel } from '../lib/i18n/publisher';
import { getTimeLocaleForLang, resolveUiLang } from '../lib/i18n/bundles/bundle3a';

export interface SupporterTimelineProps {
  supporterActions: SupporterAction[];
  publishers?: Publisher[];
  lang?: Language;
  onRevisitChannel?: (action: SupporterAction) => void;
  onSelectPublisher?: (publisherId: string) => void;
  className?: string;
}

export type TimelineFilterType = 'ALL' | 'VISIT' | 'REPORT' | 'BOOKMARK' | 'SHARE';

const TIMELINE_PLATFORMS: PlatformType[] = ['YouTube', 'Telegram', 'X', 'Facebook', 'Instagram', 'TikTok'];

export const SupporterTimeline: React.FC<SupporterTimelineProps> = ({
  supporterActions,
  publishers = [],
  lang = 'ar',
  onRevisitChannel,
  onSelectPublisher,
  className = '',
}) => {
  const resolvedLang = resolveUiLang(lang);
  const s = getBundle3bSupporter(resolvedLang);
  const timeLocale = getTimeLocaleForLang(resolvedLang);

  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'ALL'>('ALL');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST'>('NEWEST');
  const [viewMode, setViewMode] = useState<'TIMELINE' | 'COMPACT'>('TIMELINE');

  const publisherMap = useMemo(() => {
    const map = new Map<string, Publisher>();
    publishers.forEach((p) => map.set(p.id, p));
    return map;
  }, [publishers]);

  const processedActions = useMemo(() => {
    let list = [...supporterActions];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((act) => {
        const pub = publisherMap.get(act.publisherId);
        return (
          act.publisherName.toLowerCase().includes(q) ||
          act.platform.toLowerCase().includes(q) ||
          act.id.toLowerCase().includes(q) ||
          (pub && (pub.location.toLowerCase().includes(q) || pub.category.toLowerCase().includes(q)))
        );
      });
    }

    if (selectedPlatform !== 'ALL') {
      list = list.filter((act) => act.platform === selectedPlatform);
    }

    list.sort((a, b) => {
      const timeA = new Date(a.timestamp).getTime();
      const timeB = new Date(b.timestamp).getTime();
      return sortOrder === 'NEWEST' ? timeB - timeA : timeA - timeB;
    });

    return list;
  }, [supporterActions, searchQuery, selectedPlatform, sortOrder, publisherMap]);

  const stats = useMemo(() => {
    const totalVisits = supporterActions.length;
    const uniquePublisherIds = new Set(supporterActions.map((a) => a.publisherId)).size;
    const totalImpactPoints = totalVisits * 5;
    const lastActivity = supporterActions.length > 0
      ? new Date(supporterActions[0].timestamp).toLocaleDateString(timeLocale, {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : null;

    return { totalVisits, uniquePublisherIds, totalImpactPoints, lastActivity };
  }, [supporterActions, timeLocale]);

  const groupedActions = useMemo(() => {
    const groups: { [dateKey: string]: SupporterAction[] } = {};

    processedActions.forEach((act) => {
      const ts = new Date(act.timestamp).getTime();
      const dateKey = formatTimelineGroupDate(isNaN(ts) ? undefined : ts, resolvedLang, s.tlRecentFallback);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(act);
    });

    return Object.entries(groups);
  }, [processedActions, resolvedLang, s.tlRecentFallback]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedPlatform('ALL');
  }, []);

  return (
    <div className={`w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/80 rounded-2xl md:rounded-3xl p-4 md:p-6 space-y-4 shadow-sm dark:shadow-xl relative overflow-hidden transition-all duration-300 ${className}`}>
      <div className="absolute top-0 end-0 w-64 h-64 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Accordion Header Banner & Trigger Button */}
      <div
        onClick={() => setIsAccordionOpen((prev) => !prev)}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1 cursor-pointer select-none group w-full min-h-[56px]"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold border border-emerald-200 dark:border-emerald-500/20">
              <History className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{s.tlHeaderBadge}</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#F4EFE6] dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-stone-200 dark:border-slate-700 text-[10px] font-mono">
              {s.tlHeaderOrderTag}
            </span>
          </div>

          <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 pt-1 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
            <span>{s.tlHeaderTitle}</span>
          </h3>
        </div>

        {/* Accordion Toggle Action & View Mode */}
        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
          {isAccordionOpen && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 bg-[#F4EFE6] dark:bg-slate-950 p-1 rounded-xl border border-stone-200 dark:border-slate-800"
            >
              <button
                type="button"
                onClick={() => setViewMode('TIMELINE')}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[44px] touch-manipulation active:scale-95 ${
                  viewMode === 'TIMELINE'
                    ? 'bg-[#7030A0] text-white shadow-sm dark:shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{s.tlViewTimeline}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('COMPACT')}
                className={`px-3 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[44px] touch-manipulation active:scale-95 ${
                  viewMode === 'COMPACT'
                    ? 'bg-[#7030A0] text-white shadow-sm dark:shadow-md'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{s.tlViewCompact}</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsAccordionOpen((prev) => !prev);
            }}
            className="p-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition flex items-center justify-center min-h-[44px] min-w-[44px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
            title={isAccordionOpen ? s.tlCollapseTitle : s.tlExpandTitle}
          >
            <ChevronDown className={`w-5 h-5 text-slate-950 transition-transform duration-300 ${isAccordionOpen ? 'rotate-180' : ''}`} />
          </button>
          <div onClick={(e) => e.stopPropagation()}>
            <HelpTooltip id="cqm-sup-timeline-btn" helpKey="supTimeline" lang={resolvedLang} accent="emerald" />
          </div>
        </div>
      </div>

      {/* Accordion Body Content */}
      {isAccordionOpen && (
        <div className="space-y-6 pt-3 border-t border-stone-200 dark:border-slate-800/60 animate-fade-in transition-all duration-300">
          {/* Statistics Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>{s.tlStatTotalVisits}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div className="text-lg font-bold text-slate-900 dark:text-white font-mono">{stats.totalVisits}</div>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block">{s.tlStatVerifiedVisits}</span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>{s.tlStatUniqueChannels}</span>
                <Building2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="text-lg font-bold text-sky-700 dark:text-sky-300 font-mono">{stats.uniquePublisherIds}</div>
              <span className="text-[10px] text-sky-700 dark:text-sky-400 block">{s.tlStatFieldPublishers}</span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>{s.tlStatFairImpact}</span>
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="text-lg font-bold text-amber-700 dark:text-amber-300 font-mono">+{stats.totalImpactPoints}</div>
              <span className="text-[10px] text-amber-700 dark:text-amber-400 block">{s.tlStatFairBoost}</span>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span>{s.tlStatLastActivity}</span>
                <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate font-mono">
                {stats.lastActivity || s.tlStatNoneYet}
              </div>
              <span className="text-[10px] text-purple-700 dark:text-purple-400 block">{s.tlStatRealtimeSync}</span>
            </div>
          </div>

          {/* Interactive Controls Bar */}
          <div className="bg-[#F4EFE6]/80 dark:bg-slate-950/80 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full sm:w-72">
              <Search className="absolute top-3.5 start-3 w-3.5 h-3.5 text-slate-400 dark:text-slate-500 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={s.tlSearchPlaceholder}
                className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-800 rounded-lg ps-9 pe-3 py-2 text-base md:text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition min-h-[44px] touch-manipulation"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value as any)}
                className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-300 border border-stone-300 dark:border-slate-800 rounded-lg px-3 py-2 text-base md:text-xs focus:outline-none focus:border-emerald-500 cursor-pointer min-h-[44px] touch-manipulation"
              >
                <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{s.tlAllPlatforms}</option>
                {TIMELINE_PLATFORMS.map((p) => (
                  <option key={p} value={p} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {getLocalizedPlatformLabel(p, resolvedLang)}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === 'NEWEST' ? 'OLDEST' : 'NEWEST'))}
                className="px-3.5 py-2 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-lg flex items-center gap-2 transition active:scale-95 cursor-pointer shrink-0 min-h-[44px] touch-manipulation"
                title={s.tlSortOrderTitle}
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-950" />
                <span>{sortOrder === 'NEWEST' ? s.tlNewestFirst : s.tlOldestFirst}</span>
                <span className="px-1.5 py-0.5 rounded bg-white/80 border border-[#5E9639]/50 text-[9px] text-slate-950 font-mono font-bold">
                  {sortOrder === 'NEWEST' ? '↓' : '↑'}
                </span>
              </button>
            </div>
          </div>

          <SupporterTimelineViews
            actions={processedActions}
            groupedActions={groupedActions}
            publisherMap={publisherMap}
            supporterActionsTotal={supporterActions.length}
            viewMode={viewMode}
            hasFilters={Boolean(searchQuery || selectedPlatform !== 'ALL')}
            lang={resolvedLang}
            s={s}
            onResetFilters={handleResetFilters}
            onRevisitChannel={onRevisitChannel}
            onSelectPublisher={onSelectPublisher}
          />
        </div>
      )}
    </div>
  );
};
