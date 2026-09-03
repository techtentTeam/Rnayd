import React, { useState, useMemo, useCallback } from 'react';
import { Globe, Layers, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';

import {
  Language,
  CategoryType,
  PlatformType,
  PlatformGeographicZone,
  PlatformInteractiveCategory,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../../types';
import { translations, getCategoryLabel } from '../../lib/i18n';
import {
  VOLUNTEER_WORK_DOMAINS,
  INDIVIDUAL_CONTENT_DOMAINS,
  PLATFORMS_REGISTRY,
  GEOGRAPHIC_ZONES_METADATA,
  INTERACTIVE_CATEGORIES_METADATA,
  getPlatformDefinition,
} from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';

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

const CATEGORIES: CategoryType[] = [
  'FIELD_REPORTING',
  'RELIEF_AND_MEDICAL',
  'SHELTER_AND_FOOD',
  'CIVIL_DEFENSE_RESCUE',
  'YOUTH_AND_RESILIENCE',
  'COMMUNITY_NEWS',
];

// Curated primary quick-access platforms
const PRIMARY_PLATFORMS: PlatformType[] = [
  'YouTube',
  'TikTok',
  'Telegram',
  'X',
  'Instagram',
  'Facebook',
  'Bilibili',
  'Dailymotion',
  'VKVideo',
  'Ayoba',
  'Kwai',
  'Rumble',
  'Kick',
  'WhatsApp',
];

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

  // Internal tab mode for quick chips: 'DOMAINS' vs 'CATEGORIES' vs 'PLATFORMS_ECOSYSTEM'
  const [activeChipMode, setActiveChipMode] = useState<'DOMAINS' | 'CATEGORIES' | 'PLATFORMS_ECOSYSTEM'>('DOMAINS');
  const [selectedPlatformZone, setSelectedPlatformZone] = useState<PlatformGeographicZone | 'ALL'>('ALL');
  const [selectedInteractiveCategory, setSelectedInteractiveCategory] = useState<PlatformInteractiveCategory | 'ALL'>('ALL');
  const [isPlatformMenuOpen, setIsPlatformMenuOpen] = useState<boolean>(false);

  // Filtered platforms list for the ecosystem browser
  const filteredEcosystemPlatforms = useMemo(() => {
    return PLATFORMS_REGISTRY.filter((p) => {
      if (selectedPlatformZone !== 'ALL' && p.geographicZone !== selectedPlatformZone) {
        return false;
      }
      if (selectedInteractiveCategory !== 'ALL' && p.interactiveCategory !== selectedInteractiveCategory) {
        return false;
      }
      return true;
    });
  }, [selectedPlatformZone, selectedInteractiveCategory]);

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
    setSelectedPlatformZone('ALL');
    setSelectedInteractiveCategory('ALL');
    if (onSelectVolunteerDomain) onSelectVolunteerDomain('ALL');
    if (onSelectContentDomain) onSelectContentDomain('ALL');
  }, [onSearchChange, onSelectCategory, onSelectPlatform, onSelectVolunteerDomain, onSelectContentDomain]);

  const activePlatformDef = useMemo(() => {
    if (selectedPlatform === 'ALL') return null;
    return getPlatformDefinition(selectedPlatform);
  }, [selectedPlatform]);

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
                ? 'استكشاف فوري بالاسم، المنصة الإقليمية/العالمية، مجالات التخصص الميدانية، أو الفئات الإعلامية'
                : 'Instant discovery by name, regional/global platform, humanitarian fields, or media categories'}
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
                ? 'ابحث باسم الناشر، المبادرة، الدولة، التخصص، أو المنصة...'
                : 'Search by publisher, initiative, country, field, or platform...'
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
          {PRIMARY_PLATFORMS.map((plat) => {
            const isSelected = selectedPlatform === plat;
            const def = getPlatformDefinition(plat);
            return (
              <button
                key={plat}
                type="button"
                onClick={() => onSelectPlatform(isSelected ? 'ALL' : plat)}
                title={isAr ? def.nameAr : def.nameEn}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition border ${
                  isSelected
                    ? 'bg-slate-800 text-white border-emerald-500 shadow-sm font-bold'
                    : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border-slate-800'
                }`}
              >
                {getPlatformIcon(plat, 'w-3.5 h-3.5')}
                <span>{isAr ? def.nameAr.split(' ')[0] : def.nameEn.split(' ')[0]}</span>
              </button>
            );
          })}
          {/* Toggle button to open comprehensive global/regional platform explorer */}
          <button
            type="button"
            onClick={() => {
              setActiveChipMode('PLATFORMS_ECOSYSTEM');
              setIsPlatformMenuOpen(!isPlatformMenuOpen);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition border ${
              activeChipMode === 'PLATFORMS_ECOSYSTEM'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-900 text-sky-400 hover:text-sky-300 border-sky-500/30'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{isAr ? 'دليل كافة المنصات الدولية 🌍' : 'Global Platforms 🌍'}</span>
          </button>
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
            <option value="NEAR_MONETIZATION">
              🎯 {isAr ? 'الأقرب لتحقيق شروط الربح' : 'Near Monetization Target'}
            </option>
            <option value="AI_UN_URGENCY">
              ⚡ {isAr ? 'أولوية الطوارئ والمجاعة (AI Boost)' : 'UN Famine/Urgency Priority'}
            </option>
            <option value="VISITS_ASC">🌱 {isAr ? 'الأقل دعماً (تكافؤ الفرص)' : 'Opportunity (Least Supported)'}</option>
            <option value="NEWEST">✨ {t.newestSorting}</option>
            <option value="VERIFICATION">🛡️ {t.verificationSorting}</option>
          </select>
        </div>
      </div>

      {/* Row 2: Unified Smart Discovery Track (Fields & Domains vs Media Categories vs Global Platforms Ecosystem) */}
      <div className="pt-3 border-t border-slate-800/70 space-y-2.5">
        {/* Track Mode Switcher */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
            <button
              type="button"
              onClick={() => setActiveChipMode('DOMAINS')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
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
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                activeChipMode === 'CATEGORIES'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{isAr ? 'الفئات الإعلامية' : 'Media Categories'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveChipMode('PLATFORMS_ECOSYSTEM')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                activeChipMode === 'PLATFORMS_ECOSYSTEM'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>{isAr ? 'دليل المنصات الإقليمية والتفاعلية' : 'Regional & Interactive Platforms'}</span>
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

          {activeChipMode === 'PLATFORMS_ECOSYSTEM' && (selectedPlatform !== 'ALL' || selectedPlatformZone !== 'ALL' || selectedInteractiveCategory !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                onSelectPlatform('ALL');
                setSelectedPlatformZone('ALL');
                setSelectedInteractiveCategory('ALL');
              }}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 hover:underline"
            >
              <X className="w-3 h-3" />
              <span>{isAr ? 'إعادة ضبط المنصات' : 'Reset Platforms'}</span>
            </button>
          )}
        </div>

        {/* Selected platform callout banner if active */}
        {activePlatformDef && (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/90 border border-emerald-500/40 text-xs text-slate-300 animate-fadeIn">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-700">
                {getPlatformIcon(activePlatformDef.type, 'w-4 h-4')}
              </div>
              <div>
                <span className="font-bold text-emerald-300">{isAr ? activePlatformDef.nameAr : activePlatformDef.nameEn}</span>
                <span className="mx-1.5 text-slate-500">•</span>
                <span className="text-[11px] text-slate-400">{isAr ? activePlatformDef.descriptionAr : activePlatformDef.descriptionEn}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectPlatform('ALL')}
              className="text-slate-400 hover:text-rose-300 text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-800 shrink-0"
            >
              {isAr ? 'إلغاء التحديد' : 'Deselect'}
            </button>
          </div>
        )}

        {/* Mode 1: Specialization Fields & Domains */}
        {activeChipMode === 'DOMAINS' && (
          <div className="space-y-2">
            {/* Volunteer Initiative Domains */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <span className="text-[11px] font-bold text-emerald-400/90 shrink-0 flex items-center gap-1">
                <span>🤝</span>
                <span>{isAr ? 'العمليات التطوعية:' : 'Volunteer Domains:'}</span>
              </span>
              {VOLUNTEER_WORK_DOMAINS.map((domain) => {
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
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-sm font-bold'
                        : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border-slate-800'
                    }`}
                  >
                    <span>{domain.icon}</span>
                    <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                    {count > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Individual Creator Domains */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <span className="text-[11px] font-bold text-sky-400/90 shrink-0 flex items-center gap-1">
                <span>👤</span>
                <span>{isAr ? 'صناع المحتوى:' : 'Creator Domains:'}</span>
              </span>
              {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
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
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                      isSelected
                        ? 'bg-sky-500/20 text-sky-300 border-sky-500 shadow-sm font-bold'
                        : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border-slate-800'
                    }`}
                  >
                    <span>{domain.icon}</span>
                    <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                    {count > 0 && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 2: Media Categories */}
        {activeChipMode === 'CATEGORIES' && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="text-[11px] font-bold text-slate-400 shrink-0">
              {t.filterCategory}:
            </span>
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
                selectedCategory === 'ALL'
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                  : 'bg-slate-950 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              {isAr ? 'كافة الفئات' : 'All Categories'}
            </button>
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'ALL' : cat)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                    isSelected
                      ? 'bg-slate-800 text-white border-emerald-500 shadow-sm font-bold'
                      : 'bg-slate-950/70 text-slate-400 hover:text-slate-200 border-slate-800'
                  }`}
                >
                  <span>{getCategoryLabel(cat, lang)}</span>
                  {count > 0 && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Mode 3: Global & Regional Platform Ecosystem Hub */}
        {activeChipMode === 'PLATFORMS_ECOSYSTEM' && (
          <div className="space-y-3 p-3 rounded-xl bg-slate-950 border border-slate-800/80 animate-fadeIn">
            {/* Sub-track 1: Filter by Geographic Zone (Asia, Africa, Europe, Eurasia, LatAm, North America, Australia, Global) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                  <span>🗺️</span>
                  <span>{isAr ? 'البيئة الجغرافية والإقليمية للمنصات:' : 'Geographic & Regional Environment:'}</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {filteredEcosystemPlatforms.length} {isAr ? 'منصة متطابقة' : 'platforms'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => setSelectedPlatformZone('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
                    selectedPlatformZone === 'ALL'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  {isAr ? 'جميع الأقاليم' : 'All Regions'}
                </button>
                {GEOGRAPHIC_ZONES_METADATA.map((zone) => {
                  const isSelected = selectedPlatformZone === zone.id;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedPlatformZone(isSelected ? 'ALL' : zone.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                        isSelected
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500 font-bold shadow-sm'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
                      }`}
                    >
                      <span>{zone.icon}</span>
                      <span>{isAr ? zone.nameAr : zone.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sub-track 2: Filter by Interactive Category (Documentaries, Shorts, Live, Community, Decentralized, Pan-Africa) */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800/60">
              <span className="text-[11px] font-bold text-sky-400 flex items-center gap-1">
                <span>⚡</span>
                <span>{isAr ? 'الفئة التفاعلية وطبيعة الوسائط:' : 'Interactive Media Category:'}</span>
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => setSelectedInteractiveCategory('ALL')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
                    selectedInteractiveCategory === 'ALL'
                      ? 'bg-sky-500 text-slate-950 border-sky-400 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  {isAr ? 'كافة الوسائط' : 'All Media Types'}
                </button>
                {INTERACTIVE_CATEGORIES_METADATA.map((cat) => {
                  const isSelected = selectedInteractiveCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedInteractiveCategory(isSelected ? 'ALL' : cat.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                        isSelected
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500 font-bold shadow-sm'
                          : 'bg-slate-900 text-slate-400 hover:text-slate-200 border-slate-800'
                      }`}
                    >
                      <span>{cat.icon}</span>
                      <span>{isAr ? cat.nameAr : cat.nameEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Grid of Filtered Platform Cards for one-click selection */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800/60">
              {filteredEcosystemPlatforms.map((plat) => {
                const isSelected = selectedPlatform === plat.type;
                return (
                  <button
                    key={plat.type}
                    type="button"
                    onClick={() => onSelectPlatform(isSelected ? 'ALL' : plat.type)}
                    className={`flex flex-col items-start p-2 rounded-xl text-right transition border text-xs relative ${
                      isSelected
                        ? 'bg-emerald-950/50 border-emerald-500 text-white shadow-md'
                        : 'bg-slate-900/80 hover:bg-slate-850 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <div className="p-1 rounded-lg bg-slate-950 border border-slate-800">
                        {getPlatformIcon(plat.type, 'w-3.5 h-3.5')}
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {plat.representativeCountries[0]}
                      </span>
                    </div>
                    <span className="font-bold text-[11px] truncate w-full text-white">
                      {isAr ? plat.nameAr.split(' ')[0] : plat.nameEn.split(' ')[0]}
                    </span>
                    <span className="text-[9px] text-slate-400 line-clamp-1 w-full mt-0.5">
                      {isAr ? plat.descriptionAr : plat.descriptionEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

MarketplaceSearchBar.displayName = 'MarketplaceSearchBar';
export default MarketplaceSearchBar;
