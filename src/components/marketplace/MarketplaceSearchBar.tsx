import React, { useState, useMemo, useCallback } from 'react';
import {
  Search,
  Youtube,
  Send,
  X as XIcon,
  Facebook,
  Instagram,
  Video,
  Globe,
  Sparkles,
  HeartHandshake,
  User,
  SlidersHorizontal,
  X,
  Layers,
} from 'lucide-react';
import {
  Language,
  CategoryType,
  PlatformType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../../types';
import { translations, getCategoryLabel } from '../../lib/i18n';
import { VOLUNTEER_WORK_DOMAINS, INDIVIDUAL_CONTENT_DOMAINS } from '../../lib/geoData';

export interface MarketplaceSearchBarProps {
  lang: Language;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sortBy: any) => void;
  selectedCategory: CategoryType | 'ALL';
  onSelectCategory: (category: CategoryType | 'ALL') => void;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform: (platform: PlatformType | 'ALL') => void;
  selectedEntityType?: PublisherEntityType | 'ALL';
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain?: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  creatorDomainCounts?: Record<string, number>;
  volunteerDomainCounts?: Record<string, number>;
  categoryCounts?: Record<string, number>;
}

const getPlatformIcon = (platform: PlatformType) => {
  switch (platform) {
    case 'YouTube':
      return <Youtube className="w-3.5 h-3.5 text-red-500" />;
    case 'Telegram':
      return <Send className="w-3.5 h-3.5 text-sky-400" />;
    case 'X':
      return <XIcon className="w-3.5 h-3.5 text-slate-200" />;
    case 'Facebook':
      return <Facebook className="w-3.5 h-3.5 text-blue-500" />;
    case 'Instagram':
      return <Instagram className="w-3.5 h-3.5 text-pink-500" />;
    case 'TikTok':
      return <Video className="w-3.5 h-3.5 text-teal-400" />;
    default:
      return <Globe className="w-3.5 h-3.5 text-emerald-400" />;
  }
};

const CATEGORIES: CategoryType[] = [
  'FIELD_REPORTING',
  'RELIEF_AND_MEDICAL',
  'SHELTER_AND_FOOD',
  'CIVIL_DEFENSE_RESCUE',
  'YOUTH_AND_RESILIENCE',
  'COMMUNITY_NEWS',
];

const PLATFORMS: PlatformType[] = ['Telegram', 'YouTube', 'X', 'Instagram', 'Facebook', 'TikTok'];

