import React, { useState, useMemo } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  Crown,
  ExternalLink,
  History,
  MapPin,
  MessageSquare,
  Radio,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { Publisher, Language, CategoryType, PlatformType, isGodfatherSponsorship } from '../../types';
import { translations } from '../../lib/i18n';
import { TrustBadge } from '../TrustBadge';
import { SupporterProfileData } from './supporterMockData';

interface SupporterExploreTabProps {
  isAr: boolean;
  lang: Language;
  filterState: {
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
    processedPublishers: Publisher[];
    resetFilters?: () => void;
  };
  supporterProfile: SupporterProfileData;
  onToggleSponsorship: (publisherId: string) => void;
  onSelectOutboundPublisher: (publisher: Publisher) => void;
  onReportPublisher: (publisher: Publisher) => void;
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
  { id: 'YouTube', labelAr: 'يوتيوب', labelEn: 'YouTube' },
  { id: 'Telegram', labelAr: 'تيليجرام', labelEn: 'Telegram' },
  { id: 'TikTok', labelAr: 'تيك توك', labelEn: 'TikTok' },
  { id: 'X', labelAr: 'منصة إكس', labelEn: 'X (Twitter)' },
  { id: 'Facebook', labelAr: 'فيسبوك', labelEn: 'Facebook' },
  { id: 'Instagram', labelAr: 'إنستغرام', labelEn: 'Instagram' },
];

