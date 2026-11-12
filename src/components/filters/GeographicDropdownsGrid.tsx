import React, { useCallback, useMemo } from 'react';
import { AlertTriangle, ChevronDown, Compass, HeartHandshake, Layers, MapPin, Sparkles } from 'lucide-react';

import {
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  Language,
} from '../../types';
import { CONTINENTS, GeopoliticalRegionDefinition, VOLUNTEER_WORK_DOMAINS, INDIVIDUAL_CONTENT_DOMAINS, getCrisisGroups, getCrisisNaturesByGroup } from '../../lib/geoData';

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
}) => {
  const isAr = lang === 'ar';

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

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
      {/* Dropdown 1: Field / Domain */}
      {selectedEntityType === 'INDIVIDUAL_CREATOR' ? (
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-blue-300 flex items-center gap-1.5 select-none">
            <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span id="geo-dropdown-label-field-creator">
              {isAr
                ? `1. مجال محتوى صانع المحتوى (${activeCreatorDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length}):`
                : `1. Creator Domain (${activeCreatorDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length}):`}
            </span>
          </label>
          <div className="relative">
            <select
              id="geo-dropdown-select-field-creator"
              value={selectedContentDomain}
              onChange={handleCreatorFieldChange}
              className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
                selectedContentDomain !== 'ALL'
                  ? 'border-blue-400 bg-blue-950/30 text-blue-200 shadow-[0_0_15px_rgba(59,130,246,0.25)] ring-1 ring-blue-500/40'
                  : 'border-slate-700/80 hover:border-blue-500/60 focus:border-blue-500 text-slate-200'
              }`}
            >
              <option value="ALL">
                🌟 {isAr ? `كافة مجالات محتوى الأفراد (${totalCreatorsCount} صانع محتوى)` : `All Creator Content Fields (${totalCreatorsCount})`}
              </option>
              {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
                const count = creatorDomainCounts[domain.code] || 0;
                return (
                  <option key={domain.code} value={domain.code}>
                    {domain.icon} {isAr ? domain.nameAr : domain.nameEn} ({count})
                  </option>
                );
              })}
            </select>
            <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      ) : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5 select-none">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span id="geo-dropdown-label-field-volunteer">
              {isAr
                ? `1. مجال المبادرة التطوعية (${activeVolunteerDomainsCount}/${VOLUNTEER_WORK_DOMAINS.length}):`
                : `1. Volunteer Domain (${activeVolunteerDomainsCount}/${VOLUNTEER_WORK_DOMAINS.length}):`}
            </span>
          </label>
          <div className="relative">
            <select
              id="geo-dropdown-select-field-volunteer"
              value={selectedVolunteerDomain}
              onChange={handleVolunteerFieldChange}
              className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
                selectedVolunteerDomain !== 'ALL'
                  ? 'border-amber-400 bg-amber-950/30 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/40'
                  : 'border-slate-700/80 hover:border-amber-500/60 focus:border-amber-500 text-slate-200'
              }`}
            >
              <option value="ALL">
                🤝 {isAr ? `كافة مجالات المبادرات الجماعية (${totalVolunteersCount} مبادرة)` : `All Volunteer Domains (${totalVolunteersCount})`}
              </option>
              {VOLUNTEER_WORK_DOMAINS.map((domain) => {
                const count = volunteerDomainCounts[domain.code] || 0;
                return (
                  <option key={domain.code} value={domain.code}>
                    {domain.icon} {isAr ? domain.nameAr : domain.nameEn} ({count})
                  </option>
                );
              })}
            </select>
            <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      ) : (
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5 select-none">
            <Layers className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span id="geo-dropdown-label-field-all">
              {isAr
                ? `1. مجال المحتوى أو المبادرة (${activeCreatorDomainsCount + activeVolunteerDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length + VOLUNTEER_WORK_DOMAINS.length}):`
                : `1. Field / Work Domain (${activeCreatorDomainsCount + activeVolunteerDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length + VOLUNTEER_WORK_DOMAINS.length}):`}
            </span>
          </label>
          <div className="relative">
            <select
              id="geo-dropdown-select-field-all"
              value={
                selectedVolunteerDomain !== 'ALL'
                  ? `VOLUNTEER:${selectedVolunteerDomain}`
                  : selectedContentDomain !== 'ALL'
                  ? `CREATOR:${selectedContentDomain}`
                  : 'ALL'
              }
              onChange={handleCombinedFieldChange}
              className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
                selectedVolunteerDomain !== 'ALL' || selectedContentDomain !== 'ALL'
                  ? 'border-emerald-400 bg-emerald-950/30 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/40'
                  : 'border-slate-700/80 hover:border-emerald-500/60 focus:border-emerald-500 text-slate-200'
              }`}
            >
              <option value="ALL">
                🌐 {isAr ? `كافة المجالات (${totalCreatorsCount + totalVolunteersCount} ناشط ومبادرة)` : `All Fields & Domains (${totalCreatorsCount + totalVolunteersCount})`}
              </option>
              <optgroup label={isAr ? `👤 مجالات محتوى الأفراد (${activeCreatorDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length})` : `Individual Creator Content Fields (${activeCreatorDomainsCount}/${INDIVIDUAL_CONTENT_DOMAINS.length})`}>
                {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
                  const count = creatorDomainCounts[domain.code] || 0;
                  return (
                    <option key={`cr-${domain.code}`} value={`CREATOR:${domain.code}`}>
                      {domain.icon} {isAr ? domain.nameAr : domain.nameEn} ({count})
                    </option>
                  );
                })}
              </optgroup>
              <optgroup label={isAr ? `👥 مجالات المبادرات الجماعية (${activeVolunteerDomainsCount}/${VOLUNTEER_WORK_DOMAINS.length})` : `Collective Volunteer Initiatives (${activeVolunteerDomainsCount}/${VOLUNTEER_WORK_DOMAINS.length})`}>
                {VOLUNTEER_WORK_DOMAINS.map((domain) => {
                  const count = volunteerDomainCounts[domain.code] || 0;
                  return (
                    <option key={`vol-${domain.code}`} value={`VOLUNTEER:${domain.code}`}>
                      {domain.icon} {isAr ? domain.nameAr : domain.nameEn} ({count})
                    </option>
                  );
                })}
              </optgroup>
            </select>
            <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      )}

      {/* Dropdown 2: Continent (Active & Restored to Sovereign 5-tier Hierarchy) */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5 select-none">
          <Compass className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span id="geo-dropdown-label-continent">
            {isAr ? '2. القارة الجغرافية:' : '2. World Continent:'}
          </span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-continent"
            value={selectedContinent}
            onChange={handleContinentChange}
            className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedContinent !== 'ALL'
                ? 'border-emerald-400 bg-emerald-950/30 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/40'
                : 'border-slate-700/80 hover:border-emerald-500/60 focus:border-emerald-500 text-slate-200'
            }`}
          >
            <option value="ALL">
              🌍 {isAr ? 'جميع القارات (العالم ككل)' : 'All Continents (Worldwide)'}
            </option>
            {CONTINENTS.map((cont) => {
              const count = continentPublisherCounts[cont.code] || 0;
              return (
                <option key={cont.code} value={cont.code}>
                  {cont.icon} {isAr ? `${cont.nameAr} (${count})` : `${cont.nameEn} (${count})`}
                </option>
              );
            })}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Dropdown 3: Geopolitical Region */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5 select-none">
          <Layers className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span id="geo-dropdown-label-region">
            {isAr
              ? `3. الإقليم الجيوسياسي:`
              : `3. Geopolitical Region:`}
          </span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-region"
            value={selectedGeopoliticalRegion}
            onChange={handleRegionChange}
            className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedGeopoliticalRegion !== 'ALL'
                ? 'border-sky-400 bg-sky-950/30 text-sky-200 shadow-[0_0_15px_rgba(14,165,233,0.25)] ring-1 ring-sky-500/40'
                : 'border-slate-700/80 hover:border-sky-500/60 focus:border-sky-500 text-slate-200'
            }`}
          >
            <option value="ALL">
              🌐 {isAr ? `كافة الأقاليم المتاحة` : `All Available Regions`}
            </option>
            {selectedContinent === 'ALL' ? (
              CONTINENTS.map((cont) => {
                const regionsInCont = availableRegions.filter(
                  (r) => r.continentCode === cont.code && (r.code === selectedGeopoliticalRegion || (regionPublisherCounts[r.code] || 0) > 0)
                );
                if (regionsInCont.length === 0) return null;
                return (
                  <optgroup
                    key={cont.code}
                    label={`${cont.icon} ${isAr ? cont.nameAr : cont.nameEn}`}
                    className="bg-slate-900 text-slate-300 font-bold"
                  >
                    {regionsInCont.map((region) => {
                      const count = regionPublisherCounts[region.code] || 0;
                      return (
                        <option key={region.code} value={region.code} className="bg-slate-950 text-white font-normal">
                          {isAr ? region.nameAr : region.nameEn} ({count})
                        </option>
                      );
                    })}
                  </optgroup>
                );
              })
            ) : (
              availableRegions
                .filter((r) => r.code === selectedGeopoliticalRegion || (regionPublisherCounts[r.code] || 0) > 0)
                .map((region) => {
                  const count = regionPublisherCounts[region.code] || 0;
                  return (
                    <option key={region.code} value={region.code}>
                      {isAr ? region.nameAr : region.nameEn} ({count})
                    </option>
                  );
                })
            )}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Dropdown 4: Cascading Country */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5 select-none">
          <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
          <span id="geo-dropdown-label-country">
            {selectedEntityType === 'INDIVIDUAL_CREATOR'
              ? isAr ? '4. دولة النشاط / الإقامة:' : '4. Country of Residence / Activity:'
              : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? isAr ? '4. مسرح العمليات الميداني:' : '4. Field Theater of Operations:'
              : isAr ? '4. الدولة / مسرح العمليات:' : '4. Country / Operations:'}
          </span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-country"
            value={selectedCountry}
            onChange={handleCountryChange}
            className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedCountry !== 'ALL'
                ? 'border-rose-400 bg-rose-950/30 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.25)] ring-1 ring-rose-500/40'
                : 'border-slate-700/80 hover:border-rose-500/60 focus:border-rose-500 text-slate-200'
            }`}
          >
            <option value="ALL">
              🏳️{' '}
              {selectedGeopoliticalRegion !== 'ALL'
                ? isAr
                  ? `كافة دول الإقليم (${availableCountries.filter((c) => (countryPublisherCounts[c] || 0) > 0).length || availableCountries.length} دولة)`
                  : `All Countries in Region (${availableCountries.filter((c) => (countryPublisherCounts[c] || 0) > 0).length || availableCountries.length})`
                : isAr
                ? selectedEntityType === 'INDIVIDUAL_CREATOR'
                  ? 'كافة دول الإقامة والنشاط'
                  : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                  ? 'كافة مسارح العمليات الميدانية'
                  : 'كافة الدول ومسارح العمليات'
                : 'All Countries & Operations'}
            </option>
            {availableCountries
              .filter((c) => c === selectedCountry || (countryPublisherCounts[c] || 0) > 0)
              .map((cName, idx) => {
                const count = countryPublisherCounts[cName] || 0;
                return (
                  <option key={idx} value={cName}>
                    📍 {cName} ({count})
                  </option>
                );
              })}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Dropdown 5: Crisis Nature */}
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5 select-none">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span id="geo-dropdown-label-crisis">{isAr ? '5. طبيعة الأزمة / الكارثة:' : '5. Crisis Nature:'}</span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-crisis"
            value={selectedCrisisNature}
            onChange={handleCrisisChange}
            className={`w-full appearance-none bg-slate-950/90 border text-white rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedCrisisNature !== 'ALL'
                ? 'border-amber-400 bg-amber-950/30 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.25)] ring-1 ring-amber-500/40'
                : 'border-slate-700/80 hover:border-amber-500/60 focus:border-amber-500 text-slate-200'
            }`}
          >
            <option value="ALL">
              ✨ {isAr ? 'جميع أشكال وتصنيفات الأزمات' : 'All Crisis Classifications'}
            </option>
            {crisisGroupsWithActiveItems.map(({ grp, activeGroupItems }) => (
              <optgroup
                key={grp.group}
                label={`${grp.icon} ${isAr ? grp.nameAr : grp.nameEn}`}
                className="bg-slate-900 text-slate-200 font-bold"
              >
                {activeGroupItems.map((crisis) => {
                  const count = crisisNatureCounts[crisis.code] || 0;
                  return (
                    <option
                      key={crisis.code}
                      value={crisis.code}
                      className="bg-slate-950 text-white font-normal py-1"
                    >
                      {isAr ? crisis.nameAr : crisis.nameEn} ({count})
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
});

GeographicDropdownsGrid.displayName = 'GeographicDropdownsGrid';