export const MarketplaceSearchBar: React.FC<MarketplaceSearchBarProps> = React.memo(({
  lang,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  selectedEntityType = 'ALL',
  selectedVolunteerDomain = 'ALL',
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
  creatorDomainCounts = {},
  volunteerDomainCounts = {},
  categoryCounts = {},
}) => {
  const isAr = lang === 'ar';
  const t = translations[lang];

  // Internal tab mode for quick chips: 'DOMAINS' vs 'CATEGORIES'
  const [activeChipMode, setActiveChipMode] = useState<'DOMAINS' | 'CATEGORIES'>('DOMAINS');

  // Compute active local discovery filters count
  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim()) count++;
    if (selectedCategory !== 'ALL') count++;
    if (selectedPlatform !== 'ALL') count++;
    if (selectedVolunteerDomain !== 'ALL') count++;
    if (selectedContentDomain !== 'ALL') count++;
    return count;
  }, [searchQuery, selectedCategory, selectedPlatform, selectedVolunteerDomain, selectedContentDomain]);

  const handleResetLocalFilters = useCallback(() => {
    onSearchChange('');
    onSelectCategory('ALL');
    onSelectPlatform('ALL');
    if (onSelectVolunteerDomain) onSelectVolunteerDomain('ALL');
    if (onSelectContentDomain) onSelectContentDomain('ALL');
  }, [onSearchChange, onSelectCategory, onSelectPlatform, onSelectVolunteerDomain, onSelectContentDomain]);

  return (
    <div
      id="unified-marketplace-discovery-container"
      className="bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950 border border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl backdrop-blur relative overflow-hidden"
    >
      {/* Top Header: Unified Control Hub Title & Reset */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
              <span>{isAr ? 'مركز البحث والاستكشاف الميداني الموحد' : 'Unified Discovery & Search Hub'}</span>
              {activeFiltersCount > 0 && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
                  {isAr ? `${activeFiltersCount} فلتر محدد` : `${activeFiltersCount} Active`}
                </span>
              )}
            </h3>
            <p className="text-[11px] text-slate-400">
              {isAr
                ? 'استكشاف فوري بالاسم، المنصة، مجالات التخصص الميدانية، أو الفئات الإعلامية'
                : 'Instant discovery by name, platform, humanitarian fields, or media categories'}
            </p>
          </div>
        </div>

        {/* Global Reset Button for local discovery filters */}
        {activeFiltersCount > 0 && (
          <button
            type="button"
            onClick={handleResetLocalFilters}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-rose-300 hover:text-rose-200 text-xs font-semibold transition border border-rose-500/30"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isAr ? 'مسح الفلاتر' : 'Clear Filters'}</span>
          </button>
        )}
      </div>

      {/* Row 1: Search Input, Platform Selector & Sort Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        {/* Search Bar */}
        <div className="relative lg:col-span-5">
          <Search className="absolute right-3.5 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              isAr
                ? 'ابحث باسم الناشر، المبادرة، الدولة، التخصص...'
                : 'Search by publisher, initiative, country, field...'
            }
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pr-10 pl-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition shadow-inner"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute left-2.5 top-2.5 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Platform Buttons */}
        <div className="lg:col-span-4 flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-slate-400 text-[11px] font-semibold shrink-0 hidden sm:inline">
            {t.platformFilterLabel}:
          </span>
          <button
            type="button"
            onClick={() => onSelectPlatform('ALL')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition border ${
              selectedPlatform === 'ALL'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                : 'bg-slate-950 text-slate-400 hover:text-white border-slate-800'
            }`}
          >
            {t.filterPlatform}
          </button>
          {PLATFORMS.map((plat) => {
            const isSelected = selectedPlatform === plat;
            return (
              <button
                key={plat}
                type="button"
                onClick={() => onSelectPlatform(isSelected ? 'ALL' : plat)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition border ${
                  isSelected
                    ? 'bg-slate-800 text-white border-emerald-500 shadow-sm font-bold'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border-slate-800'
                }`}
              >
                {getPlatformIcon(plat)}
                <span>{plat}</span>
              </button>
            );
          })}
        </div>

        {/* Sort Selector */}
        <div className="lg:col-span-3 flex items-center justify-end gap-2">
          <span className="text-xs text-slate-400 shrink-0 hidden sm:inline">{t.sortByLabel}:</span>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full sm:w-auto bg-slate-950 text-xs text-emerald-300 rounded-xl border border-slate-800 px-3 py-2 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer shadow-inner"
          >
            <option value="FAIR">⚖️ {t.fairEngineSorting}</option>
            <option value="AI_UN_URGENCY">
              ⚡ {isAr ? 'أولوية الطوارئ والمجاعة (AI Boost)' : 'UN Famine/Urgency Priority'}
            </option>
            <option value="VISITS_ASC">👁️ {t.visitCountSorting}</option>
            <option value="VISITS_DESC">🔥 {t.mostVisitedSorting}</option>
            <option value="NEWEST">✨ {t.newestSorting}</option>
            <option value="VERIFICATION">🛡️ {t.verificationSorting}</option>
          </select>
        </div>
      </div>

      {/* Row 2: Unified Smart Discovery Track (Fields & Domains vs Media Categories) */}
      <div className="pt-3 border-t border-slate-800/70 space-y-2.5">
        {/* Track Mode Switcher */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveChipMode('DOMAINS')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeChipMode === 'DOMAINS'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAr ? 'المجالات والتخصصات الميدانية' : 'Specialization Fields'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveChipMode('CATEGORIES')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition ${
                activeChipMode === 'CATEGORIES'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isAr ? 'الفئات الإعلامية' : 'Media Categories'}</span>
            </button>
          </div>

          {/* Quick Clear for the active mode */}
          {activeChipMode === 'DOMAINS' && (selectedContentDomain !== 'ALL' || selectedVolunteerDomain !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                if (onSelectContentDomain) onSelectContentDomain('ALL');
                if (onSelectVolunteerDomain) onSelectVolunteerDomain('ALL');
              }}
              className="text-[11px] text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1 hover:underline"
            >
              <X className="w-3 h-3" />
              <span>{isAr ? 'إلغاء تخصيص المجال' : 'Reset Field'}</span>
            </button>
          )}

          {activeChipMode === 'CATEGORIES' && selectedCategory !== 'ALL' && (
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
            >
              <X className="w-3 h-3" />
              <span>{isAr ? 'عرض كافة الفئات' : 'All Categories'}</span>
            </button>
          )}
        </div>

        {/* Dynamic Chips Content */}
        {activeChipMode === 'DOMAINS' ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {/* All Domains pill */}
            <button
              type="button"
              onClick={() => {
                if (onSelectContentDomain) onSelectContentDomain('ALL');
                if (onSelectVolunteerDomain) onSelectVolunteerDomain('ALL');
              }}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition border flex items-center gap-1.5 cursor-pointer ${
                selectedContentDomain === 'ALL' && selectedVolunteerDomain === 'ALL'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 font-bold shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                  : 'bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              <span>🌟</span>
              <span>{isAr ? 'كافة المجالات' : 'All Fields'}</span>
            </button>

            {/* If Individual Creators or ALL is selected, show creator content domains */}
            {(selectedEntityType === 'INDIVIDUAL_CREATOR' || selectedEntityType === 'ALL') &&
              INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
                const isSelected = selectedContentDomain === domain.code;
                const count = creatorDomainCounts[domain.code] || 0;
                return (
                  <button
                    key={domain.code}
                    type="button"
                    onClick={() => {
                      if (onSelectContentDomain) {
                        onSelectContentDomain(isSelected ? 'ALL' : domain.code);
                      }
                    }}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition border cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500 text-white border-sky-400 font-bold shadow-[0_0_12px_rgba(14,165,233,0.35)]'
                        : count > 0
                        ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-800 hover:border-sky-500/50'
                        : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span className="text-sm">{domain.icon}</span>
                    <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          isSelected ? 'bg-white/25 text-white' : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}

            {/* If Volunteer Initiatives or ALL is selected, show volunteer domains */}
            {(selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' || selectedEntityType === 'ALL') &&
              VOLUNTEER_WORK_DOMAINS.map((domain) => {
                const isSelected = selectedVolunteerDomain === domain.code;
                const count = volunteerDomainCounts[domain.code] || 0;
                return (
                  <button
                    key={domain.code}
                    type="button"
                    onClick={() => {
                      if (onSelectVolunteerDomain) {
                        onSelectVolunteerDomain(isSelected ? 'ALL' : domain.code);
                      }
                    }}
                    className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition border cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.35)]'
                        : count > 0
                        ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-800 hover:border-amber-500/50'
                        : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <span className="text-sm">{domain.icon}</span>
                    <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                    {count > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                          isSelected ? 'bg-slate-950/30 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
          </div>
        ) : (
          /* Media Categories Chips */
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className={`shrink-0 px-3 py-1.5 rounded-xl whitespace-nowrap transition border font-semibold ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                  : 'bg-slate-950/80 text-slate-400 hover:text-white border-slate-800 hover:bg-slate-900'
              }`}
            >
              {t.filterCategory}
            </button>

            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'ALL' : cat)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl whitespace-nowrap transition border text-xs font-medium cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.25)]'
                      : count > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-800 hover:border-emerald-500/40'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-70 hover:opacity-100'
                  }`}
                >
                  <span>{getCategoryLabel(cat, lang)}</span>
                  {count > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isSelected
                          ? 'bg-slate-950/30 text-slate-950'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});

MarketplaceSearchBar.displayName = 'MarketplaceSearchBar';
