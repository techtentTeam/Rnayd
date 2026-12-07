import React from 'react';
import { Globe } from 'lucide-react';
import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  Language,
} from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { useGeoHierarchy } from '../../hooks/useGeoHierarchy';
import { suggestLocationFromCountry } from '../../services/publisherValidationService';
import {
  getLocalizedContinentLabel,
  getLocalizedCountryLabel,
  getLocalizedCrisisGroupLabel,
  getLocalizedCrisisNatureLabel,
  getLocalizedRegionLabel,
  getPublisherDictionary,
  resolvePublisherLang,
} from '../../lib/i18n/publisher';

interface PublisherGeoCrisisSectionProps {
  formData: PublisherFormData;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  isAr: boolean;
  lang?: Language;
}

/**
 * PublisherGeoCrisisSection
 * Sovereign UI Component - Handles Geopolitical classification, crisis categorization,
 * and field precision location mapping according to HCDS directives.
 */
export const PublisherGeoCrisisSection: React.FC<PublisherGeoCrisisSectionProps> = ({
  formData,
  onUpdateField,
  isAr,
  lang,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang, isAr);

  const {
    continents,
    availableRegions,
    availableCountries,
    crisisGroups,
    getRegionsForContinent,
  } = useGeoHierarchy({
    continent: formData.continent || 'ASIA',
    geopoliticalRegion: formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT',
  });

  const activeCountryDisplay = formData.countryName
    ? getLocalizedCountryLabel(formData.countryName, effectiveLang).replace(/\s*\(.*?\)/, '').trim()
    : pDict.defaultCountryShort;

  return (
    <div
      id="publisher-geo-crisis-section"
      className="bg-[#FAF8F4] dark:bg-slate-950/80 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3"
    >
      <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800/80 pb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{pDict.geoSectionTitle}</span>
        </div>
        <span className="text-[10px] text-slate-600 dark:text-slate-400 font-medium">
          📍 {activeCountryDisplay}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Continent */}
        <div>
          <label
            htmlFor="geo-select-continent"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {pDict.continentLabel} *
          </label>
          <select
            id="geo-select-continent"
            value={formData.continent || 'ASIA'}
            onChange={(e) => {
              const newContinent = e.target.value as ContinentCode;
              onUpdateField('continent', newContinent);
              const newContinentRegions = getRegionsForContinent(newContinent);
              const regionExists = newContinentRegions.some(
                (r) => r.code === formData.geopoliticalRegion
              );
              if (!regionExists && newContinentRegions.length > 0) {
                const firstRegion = newContinentRegions[0];
                onUpdateField('geopoliticalRegion', firstRegion.code);
                if (
                  firstRegion.countries.length > 0 &&
                  !firstRegion.countries.includes(formData.countryName || '')
                ) {
                  onUpdateField('countryName', firstRegion.countries[0]);
                }
              }
            }}
            className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {continents.map((cont) => (
              <option key={cont.code} value={cont.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {cont.icon} {getLocalizedContinentLabel(cont.code, effectiveLang)}
              </option>
            ))}
          </select>
        </div>

        {/* Geopolitical Region */}
        <div>
          <label
            htmlFor="geo-select-region"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {pDict.regionLabel} *
          </label>
          <select
            id="geo-select-region"
            value={formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT'}
            onChange={(e) => {
              const newRegion = e.target.value as GeopoliticalRegionCode;
              onUpdateField('geopoliticalRegion', newRegion);
              const regionMatch = availableRegions.find((r) => r.code === newRegion);
              const regionCountries = regionMatch?.countries || [];
              if (regionCountries.length > 0 && !regionCountries.includes(formData.countryName || '')) {
                onUpdateField('countryName', regionCountries[0]);
              }
            }}
            className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {availableRegions.map((reg) => (
              <option key={reg.code} value={reg.code} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                {getLocalizedRegionLabel(reg.code, effectiveLang)}
              </option>
            ))}
          </select>
        </div>

        {/* Cascading Country */}
        <div>
          <label
            htmlFor="geo-select-country"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {pDict.countryLabel} *
          </label>
          <select
            id="geo-select-country"
            value={formData.countryName || 'فلسطين (غزة والضفة)'}
            onChange={(e) => {
              const selectedCountry = e.target.value;
              onUpdateField('countryName', selectedCountry);
              const localizedLabel = getLocalizedCountryLabel(selectedCountry, effectiveLang);
              const suggestedLoc = suggestLocationFromCountry(localizedLabel, formData.location);
              if (suggestedLoc && (!formData.location || formData.location.includes(' - '))) {
                onUpdateField('location', suggestedLoc);
              }
            }}
            className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {availableCountries.map((c) => (
              <option key={c} value={c} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                📍 {getLocalizedCountryLabel(c, effectiveLang)}
              </option>
            ))}
          </select>
        </div>

        {/* Crisis Nature */}
        <div>
          <label
            htmlFor="geo-select-crisis"
            className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            {pDict.crisisNatureLabel} *
          </label>
          <select
            id="geo-select-crisis"
            value={formData.crisisNature || 'WAR_CONFLICT'}
            onChange={(e) => onUpdateField('crisisNature', e.target.value as CrisisNatureType)}
            className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {crisisGroups.map((grp) => (
              <optgroup
                key={grp.group}
                label={`${grp.icon} ${getLocalizedCrisisGroupLabel(grp.group, effectiveLang)}`}
                className="bg-[#F4EFE6] dark:bg-slate-900 text-slate-800 dark:text-slate-300 font-bold"
              >
                {grp.items.map((cr) => (
                  <option
                    key={cr.code}
                    value={cr.code}
                    className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-normal py-1"
                  >
                    {getLocalizedCrisisNatureLabel(cr.code, effectiveLang)}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* Unified Precision Field Location (City / Neighborhood / Camp) */}
      <div className="pt-2.5 border-t border-stone-200 dark:border-slate-800/80">
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor="geo-input-location"
            className="block text-[11px] font-medium text-slate-700 dark:text-slate-300"
          >
            {pDict.fieldLocationLabel} *
          </label>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
            {pDict.fieldLocationLinkedBadge}
          </span>
        </div>
        <input
          id="geo-input-location"
          type="text"
          required
          value={formData.location}
          onChange={(e) => onUpdateField('location', e.target.value)}
          placeholder={`${pDict.fieldLocationPlaceholderPrefix} ${activeCountryDisplay} - ...`}
          className="w-full bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 font-medium transition"
        />
        <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
          {pDict.fieldLocationHelper}
        </p>
      </div>
    </div>
  );
};
