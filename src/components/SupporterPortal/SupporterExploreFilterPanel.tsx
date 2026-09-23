import React from 'react';
import {
  ChevronDown,
  History,
  MapPin,
  Radio,
  RotateCcw,
  Search,
  Sliders,
} from 'lucide-react';
import { CategoryType, PlatformType } from '../../types';
import { Language } from '../../types/core.types';
import { translations } from '../../lib/i18n';
import { PLATFORMS_REGISTRY } from '../../lib/geoData';

export interface SupporterExploreFilterPanelProps {
  isAr: boolean;
  lang: Language;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedCategory?: CategoryType | 'ALL';
  setSelectedCategory?: (c: CategoryType | 'ALL') => void;
  selectedPlatform?: PlatformType | 'ALL';
  setSelectedPlatform?: (p: PlatformType | 'ALL') => void;
  selectedRegion: string;
  setSelectedRegion: (r: string) => void;
  sortBy: string;
  setSortBy: (s: any) => void;
  showDormantChannels: boolean;
  setShowDormantChannels: React.Dispatch<React.SetStateAction<boolean>>;
  dormantCount: number;
  totalChannelsCount: number;
  onResetFilters: () => void;
}

const CATEGORIES_LIST: { id: CategoryType | 'ALL'; labelAr: string; labelEn: string }[] = [
  { id: 'ALL', labelAr: 'كافة التصنيفات', labelEn: 'All Categories' },
  { id: 'FIELD_REPORTING', labelAr: 'توثيق وتغطية ميدانية', labelEn: 'Field Reporting' },
  { id: 'RELIEF_AND_MEDICAL', labelAr: 'إغاثة وطوارئ طبية', labelEn: 'Relief & Medical' },
  { id: 'SHELTER_AND_FOOD', labelAr: 'إيواء ومطابخ طعام', labelEn: 'Shelter & Food' },
  { id: 'CIVIL_DEFENSE_RESCUE', labelAr: 'دفاع مدني وإنقاذ', labelEn: 'Civil Defense' },
  { id: 'YOUTH_AND_RESILIENCE', labelAr: 'شباب وصمود مجتمعي', labelEn: 'Youth & Resilience' },
  { id: 'HUMANITARIAN_AID', labelAr: 'مساعدات إنسانية عامة', labelEn: 'Humanitarian Aid' },
];

const PLATFORMS_LIST: { id: PlatformType | 'ALL'; labelAr: string; labelEn: string }[] = [
  { id: 'ALL', labelAr: 'كافة المنصات', labelEn: 'All Platforms' },
  ...PLATFORMS_REGISTRY.map((p) => ({
    id: p.type,
    labelAr: p.nameAr,
    labelEn: p.nameEn,
  })),
];

const REGIONS_LIST = ['غزة', 'شمال القطاع', 'خان يونس', 'دير البلح', 'رفح', 'القدس', 'الضفة الغربية'];

