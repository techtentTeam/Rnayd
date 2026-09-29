import React from 'react';
import { Search, MapPin, HeartHandshake, Flame, Radio, Video, History } from 'lucide-react';
import {
  CategoryType,
  PlatformType,
  GeopoliticalRegionCode,
  VolunteerWorkDomain,
  IndividualContentDomain,
  CrisisNatureType,
} from '../../../types';

export type FilterSubTab =
  | 'SEARCH_SORT'
  | 'REGION'
  | 'DOMAINS'
  | 'CRISIS'
  | 'CATEGORIES'
  | 'PLATFORMS'
  | 'STATUS';

interface FilterNavTabsProps {
  isAr: boolean;
  activeSubTab: FilterSubTab;
  setActiveSubTab: (tab: FilterSubTab) => void;
  selectedCategory?: CategoryType | 'ALL';
  selectedPlatform?: PlatformType | 'ALL';
  selectedRegion: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  isIpc5Only?: boolean;
  dormantCount: number;
}

export const FilterNavTabs: React.FC<FilterNavTabsProps> = React.memo(({
  isAr,
  activeSubTab,
  setActiveSubTab,
  selectedCategory,
  selectedPlatform,
  selectedRegion,
  selectedGeopoliticalRegion,
  selectedVolunteerDomain,
  selectedContentDomain,
  selectedCrisisNature,
  isIpc5Only,
  dormantCount,
}) => {
  const subTabs: FilterSubTab[] = React.useMemo(
    () => ['SEARCH_SORT', 'REGION', 'DOMAINS', 'CRISIS', 'CATEGORIES', 'PLATFORMS', 'STATUS'],
    []
  );

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent, currentTab: FilterSubTab) => {
      const idx = subTabs.indexOf(currentTab);
      if (idx === -1) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const nextIdx = (idx + (isAr ? -1 : 1) + subTabs.length) % subTabs.length;
        setActiveSubTab(subTabs[nextIdx]);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prevIdx = (idx + (isAr ? 1 : -1) + subTabs.length) % subTabs.length;
        setActiveSubTab(subTabs[prevIdx]);
      }
    },
    [subTabs, setActiveSubTab, isAr]
  );

  return (
    <div
      role="tablist"
      aria-label={isAr ? 'تبويبات فلاتر استكشاف القنوات' : 'Channel exploration filter tabs'}
      className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-b border-slate-800/80 scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'SEARCH_SORT'}
        tabIndex={activeSubTab === 'SEARCH_SORT' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'SEARCH_SORT')}
        onClick={() => setActiveSubTab('SEARCH_SORT')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'SEARCH_SORT'
            ? 'bg-amber-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <Search className="w-3.5 h-3.5" />
        <span>{isAr ? '1. البحث والترتيب' : '1. Search & Sort'}</span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'REGION'}
        tabIndex={activeSubTab === 'REGION' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'REGION')}
        onClick={() => setActiveSubTab('REGION')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'REGION'
            ? 'bg-emerald-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <MapPin className="w-3.5 h-3.5" />
        <span>{isAr ? '2. الأقاليم والدول' : '2. Regions'}</span>
        {(selectedRegion !== 'ALL' || (selectedGeopoliticalRegion && selectedGeopoliticalRegion !== 'ALL')) && (
          <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'DOMAINS'}
        tabIndex={activeSubTab === 'DOMAINS' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'DOMAINS')}
        onClick={() => setActiveSubTab('DOMAINS')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'DOMAINS'
            ? 'bg-teal-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <HeartHandshake className="w-3.5 h-3.5" />
        <span>{isAr ? '3. مجالات التخصص' : '3. Domains'}</span>
        {((selectedVolunteerDomain && selectedVolunteerDomain !== 'ALL') ||
          (selectedContentDomain && selectedContentDomain !== 'ALL')) && (
          <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'CRISIS'}
        tabIndex={activeSubTab === 'CRISIS' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'CRISIS')}
        onClick={() => setActiveSubTab('CRISIS')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'CRISIS'
            ? 'bg-red-500 text-white shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <Flame className="w-3.5 h-3.5" />
        <span>{isAr ? '4. الأزمات والمجاعة (IPC-5)' : '4. Crises & IPC-5'}</span>
        {(isIpc5Only || (selectedCrisisNature && selectedCrisisNature !== 'ALL')) && (
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'CATEGORIES'}
        tabIndex={activeSubTab === 'CATEGORIES' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'CATEGORIES')}
        onClick={() => setActiveSubTab('CATEGORIES')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'CATEGORIES'
            ? 'bg-cyan-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <Radio className="w-3.5 h-3.5" />
        <span>{isAr ? '5. التصنيف العام' : '5. Categories'}</span>
        {selectedCategory && selectedCategory !== 'ALL' && (
          <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'PLATFORMS'}
        tabIndex={activeSubTab === 'PLATFORMS' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'PLATFORMS')}
        onClick={() => setActiveSubTab('PLATFORMS')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'PLATFORMS'
            ? 'bg-blue-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <Video className="w-3.5 h-3.5" />
        <span>{isAr ? '6. المنصات' : '6. Platforms'}</span>
        {selectedPlatform && selectedPlatform !== 'ALL' && (
          <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
        )}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSubTab === 'STATUS'}
        tabIndex={activeSubTab === 'STATUS' ? 0 : -1}
        onKeyDown={(e) => handleKeyDown(e, 'STATUS')}
        onClick={() => setActiveSubTab('STATUS')}
        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
          activeSubTab === 'STATUS'
            ? 'bg-purple-500 text-slate-950 shadow-md'
            : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
        }`}
      >
        <History className="w-3.5 h-3.5" />
        <span>{isAr ? '7. القنوات الخاملة' : '7. Dormant'}</span>
        {dormantCount > 0 && (
          <span className="px-1.5 py-0.2 bg-amber-950 text-amber-300 rounded-full text-[10px] border border-amber-500/30 font-mono">
            {dormantCount}
          </span>
        )}
      </button>
    </div>
  );
});

FilterNavTabs.displayName = 'FilterNavTabs';