export const SupporterExploreTab: React.FC<SupporterExploreTabProps> = ({
  isAr,
  lang,
  filterState,
  supporterProfile,
  onToggleSponsorship,
  onSelectOutboundPublisher,
  onReportPublisher,
}) => {
  const t = translations[lang];
  const {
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
    processedPublishers,
    resetFilters,
  } = filterState;

  const [isFilterAccordionOpen, setIsFilterAccordionOpen] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'SEARCH_SORT' | 'REGION' | 'CATEGORIES' | 'PLATFORMS' | 'STATUS'>('SEARCH_SORT');

  const isAnyFilterActive = useMemo(() => {
    return Boolean(
      searchQuery.trim() ||
      selectedCategory !== 'ALL' ||
      selectedPlatform !== 'ALL' ||
      selectedRegion !== 'ALL' ||
      showDormantChannels ||
      sortBy !== 'FAIR'
    );
  }, [searchQuery, selectedCategory, selectedPlatform, selectedRegion, showDormantChannels, sortBy]);

  const handleReset = () => {
    if (resetFilters) {
      resetFilters();
    } else {
      setSearchQuery('');
      if (setSelectedCategory) setSelectedCategory('ALL');
      if (setSelectedPlatform) setSelectedPlatform('ALL');
      setSelectedRegion('ALL');
      setSortBy('FAIR');
      setShowDormantChannels(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5" id="supporter-explore-tab-container">
      {/* Enhanced Accordion Filter & Search Panel */}
      <div className="bg-slate-900 border border-slate-800 hover:border-amber-500/30 rounded-2xl shadow-xl transition-all duration-300 overflow-hidden">
        {/* Accordion Header Bar */}
        <div
          id="supporter-filter-accordion-header"
          role="button"
          tabIndex={0}
          aria-expanded={isFilterAccordionOpen}
          aria-controls="supporter-filter-accordion-panel"
          onClick={() => setIsFilterAccordionOpen((prev) => !prev)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFilterAccordionOpen((prev) => !prev);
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
                  {processedPublishers.length} {isAr ? 'قناة' : 'Channels'}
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
                onClick={handleReset}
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
              onClick={() => setIsFilterAccordionOpen((prev) => !prev)}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-amber-400 hover:text-amber-300 hover:border-amber-500/40 transition flex items-center justify-center min-h-[38px] min-w-[38px] cursor-pointer touch-manipulation active:scale-95 shrink-0"
              title={isFilterAccordionOpen ? (isAr ? 'طَي الفلاتر' : 'Collapse Filters') : (isAr ? 'توسيع الفلاتر' : 'Expand Filters')}
            >
              <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${isFilterAccordionOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Accordion Body with Smooth CSS Grid Height & Opacity Transition */}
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
            {/* Filter Sub-Tabs Header (activeSubTab) */}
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
                  {['غزة', 'شمال القطاع', 'خان يونس', 'دير البلح', 'رفح', 'القدس', 'الضفة الغربية'].map((reg) => (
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

      {/* Publisher Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 sm:gap-5 animate-fade-in transition-all duration-300">
        {processedPublishers.map((publisher) => {
          const isAdopted = supporterProfile.sponsoredPublisherIds.includes(publisher.id);
          const isGodfather = isGodfatherSponsorship(publisher);

          return (
            <div
              key={publisher.id}
              className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/80 hover:border-emerald-500/50 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 shadow-xl hover:shadow-2xl transition-all duration-300 group relative overflow-hidden"
            >
              {/* Subtle Emerald & Gold Gradient Background Accent */}
              <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-emerald-500/10 via-amber-500/5 to-transparent rounded-full blur-2xl pointer-events-none group-hover:from-emerald-500/20 group-hover:via-amber-500/15 transition-all duration-500"></div>

              <div className="space-y-3 relative z-10">
                {/* Top Status Badges */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/60 text-[11px] font-bold">
                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 backdrop-blur-sm">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{isAr ? 'موثق بمحرك العدالة' : 'Verified Channel'}</span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 backdrop-blur-sm">
                    <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{publisher.fairScore ? `${publisher.fairScore} ${isAr ? 'نقطة عدالة' : 'Fair Score'}` : (isAr ? 'وسام الدعم' : 'Award Tier')}</span>
                  </div>
                </div>

                <div className="flex items-start justify-between gap-3 pt-1">
                  <div className="flex items-center gap-3">
                    <img
                      src={publisher.avatar}
                      alt={publisher.name}
                      className="w-11 h-11 rounded-xl object-cover border border-emerald-500/30 shadow-md group-hover:scale-105 transition shrink-0"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                        <span>{publisher.name}</span>
                        <TrustBadge
                          score={publisher.fairScore || 50}
                          lang={lang}
                          size="sm"
                          hasPendingReports={publisher.reportsCount > 0}
                          openReportsCount={publisher.reportsCount}
                        />
                      </h3>
                      <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>{publisher.location}</span>
                        <span className="text-slate-600">•</span>
                        <span className="text-slate-400 font-mono text-[10px]">{publisher.platform}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onReportPublisher(publisher)}
                    className="text-slate-500 hover:text-rose-400 p-2 rounded-lg bg-slate-950 border border-slate-800 transition min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                    title={isAr ? 'تقديم بلاغ عن القناة' : 'Report channel'}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isAdopted && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{isAr ? 'قناة متبناة ومكفولة حالياً' : 'Currently Sponsored Channel'}</span>
                  </div>
                )}

                {/* Unified SSOT Sponsorship Tier Badge */}
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span className="text-slate-400">{isAr ? 'نوعية الكفالة والتبني:' : 'Sponsorship Type:'}</span>
                  {isGodfather ? (
                    <span className="bg-amber-500/15 text-amber-300 px-2.5 py-0.5 rounded-lg border border-amber-500/30 font-bold flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>{isAr ? 'عرّاب (كفالة شاملة)' : 'Godfather'}</span>
                    </span>
                  ) : (
                    <span className="bg-purple-500/15 text-purple-300 px-2.5 py-0.5 rounded-lg border border-purple-500/30 font-bold flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-purple-400 shrink-0" />
                      <span>{isAr ? 'توجيه وإسناد معنوي' : 'Guidance'}</span>
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                  {publisher.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2.5 border-t border-slate-800/80">
                <button
                  onClick={() => onToggleSponsorship(publisher.id)}
                  className={`adopt-channel-button flex-1 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
                    isAdopted
                      ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md'
                  }`}
                >
                  {isAdopted ? (
                    <>
                      <XIcon className="w-4 h-4 shrink-0" />
                      <span>{isAr ? 'إلغاء تبني القناة' : 'Cancel Adoption'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>{isAr ? 'تبني الكفالة غير المالية' : 'Adopt Channel'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => onSelectOutboundPublisher(publisher)}
                  className="bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold p-2.5 rounded-xl border border-slate-800 transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
                  title={isAr ? 'زيارة رابط القناة' : 'Visit link'}
                >
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
