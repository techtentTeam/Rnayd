import React from 'react';
import type {
  Language,
  PlatformGeographicZone,
  PlatformInteractiveCategory,
  PlatformType,
} from '../../types';
import {
  GEOGRAPHIC_ZONES_METADATA,
  INTERACTIVE_CATEGORIES_METADATA,
  type EcosystemPlatformDefinition,
} from '../../lib/geoData';
import { translations } from '../../lib/i18n';
import { getLocalizedPlatformZoneLabel } from '../../lib/i18n/publisher/geoLabels';
import {
  formatI18nTemplate,
  getLocalizedInteractiveCategoryLabel,
} from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { PlatformSelectorCard } from './PlatformSelectorCard';

export interface PlatformEcosystemBrowserProps {
  lang: Language;
  selectedPlatform: PlatformType | 'ALL';
  onSelectPlatform: (platform: PlatformType | 'ALL') => void;
  selectedPlatformZone: PlatformGeographicZone | 'ALL';
  onSelectPlatformZone: (zone: PlatformGeographicZone | 'ALL') => void;
  selectedInteractiveCategory: PlatformInteractiveCategory | 'ALL';
  onSelectInteractiveCategory: (cat: PlatformInteractiveCategory | 'ALL') => void;
  filteredEcosystemPlatforms: EcosystemPlatformDefinition[];
}

export const PlatformEcosystemBrowser: React.FC<PlatformEcosystemBrowserProps> = React.memo(({
  lang,
  selectedPlatform,
  onSelectPlatform,
  selectedPlatformZone,
  onSelectPlatformZone,
  selectedInteractiveCategory,
  onSelectInteractiveCategory,
  filteredEcosystemPlatforms,
}) => {
  const t = translations[lang];

  return (
    <div className="space-y-3 p-3 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800/80 animate-fadeIn">
      {/* Sub-track 1: Filter by Geographic Zone */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <span>🗺️</span>
            <span>{t.mktEcoGeoEnvLabel}</span>
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            {formatI18nTemplate(t.mktEcoMatchedCount, { count: filteredEcosystemPlatforms.length })}
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => onSelectPlatformZone('ALL')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
              selectedPlatformZone === 'ALL'
                ? 'bg-amber-600 text-white border-amber-500 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-400 font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white dark:border-slate-800'
            }`}
          >
            {t.mktEcoAllRegionsBtn}
          </button>
          {GEOGRAPHIC_ZONES_METADATA.map((zone) => {
            const isSelected = selectedPlatformZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectPlatformZone(isSelected ? 'ALL' : zone.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                  isSelected
                    ? 'bg-amber-50 text-amber-800 border-amber-400 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500 font-bold shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800'
                }`}
              >
                <span>{zone.icon}</span>
                <span>{getLocalizedPlatformZoneLabel(zone.id, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-track 2: Filter by Interactive Category */}
      <div className="space-y-1.5 pt-2 border-t border-stone-200 dark:border-slate-800/60">
        <span className="text-[11px] font-bold text-sky-700 dark:text-sky-400 flex items-center gap-1">
          <span>⚡</span>
          <span>{t.mktEcoMediaCatLabel}</span>
        </span>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => onSelectInteractiveCategory('ALL')}
            className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition border ${
              selectedInteractiveCategory === 'ALL'
                ? 'bg-sky-600 text-white border-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-400 font-bold'
                : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white dark:border-slate-800'
            }`}
          >
            {t.mktEcoAllMediaBtn}
          </button>
          {INTERACTIVE_CATEGORIES_METADATA.map((cat) => {
            const isSelected = selectedInteractiveCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectInteractiveCategory(isSelected ? 'ALL' : cat.id)}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
                  isSelected
                    ? 'bg-sky-50 text-sky-800 border-sky-400 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500 font-bold shadow-sm'
                    : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{getLocalizedInteractiveCategoryLabel(cat.id, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Filtered Platform Cards for one-click selection */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 pt-2 border-t border-stone-200 dark:border-slate-800/60">
        {filteredEcosystemPlatforms.map((plat) => (
          <PlatformSelectorCard
            key={plat.type}
            platform={plat}
            isSelected={selectedPlatform === plat.type}
            lang={lang}
            onSelect={() => onSelectPlatform(selectedPlatform === plat.type ? 'ALL' : plat.type)}
          />
        ))}
      </div>
    </div>
  );
});

PlatformEcosystemBrowser.displayName = 'PlatformEcosystemBrowser';
