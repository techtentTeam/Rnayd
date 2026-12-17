import React, { useMemo } from 'react';
import { Activity, TrendingUp } from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { getBundle3cOps } from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import type { PredictiveGrowthPoint } from '../../lib/analyticsMetrics';
import { HelpTooltip } from '../common/HelpTooltip';

interface PredictiveGrowthChartProps {
  lang: Language;
  data: Array<PredictiveGrowthPoint | Record<string, unknown>>;
  projectedGrowthPct?: number;
}

export const PredictiveGrowthChart: React.FC<PredictiveGrowthChartProps> = ({
  lang,
  data,
  projectedGrowthPct = 0,
}) => {
  const rtl = isRTL(lang);
  const o = useMemo(() => getBundle3cOps(lang), [lang]);
  const badgeText = useMemo(
    () => formatI18nTemplate(o.pgBadgeTpl, { pct: projectedGrowthPct }),
    [o.pgBadgeTpl, projectedGrowthPct]
  );

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      className="bg-gradient-to-br from-white via-[#FAF8F4] to-emerald-50/40 dark:from-slate-900 dark:to-slate-950 border border-emerald-200 dark:border-emerald-500/20 rounded-3xl p-6 shadow-xl shadow-stone-900/5 dark:shadow-xl relative overflow-hidden group"
    >
      <div className="absolute -top-32 -end-32 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none group-hover:bg-emerald-500/15 transition-all" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 relative z-10">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{o.pgTitle}</span>
          </h3>
        </div>
        <div className="mt-3 sm:mt-0 flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-md border border-emerald-200 dark:border-emerald-500/20">
            <TrendingUp className="w-3 h-3" />
            <span>{badgeText}</span>
          </span>
          <HelpTooltip id="cqm-analytics-predictive-btn" helpKey="analyticsPredictive" lang={lang} accent="emerald" />
        </div>
      </div>

      <div className="h-64 w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorVolunteers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" vertical={false} />
            <XAxis dataKey="month" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} dy={10} />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) =>
                value >= 1000 ? `${(value / 1000).toFixed(0)}k` : String(value)
              }
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--noor-surface)',
                borderColor: '#10b981',
                borderRadius: '12px',
                fontSize: '12px',
                color: 'var(--noor-text)',
                boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.12)',
              }}
              itemStyle={{ color: '#059669', fontWeight: 'bold' }}
              labelStyle={{ color: 'var(--noor-text-muted)', marginBottom: '4px' }}
            />
            <Area
              type="monotone"
              dataKey="volunteers"
              stroke="#10b981"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorVolunteers)"
              activeDot={{ r: 6, fill: '#10b981', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="absolute bottom-6 end-10 top-20 w-1/3 border-s-2 border-dashed border-emerald-500/40 bg-emerald-500/5 pointer-events-none rounded-e-2xl hidden sm:flex items-start justify-center pt-4">
        <span className="text-[10px] text-emerald-700 dark:text-emerald-400/80 font-mono font-bold bg-white/90 dark:bg-slate-900/80 border border-emerald-200/80 dark:border-transparent px-2 py-0.5 rounded backdrop-blur-sm">
          {o.pgZone}
        </span>
      </div>
    </div>
  );
};
