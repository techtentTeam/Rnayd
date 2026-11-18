import React from 'react';
import { Filter } from 'lucide-react';

import { HumanitarianClusterType } from '../../types';
import { HUMANITARIAN_CLUSTERS_META } from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface ClusterFilterBarProps {
  isAr: boolean;
  totalAlerts: number;
  selectedCluster: HumanitarianClusterType | 'ALL';
  clusterCounts: Record<string, number>;
  onSelectCluster: (cluster: HumanitarianClusterType | 'ALL') => void;
}

export const ClusterFilterBar: React.FC<ClusterFilterBarProps> = React.memo(({
  isAr,
  totalAlerts,
  selectedCluster,
  clusterCounts,
  onSelectCluster,
}) => (
  <div
    id="iasc-humanitarian-clusters-section"
    className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 space-y-2.5 shadow-inner"
  >
    <div className="flex items-center justify-between">
      <div className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 flex-wrap">
        <Filter className="w-3.5 h-3.5 text-cyan-400" />
        <span>{isAr ? 'الكتل والقطاعات الإنسانية (IASC Clusters):' : 'IASC Humanitarian Clusters:'}</span>
        <span className="text-[9px] bg-cyan-950/60 text-cyan-300 px-2 py-0.2 rounded-full border border-cyan-500/30 font-mono">
          {isAr ? 'معايير IASC الدولية' : 'IASC Global Standards'}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {selectedCluster !== 'ALL' && (
          <button
            id="un-radar-clear-cluster-filter-btn"
            onClick={() => onSelectCluster('ALL')}
            className="text-[10px] text-cyan-400 hover:text-cyan-300 underline font-medium"
          >
            {isAr ? 'عرض كافة الكتل' : 'All clusters'}
          </button>
        )}
        <HelpTooltip id="cqm-un-radar-clusters-btn" helpKey="unRadarClusters" accent="sky" />
      </div>
    </div>
    <div className="flex flex-wrap gap-1.5">
      <button
        id="un-cluster-filter-all"
        onClick={() => onSelectCluster('ALL')}
        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-medium border transition ${
          selectedCluster === 'ALL'
            ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400/60 shadow-sm'
            : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
        }`}
      >
        {isAr ? `جميع الكتل (${totalAlerts})` : `All Clusters (${totalAlerts})`}
      </button>
      {Object.entries(HUMANITARIAN_CLUSTERS_META).map(([code, meta]) => {
        const isSelected = selectedCluster === code;
        const count = clusterCounts[code] || 0;
        const tooltipText = `${isAr ? meta.nameAr : meta.nameEn} — ${isAr ? meta.leadAgencyAr : meta.leadAgencyEn}`;
        return (
          <button
            key={code}
            id={`un-cluster-filter-${code.toLowerCase()}`}
            onClick={() => onSelectCluster(isSelected ? 'ALL' : (code as HumanitarianClusterType))}
            title={tooltipText}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-medium border transition ${
              isSelected
                ? 'ring-2 ring-cyan-400 border-cyan-400 ' + meta.badgeColor
                : meta.badgeColor + ' hover:opacity-90'
            }`}
          >
            <span>{meta.icon}</span>
            <span>{isAr ? meta.nameAr : meta.nameEn}</span>
            <span className="bg-slate-950/80 px-1.5 py-0.2 rounded-full text-[9px] font-bold border border-slate-700/40">
              {count}
            </span>
          </button>
        );
      })}
    </div>
  </div>
));
