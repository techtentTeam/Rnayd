import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Filter,
  Info,
  Layers,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { SovereignErrorCode, SovereignSectorKey, Language } from '../types';
import {
  initialSovereignErrorDictionary,
  SOVEREIGN_SECTORS_CATALOG,
  SOVEREIGN_SEVERITY_OPTIONS,
} from '../data/errorDictionary';

// ============================================================================
// SSOT Constants (Article 2 - SSOT Sanctity: Imported from centralized data layer)
// ============================================================================

const SECTORS_LIST = SOVEREIGN_SECTORS_CATALOG;
const SEVERITY_OPTIONS = SOVEREIGN_SEVERITY_OPTIONS;

// Helper to preserve context integrity from URL (Article 3 - Context Integrity)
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

// ============================================================================
// Sub-components (Article 1 - Single Responsibility & Dumb Presentational)
// ============================================================================

interface SeverityBadgeProps {
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  lang: Language;
}

const SeverityBadge: React.FC<SeverityBadgeProps> = React.memo(({ severity, lang }) => {
  switch (severity) {
    case 'CRITICAL':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
          <AlertOctagon className="w-3.5 h-3.5 text-rose-400" />
          {lang === 'ar' ? 'حرِج سيادياً' : 'Critical'}
        </span>
      );
    case 'WARNING':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          {lang === 'ar' ? 'تحذير حوكمي' : 'Warning'}
        </span>
      );
    case 'INFO':
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <Info className="w-3.5 h-3.5 text-emerald-400" />
          {lang === 'ar' ? 'إرشادي' : 'Info'}
        </span>
      );
  }
});
SeverityBadge.displayName = 'SeverityBadge';

// ============================================================================
// Main Component
// ============================================================================

interface ErrorDictionaryExplorerProps {
  lang: Language;
  errorCodes?: SovereignErrorCode[];
  onOpenAssistant?: (code: string) => void;
}

