import React from 'react';
import { Globe } from 'lucide-react';
import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
} from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { useGeoHierarchy } from '../../hooks/useGeoHierarchy';
import { suggestLocationFromCountry } from '../../services/publisherValidationService';

interface PublisherGeoCrisisSectionProps {
  formData: PublisherFormData;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  isAr: boolean;
}

/**
 * PublisherGeoCrisisSection
 * Sovereign UI Component - Handles Geopolitical classification, crisis categorization,
 * and field precision location mapping according to HCDS directives.
 * [CMD-2026-0919-CASCADING-GEO-HIERARCHY-RESILIENCE-025]
 * Features: Cascading State Resilience, Visual Neutral Polish, Full WCAG 2.1 AA (A11y).
 */
export const PublisherGeoCrisisSection: React.FC<PublisherGeoCrisisSectionProps> = ({
  formData,
  onUpdateField,
  isAr,
}) => {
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

  return (
    <div
      id="publisher-geo-crisis-section"
      className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3"
    >
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
          <Globe className="w-4 h-4 text-emerald-400" />
          <span>
            {isAr
              ? 'التصنيف الجغرافي الدولي وطبيعة الأزمة الإنسانية'
              : 'Global Geopolitical & Crisis Nature Classification'}
          </span>
        </div>
        <span className="text-[10px] text-slate-400 font-medium">
          📍 {formData.countryName?.replace(/\s*\(.*?\)/, '').trim() || (isAr ? 'فلسطين' : 'Palestine')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Continent */}
        <div>
          <label
            htmlFor="geo-select-continent"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            {isAr ? 'القارة' : 'Continent'} *
          </label>
          <select
            id="geo-select-continent"
            value={formData.continent || 'ASIA'}
            onChange={(e) => {
              const newContinent = e.target.value as ContinentCode;
              onUpdateField('continent', newContinent);
              // Handle cascading region update with instant synchronization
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
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {continents.map((cont) => (
              <option key={cont.code} value={cont.code}>
                {cont.icon} {isAr ? cont.nameAr : cont.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Geopolitical Region */}
        <div>
          <label
            htmlFor="geo-select-region"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            {isAr ? 'الإقليم الجيوسياسي' : 'Geopolitical Region'} *
          </label>
          <select
            id="geo-select-region"
            value={formData.geopoliticalRegion || 'MIDDLE_EAST_LEVANT'}
            onChange={(e) => {
              const newRegion = e.target.value as GeopoliticalRegionCode;
              onUpdateField('geopoliticalRegion', newRegion);
              // Cascading State Resilience: Preserve current country if it exists in the new region!
              const regionMatch = availableRegions.find((r) => r.code === newRegion);
              const regionCountries = regionMatch?.countries || [];
              if (regionCountries.length > 0) {
                if (!regionCountries.includes(formData.countryName || '')) {
                  onUpdateField('countryName', regionCountries[0]);
                }
              }
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {availableRegions.map((reg) => (
              <option key={reg.code} value={reg.code}>
                {isAr ? reg.nameAr : reg.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Cascading Country */}
        <div>
          <label
            htmlFor="geo-select-country"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            {isAr ? 'الدولة / الموطن' : 'Country / Territory'} *
          </label>
          <select
            id="geo-select-country"
            value={formData.countryName || 'فلسطين (غزة والضفة)'}
            onChange={(e) => {
              const selectedCountry = e.target.value;
              onUpdateField('countryName', selectedCountry);
              const suggestedLoc = suggestLocationFromCountry(selectedCountry, formData.location);
              if (suggestedLoc && (!formData.location || formData.location.includes(' - '))) {
                onUpdateField('location', suggestedLoc);
              }
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {availableCountries.map((c, idx) => (
              <option key={idx} value={c}>
                📍 {c}
              </option>
            ))}
          </select>
        </div>

        {/* Crisis Nature */}
        <div>
          <label
            htmlFor="geo-select-crisis"
            className="block text-[11px] font-medium text-slate-400 mb-1"
          >
            {isAr ? 'طبيعة الأزمة / سبب الدعم' : 'Crisis Nature / Cause'} *
          </label>
          <select
            id="geo-select-crisis"
            value={formData.crisisNature || 'WAR_CONFLICT'}
            onChange={(e) => onUpdateField('crisisNature', e.target.value as CrisisNatureType)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer transition"
          >
            {crisisGroups.map((grp) => (
              <optgroup
                key={grp.group}
                label={`${grp.icon} ${isAr ? grp.nameAr : grp.nameEn}`}
                className="bg-slate-900 text-slate-300 font-bold"
              >
                {grp.items.map((cr) => (
                  <option
                    key={cr.code}
                    value={cr.code}
                    className="bg-slate-950 text-white font-normal py-1"
                  >
                    {isAr ? cr.nameAr : cr.nameEn}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* Unified Precision Field Location (City / Neighborhood / Camp) */}
      <div className="pt-2.5 border-t border-slate-800/80">
        <div className="flex items-center justify-between mb-1">
          <label
            htmlFor="geo-input-location"
            className="block text-[11px] font-medium text-slate-300"
          >
            {isAr ? 'المدينة / الحي أو المخيم الميداني (التحديد الميداني الدقيق)' : 'City / Neighborhood / Camp (Field Precision)'} *
          </label>
          <span className="text-[10px] text-emerald-400 font-medium">
            {isAr ? '📍 يدمج مع الدولة ويظهر على بطاقة القناة' : '📍 Linked to country & displayed on card'}
          </span>
        </div>
        <input
          id="geo-input-location"
          type="text"
          required
          value={formData.location}
          onChange={(e) => onUpdateField('location', e.target.value)}
          placeholder={
            isAr
              ? `مثال: ${formData.countryName ? formData.countryName.replace(/\s*\(.*?\)/, '').trim() : 'فلسطين'} - خانيونس / مخيم جباليا / أو بحري`
              : 'e.g. North Gaza - Jabalia Camp / Khartoum - Bahri'
          }
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium transition"
        />
        <p className="text-[10px] text-slate-400 mt-1">
          {isAr
            ? 'يستخدم هذا التحديد الميداني لتوجيه الداعمين بدقة للبؤر الساخنة، ولتمكين لجان التدقيق الميداني من مطابقة التغطية.'
            : 'Used to guide supporters to active hotspots and enable verification auditors to confirm field coverage.'}
        </p>
      </div>
    </div>
  );
};
