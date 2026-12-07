import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { CheckCircle2, Search, ShieldAlert } from 'lucide-react';
import { SovereignErrorCode, SovereignSectorKey, Language } from '../types';
import { initialSovereignErrorDictionary, SOVEREIGN_SECTORS_CATALOG } from '../data/errorDictionary';
import { isRTL } from '../lib/i18n/translator';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a';
import {
  getBundle3cKnowledge,
  getLocalizedErrorSectorLabel,
  getLocalizedErrorSectors,
} from '../lib/i18n/bundles/bundle3c';
import { HelpTooltip } from './common/HelpTooltip';
import { ErrorDictionaryControls } from './knowledge/ErrorDictionaryControls';
import { ErrorDictionaryCard } from './knowledge/ErrorDictionaryCard';

const SECTORS_LIST = SOVEREIGN_SECTORS_CATALOG;

function getInitialFilterState() {
  if (typeof window === 'undefined') {
    return { sector: 'ALL' as SovereignSectorKey, severity: 'ALL', query: '' };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const secParam = params.get('sov_sector') as SovereignSectorKey | null;
    const validSec = secParam && SECTORS_LIST.some((s) => s.key === secParam) ? secParam : 'ALL';
    const sevParam = params.get('sov_severity');
    const validSev = sevParam && ['ALL', 'CRITICAL', 'WARNING', 'INFO'].includes(sevParam) ? sevParam : 'ALL';
    const qParam = params.get('sov_q') || '';
    return { sector: validSec, severity: validSev, query: qParam };
  } catch {
    return { sector: 'ALL' as SovereignSectorKey, severity: 'ALL', query: '' };
  }
}

interface ErrorDictionaryExplorerProps {
  lang: Language;
  errorCodes?: SovereignErrorCode[];
  onOpenAssistant?: (code: string) => void;
}