export const ErrorDictionaryExplorer: React.FC<ErrorDictionaryExplorerProps> = React.memo(({
  lang,
  errorCodes = initialSovereignErrorDictionary,
  onOpenAssistant,
}) => {
  const initial = useMemo(() => getInitialFilterState(), []);
  const [searchTerm, setSearchTerm] = useState(initial.query);
  const [selectedSector, setSelectedSector] = useState<SovereignSectorKey>(initial.sector);
  const [selectedSeverity, setSelectedSeverity] = useState<string>(initial.severity);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync state to URL for context preservation without reload (Article 3)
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

      window.history.replaceState({}, '', url.toString());
    } catch {
      // Ignore if in restricted environment
    }
  }, [selectedSector, selectedSeverity, searchTerm]);

  // Clean timer on unmount to eliminate memory leaks (Article 1 - Dead End Amputation)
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

  // Filter dictionary items locally using useMemo (Protocol 88: Zero server read consumption)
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
        const matchPrev = item.preventiveActionAr ? item.preventiveActionAr.toLowerCase().includes(trimmedQuery) : false;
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

  // Sector counts calculation memoized
  const sectorCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: errorCodes.length };
    errorCodes.forEach((item) => {
      counts[item.sectorKey] = (counts[item.sectorKey] || 0) + 1;
    });
    return counts;
  }, [errorCodes]);

  return (
    <div className="space-y-6 w-full">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-slate-800">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-medium border border-emerald-500/30">
              <ShieldAlert className="w-4 h-4 text-emerald-400" />
              <span>{lang === 'ar' ? 'المرجع السيادي الموحد - SSOT' : 'Sovereign Reference SSOT'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {lang === 'ar' ? 'كشاف القاموس السيادي للأخطاء' : 'SSOT Error Dictionary Explorer'}
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              {lang === 'ar'
                ? 'وحدة كشاف برمجية مرنة وموفرة للموارد بالكامل تعتمد على useMemo لفلترة وبحث رموز الأخطاء السيادية محلياً على هاتف الكابتن دون استهلاك نبضات قراءة إضافية من السيرفر، مع فحص دقيق للإجراء الوقائي الآلي على مستوى الحافة لتأمين عدالة السوق وحصانة الأرصدة.'
                : 'A resource-efficient local error dictionary explorer using client-side memoization for instant zero-server-cost security code lookup and dynamic edge preventive action reveals.'}
            </p>
          </div>

          <div className="bg-slate-800/80 backdrop-blur-md rounded-xl p-4 border border-slate-700/60 flex items-center gap-4 w-full md:w-auto justify-between">
            <div className="text-center px-2">
              <div className="text-2xl font-black text-emerald-400">{errorCodes.length}</div>
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'رموز الأخطاء الموثقة' : 'Archived Codes'}</div>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div className="text-center px-2">
              <div className="text-2xl font-black text-amber-400">{SECTORS_LIST.length - 1}</div>
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'قطاعات سيادية' : 'Sovereign Sectors'}</div>
            </div>
            <div className="h-8 w-px bg-slate-700" />
            <div className="text-center px-2">
              <div className="text-2xl font-black text-sky-400">100%</div>
              <div className="text-xs text-slate-400">{lang === 'ar' ? 'حفظ الموارد' : 'Resource Saved'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Bar: Search & Severity Filters */}
      <div className="bg-slate-900/90 rounded-xl p-4 border border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Bar */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث برمز الخطأ (مثل ERR-SOV-001 أو ERR-FIN-101)...' : 'Search by code, title, or reference...'}
              className="w-full pr-10 pl-4 py-2.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white bg-slate-800 rounded-full px-1.5 py-0.5"
              >
                ✕
              </button>
            )}
          </div>

          {/* Severity Radio/Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
            <span className="text-xs font-medium text-slate-400 whitespace-nowrap flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              {lang === 'ar' ? 'درجة الخطورة:' : 'Severity:'}
            </span>

            {SEVERITY_OPTIONS.map((sev) => (
              <button
                key={sev.key}
                type="button"
                onClick={() => setSelectedSeverity(sev.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                  selectedSeverity === sev.key
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-sm font-bold'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 border border-slate-700/60'
                }`}
              >
                {lang === 'ar' ? sev.labelAr : sev.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Sovereign Sectors Tabulation (The 5 Sovereign Pillars & SSOT Sectors) */}
        <div className="border-t border-slate-800 pt-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>{lang === 'ar' ? 'التبويبات السيادية الخمسة (Sovereign Pillars):' : 'The 5 Sovereign Pillars:'}</span>
            </span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {SECTORS_LIST.filter(sec => ['ALL', 'SOVEREIGN', 'FINANCE', 'GEOSPATIAL', 'ADVERTISER', 'KERNEL'].includes(sec.key)).map((sec) => {
              const isActive = selectedSector === sec.key;
              const count = sectorCounts[sec.key] || 0;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSelectedSector(sec.key)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-900/30 font-bold ring-1 ring-emerald-400/50'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <Layers className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{lang === 'ar' ? sec.labelAr : sec.labelEn}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                      isActive ? 'bg-emerald-800 text-white' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Secondary Sectors Row */}
          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-none border-t border-slate-800/60">
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              {lang === 'ar' ? 'باقي القطاعات:' : 'Auxiliary Sectors:'}
            </span>
            {SECTORS_LIST.filter(sec => !['ALL', 'SOVEREIGN', 'FINANCE', 'GEOSPATIAL', 'ADVERTISER', 'KERNEL'].includes(sec.key)).map((sec) => {
              const isActive = selectedSector === sec.key;
              const count = sectorCounts[sec.key] || 0;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSelectedSector(sec.key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-slate-800 text-emerald-300 border border-emerald-500/60 font-bold'
                      : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                  }`}
                >
                  <span>{lang === 'ar' ? sec.labelAr : sec.labelEn}</span>
                  <span className="text-[9px] text-slate-400">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Results Count & Explorer List */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 px-1 gap-2">
          <span>
            {lang === 'ar'
              ? `عرض ${filteredErrorCodes.length} من أصل ${errorCodes.length} رمز أخطاء موثق سيادياً`
              : `Showing ${filteredErrorCodes.length} of ${errorCodes.length} sovereign error codes`}
          </span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            {lang === 'ar' ? 'تصفح محلي موفر للموارد بالكامل (useMemo Shield)' : 'Memoized Local Zero-Cost Lookup'}
          </span>
        </div>

        {filteredErrorCodes.length === 0 ? (
          <div className="bg-slate-900/90 rounded-xl p-12 text-center border border-slate-800 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <p className="text-slate-300 font-medium text-sm">
              {lang === 'ar' ? 'لم يتم العثور على أخطاء تطابق معايير البحث والفلترة' : 'No sovereign error codes found.'}
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-emerald-400 font-semibold hover:underline cursor-pointer"
            >
              {lang === 'ar' ? 'إعادة ضبط الفلاتر' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredErrorCodes.map((item) => {
              const isExpanded = expandedCode === item.code;
              return (
                <div
                  key={item.code}
                  onClick={() => handleToggleExpand(item.code)}
                  className={`bg-slate-900/90 rounded-2xl border transition-all duration-200 overflow-hidden cursor-pointer ${
                    isExpanded
                      ? 'border-emerald-500/70 shadow-lg shadow-emerald-950/50 ring-1 ring-emerald-500/30'
                      : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="p-5 space-y-3.5">
                    {/* Header line: Code, Copy, Severity, SSOT Ref */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black px-2.5 py-1 bg-slate-950 text-emerald-300 rounded-lg border border-slate-800 flex items-center gap-1.5 shadow-inner">
                          {item.code}
                          <button
                            type="button"
                            onClick={(e) => handleCopyCode(item.code, e)}
                            className="text-slate-500 hover:text-emerald-400 transition"
                            title={lang === 'ar' ? 'نسخ رمز الخطأ' : 'Copy code'}
                          >
                            {copiedCode === item.code ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </span>
                        <SeverityBadge severity={item.severity} lang={lang} />
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1 bg-slate-950/70 px-2 py-0.5 rounded border border-slate-800">
                        <BookOpen className="w-3 h-3 text-slate-500" />
                        {item.ssotReference}
                      </span>
                    </div>

                    {/* Titles & Sector */}
                    <div>
                      <h3 className="font-bold text-white text-base leading-snug">{item.titleAr}</h3>
                      <div className="flex items-center justify-between text-xs text-slate-400 mt-1.5 flex-wrap gap-1">
                        <span className="font-sans italic text-slate-400">{item.titleEn}</span>
                        <span className="font-medium text-emerald-300 bg-emerald-950/60 border border-emerald-800/60 px-2 py-0.5 rounded text-[11px]">
                          {item.sectorNameAr}
                        </span>
                      </div>
                    </div>

                    {/* Detailed Defect Description */}
                    <div className="border-t border-slate-800/80 pt-3">
                      <div className="text-[11px] font-semibold text-slate-400 mb-1 flex items-center gap-1">
                        <Info className="w-3 h-3 text-slate-400" />
                        <span>{lang === 'ar' ? 'وصف الخلل:' : 'Defect Description:'}</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed">{item.descriptionAr}</p>
                    </div>

                    {/* Kinetic Edge Preventive Action */}
                    {item.preventiveActionAr && (
                      <div className="rounded-xl p-3.5 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-teal-950/40 border border-emerald-500/30 space-y-1.5 shadow-sm relative overflow-hidden">
                        <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                          </span>
                          <Zap className="w-3.5 h-3.5 text-amber-400" />
                          <span>{lang === 'ar' ? 'الإجراء الوقائي الآلي المتخذ فوراً على مستوى الحافة:' : 'Edge Preventive Action (Instant):'}</span>
                        </div>
                        <p className="text-emerald-100 text-xs leading-relaxed pr-4 font-medium">
                          {item.preventiveActionAr}
                        </p>
                        <div className="text-[10px] text-emerald-400/80 font-bold flex items-center gap-1 pt-1 border-t border-emerald-500/20">
                          <ShieldCheck className="w-3 h-3" />
                          <span>{lang === 'ar' ? 'حماية فورية لتأمين عدالة السوق وحصانة الأرصدة' : 'Immediate protection for market fairness & fund immunity'}</span>
                        </div>
                      </div>
                    )}

                    {/* Resolution Section */}
                    <div className="bg-slate-950/70 rounded-xl p-3 border border-slate-800 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{lang === 'ar' ? 'التصحيح المعتمد في المنظومة:' : 'Resolution Protocol:'}</span>
                      </div>
                      <p className="text-slate-400 text-xs leading-relaxed">{item.resolutionAr}</p>
                    </div>

                    {/* Expand Details Trigger */}
                    <div className="pt-2 flex items-center justify-between text-[11px] font-medium text-slate-400 border-t border-slate-800/80">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1">
                        <Shield className="w-3 h-3 text-emerald-400" />
                        {isExpanded
                          ? lang === 'ar'
                            ? 'إغلاق الكشف والختم'
                            : 'Close Details'
                          : lang === 'ar'
                          ? 'انقر لعرض الكشف الدقيق والختم السيادي'
                          : 'Click to Inspect Full Sovereign Seal'}
                      </span>
                      <span className="text-slate-500 font-mono text-[10px]">{item.code}</span>
                    </div>

                    {/* Expanded Content with Sovereign Stamp and AI Consultation */}
                    {isExpanded && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="pt-2 border-t border-slate-800 space-y-2.5 text-xs text-slate-300 bg-slate-950/90 p-3.5 rounded-xl border border-emerald-500/20 animate-fadeIn"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-400">
                            {lang === 'ar' ? 'المرجع المعماري (NA-ADR):' : 'Architecture Decision Record:'}
                          </span>
                          <span className="font-mono text-emerald-300 font-bold bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                            {item.ssotReference}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-400">
                            {lang === 'ar' ? 'حالة التوثيق والمعالجة الحركية:' : 'Local Processing Status:'}
                          </span>
                          <span className="text-emerald-400 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {lang === 'ar' ? 'محفوظة وموثقة بـ useMemo (Zero Read Consumption)' : 'Zero-Cost SSOT Cache'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-400">
                            {lang === 'ar' ? 'مستوى الحصانة التشغيلية:' : 'Operational Immunity:'}
                          </span>
                          <span className="text-amber-300 font-semibold flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                            {lang === 'ar' ? 'تأمين عدالة السوق وحصانة الأرصدة' : 'Fairness & Immunity Secured'}
                          </span>
                        </div>
                        {onOpenAssistant && (
                          <div className="pt-2 mt-2 border-t border-slate-800 flex justify-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenAssistant(item.code);
                              }}
                              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl py-2 px-4 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-950/50 cursor-pointer"
                            >
                              <Sparkles className="w-4 h-4 text-amber-300" />
                              <span>{lang === 'ar' ? `استشارة المساعد الذكي حول كود ${item.code}` : `Consult Smart AI for ${item.code}`}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
ErrorDictionaryExplorer.displayName = 'ErrorDictionaryExplorer';

export default ErrorDictionaryExplorer;
