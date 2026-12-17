import React, { useState, useMemo, useCallback } from 'react';
import { Globe, Search, SlidersHorizontal, X } from 'lucide-react';

import {
  Language,
  CategoryType,
  PlatformType,
  PlatformGeographicZone,
  PlatformInteractiveCategory,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from '../../types';
import { translations } from '../../lib/i18n';
import {
  VOLUNTEER_WORK_DOMAINS,
  INDIVIDUAL_CONTENT_DOMAINS,
  PLATFORMS_REGISTRY,
  getPlatformDefinition,
} from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { HelpTooltip } from '../common/HelpTooltip';
import { getLocalizedPlatformLabel } from '../../lib/i18n/publisher/geoLabels';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getLocalizedPlatformShortName } from '../../lib/i18n/bundles/bundle3a/platformShortLabels';
import { getLocalizedPlatformDescription } from '../../lib/i18n/bundles/bundle3a/platformDescLabels';
import { DomainChipsRow } from './DomainChipsRow';
import { PlatformEcosystemBrowser } from './PlatformEcosystemBrowser';
import {
  CategoryChipsRow,
  DiscoveryModeTabs,
  SearchDiscoveryMode,
} from './DiscoveryModeBar';

export interface MarketplaceSearchBarProps {
  lang: Language;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: CategoryType | 'ALL';
  onSelectCategory: (category: CategoryType | 'ALL') => void;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform: (platform: PlatformType | 'ALL') => void;
  selectedEntityType?: any;
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain?: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  creatorDomainCounts?: Record<string, number>;
  volunteerDomainCounts?: Record<string, number>;
  categoryCounts?: Record<string, number>;
}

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
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  selectedVolunteerDomain = 'ALL',
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
  creatorDomainCounts = {},
  volunteerDomainCounts = {},
  categoryCounts = {},
}) => {
  const t = translations[lang];

  const [activeChipMode, setActiveChipMode] = useState<SearchDiscoveryMode>('DOMAINS');
  const [selectedPlatformZone, setSelectedPlatformZone] = useState<PlatformGeographicZone | 'ALL'>('ALL');
  const [selectedInteractiveCategory, setSelectedInteractiveCategory] = useState<PlatformInteractiveCategory | 'ALL'>('ALL');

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
      className="bg-white dark:bg-gradient-to-b dark:from-slate-900/95 dark:via-slate-900/90 dark:to-slate-950 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md dark:shadow-xl backdrop-blur relative overflow-hidden"
    >
      {/* Top Header: Unified Control Hub Title & Reset */}
      <div className="flex items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800/80 pb-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 flex items-center justify-center dark:text-emerald-400">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{t.mktSearchHubTitle}</span>
              {activeFiltersCount > 0 && (
                <span className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border dark:border-emerald-500/30">
                  {formatI18nTemplate(t.mktSearchActiveCount, { count: activeFiltersCount })}
                </span>
              )}
            </h3>
          </div>
        </div>

        {/* Global Reset Button & CQM Help */}
        <div className="flex items-center gap-2 shrink-0">
          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={handleResetLocalFilters}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 dark:text-rose-300 dark:hover:text-rose-200 text-xs font-semibold transition border dark:border-rose-500/30"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.mktClearFiltersBtn}</span>
            </button>
          )}
          <HelpTooltip id="cqm-mkt-search-hub-btn" helpKey="mktSearchHub" lang={lang} accent="emerald" />
        </div>
      </div>

      {/* Row 1: Search Input & Platform Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="relative lg:col-span-6">
          <Search className="absolute top-2.5 start-3.5 rtl:right-3.5 rtl:left-auto ltr:left-3.5 ltr:right-auto w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.mktSearchPlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl ps-10 pe-8 rtl:pr-10 rtl:pl-8 ltr:pl-10 ltr:pr-8 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition shadow-inner"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute top-2.5 end-2.5 rtl:left-2.5 rtl:right-auto ltr:right-2.5 ltr:left-auto text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="lg:col-span-6 flex items-center justify-start lg:justify-end gap-1.5 overflow-x-auto pb-1 lg:pb-0 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-slate-600 dark:text-slate-400 text-[11px] font-semibold shrink-0 hidden sm:inline">
            {t.platformFilterLabel}:
          </span>
          <button
            type="button"
            onClick={() => onSelectPlatform('ALL')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition border cursor-pointer ${
              selectedPlatform === 'ALL'
                ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-sm'
                : 'bg-[#FFC000] hover:bg-[#E6AD00] dark:hover:bg-[#FFD24D] text-slate-950 border-[#CC9900]/70 dark:border-[#FFD24D]/60'
            }`}
          >
            {t.filterPlatform}
          </button>
          {PRIMARY_PLATFORMS.map((plat) => {
            const isSelected = selectedPlatform === plat;
            return (
              <button
                key={plat}
                type="button"
                onClick={() => onSelectPlatform(isSelected ? 'ALL' : plat)}
                title={getLocalizedPlatformLabel(plat, lang)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition border cursor-pointer ${
                  isSelected
                    ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-sm [&>svg]:!text-white'
                    : 'bg-[#FFC000] hover:bg-[#E6AD00] dark:hover:bg-[#FFD24D] text-slate-950 border-[#CC9900]/70 dark:border-[#FFD24D]/60 [&>svg]:!text-slate-950'
                }`}
              >
                {getPlatformIcon(plat, 'w-3.5 h-3.5')}
                <span>{getLocalizedPlatformShortName(plat, lang)}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setActiveChipMode((prev) => (prev === 'PLATFORMS_ECOSYSTEM' ? 'DOMAINS' : 'PLATFORMS_ECOSYSTEM'))}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition border cursor-pointer ${
              activeChipMode === 'PLATFORMS_ECOSYSTEM'
                ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-sm [&>svg]:!text-white'
                : 'bg-[#FFC000] hover:bg-[#E6AD00] dark:hover:bg-[#FFD24D] text-slate-950 border-[#CC9900]/70 dark:border-[#FFD24D]/60 [&>svg]:!text-slate-950'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.mktGlobalPlatformsBtn}</span>
          </button>
        </div>
      </div>

      {/* Row 2: Unified Smart Discovery Track */}
      <div className="pt-3 border-t border-stone-200 dark:border-slate-800/70 space-y-2.5">
        <DiscoveryModeTabs
          lang={lang}
          activeChipMode={activeChipMode}
          onChangeMode={setActiveChipMode}
          selectedContentDomain={selectedContentDomain}
          selectedVolunteerDomain={selectedVolunteerDomain}
          onResetDomains={() => {
            if (onSelectContentDomain) onSelectContentDomain('ALL');
            if (onSelectVolunteerDomain) onSelectVolunteerDomain('ALL');
          }}
          selectedCategory={selectedCategory}
          onResetCategory={() => onSelectCategory('ALL')}
          hasPlatformEcosystemFilter={selectedPlatform !== 'ALL' || selectedPlatformZone !== 'ALL' || selectedInteractiveCategory !== 'ALL'}
          onResetEcosystem={() => {
            onSelectPlatform('ALL');
            setSelectedPlatformZone('ALL');
            setSelectedInteractiveCategory('ALL');
          }}
        />

        {activePlatformDef && (
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-emerald-50/60 dark:bg-slate-950/90 border border-emerald-300 dark:border-emerald-500/40 text-xs text-slate-700 dark:text-slate-300 animate-fadeIn">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700">
                {getPlatformIcon(activePlatformDef.type, 'w-4 h-4')}
              </div>
              <div>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">{getLocalizedPlatformLabel(activePlatformDef.type, lang)}</span>
                <span className="mx-1.5 text-slate-400 dark:text-slate-500">•</span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400">{getLocalizedPlatformDescription(activePlatformDef.type, lang)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectPlatform('ALL')}
              className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-[11px] font-bold px-2.5 py-0.5 rounded border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition shrink-0 cursor-pointer"
            >
              {t.mktDeselectBtn}
            </button>
          </div>
        )}

        {activeChipMode === 'DOMAINS' && (
          <div className="space-y-2">
            <DomainChipsRow
              label={t.mktVolunteerDomainsRow}
              icon="🤝"
              colorTone="emerald"
              domainType="volunteer"
              domains={VOLUNTEER_WORK_DOMAINS}
              selectedCode={selectedVolunteerDomain}
              counts={volunteerDomainCounts}
              lang={lang}
              onSelect={onSelectVolunteerDomain}
            />
            <DomainChipsRow
              label={t.mktCreatorDomainsRow}
              icon="👤"
              colorTone="sky"
              domainType="creator"
              domains={INDIVIDUAL_CONTENT_DOMAINS}
              selectedCode={selectedContentDomain}
              counts={creatorDomainCounts}
              lang={lang}
              onSelect={onSelectContentDomain}
            />
          </div>
        )}

        {activeChipMode === 'CATEGORIES' && (
          <CategoryChipsRow
            lang={lang}
            selectedCategory={selectedCategory}
            categoryCounts={categoryCounts}
            onSelectCategory={onSelectCategory}
          />
        )}

        {activeChipMode === 'PLATFORMS_ECOSYSTEM' && (
          <PlatformEcosystemBrowser
            lang={lang}
            selectedPlatform={selectedPlatform}
            onSelectPlatform={onSelectPlatform}
            selectedPlatformZone={selectedPlatformZone}
            onSelectPlatformZone={setSelectedPlatformZone}
            selectedInteractiveCategory={selectedInteractiveCategory}
            onSelectInteractiveCategory={setSelectedInteractiveCategory}
            filteredEcosystemPlatforms={filteredEcosystemPlatforms}
          />
        )}
      </div>
    </div>
  );
});

MarketplaceSearchBar.displayName = 'MarketplaceSearchBar';
export default MarketplaceSearchBar;
