import React, { useState, useMemo } from 'react';
import { ArrowUpRight, Calendar, Filter, Sparkles, TrendingUp, Users } from 'lucide-react';
import { Publisher, Language } from '../types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { TrustBadge } from './TrustBadge';
import { translations, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';

export interface PublisherWeeklyGrowthChartProps {
  publishers: Publisher[];
  lang: Language;
}

const PUBLISHER_COLORS = [
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#f59e0b',
  '#ec4899',
  '#14b8a6',
];

export const PublisherWeeklyGrowthChart: React.FC<PublisherWeeklyGrowthChartProps> = ({
  publishers,
  lang,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);
  const [selectedPublisherId, setSelectedPublisherId] = useState<string>('ALL');
  const [chartType, setChartType] = useState<'line' | 'area'>('area');

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const weekLabels = c.wgWeeks;

  const topPublishers = useMemo(() => {
    return [...publishers]
      .sort((a, b) => b.totalVisitsFromPlatform - a.totalVisitsFromPlatform)
      .slice(0, 7);
  }, [publishers]);

  const chartData = useMemo(() => {
    const ratios = [0.22, 0.38, 0.52, 0.68, 0.85, 1.0];
    return weekLabels.map((weekName: string, weekIdx: number) => {
      const dataPoint: Record<string, string | number> = {
        week: weekName,
        totalVisits: 0,
      };
      topPublishers.forEach((pub) => {
        const seed = (pub.id.charCodeAt(pub.id.length - 1) % 5) * 0.02;
        const progressFactor = Math.min(
          1,
          Math.max(0.1, ratios[weekIdx] + (weekIdx < 5 ? (weekIdx % 2 === 0 ? seed : -seed) : 0))
        );
        const visitsAtWeek = Math.round(pub.totalVisitsFromPlatform * progressFactor);
        dataPoint[pub.id] = visitsAtWeek;
        dataPoint[pub.name] = visitsAtWeek;
        dataPoint.totalVisits = Number(dataPoint.totalVisits) + visitsAtWeek;
      });
      return dataPoint;
    });
  }, [topPublishers, weekLabels]);

  const growthStats = useMemo(() => {
    if (chartData.length < 2) return { growthRate: 0, initialTotal: 0, currentTotal: 0 };
    const firstWeekTotal = Number(chartData[0].totalVisits) || 0;
    const currentWeekTotal = Number(chartData[chartData.length - 1].totalVisits) || 0;
    const growthRate =
      firstWeekTotal > 0
        ? Math.round(((currentWeekTotal - firstWeekTotal) / firstWeekTotal) * 100)
        : 0;
    return { growthRate, initialTotal: firstWeekTotal, currentTotal: currentWeekTotal };
  }, [chartData]);

  const activePublisher = publishers.find((p) => p.id === selectedPublisherId);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-md text-start">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20">
            <TrendingUp className="w-4 h-4" />
          </span>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.wgTitle}</h3>
          <CognitiveHelpButton
            id="cqm-analytics-weekly-growth-header-btn"
            accent="emerald"
            isRtl={rtl}
            title={t.cqmAnalyticsGrowthHeaderTitle}
            purpose={t.cqmAnalyticsGrowthHeaderPurpose}
            controls={t.cqmAnalyticsGrowthHeaderControls}
            instructions={t.cqmAnalyticsGrowthHeaderInstructions}
            labels={cqmLabels}
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-1 rounded-xl border border-stone-200 dark:border-slate-800 flex items-center gap-1">
            <button
              type="button"
              onClick={() => setChartType('area')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                chartType === 'area'
                  ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.wgAreaBtn}
            </button>
            <button
              type="button"
              onClick={() => setChartType('line')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                chartType === 'line'
                  ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {c.wgLineBtn}
            </button>
          </div>

          <div className="relative flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 absolute start-3 pointer-events-none" />
            <select
              value={selectedPublisherId}
              onChange={(e) => setSelectedPublisherId(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-stone-300 dark:border-slate-800 text-slate-900 dark:text-white text-xs rounded-xl ps-8 pe-3 py-1.5 focus:outline-none focus:border-emerald-500 transition cursor-pointer font-medium"
            >
              <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{c.wgAllOption}</option>
              {publishers.map((p) => (
                <option key={p.id} value={p.id} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                  {p.name} ({p.totalVisitsFromPlatform.toLocaleString()} {c.wgVisitsUnit})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FAF8F4] dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Calendar className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
            {c.wgCurrentTotalLabel}
          </span>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <span>{growthStats.currentTotal.toLocaleString()}</span>
            <span className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20 flex items-center">
              <ArrowUpRight className="w-3 h-3" />
              +{growthStats.growthRate}%
            </span>
          </div>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            {c.wgTopChannelLabel}
          </span>
          <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 truncate">
            {topPublishers[0] ? (
              <>
                <span className="truncate">{topPublishers[0].name}</span>
                <TrustBadge score={topPublishers[0].fairScore || 50} lang={lang} size="sm" showText={false} />
              </>
            ) : (
              'N/A'
            )}
          </div>
        </div>

        <div className="bg-[#FAF8F4] dark:bg-slate-950/60 border border-stone-200 dark:border-slate-800/80 rounded-xl p-3.5 space-y-1">
          <span className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
            <Users className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
            {c.wgAvgWeeklyLabel}
          </span>
          <div className="text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
            {topPublishers.length > 0
              ? Math.round(growthStats.currentTotal / (topPublishers.length * 6)).toLocaleString()
              : 0}
          </div>
        </div>
      </div>

      <div className="h-80 w-full pt-2 relative">
        <ResponsiveContainer width="100%" height="100%">
          {selectedPublisherId === 'ALL' ? (
            chartType === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
                <defs>
                  <linearGradient id="totalVisitsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--noor-surface)',
                    borderColor: 'var(--noor-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--noor-text)',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                  }}
                  formatter={(value) => [`${Number(value ?? 0).toLocaleString()} ${c.wgVisitsUnit}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="totalVisits"
                  name={c.wgTotalSeriesName}
                  stroke="#10b981"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#totalVisitsGrad)"
                />
                {topPublishers.slice(0, 4).map((pub, idx) => (
                  <Area
                    key={pub.id}
                    type="monotone"
                    dataKey={pub.name}
                    stroke={PUBLISHER_COLORS[(idx + 1) % PUBLISHER_COLORS.length]}
                    strokeWidth={1.5}
                    fillOpacity={0.05}
                    fill={PUBLISHER_COLORS[(idx + 1) % PUBLISHER_COLORS.length]}
                  />
                ))}
              </AreaChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--noor-surface)',
                    borderColor: 'var(--noor-border)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: 'var(--noor-text)',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                  }}
                  formatter={(value) => [`${Number(value ?? 0).toLocaleString()} ${c.wgVisitsUnit}`, '']}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                {topPublishers.map((pub, idx) => (
                  <Line
                    key={pub.id}
                    type="monotone"
                    dataKey={pub.name}
                    stroke={PUBLISHER_COLORS[idx % PUBLISHER_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 3, fill: PUBLISHER_COLORS[idx % PUBLISHER_COLORS.length] }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            )
          ) : (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -15, bottom: 10 }}>
              <defs>
                <linearGradient id="singlePubGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
              <XAxis dataKey="week" stroke="#64748b" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--noor-surface)',
                  borderColor: 'var(--noor-border)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: 'var(--noor-text)',
                  boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.12)',
                }}
                formatter={(value) => [`${Number(value ?? 0).toLocaleString()} ${c.wgVisitsUnit}`, '']}
              />
              <Area
                type="monotone"
                dataKey={activePublisher?.name || selectedPublisherId}
                name={activePublisher?.name || c.wgSelectedFallback}
                stroke="#06b6d4"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#singlePubGrad)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
        <div className="absolute top-1 end-1 z-10">
          <CognitiveHelpButton
            id="cqm-analytics-weekly-growth-chart-btn"
            accent="emerald"
            isRtl={rtl}
            title={t.cqmAnalyticsGrowthChartTitle}
            purpose={t.cqmAnalyticsGrowthChartPurpose}
            controls={t.cqmAnalyticsGrowthChartControls}
            instructions={t.cqmAnalyticsGrowthChartInstructions}
            labels={cqmLabels}
          />
        </div>
      </div>
    </div>
  );
};
