import React, { useMemo } from 'react';
import { Globe, Lock, MapPin } from 'lucide-react';
import { GeopoliticalRegionCode, Language } from '../../types';
import { GEOPOLITICAL_REGIONS } from '../../lib/geoData';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c';
import { getLocalizedRegionLabel } from '../../lib/i18n/publisher/geoLabels';
import { getLocalizedCountryLabel } from '../../lib/i18n/publisher/countryLabels';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';

export interface CoreGeoFrozenGateProps {
  lang: Language;
  selectedRegion: GeopoliticalRegionCode | 'ALL';
  onSelectRegion: (region: GeopoliticalRegionCode | 'ALL') => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  availableCountries: string[];
  regionPublisherCounts?: Record<string, number>;
  countryPublisherCounts?: Record<string, number>;
}

/**
 * Calm Geographic Gate for CorePlatformView (Protocol 18 Dumb UI).
 * Cards remain hidden until the user explicitly selects a geopolitical region or country.
 */
export const CoreGeoFrozenGate: React.FC<CoreGeoFrozenGateProps> = React.memo(({
  lang,
  selectedRegion,
  onSelectRegion,
  selectedCountry,
  onSelectCountry,
  availableCountries,
  regionPublisherCounts = {},
  countryPublisherCounts = {},
}) => {
  const c = useMemo(() => getBundle3cCore(lang), [lang]);

  const regionOptions = useMemo(
    () =>
      Object.values(GEOPOLITICAL_REGIONS)
        .filter((r) => (regionPublisherCounts[r.code] || 0) > 0)
        .map((r) => ({
          code: r.code,
          label: getLocalizedRegionLabel(r.code, lang),
          count: regionPublisherCounts[r.code] || 0,
        })),
    [regionPublisherCounts, lang]
  );

  const countryOptions = useMemo(
    () =>
      availableCountries
        .filter((name) => (countryPublisherCounts[name] || 0) > 0)
        .map((name) => ({
          name,
          label: getLocalizedCountryLabel(name, lang),
          count: countryPublisherCounts[name] || 0,
        })),
    [availableCountries, countryPublisherCounts, lang]
  );

  return (
    <div
      id="core-geo-frozen-gate"
      className="w-full rounded-2xl border border-dashed border-stone-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/75 p-6 sm:p-8 text-center space-y-4 shadow-2xs"
    >
      <div className="mx-auto w-11 h-11 rounded-2xl bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 flex items-center justify-center">
        <Lock className="w-5 h-5 text-[#7030A0] dark:text-purple-400" />
      </div>

      <div className="space-y-1.5 max-w-lg mx-auto">
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
          {c.dlFrozenGateTitle}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {c.dlFrozenGateDesc}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto text-start pt-1">
        <label htmlFor="core-gate-region-select" className="block space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <Globe className="w-3.5 h-3.5 text-[#7030A0] dark:text-purple-400" />
            <span>{c.dlRegionLabel}</span>
          </span>
          <select
            id="core-gate-region-select"
            value={selectedRegion}
            onChange={(e) => onSelectRegion(e.target.value as GeopoliticalRegionCode | 'ALL')}
            aria-label={c.dlRegionLabel}
            className="w-full rounded-xl border border-stone-300 dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 px-3 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#7030A0] cursor-pointer"
          >
            <option value="ALL">{c.dlRegionPlaceholder}</option>
            {regionOptions.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {formatI18nTemplate('{label} ({count})', {
                  label: opt.label,
                  count: opt.count,
                })}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="core-gate-country-select" className="block space-y-1 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-[#7030A0] dark:text-purple-400" />
            <span>{c.dlCountryLabel}</span>
          </span>
          <select
            id="core-gate-country-select"
            value={selectedCountry}
            onChange={(e) => onSelectCountry(e.target.value)}
            aria-label={c.dlCountryLabel}
            className="w-full rounded-xl border border-stone-300 dark:border-slate-700 bg-[#FAF8F4] dark:bg-slate-950 px-3 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#7030A0] cursor-pointer"
          >
            <option value="ALL">{c.dlCountryPlaceholder}</option>
            {countryOptions.map((opt) => (
              <option key={opt.name} value={opt.name}>
                {formatI18nTemplate('{label} ({count})', {
                  label: opt.label,
                  count: opt.count,
                })}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
});

CoreGeoFrozenGate.displayName = 'CoreGeoFrozenGate';
