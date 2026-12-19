import React, { useCallback, useMemo } from 'react';
import { AlertTriangle, ChevronDown, Compass, Layers, MapPin } from 'lucide-react';

import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  Language,
} from '../../types';
import {
  CONTINENTS,
  GeopoliticalRegionDefinition,
  VOLUNTEER_WORK_DOMAINS,
  INDIVIDUAL_CONTENT_DOMAINS,
  getCrisisGroups,
  getCrisisNaturesByGroup,
} from '../../lib/geoData';
import { translations } from '../../lib/i18n';
import { getLocalizedCountryLabel } from '../../lib/i18n/publisher/countryLabels';
import {
  getLocalizedContinentLabel,
  getLocalizedCrisisGroupLabel,
  getLocalizedCrisisNatureLabel,
  getLocalizedRegionLabel,
} from '../../lib/i18n/publisher/geoLabels';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { DomainFieldDropdown } from './DomainFieldDropdown';

interface GeographicDropdownsGridProps {
  lang: Language;
  selectedEntityType: PublisherEntityType | 'ALL';
  onSelectEntityType?: (type: PublisherEntityType | 'ALL') => void;
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  selectedContinent: ContinentCode | 'ALL';
  onSelectContinent: (continent: ContinentCode | 'ALL') => void;
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  onSelectGeopoliticalRegion: (region: GeopoliticalRegionCode | 'ALL') => void;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  availableCountries: string[];
  availableRegions: GeopoliticalRegionDefinition[];
  selectedCrisisNature: CrisisNatureType | 'ALL';
  onSelectCrisisNature: (crisis: CrisisNatureType | 'ALL') => void;
  creatorDomainCounts?: Record<string, number>;
  volunteerDomainCounts?: Record<string, number>;
  countryPublisherCounts?: Record<string, number>;
  crisisNatureCounts?: Record<string, number>;
  continentPublisherCounts?: Record<string, number>;
  regionPublisherCounts?: Record<string, number>;
  hideCountryDropdown?: boolean;
}

