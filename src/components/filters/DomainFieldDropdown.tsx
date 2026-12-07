import React from 'react';
import { ChevronDown, HeartHandshake, Layers, Sparkles } from 'lucide-react';
import type {
  IndividualContentDomain,
  Language,
  PublisherEntityType,
  VolunteerWorkDomain,
} from '../../types';
import { INDIVIDUAL_CONTENT_DOMAINS, VOLUNTEER_WORK_DOMAINS } from '../../lib/geoData';
import { translations } from '../../lib/i18n';
import {
  formatI18nTemplate,
  getLocalizedCreatorDomainLabel,
  getLocalizedVolunteerDomainLabel,
} from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';

export interface DomainFieldDropdownProps {
  lang: Language;
  selectedEntityType: PublisherEntityType | 'ALL';
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  selectedContentDomain: IndividualContentDomain | 'ALL';
  activeCreatorDomainsCount: number;
  totalCreatorsCount: number;
  activeVolunteerDomainsCount: number;
  totalVolunteersCount: number;
  creatorDomainCounts: Record<string, number>;
  volunteerDomainCounts: Record<string, number>;
  onCreatorFieldChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onVolunteerFieldChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  onCombinedFieldChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

export const DomainFieldDropdown: React.FC<DomainFieldDropdownProps> = React.memo(({
  lang,
  selectedEntityType,
  selectedVolunteerDomain,
  selectedContentDomain,
  activeCreatorDomainsCount,
  totalCreatorsCount,
  activeVolunteerDomainsCount,
  totalVolunteersCount,
  creatorDomainCounts,
  volunteerDomainCounts,
  onCreatorFieldChange,
  onVolunteerFieldChange,
  onCombinedFieldChange,
}) => {
  const t = translations[lang] || translations.ar;

  if (selectedEntityType === 'INDIVIDUAL_CREATOR') {
    return (
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-sky-700 dark:text-blue-300 flex items-center gap-1.5 select-none">
          <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-blue-400 shrink-0" />
          <span id="geo-dropdown-label-field-creator">
            {formatI18nTemplate(t.geoDropCreatorLabel, {
              active: activeCreatorDomainsCount,
              total: INDIVIDUAL_CONTENT_DOMAINS.length,
            })}
          </span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-field-creator"
            value={selectedContentDomain}
            onChange={onCreatorFieldChange}
            className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedContentDomain !== 'ALL'
                ? 'border-sky-500 bg-sky-50 text-sky-900 dark:border-blue-400 dark:bg-blue-950/30 dark:text-blue-200 ring-1 ring-sky-500/30 dark:ring-blue-500/40'
                : 'bg-white border-stone-300 text-slate-800 hover:border-sky-500 focus:border-sky-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-blue-500/60 dark:focus:border-blue-500 dark:text-slate-200'
            }`}
          >
            <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
              🌟 {formatI18nTemplate(t.geoDropAllCreators, { total: totalCreatorsCount })}
            </option>
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => (
              <option key={domain.code} value={domain.code} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                {domain.icon} {getLocalizedCreatorDomainLabel(domain.code, lang)} ({creatorDomainCounts[domain.code] || 0})
              </option>
            ))}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        </div>
      </div>
    );
  }

  if (selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE') {
    return (
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5 select-none">
          <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span id="geo-dropdown-label-field-volunteer">
            {formatI18nTemplate(t.geoDropVolunteerLabel, {
              active: activeVolunteerDomainsCount,
              total: VOLUNTEER_WORK_DOMAINS.length,
            })}
          </span>
        </label>
        <div className="relative">
          <select
            id="geo-dropdown-select-field-volunteer"
            value={selectedVolunteerDomain}
            onChange={onVolunteerFieldChange}
            className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
              selectedVolunteerDomain !== 'ALL'
                ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/30 dark:text-amber-200 ring-1 ring-amber-500/30 dark:ring-amber-500/40'
                : 'bg-white border-stone-300 text-slate-800 hover:border-amber-500 focus:border-amber-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-amber-500/60 dark:focus:border-amber-500 dark:text-slate-200'
            }`}
          >
            <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
              🤝 {formatI18nTemplate(t.geoDropAllVolunteers, { total: totalVolunteersCount })}
            </option>
            {VOLUNTEER_WORK_DOMAINS.map((domain) => (
              <option key={domain.code} value={domain.code} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
                {domain.icon} {getLocalizedVolunteerDomainLabel(domain.code, lang)} ({volunteerDomainCounts[domain.code] || 0})
              </option>
            ))}
          </select>
          <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5 select-none">
        <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span id="geo-dropdown-label-field-all">
          {formatI18nTemplate(t.geoDropCombinedLabel, {
            active: activeCreatorDomainsCount + activeVolunteerDomainsCount,
            total: INDIVIDUAL_CONTENT_DOMAINS.length + VOLUNTEER_WORK_DOMAINS.length,
          })}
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
          onChange={onCombinedFieldChange}
          className={`w-full appearance-none border rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none transition cursor-pointer pr-9 shadow-inner ${
            selectedVolunteerDomain !== 'ALL' || selectedContentDomain !== 'ALL'
              ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/30 dark:text-emerald-200 ring-1 ring-emerald-500/30 dark:ring-emerald-500/40'
              : 'bg-white border-stone-300 text-slate-800 hover:border-emerald-500 focus:border-emerald-500 dark:bg-slate-950/90 dark:border-slate-700/80 dark:hover:border-emerald-500/60 dark:focus:border-emerald-500 dark:text-slate-200'
          }`}
        >
          <option value="ALL" className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white">
            🌐 {formatI18nTemplate(t.geoDropAllDomains, { total: totalCreatorsCount + totalVolunteersCount })}
          </option>
          <optgroup
            label={formatI18nTemplate(t.geoDropOptgroupCreators, {
              active: activeCreatorDomainsCount,
              total: INDIVIDUAL_CONTENT_DOMAINS.length,
            })}
            className="bg-stone-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300 font-bold"
          >
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => (
              <option key={`cr-${domain.code}`} value={`CREATOR:${domain.code}`} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-normal">
                {domain.icon} {getLocalizedCreatorDomainLabel(domain.code, lang)} ({creatorDomainCounts[domain.code] || 0})
              </option>
            ))}
          </optgroup>
          <optgroup
            label={formatI18nTemplate(t.geoDropOptgroupVolunteers, {
              active: activeVolunteerDomainsCount,
              total: VOLUNTEER_WORK_DOMAINS.length,
            })}
            className="bg-stone-100 text-slate-800 dark:bg-slate-900 dark:text-slate-300 font-bold"
          >
            {VOLUNTEER_WORK_DOMAINS.map((domain) => (
              <option key={`vol-${domain.code}`} value={`VOLUNTEER:${domain.code}`} className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-normal">
                {domain.icon} {getLocalizedVolunteerDomainLabel(domain.code, lang)} ({volunteerDomainCounts[domain.code] || 0})
              </option>
            ))}
          </optgroup>
        </select>
        <ChevronDown className="absolute left-3 rtl:left-3 rtl:right-auto ltr:right-3 ltr:left-auto top-3 w-4 h-4 text-slate-500 dark:text-slate-400 pointer-events-none" />
      </div>
    </div>
  );
});

DomainFieldDropdown.displayName = 'DomainFieldDropdown';
