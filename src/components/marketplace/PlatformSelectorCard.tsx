import React from 'react';
import { EcosystemPlatformDefinition, getPlatformShortLabel } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';

export interface PlatformSelectorCardProps {
  platform: EcosystemPlatformDefinition;
  isSelected: boolean;
  isAr: boolean;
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
  isAr,
  onSelect,
}) => {
  const shortName = getPlatformShortLabel(platform, isAr ? 'ar' : 'en');
  const primaryCountry = platform.representativeCountries[0] || '';

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex flex-col items-start p-2 rounded-xl text-right transition border text-xs relative cursor-pointer min-h-[64px] active:scale-95 ${
        isSelected
          ? 'bg-emerald-950/50 border-emerald-500 text-white shadow-md'
          : 'bg-slate-900/80 hover:bg-slate-850 border-slate-800 text-slate-300'
      }`}
    >
      <div className="flex items-center justify-between w-full mb-1">
        <div className="p-1 rounded-lg bg-slate-950 border border-slate-800">
          {getPlatformIcon(platform.type, 'w-3.5 h-3.5')}
        </div>
        <span className="text-[10px] text-slate-500 font-mono truncate max-w-[60px]">
          {primaryCountry}
        </span>
      </div>
      <span className="font-bold text-[11px] truncate w-full text-white text-start">
        {shortName}
      </span>
      <span className="text-[9px] text-slate-400 line-clamp-1 w-full mt-0.5 text-start">
        {isAr ? platform.descriptionAr : platform.descriptionEn}
      </span>
    </button>
  );
});

PlatformSelectorCard.displayName = 'PlatformSelectorCard';