export const SupporterExploreFilterPanel: React.FC<SupporterExploreFilterPanelProps> = React.memo(({
  isAr,
  lang,
  searchQuery,
  setSearchQuery,
  selectedCategory = 'ALL',
  setSelectedCategory,
  selectedPlatform = 'ALL',
  setSelectedPlatform,
  selectedRegion,
  setSelectedRegion,
  sortBy,
  setSortBy,
  showDormantChannels,
  setShowDormantChannels,
  dormantCount,
  totalChannelsCount,
  onResetFilters,
}) => {
  const t = translations[lang];
  const [isFilterAccordionOpen, setIsFilterAccordionOpen] = React.useState(true);
  const [activeSubTab, setActiveSubTab] = React.useState<'SEARCH_SORT' | 'REGION' | 'CATEGORIES' | 'PLATFORMS' | 'STATUS'>('SEARCH_SORT');

  const isAnyFilterActive = React.useMemo(() => {
    return Boolean(
      searchQuery.trim() ||
      selectedCategory !== 'ALL' ||
      selectedPlatform !== 'ALL' ||
      selectedRegion !== 'ALL' ||
      showDormantChannels ||
      sortBy !== 'FAIR'
    );
  }, [searchQuery, selectedCategory, selectedPlatform, selectedRegion, showDormantChannels, sortBy]);

  const handleToggleAccordion = React.useCallback(() => {
    setIsFilterAccordionOpen((prev) => !prev);
  }, []);

  return (
    <div className="bg-slate-900 border border-slate-800 hover:border-amber-500/30 rounded-2xl shadow-xl transition-all duration-300 overflow-hidden">
      {/* Accordion Header Bar */}
      <div
        id="supporter-filter-accordion-header"
        role="button"
        tabIndex={0}
        aria-expanded={isFilterAccordionOpen}
        aria-controls="supporter-filter-accordion-panel"
        onClick={handleToggleAccordion}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleToggleAccordion();
          }
        }}
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-slate-900/90 hover:bg-slate-850/80 cursor-pointer select-none transition min-h-[52px]"
      >
        <div className="flex items-center gap-3 flex-wrap">
          <div className="p-2 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shrink-0">
            <Sliders className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-black text-emerald-400 flex items-center gap-2">
              <span>{isAr ? 'لوحة الفلترة والفرز التفاعلية' : 'Interactive Filter & Search Cockpit'}</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-mono px-2 py-0.5 rounded-full font-bold">
                {totalChannelsCount} {isAr ? 'قناة' : 'Channels'}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">
              {isAr
                ? 'تصفية القنوات حسب البحث، الأقاليم، التصنيفات الإنسانية، المنصات، والترتيب المرجعي'
                : 'Filter channels by live search, regions, categories, platforms, and sovereign rank'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
          {isAnyFilterActive && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 text-rose-300 text-[11px] font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
              title={isAr ? 'تصفير كافة الفلاتر' : 'Reset all filters'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              <span>{isAr ? 'تصفير الفلاتر' : 'Reset'}</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={isFilterAccordionOpen}
            aria-controls="supporter-filter-accordion-panel"
            onClick={handleToggleAccordion}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 hover:text-amber-300 hover:border-amber-500/40 transition flex items-center justify-center min-h-[38px] min-w-[38px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
            title={isFilterAccordionOpen ? (isAr ? 'طَي الفلاتر' : 'Collapse Filters') : (isAr ? 'توسيع الفلاتر' : 'Expand Filters')}
          >
            <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${isFilterAccordionOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Accordion Body */}
      <div
        id="supporter-filter-accordion-panel"
        role="region"
        aria-labelledby="supporter-filter-accordion-header"
        className={`grid transition-all duration-300 ease-in-out border-slate-800/80 bg-slate-950/60 ${
          isFilterAccordionOpen
            ? 'grid-rows-[1fr] opacity-100 p-3.5 sm:p-4 pt-3 border-t'
            : 'grid-rows-[0fr] opacity-0 p-0 overflow-hidden border-t-0'
        }`}
      >
        <div className="overflow-hidden space-y-3.5">
          {/* Filter Sub-Tabs Header */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs border-b border-slate-800/80 scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
            <button
              type="button"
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
              onClick={() => setActiveSubTab('REGION')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
                activeSubTab === 'REGION'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{isAr ? '2. الأقاليم' : '2. Regions'}</span>
              {selectedRegion !== 'ALL' && (
                <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('CATEGORIES')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
                activeSubTab === 'CATEGORIES'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isAr ? '3. التصنيف الإنساني' : '3. Categories'}</span>
              {selectedCategory !== 'ALL' && (
                <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('PLATFORMS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
                activeSubTab === 'PLATFORMS'
                  ? 'bg-blue-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{isAr ? '4. المنصات' : '4. Platforms'}</span>
              {selectedPlatform !== 'ALL' && (
                <span className="w-2 h-2 rounded-full bg-slate-950 animate-pulse"></span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveSubTab('STATUS')}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer min-h-[36px] flex items-center gap-1.5 active:scale-95 ${
                activeSubTab === 'STATUS'
                  ? 'bg-purple-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>{isAr ? '5. القنوات الخاملة' : '5. Dormant'}</span>
              {dormantCount > 0 && (
                <span className="px-1.5 py-0.2 bg-amber-950 text-amber-300 rounded-full text-[10px] border border-amber-500/30 font-mono">
                  {dormantCount}
                </span>
              )}
            </button>
          </div>

          {/* Sub-Tab 1: Search & Sort */}
          {activeSubTab === 'SEARCH_SORT' && (
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between pt-1 animate-fade-in">
              <div className="relative w-full md:w-96">
                <Search className="absolute right-3.5 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-slate-950 border border-emerald-500/20 hover:border-emerald-500/40 focus:border-amber-500 rounded-xl pr-10 pl-4 py-2 text-base md:text-xs text-white placeholder-slate-500 focus:outline-none transition min-h-[42px] touch-manipulation shadow-inner"
                />
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                <label className="text-xs text-slate-400 font-bold hidden sm:inline">{isAr ? 'نظام الترتيب:' : 'Sorting Mode:'}</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-950 text-base md:text-xs text-emerald-300 rounded-xl border border-emerald-500/20 hover:border-emerald-500/40 px-3 py-2 focus:outline-none font-medium min-h-[42px] touch-manipulation cursor-pointer shadow-inner"
                >
                  <option value="FAIR">{t.fairEngineSorting}</option>
                  <option value="VISITS_ASC">{t.visitCountSorting}</option>
                  <option value="VERIFICATION">{t.verificationSorting}</option>
                </select>
              </div>
            </div>
          )}

          {/* Sub-Tab 2: Region */}
          {activeSubTab === 'REGION' && (
            <div className="space-y-2 pt-1 animate-fade-in">
              <div className="text-[11px] text-slate-400 font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                <span>{t.filterByRegion}</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth snap-x snap-mandatory [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                <button
                  type="button"
                  onClick={() => setSelectedRegion('ALL')}
                  className={`snap-start px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 ${
                    selectedRegion === 'ALL'
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                      : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {t.allRegions}
                </button>
                {REGIONS_LIST.map((reg) => (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setSelectedRegion(reg)}
                    className={`snap-start px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 ${
                      selectedRegion === reg
                        ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                        : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                    }`}
                  >
                    {reg}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sub-Tab 3: Real Category Capsules */}
          {activeSubTab === 'CATEGORIES' && (
            <div className="space-y-2 pt-1 animate-fade-in">
              <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isAr ? 'فرز القنوات حسب التخصص الإنساني' : 'Filter by Humanitarian Specialization'}</span>
                </span>
                {selectedCategory !== 'ALL' && setSelectedCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('ALL')}
                    className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
                  >
                    {isAr ? 'عرض الكل' : 'Show All'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {CATEGORIES_LIST.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory && setSelectedCategory(cat.id)}
                      className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950 shadow-md'
                          : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {isAr ? cat.labelAr : cat.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-Tab 4: Real Platform Filter Capsules */}
          {activeSubTab === 'PLATFORMS' && (
            <div className="space-y-2 pt-1 animate-fade-in">
              <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-blue-400" />
                  <span>{isAr ? 'فرز القنوات حسب المنصة الأصلية' : 'Filter by Host Platform'}</span>
                </span>
                {selectedPlatform !== 'ALL' && setSelectedPlatform && (
                  <button
                    type="button"
                    onClick={() => setSelectedPlatform('ALL')}
                    className="text-[10px] text-blue-400 hover:underline cursor-pointer"
                  >
                    {isAr ? 'عرض الكل' : 'Show All'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
                {PLATFORMS_LIST.map((plat) => {
                  const isSelected = selectedPlatform === plat.id;
                  return (
                    <button
                      key={plat.id}
                      type="button"
                      onClick={() => setSelectedPlatform && setSelectedPlatform(plat.id)}
                      className={`px-3.5 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
                        isSelected
                          ? 'bg-blue-500 text-slate-950 shadow-md'
                          : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                      }`}
                    >
                      {isAr ? plat.labelAr : plat.labelEn}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Sub-Tab 5: Dormant Channels */}
          {activeSubTab === 'STATUS' && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1 animate-fade-in bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-amber-400" />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">
                    {isAr ? 'عرض القنوات الميدانية الخاملة (45+ يوماً بدون تحديث)' : 'Display Dormant Channels (45+ days silent)'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {isAr ? 'القنوات الخاملة تتطلب كفالة وتوجيهاً عاجلاً لاستعادة زخم التغطية.' : 'Dormant channels require urgent sponsorship.'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowDormantChannels((prev) => !prev)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border flex items-center gap-2 min-h-[40px] touch-manipulation active:scale-95 shrink-0 ${
                  showDormantChannels
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-amber-300'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>{showDormantChannels ? (isAr ? 'إخفاء الخاملة' : 'Hide Dormant') : (isAr ? 'تفعيل الخاملة' : 'Show Dormant')}</span>
                <span className="px-2 py-0.5 bg-slate-950/80 text-amber-300 rounded-full text-[10px] border border-amber-500/30 font-mono">
                  {dormantCount}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

SupporterExploreFilterPanel.displayName = 'SupporterExploreFilterPanel';
