import React from 'react';
import { Award, BarChart3, BookOpen, ExternalLink, TrendingUp, Users } from 'lucide-react';
import { Publisher, Language } from '../types';
import { translations, getCategoryLabel, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { PublisherWeeklyGrowthChart } from './PublisherWeeklyGrowthChart';
import { GeographicalHeatmap } from './features/GeographicalHeatmap';
import { PredictiveGrowthChart } from './features/PredictiveGrowthChart';
import { usePredictiveGrowth } from '../hooks/usePredictiveGrowth';
import { HelpTooltip } from './common/HelpTooltip';

interface AnalyticsViewProps {
  publishers: Publisher[];
  lang: Language;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ publishers, lang }) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);

  const totalOutboundVisits = publishers.reduce((acc, p) => acc + p.totalVisitsFromPlatform, 0);
  const dalalCount = publishers.filter(
    (p) => p.lifecycleStage === 'DALAL_TRANSITION' || p.lifecycleStage === 'GROWTH'
  ).length;
  const raedaCount = publishers.filter(
    (p) => p.lifecycleStage === 'RAEDA_SUCCESS' || p.lifecycleStage === 'GRADUATED'
  ).length;

  const categoryVisitsMap: Record<string, number> = {};
  publishers.forEach((p) => {
    const label = getCategoryLabel(p.category, lang);
    categoryVisitsMap[label] = (categoryVisitsMap[label] || 0) + p.totalVisitsFromPlatform;
  });

  const categoryData = Object.keys(categoryVisitsMap).map((cat) => ({
    name: cat,
    visits: categoryVisitsMap[cat],
  }));

  const platformMap: Record<string, number> = {};
  publishers.forEach((p) => {
    platformMap[p.platform] = (platformMap[p.platform] || 0) + 1;
  });

  const platformData = Object.keys(platformMap).map((plat) => ({
    name: plat,
    value: platformMap[plat],
  }));

  const COLORS = ['#10b981', '#14b8a6', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
  const predictiveGrowth = usePredictiveGrowth(publishers, lang);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-8 text-start">
      <div className="bg-gradient-to-r from-cyan-50 via-white to-emerald-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-slate-950 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 dark:bg-cyan-500/10 text-cyan-800 dark:text-cyan-400 text-xs font-semibold border border-cyan-200 dark:border-cyan-500/20">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>{t.analyticsSystem}</span>
            </div>
            <HelpTooltip id="cqm-analytics-header-btn" helpKey="analyticsHeader" lang={lang} accent="blue" />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">{c.anTitle}</h2>
          <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm max-w-3xl leading-relaxed">
            {t.analyticsTitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs">
            <span>{t.totalPublishersCard}</span>
            <div className="flex items-center gap-1.5">
              <Users className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <HelpTooltip id="cqm-analytics-kpi-publishers-btn" helpKey="analyticsKpiPublishers" lang={lang} accent="emerald" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white">{publishers.length}</div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">{c.anPubSub}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs">
            <span>{t.totalOutboundVisitsCard}</span>
            <div className="flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <HelpTooltip id="cqm-analytics-kpi-visits-btn" helpKey="analyticsKpiVisits" lang={lang} accent="blue" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-cyan-700 dark:text-cyan-400">
            {totalOutboundVisits.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">{c.anVisitsSub}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs">
            <span>{t.dalalTransitionCard}</span>
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <HelpTooltip id="cqm-analytics-kpi-dalal-btn" helpKey="analyticsKpiDalal" lang={lang} accent="teal" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-teal-700 dark:text-teal-300">{dalalCount}</div>
          <p className="text-[11px] text-teal-700 dark:text-teal-400/80 font-medium">{c.anDalalSub}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-sm">
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 text-xs">
            <span>{t.raedaGraduatedCard}</span>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <HelpTooltip id="cqm-analytics-kpi-raeda-btn" helpKey="analyticsKpiRaeda" lang={lang} accent="indigo" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">{raedaCount}</div>
          <p className="text-[11px] text-indigo-700 dark:text-indigo-400/80 font-medium">{c.anRaedaSub}</p>
        </div>
      </div>

      <PublisherWeeklyGrowthChart publishers={publishers} lang={lang} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{t.visitsByCategory}</span>
            </h3>
            <HelpTooltip id="cqm-analytics-cat-chart-btn" helpKey="analyticsCatChart" lang={lang} accent="emerald" />
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} interval={0} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--noor-surface)', borderColor: 'var(--noor-border)', borderRadius: '12px', fontSize: '12px', color: 'var(--noor-text)', boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.12)' }}
                />
                <Bar dataKey="visits" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
              <span>{c.anPlatformChartTitle}</span>
            </h3>
            <HelpTooltip id="cqm-analytics-platform-chart-btn" helpKey="analyticsPlatformChart" lang={lang} accent="blue" />
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={platformData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {platformData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: 'var(--noor-surface)', borderColor: 'var(--noor-border)', borderRadius: '12px', fontSize: '12px', color: 'var(--noor-text)', boxShadow: '0 8px 20px -4px rgba(15, 23, 42, 0.12)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <PredictiveGrowthChart
        lang={lang}
        data={predictiveGrowth.series}
        projectedGrowthPct={predictiveGrowth.projectedGrowthPct}
      />
      <GeographicalHeatmap lang={lang} publishers={publishers} />
    </div>
  );
};
