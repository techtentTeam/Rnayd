import React, { useMemo } from 'react';
import { Filter } from 'lucide-react';

import { HumanitarianClusterType, Language } from '../../types';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedHumanitarianClusterMeta,
} from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HUMANITARIAN_CLUSTERS_META } from '../../services/unCrisisIntelligenceService';
import { HelpTooltip } from '../common/HelpTooltip';

interface ClusterFilterBarProps {
  lang?: Language;
  isAr?: boolean;
  totalAlerts: number;
  selectedCluster: HumanitarianClusterType | 'ALL';
  clusterCounts: Record<string, number>;
  onSelectCluster: (cluster: HumanitarianClusterType | 'ALL') => void;
}

export const ClusterFilterBar: React.FC<ClusterFilterBarProps> = React.memo(
  ({ lang, isAr, totalAlerts, selectedCluster, clusterCounts, onSelectCluster }) => {
    const effectiveLang = resolveUiLang(lang, isAr);
    const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);

    return (
      <div
        id="iasc-humanitarian-clusters-section"
        className="bg-[#FAF8F4] dark:bg-slate-950/70 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800/80 space-y-2.5 shadow-inner"
      >
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 flex-wrap">
            <Filter className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{o.unClustersHeading}</span>
            <span className="text-[9px] bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 px-2 py-0.2 rounded-full border border-cyan-200 dark:border-cyan-500/30 font-mono">
              {o.unIascBadge}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {selectedCluster !== 'ALL' && (
              <button
                id="un-radar-clear-cluster-filter-btn"
                type="button"
                onClick={() => onSelectCluster('ALL')}
                className="text-[10px] text-cyan-700 dark:text-cyan-400 hover:text-cyan-800 dark:hover:text-cyan-300 underline font-medium cursor-pointer"
              >
                {o.unAllClusters}
              </button>
            )}
            <HelpTooltip id="cqm-un-radar-clusters-btn" helpKey="unRadarClusters" lang={effectiveLang} accent="sky" />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            id="un-cluster-filter-all"
            type="button"
            onClick={() => onSelectCluster('ALL')}
            className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border transition cursor-pointer ${
              selectedCluster === 'ALL'
                ? 'bg-cyan-50 dark:bg-cyan-500/30 text-cyan-700 dark:text-cyan-200 border-cyan-300 dark:border-cyan-400/60 shadow-sm'
                : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {formatI18nTemplate(o.unAllClustersCountTpl, { count: totalAlerts })}
          </button>

          {Object.entries(HUMANITARIAN_CLUSTERS_META).map(([code, meta]) => {
            const clusterCode = code as HumanitarianClusterType;
            const isSelected = selectedCluster === code;
            const count = clusterCounts[code] || 0;
            const localized = getLocalizedHumanitarianClusterMeta(clusterCode, effectiveLang);
            const tooltipText = `${localized.name} — ${localized.lead}`;
            return (
              <button
                key={code}
                id={`un-cluster-filter-${code.toLowerCase()}`}
                type="button"
                onClick={() => onSelectCluster(isSelected ? 'ALL' : clusterCode)}
                title={tooltipText}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-medium border transition cursor-pointer ${
                  isSelected
                    ? 'ring-2 ring-cyan-500 dark:ring-cyan-400 border-cyan-500 dark:border-cyan-400 ' + meta.badgeColor
                    : meta.badgeColor + ' hover:opacity-90'
                }`}
              >
                <span>{meta.icon}</span>
                <span>{localized.name}</span>
                <span className="bg-white/90 dark:bg-slate-950/80 text-slate-800 dark:text-slate-200 px-1.5 py-0.2 rounded-full text-[9px] font-bold border border-stone-300/80 dark:border-slate-700/40">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);