export const ErrorDictionaryExplorer: React.FC<ErrorDictionaryExplorerProps> = React.memo(
  ({ lang, errorCodes = initialSovereignErrorDictionary, onOpenAssistant }) => {
    const rtl = isRTL(lang);
    const k = useMemo(() => getBundle3cKnowledge(lang), [lang]);
    const localizedSectors = useMemo(() => getLocalizedErrorSectors(lang), [lang]);

    const initial = useMemo(() => getInitialFilterState(), []);
    const [searchTerm, setSearchTerm] = useState(initial.query);
    const [selectedSector, setSelectedSector] = useState<SovereignSectorKey>(initial.sector);
    const [selectedSeverity, setSelectedSeverity] = useState<string>(initial.severity);
    const [expandedCode, setExpandedCode] = useState<string | null>(null);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);

    const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      if (typeof window === 'undefined') return;
      try {
        const url = new URL(window.location.href);
        if (selectedSector !== 'ALL') url.searchParams.set('sov_sector', selectedSector);
        else url.searchParams.delete('sov_sector');

        if (selectedSeverity !== 'ALL') url.searchParams.set('sov_severity', selectedSeverity);
        else url.searchParams.delete('sov_severity');

        if (searchTerm.trim()) url.searchParams.set('sov_q', searchTerm.trim());
        else url.searchParams.delete('sov_q');

        const preservedState =
          window.history.state && typeof window.history.state === 'object'
            ? { ...(window.history.state as Record<string, unknown>), tab: 'errors' }
            : { tab: 'errors' };
        window.history.replaceState(preservedState, '', url.toString());
      } catch {
        // Ignore if in restricted environment
      }
    }, [selectedSector, selectedSeverity, searchTerm]);

    useEffect(() => {
      return () => {
        if (copyTimerRef.current) {
          clearTimeout(copyTimerRef.current);
        }
      };
    }, []);

    const handleCopyCode = useCallback((text: string, e: React.MouseEvent) => {
      e.stopPropagation();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text);
      }
      setCopiedCode(text);
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedCode(null);
      }, 2000);
    }, []);

    const handleToggleExpand = useCallback((code: string) => {
      setExpandedCode((prev) => (prev === code ? null : code));
    }, []);

    const handleClearSearch = useCallback(() => {
      setSearchTerm('');
    }, []);

    const handleResetFilters = useCallback(() => {
      setSearchTerm('');
      setSelectedSector('ALL');
      setSelectedSeverity('ALL');
    }, []);

    const filteredErrorCodes = useMemo(() => {
      const trimmedQuery = searchTerm.trim().toLowerCase();

      return errorCodes.filter((item) => {
        if (selectedSector !== 'ALL' && item.sectorKey !== selectedSector) {
          return false;
        }
        if (selectedSeverity !== 'ALL' && item.severity !== selectedSeverity) {
          return false;
        }
        if (trimmedQuery !== '') {
          const matchCode = item.code.toLowerCase().includes(trimmedQuery);
          const matchTitleAr = item.titleAr.toLowerCase().includes(trimmedQuery);
          const matchTitleEn = item.titleEn.toLowerCase().includes(trimmedQuery);
          const matchSector = item.sectorNameAr.toLowerCase().includes(trimmedQuery);
          const matchDesc = item.descriptionAr.toLowerCase().includes(trimmedQuery);
          const matchRes = item.resolutionAr.toLowerCase().includes(trimmedQuery);
          const matchPrev = item.preventiveActionAr
            ? item.preventiveActionAr.toLowerCase().includes(trimmedQuery)
            : false;
          const matchRef = item.ssotReference.toLowerCase().includes(trimmedQuery);

          return (
            matchCode ||
            matchTitleAr ||
            matchTitleEn ||
            matchSector ||
            matchDesc ||
            matchRes ||
            matchPrev ||
            matchRef
          );
        }
        return true;
      });
    }, [errorCodes, searchTerm, selectedSector, selectedSeverity]);

    const sectorCounts = useMemo(() => {
      const counts: Record<string, number> = { ALL: errorCodes.length };
      errorCodes.forEach((item) => {
        counts[item.sectorKey] = (counts[item.sectorKey] || 0) + 1;
      });
      return counts;
    }, [errorCodes]);

    return (
      <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-6 w-full">
        {/* Header Banner */}
        <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-2xl p-6 sm:p-8 shadow-md dark:shadow-xl relative overflow-hidden border border-stone-200 dark:border-slate-800">
          <div className="absolute top-0 end-0 w-96 h-96 bg-emerald-400/15 dark:bg-emerald-500/10 rounded-full blur-3xl -me-20 -mt-20 pointer-events-none" />
          <div className="absolute top-4 end-4 z-20">
            <HelpTooltip id="cqm-err-explorer-btn" helpKey="errExplorer" lang={lang} accent="emerald" />
          </div>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs font-medium border border-emerald-200 dark:border-emerald-500/30">
                <ShieldAlert className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>{k.edBadge}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{k.edTitle}</h2>
            </div>

            <div className="bg-[#FAF8F4] dark:bg-slate-800/80 backdrop-blur-md rounded-xl p-4 border border-stone-200 dark:border-slate-700/60 flex items-center gap-4 w-full md:w-auto justify-between">
              <div className="text-center px-2">
                <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{errorCodes.length}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{k.edStatCodes}</div>
              </div>
              <div className="h-8 w-px bg-stone-300 dark:bg-slate-700" />
              <div className="text-center px-2">
                <div className="text-2xl font-black text-amber-600 dark:text-amber-400">{SECTORS_LIST.length - 1}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{k.edStatSectors}</div>
              </div>
              <div className="h-8 w-px bg-stone-300 dark:bg-slate-700" />
              <div className="text-center px-2">
                <div className="text-2xl font-black text-sky-600 dark:text-sky-400">100%</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{k.edStatResource}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Bar */}
        <ErrorDictionaryControls
          k={k}
          searchTerm={searchTerm}
          selectedSeverity={selectedSeverity}
          selectedSector={selectedSector}
          localizedSectors={localizedSectors}
          sectorCounts={sectorCounts}
          onSearchChange={setSearchTerm}
          onClearSearch={handleClearSearch}
          onSelectSeverity={setSelectedSeverity}
          onSelectSector={setSelectedSector}
        />

        {/* Results Count & Explorer List */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-600 dark:text-slate-400 px-1 gap-2">
            <span>
              {formatI18nTemplate(k.edShowingTpl, {
                shown: filteredErrorCodes.length,
                total: errorCodes.length,
              })}
            </span>
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              {k.edMemoShield}
            </span>
          </div>

          {filteredErrorCodes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900/90 rounded-xl p-12 text-center border border-stone-200 dark:border-slate-800 space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-stone-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-500 dark:text-slate-400">
                <Search className="w-6 h-6" />
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-medium text-sm">{k.edEmptyText}</p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold hover:underline cursor-pointer"
              >
                {k.edResetBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredErrorCodes.map((item) => (
                <ErrorDictionaryCard
                  key={item.code}
                  item={item}
                  sectorLabel={getLocalizedErrorSectorLabel(item.sectorKey, lang)}
                  isExpanded={expandedCode === item.code}
                  isCopied={copiedCode === item.code}
                  k={k}
                  onToggleExpand={handleToggleExpand}
                  onCopyCode={handleCopyCode}
                  onOpenAssistant={onOpenAssistant}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
);
ErrorDictionaryExplorer.displayName = 'ErrorDictionaryExplorer';

export default ErrorDictionaryExplorer;
