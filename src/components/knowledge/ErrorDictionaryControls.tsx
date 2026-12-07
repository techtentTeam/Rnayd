import React from 'react';
import { Filter, Layers, Search, Shield } from 'lucide-react';
import type { SovereignSectorKey } from '../../types';
import type { Bundle3cKnowledgeSchema } from '../../lib/i18n/bundles/bundle3c/knowledgeTypes';

const PRIMARY_PILLAR_KEYS: readonly SovereignSectorKey[] = [
  'ALL',
  'SOVEREIGN',
  'FINANCE',
  'GEOSPATIAL',
  'ADVERTISER',
  'KERNEL',
];

interface LocalizedSectorOption {
  key: SovereignSectorKey;
  label: string;
}

interface ErrorDictionaryControlsProps {
  k: Bundle3cKnowledgeSchema;
  searchTerm: string;
  selectedSeverity: string;
  selectedSector: SovereignSectorKey;
  localizedSectors: LocalizedSectorOption[];
  sectorCounts: Record<string, number>;
  onSearchChange: (val: string) => void;
  onClearSearch: () => void;
  onSelectSeverity: (sev: string) => void;
  onSelectSector: (sec: SovereignSectorKey) => void;
}

export const ErrorDictionaryControls: React.FC<ErrorDictionaryControlsProps> = React.memo(
  ({
    k,
    searchTerm,
    selectedSeverity,
    selectedSector,
    localizedSectors,
    sectorCounts,
    onSearchChange,
    onClearSearch,
    onSelectSeverity,
    onSelectSector,
  }) => {
    const severityButtons: Array<{ key: 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO'; label: string }> = [
      { key: 'ALL', label: k.edSevAll },
      { key: 'CRITICAL', label: k.edSevCritical },
      { key: 'WARNING', label: k.edSevWarning },
      { key: 'INFO', label: k.edSevInfo },
    ];

    const primarySectors = localizedSectors.filter((s) => PRIMARY_PILLAR_KEYS.includes(s.key));
    const auxSectors = localizedSectors.filter((s) => !PRIMARY_PILLAR_KEYS.includes(s.key));

    return (
      <div className="bg-white dark:bg-slate-900/90 rounded-xl p-4 border border-stone-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={k.edSearchPlaceholder}
              className="w-full ps-10 pe-8 py-2.5 bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-lg text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] rounded-full px-1.5 py-0.5 cursor-pointer transition"
              >
                ✕
              </button>
            )}
          </div>

          {/* Severity Radio/Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              {k.edSeverityLabel}
            </span>

            {severityButtons.map((sev) => (
              <button
                key={sev.key}
                type="button"
                onClick={() => onSelectSeverity(sev.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  selectedSeverity === sev.key
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/50 shadow-sm font-bold'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sovereign Sectors Tabulation (The 5 Sovereign Pillars & SSOT Sectors) */}
        <div className="border-t border-stone-200 dark:border-slate-800 pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{k.edPillarsHeading}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {primarySectors.map((sec) => {
              const isActive = selectedSector === sec.key;
              const count = sectorCounts[sec.key] || 0;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => onSelectSector(sec.key)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[#7030A0] text-white shadow-md shadow-[#7030A0]/20 font-bold ring-1 ring-[#8A44BE]/50'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                >
                  <Layers className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-950'}`} />
                  <span>{sec.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      isActive ? 'bg-[#532278] text-white' : 'bg-white/80 text-slate-950'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Sectors Row */}
          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-stone-200/80 dark:border-slate-800/60">
            <span className="text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">{k.edAuxSectorsLabel}</span>
            {auxSectors.map((sec) => {
              const isActive = selectedSector === sec.key;
              const count = sectorCounts[sec.key] || 0;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => onSelectSector(sec.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-500/60 font-bold'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                >
                  <span>{sec.label}</span>
                  <span className={`text-[9px] ${isActive ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-950'}`}>({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

ErrorDictionaryControls.displayName = 'ErrorDictionaryControls';
