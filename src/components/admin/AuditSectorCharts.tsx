import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from 'recharts';
import { BarChart2, PieChart as PieChartIcon, TrendingUp } from 'lucide-react';
import { AuditLog, Publisher } from '../../types';

interface AuditSectorChartsProps {
  auditLogs: AuditLog[];
  publishers: Publisher[];
  auditTimeRange: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
  showSectorChart: boolean;
  setShowSectorChart: (show: boolean) => void;
}

export const AuditSectorCharts: React.FC<AuditSectorChartsProps> = React.memo(({
  auditLogs,
  publishers,
  auditTimeRange,
  showSectorChart,
  setShowSectorChart,
}) => {
  const timeRangeFilteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (auditTimeRange !== 'ALL') {
        const logTime = new Date(log.timestamp).getTime();
        const now = Date.now();
        const diffDays = (now - logTime) / (1000 * 60 * 60 * 24);
        if (auditTimeRange === 'TODAY' && diffDays > 1.5) return false;
        if (auditTimeRange === 'WEEK' && diffDays > 7.5) return false;
        if (auditTimeRange === 'MONTH' && diffDays > 30.5) return false;
      }
      return true;
    });
  }, [auditLogs, auditTimeRange]);

  const getSectorKey = (log: AuditLog): 'JASMINE' | 'DALAL' | 'RAEDA' => {
    const text = (log.action + ' ' + log.details + ' ' + log.actor).toLowerCase();
    if (text.includes('ياسمين') || text.includes('إسناد') || text.includes('سفير') || text.includes('شخصية') || text.includes('jasmine')) {
      return 'JASMINE';
    }
    if (text.includes('دلال') || text.includes('انتقال') || text.includes('تمكين') || text.includes('صمود') || text.includes('dalal')) {
      return 'DALAL';
    }
    if (text.includes('رائدة') || text.includes('رائده') || text.includes('تخرج') || text.includes('استدامة') || text.includes('شفاء') || text.includes('raeda')) {
      return 'RAEDA';
    }
    if (log.id.endsWith('1') || log.id.endsWith('4')) return 'JASMINE';
    if (log.id.endsWith('2') || log.id.endsWith('6')) return 'DALAL';
    return 'RAEDA';
  };

  const { sectorPieData, timeSeriesBarData, totalSectorRecords } = useMemo(() => {
    let jasmineCount = 0;
    let dalalCount = 0;
    let raedaCount = 0;

    timeRangeFilteredLogs.forEach((log) => {
      const sec = getSectorKey(log);
      if (sec === 'JASMINE') jasmineCount += 1;
      else if (sec === 'DALAL') dalalCount += 1;
      else if (sec === 'RAEDA') raedaCount += 1;
    });

    publishers.forEach((p) => {
      if (p.lifecycleStage === 'DALAL_TRANSITION' || (p as any).stage === 'JASMINE') jasmineCount += 1;
      else if (p.lifecycleStage === 'STABILIZATION' || (p as any).stage === 'DALAL') dalalCount += 1;
      else if (p.lifecycleStage === 'RAEDA_SUCCESS' || (p as any).stage === 'RAEDA') raedaCount += 1;
    });

    const total = jasmineCount + dalalCount + raedaCount;

    const pieData = [
      { name: '🌸 قطاع الياسمين', value: jasmineCount, color: '#ec4899', percentage: total ? Math.round((jasmineCount / total) * 100) : 0 },
      { name: '🌱 قطاع دلال', value: dalalCount, color: '#10b981', percentage: total ? Math.round((dalalCount / total) * 100) : 0 },
      { name: '🚀 قطاع رائدة', value: raedaCount, color: '#3b82f6', percentage: total ? Math.round((raedaCount / total) * 100) : 0 },
    ];

    const dateMap: Record<string, { date: string; 'قطاع الياسمين': number; 'قطاع دلال': number; 'قطاع رائدة': number }> = {};

    timeRangeFilteredLogs.forEach((log) => {
      const dateObj = new Date(log.timestamp);
      const formattedDate = dateObj.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
      if (!dateMap[formattedDate]) {
        dateMap[formattedDate] = {
          date: formattedDate,
          'قطاع الياسمين': 0,
          'قطاع دلال': 0,
          'قطاع رائدة': 0,
        };
      }
      const sec = getSectorKey(log);
      if (sec === 'JASMINE') dateMap[formattedDate]['قطاع الياسمين'] += 1;
      else if (sec === 'DALAL') dateMap[formattedDate]['قطاع دلال'] += 1;
      else if (sec === 'RAEDA') dateMap[formattedDate]['قطاع رائدة'] += 1;
    });

    return {
      sectorPieData: pieData,
      timeSeriesBarData: Object.values(dateMap),
      totalSectorRecords: total,
    };
  }, [timeRangeFilteredLogs, publishers]);

  return (
    <div className="bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-inner">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-3">
        <div className="space-y-0.5">
          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>توزيع سجلات وأنشطة القطاعات السيادية (Recharts Sector Analytics)</span>
            <span className="text-[10px] bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/30 px-2 py-0.5 rounded-full font-mono">
              {auditTimeRange === 'ALL' ? 'كافة الأوقات' : auditTimeRange === 'TODAY' ? 'آخر 24 ساعة' : auditTimeRange === 'WEEK' ? 'آخر 7 أيام' : 'آخر 30 يوماً'}
            </span>
          </h4>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            رسم بياني مباشر برصد توزيع السجلات التكافلية لقطاعات (الياسمين 🌸، دلال 🌱، رائدة 🚀) خلال الفترة الزمنية المحددة.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSectorChart(!showSectorChart)}
          className="text-xs text-amber-800 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-300 flex items-center gap-1 bg-amber-100 dark:bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-300 dark:border-amber-500/20 transition font-bold shrink-0 cursor-pointer"
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{showSectorChart ? 'إخفاء الرسم البياني' : 'إظهار الرسم البياني'}</span>
        </button>
      </div>

      {showSectorChart && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1">
          <div className="bg-white dark:bg-slate-900/90 p-4 rounded-xl border border-stone-200 dark:border-slate-800/90 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 border-b border-stone-200 dark:border-slate-800/60 pb-2">
              <span className="flex items-center gap-1.5">
                <BarChart2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>نشاط القطاعات حسب التسلسل الزمني</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono">سجلات الحوكمة</span>
            </div>

            <div className="h-52 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeSeriesBarData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--noor-surface)',
                      borderColor: 'var(--noor-border)',
                      borderRadius: '0.75rem',
                      color: 'var(--noor-text)',
                      fontSize: '11px',
                      direction: 'rtl',
                      boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.12)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '6px' }} />
                  <Bar dataKey="قطاع الياسمين" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="قطاع دلال" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="قطاع رائدة" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900/90 p-4 rounded-xl border border-stone-200 dark:border-slate-800/90 space-y-3 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 border-b border-stone-200 dark:border-slate-800/60 pb-2">
              <span className="flex items-center gap-1.5">
                <PieChartIcon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>نسبة توزيع السجلات بين القطاعات الثلاثة</span>
              </span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">إجمالي: {totalSectorRecords} سجل</span>
            </div>

            <div className="h-40 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sectorPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                    nameKey="name"
                  >
                    {sectorPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--noor-surface)',
                      borderColor: 'var(--noor-border)',
                      borderRadius: '0.75rem',
                      color: 'var(--noor-text)',
                      fontSize: '11px',
                      direction: 'rtl',
                      boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.12)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {sectorPieData.map((s) => (
                <div key={s.name} className="bg-[#FAF8F4] dark:bg-slate-950 p-2 rounded-lg border border-stone-200 dark:border-slate-800/80 text-center space-y-0.5">
                  <div className="text-[10px] font-bold text-slate-700 dark:text-slate-300 truncate" title={s.name}>
                    {s.name}
                  </div>
                  <div className="text-xs font-black font-mono" style={{ color: s.color }}>
                    {s.value} ({s.percentage}%)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

AuditSectorCharts.displayName = 'AuditSectorCharts';
