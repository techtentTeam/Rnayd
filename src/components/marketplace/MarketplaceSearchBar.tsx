import React, { useState, useMemo } from 'react';
import {
  Language,
  CategoryType,
  PlatformType,
  PlatformGeographicZone,
  PlatformInteractiveCategory,
} from '../../types';
import { translations } from '../../lib/i18n';
import { PLATFORMS_REGISTRY, getPlatformDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { getLocalizedPlatformLabel } from '../../lib/i18n/publisher/geoLabels';
import { getLocalizedPlatformShortName } from '../../lib/i18n/bundles/bundle3a/platformShortLabels';
import { getLocalizedPlatformDescription } from '../../lib/i18n/bundles/bundle3a/platformDescLabels';
import { PlatformEcosystemBrowser } from './PlatformEcosystemBrowser';
import {
  CategoryChipsRow,
  DiscoveryModeTabs,
  SearchDiscoveryMode,
} from './DiscoveryModeBar';

export interface MarketplaceSearchBarProps {
  lang: Language;
  selectedCategory: CategoryType | 'ALL';
  onSelectCategory: (category: CategoryType | 'ALL') => void;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform: (platform: PlatformType | 'ALL') => void;
  categoryCounts?: Record<string, number>;
}

export const PRIMARY_PLATFORMS: PlatformType[] = [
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

/**
 * Advanced Platform Chips, Categories & Platform Ecosystem Sub-Panel
 * Rendered inside the unified collapsible Advanced Drawer (no duplicate search, reset, domain chips, or help buttons).
 */
export const MarketplaceSearchBar: React.FC<MarketplaceSearchBarProps> = React.memo(({
  lang,
  selectedCategory,
  onSelectCategory,
  selectedPlatform,
  onSelectPlatform,
  categoryCounts = {},
}) => {
  const t = translations[lang];

  const [activeChipMode, setActiveChipMode] = useState<SearchDiscoveryMode>('CATEGORIES');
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

  const activePlatformDef = useMemo(() => {
    if (selectedPlatform === 'ALL') return null;
    return getPlatformDefinition(selectedPlatform);
  }, [selectedPlatform]);

  return (
    <div className="pt-2.5 border-t border-stone-200 dark:border-slate-800/70 space-y-2.5">
      {/* Calm 16-Platform Quick Chips Strip (Neutral idle, single #7030A0 active) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="text-slate-600 dark:text-slate-400 text-[11px] font-semibold shrink-0">
          {t.platformFilterLabel}:
        </span>
        <button
          type="button"
          onClick={() => onSelectPlatform('ALL')}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition border cursor-pointer ${
            selectedPlatform === 'ALL'
              ? 'bg-[#7030A0] text-white border-[#7030A0] shadow-xs'
              : 'bg-white hover:bg-stone-50 text-slate-700 border-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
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
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition border cursor-pointer ${
                isSelected
                  ? 'bg-[#7030A0] text-white border-[#7030A0] shadow-xs [&>svg]:!text-white'
                  : 'bg-white hover:bg-stone-50 text-slate-700 border-stone-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-800'
              }`}
            >
              {getPlatformIcon(plat, 'w-3.5 h-3.5')}
              <span>{getLocalizedPlatformShortName(plat, lang)}</span>
            </button>
          );
        })}
      </div>

      {activePlatformDef && (
        <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-stone-50 dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-1 rounded-lg bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 shrink-0">
              {getPlatformIcon(activePlatformDef.type, 'w-3.5 h-3.5')}
            </div>
            <div className="truncate">
              <span className="font-bold text-slate-900 dark:text-white">{getLocalizedPlatformLabel(activePlatformDef.type, lang)}</span>
              <span className="mx-1.5 text-slate-400">•</span>
              <span className="text-[11px] text-slate-600 dark:text-slate-400">{getLocalizedPlatformDescription(activePlatformDef.type, lang)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectPlatform('ALL')}
            className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white px-2 py-0.5 rounded-lg border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0 cursor-pointer"
          >
            {t.mktDeselectBtn}
          </button>
        </div>
      )}

      {/* Single 2-Tab Track: Categories | Platform Ecosystem Directory */}
      <DiscoveryModeTabs
        lang={lang}
        activeChipMode={activeChipMode}
        onChangeMode={setActiveChipMode}
      />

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
  );
});

MarketplaceSearchBar.displayName = 'MarketplaceSearchBar';
export default MarketplaceSearchBar;
