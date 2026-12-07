import React from 'react';
import type { Language } from '../../types';
import type { EcosystemPlatformDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import {
  getLocalizedPlatformShortName,
  getLocalizedRepresentativeCountry,
} from '../../lib/i18n/bundles/bundle3a/platformShortLabels';
import { getLocalizedPlatformDescription } from '../../lib/i18n/bundles/bundle3a/platformDescLabels';

export interface PlatformSelectorCardProps {
  platform: EcosystemPlatformDefinition;
  isSelected: boolean;
  lang?: Language;
  isAr?: boolean;
  onSelect: () => void;
}

/**
 * PlatformSelectorCard
 * Sovereign Atomic Dumb UI component for ecosystem platform selection.
 * Protocol 14 (In-Place Injection), Protocol 18 (Dumb UI), Protocol 88 (Zero-Waste).
 */
export const PlatformSelectorCard: React.FC<PlatformSelectorCardProps> = React.memo(({
  platform,
  isSelected,
  lang,
  isAr,
  onSelect,
}) => {
  const activeLang = resolveUiLang(lang, isAr);
  const shortName = getLocalizedPlatformShortName(platform, activeLang);
  const primaryCountry = getLocalizedRepresentativeCountry(
    platform.representativeCountries[0] || '',
    activeLang
  );
  const description = getLocalizedPlatformDescription(platform.type, activeLang);

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex flex-col items-start p-2 rounded-xl text-start transition border text-xs relative cursor-pointer min-h-[64px] active:scale-95 ${
        isSelected
          ? 'bg-emerald-50 border-emerald-500 text-slate-900 dark:bg-emerald-950/50 dark:border-emerald-500 dark:text-white shadow-md'
          : 'bg-white hover:bg-stone-50 border-stone-200 text-slate-700 dark:bg-slate-900/80 dark:hover:bg-slate-800 dark:border-slate-800 dark:text-slate-300'
      }`}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <div className="p-1 rounded-lg bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800">
          {getPlatformIcon(platform.type, 'w-3.5 h-3.5')}
        </div>
        <span className="text-[10px] text-slate-500 font-mono truncate max-w-[60px]">
          {primaryCountry}
        </span>
      </div>
      <span className="font-bold text-[11px] truncate w-full text-slate-900 dark:text-white text-start">
        {shortName}
      </span>
      <span className="text-[9px] text-slate-500 dark:text-slate-400 line-clamp-1 w-full mt-0.5 text-start">
        {description}
      </span>
    </button>
  );
});

PlatformSelectorCard.displayName = 'PlatformSelectorCard';
