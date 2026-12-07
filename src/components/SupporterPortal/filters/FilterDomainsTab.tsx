import React from 'react';
import { HeartHandshake, Video } from 'lucide-react';
import { VolunteerWorkDomain, IndividualContentDomain, Language } from '../../../types';
import { VOLUNTEER_WORK_DOMAINS, INDIVIDUAL_CONTENT_DOMAINS } from '../../../lib/geoData';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import {
  getLocalizedCreatorDomainLabel,
  getLocalizedVolunteerDomainLabel,
  resolveUiLang,
} from '../../../lib/i18n/bundles/bundle3a';

interface FilterDomainsTabProps {
  isAr: boolean;
  lang?: Language;
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  setSelectedVolunteerDomain?: (v: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  setSelectedContentDomain?: (c: IndividualContentDomain | 'ALL') => void;
}

export const FilterDomainsTab: React.FC<FilterDomainsTabProps> = React.memo(({
  isAr,
  lang,
  selectedVolunteerDomain = 'ALL',
  setSelectedVolunteerDomain,
  selectedContentDomain = 'ALL',
  setSelectedContentDomain,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* Volunteer Work Domains */}
      <div>
        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>{s.flVolDomainsTitle}</span>
          </span>
          {selectedVolunteerDomain !== 'ALL' && setSelectedVolunteerDomain && (
            <button
              type="button"
              onClick={() => setSelectedVolunteerDomain('ALL')}
              className="text-[10px] text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              {s.flShowAllBtn}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedVolunteerDomain && setSelectedVolunteerDomain('ALL')}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedVolunteerDomain === 'ALL'
                ? 'bg-[#7030A0] text-white shadow-md'
                : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {s.flAllVolDomainsBtn}
          </button>
          {VOLUNTEER_WORK_DOMAINS.map((domain) => {
            const isSelected = selectedVolunteerDomain === domain.code;
            return (
              <button
                key={domain.code}
                type="button"
                onClick={() => setSelectedVolunteerDomain && setSelectedVolunteerDomain(domain.code)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#7030A0] text-white shadow-md'
                    : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <span className="text-sm shrink-0">{domain.icon}</span>
                <span>{getLocalizedVolunteerDomainLabel(domain.code, resolvedLang)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Creator Content Domains */}
      <div className="pt-1 border-t border-stone-200 dark:border-slate-800/60">
        <div className="text-[11px] text-slate-600 dark:text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{s.flCreatorDomainsTitle}</span>
          </span>
          {selectedContentDomain !== 'ALL' && setSelectedContentDomain && (
            <button
              type="button"
              onClick={() => setSelectedContentDomain('ALL')}
              className="text-[10px] text-cyan-700 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              {s.flShowAllBtn}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedContentDomain && setSelectedContentDomain('ALL')}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedContentDomain === 'ALL'
                ? 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-md'
                : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
            }`}
          >
            {s.flAllCreatorDomainsBtn}
          </button>
          {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
            const isSelected = selectedContentDomain === domain.code;
            return (
              <button
                key={domain.code}
                type="button"
                onClick={() => setSelectedContentDomain && setSelectedContentDomain(domain.code)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-cyan-600 dark:bg-cyan-500 text-white dark:text-slate-950 shadow-md'
                    : 'bg-[#70AD47] text-slate-950 hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                <span className="text-sm shrink-0">{domain.icon}</span>
                <span>{getLocalizedCreatorDomainLabel(domain.code, resolvedLang)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

FilterDomainsTab.displayName = 'FilterDomainsTab';