export const GeographicDropdownsGrid: React.FC<GeographicDropdownsGridProps> = React.memo(({
  lang,
  selectedEntityType,
  onSelectEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
  selectedContinent,
  onSelectContinent,
  selectedGeopoliticalRegion,
  onSelectGeopoliticalRegion,
  selectedCountry,
  onSelectCountry,
  availableCountries,
  availableRegions,
  selectedCrisisNature,
  onSelectCrisisNature,
  creatorDomainCounts = {},
  volunteerDomainCounts = {},
  countryPublisherCounts = {},
  crisisNatureCounts = {},
  continentPublisherCounts = {},
  regionPublisherCounts = {},
  hideCountryDropdown = false,
}) => {
  const t = translations[lang] || translations.ar;

  const { activeCreatorDomainsCount, totalCreatorsCount } = useMemo(() => {
    const active = INDIVIDUAL_CONTENT_DOMAINS.filter(
      (d) => (creatorDomainCounts[d.code] || 0) > 0
    ).length;
    const total = Object.values(creatorDomainCounts).reduce((a, b) => a + b, 0);
    return { activeCreatorDomainsCount: active, totalCreatorsCount: total };
  }, [creatorDomainCounts]);

  const { activeVolunteerDomainsCount, totalVolunteersCount } = useMemo(() => {
    const active = VOLUNTEER_WORK_DOMAINS.filter(
      (d) => (volunteerDomainCounts[d.code] || 0) > 0
    ).length;
    const total = Object.values(volunteerDomainCounts).reduce((a, b) => a + b, 0);
    return { activeVolunteerDomainsCount: active, totalVolunteersCount: total };
  }, [volunteerDomainCounts]);

  const crisisGroupsWithActiveItems = useMemo(() => {
    return getCrisisGroups()
      .map((grp) => {
        const groupItems = getCrisisNaturesByGroup(grp.group);
        const activeGroupItems = groupItems.filter(
          (crisis) => crisis.code === selectedCrisisNature || (crisisNatureCounts[crisis.code] || 0) > 0
        );
        return { grp, activeGroupItems };
      })
      .filter((item) => item.activeGroupItems.length > 0);
  }, [selectedCrisisNature, crisisNatureCounts]);

  const handleCreatorFieldChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (onSelectContentDomain) {
        onSelectContentDomain(e.target.value as IndividualContentDomain | 'ALL');
      }
    },
    [onSelectContentDomain]
  );

  const handleVolunteerFieldChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectVolunteerDomain(e.target.value as VolunteerWorkDomain | 'ALL');
    },
    [onSelectVolunteerDomain]
  );

  const handleCombinedFieldChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === 'ALL') {
        onSelectVolunteerDomain('ALL');
        if (onSelectContentDomain) onSelectContentDomain('ALL');
        if (onSelectEntityType) onSelectEntityType('ALL');
      } else if (val.startsWith('VOLUNTEER:')) {
        if (onSelectContentDomain) onSelectContentDomain('ALL');
        onSelectVolunteerDomain(val.replace('VOLUNTEER:', '') as VolunteerWorkDomain);
        if (onSelectEntityType) onSelectEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
      } else if (val.startsWith('CREATOR:')) {
        onSelectVolunteerDomain('ALL');
        if (onSelectContentDomain) {
          onSelectContentDomain(val.replace('CREATOR:', '') as IndividualContentDomain);
        }
        if (onSelectEntityType) onSelectEntityType('INDIVIDUAL_CREATOR');
      }
    },
    [onSelectVolunteerDomain, onSelectContentDomain, onSelectEntityType]
  );

  const handleContinentChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectContinent(e.target.value as ContinentCode | 'ALL');
    },
    [onSelectContinent]
  );

  const handleRegionChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectGeopoliticalRegion(e.target.value as GeopoliticalRegionCode | 'ALL');
    },
    [onSelectGeopoliticalRegion]
  );

  const handleCountryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectCountry(e.target.value);
    },
    [onSelectCountry]
  );

  const handleCrisisChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onSelectCrisisNature(e.target.value as CrisisNatureType | 'ALL');
    },
    [onSelectCrisisNature]
  );

  const countryDropdownLabel =
    selectedEntityType === 'INDIVIDUAL_CREATOR'
      ? t.geoDropCountryCreatorLabel
      : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? t.geoDropCountryVolunteerLabel
      : t.geoDropCountryDefaultLabel;

  const activeRegionCountriesCount =
    availableCountries.filter((c) => (countryPublisherCounts[c] || 0) > 0).length ||
    availableCountries.length;

  const countryAllOptionLabel =
    selectedGeopoliticalRegion !== 'ALL'
      ? formatI18nTemplate(t.geoDropAllCountriesRegion, { count: activeRegionCountriesCount })
      : selectedEntityType === 'INDIVIDUAL_CREATOR'
      ? t.geoDropAllCountriesCreator
      : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? t.geoDropAllCountriesVolunteer
      : t.geoDropAllCountriesDefault;

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${hideCountryDropdown ? 'lg:grid-cols-4' : 'lg:grid-cols-5'} gap-2.5`}>
      {/* Dropdown 1: Field / Domain */}
      <DomainFieldDropdown
        lang={lang}
        selectedEntityType={selectedEntityType}
        selectedVolunteerDomain={selectedVolunteerDomain}
        selectedContentDomain={selectedContentDomain}
        activeCreatorDomainsCount={activeCreatorDomainsCount}
        totalCreatorsCount={totalCreatorsCount}
        activeVolunteerDomainsCount={activeVolunteerDomainsCount}
        totalVolunteersCount={totalVolunteersCount}
        creatorDomainCounts={creatorDomainCounts}
        volunteerDomainCounts={volunteerDomainCounts}
        onCreatorFieldChange={handleCreatorFieldChange}
        onVolunteerFieldChange={handleVolunteerFieldChange}
        onCombinedFieldChange={handleCombinedFieldChange}
      />

      {/* Dropdown 2: Continent */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 select-none">
          <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span id="geo-dropdown-label-continent">{t.geoDropContinentLabel}</span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-continent"
            value={selectedContinent}
            onChange={handleContinentChange}
            className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedContinent !== 'ALL'
                ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/30 dark:text-emerald-200 ring-1 ring-emerald-500/30 dark:ring-emerald-500/40'
                : 'bg-white border-stone-300 text-slate-800 hover:border-emerald-500 focus:border-emerald-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-emerald-500/60 dark:focus:border-emerald-500 dark:text-slate-200'
            }`}
          >
            <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">🌍 {t.geoDropAllContinents}</option>
            {CONTINENTS.map((cont) => (
              <option key={cont.code} value={cont.code} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                {cont.icon} {getLocalizedContinentLabel(cont.code, lang)} ({continentPublisherCounts[cont.code] || 0})
              </option>
            ))}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Dropdown 3: Geopolitical Region */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 select-none">
          <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span id="geo-dropdown-label-region">{t.geoDropRegionLabel}</span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-region"
            value={selectedGeopoliticalRegion}
            onChange={handleRegionChange}
            className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedGeopoliticalRegion !== 'ALL'
                ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-sky-400 dark:bg-sky-950/30 dark:text-sky-200 ring-1 ring-sky-500/30 dark:ring-sky-500/40'
                : 'bg-white border-stone-300 text-slate-800 hover:border-sky-500 focus:border-sky-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-sky-500/60 dark:focus:border-sky-500 dark:text-slate-200'
            }`}
          >
            <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">🌐 {t.geoDropAllRegions}</option>
            {selectedContinent === 'ALL' ? (
              CONTINENTS.map((cont) => {
                const regionsInCont = availableRegions.filter(
                  (r) =>
                    r.continentCode === cont.code &&
                    (r.code === selectedGeopoliticalRegion || (regionPublisherCounts[r.code] || 0) > 0)
                );
                if (regionsInCont.length === 0) return null;
                return (
                  <optgroup
                    key={cont.code}
                    label={`${cont.icon} ${getLocalizedContinentLabel(cont.code, lang)}`}
                    className="bg-stone-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300 font-bold"
                  >
                    {regionsInCont.map((region) => (
                      <option key={region.code} value={region.code} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white font-normal">
                        {getLocalizedRegionLabel(region.code, lang)} ({regionPublisherCounts[region.code] || 0})
                      </option>
                    ))}
                  </optgroup>
                );
              })
            ) : (
              availableRegions
                .filter((r) => r.code === selectedGeopoliticalRegion || (regionPublisherCounts[r.code] || 0) > 0)
                .map((region) => (
                  <option key={region.code} value={region.code} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                    {getLocalizedRegionLabel(region.code, lang)} ({regionPublisherCounts[region.code] || 0})
                  </option>
                ))
            )}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Dropdown 4: Cascading Country (hidden when rendered in primary compact bar) */}
      {!hideCountryDropdown && (
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 select-none">
            <MapPin className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span id="geo-dropdown-label-country">{countryDropdownLabel}</span>
          </label>
          <div className="relative">
            <select
              id="geo-dropdown-select-country"
              value={selectedCountry}
              onChange={handleCountryChange}
              className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
                selectedCountry !== 'ALL'
                  ? 'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400 dark:bg-rose-950/30 dark:text-rose-200 ring-1 ring-rose-500/30 dark:ring-rose-500/40'
                  : 'bg-white border-stone-300 text-slate-800 hover:border-rose-500 focus:border-rose-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-rose-500/60 dark:focus:border-rose-500 dark:text-slate-200'
              }`}
            >
              <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">🏳️ {countryAllOptionLabel}</option>
              {availableCountries
                .filter((c) => c === selectedCountry || (countryPublisherCounts[c] || 0) > 0)
                .map((cName, idx) => (
                  <option key={idx} value={cName} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                    📍 {getLocalizedCountryLabel(cName, lang)} ({countryPublisherCounts[cName] || 0})
                  </option>
                ))}
            </select>
            <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Dropdown 5: Crisis Nature */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 select-none">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span id="geo-dropdown-label-crisis">{t.geoDropCrisisLabel}</span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-crisis"
            value={selectedCrisisNature}
            onChange={handleCrisisChange}
            className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedCrisisNature !== 'ALL'
                ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/30 dark:text-amber-200 ring-1 ring-amber-500/30 dark:ring-amber-500/40'
                : 'bg-white border-stone-300 text-slate-800 hover:border-amber-500 focus:border-amber-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-amber-500/60 dark:focus:border-amber-500 dark:text-slate-200'
            }`}
          >
            <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">✨ {t.geoDropAllCrises}</option>
            {crisisGroupsWithActiveItems.map(({ grp, activeGroupItems }) => (
              <optgroup
                key={grp.group}
                label={`${grp.icon} ${getLocalizedCrisisGroupLabel(grp.group, lang)}`}
                className="bg-stone-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200 font-bold"
              >
                {activeGroupItems.map((crisis) => (
                  <option
                    key={crisis.code}
                    value={crisis.code}
                    className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white font-normal py-1"
                  >
                    {getLocalizedCrisisNatureLabel(crisis.code, lang)} ({crisisNatureCounts[crisis.code] || 0})
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
});

GeographicDropdownsGrid.displayName = 'GeographicDropdownsGrid';
