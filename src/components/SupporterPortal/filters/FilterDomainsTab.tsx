import React from 'react';
import { HeartHandshake, Video } from 'lucide-react';
import { VolunteerWorkDomain, IndividualContentDomain } from '../../../types';
import { VOLUNTEER_WORK_DOMAINS, INDIVIDUAL_CONTENT_DOMAINS } from '../../../lib/geoData';

interface FilterDomainsTabProps {
  isAr: boolean;
  selectedVolunteerDomain?: VolunteerWorkDomain | 'ALL';
  setSelectedVolunteerDomain?: (v: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  setSelectedContentDomain?: (c: IndividualContentDomain | 'ALL') => void;
}

export const FilterDomainsTab: React.FC<FilterDomainsTabProps> = React.memo(({
  isAr,
  selectedVolunteerDomain = 'ALL',
  setSelectedVolunteerDomain,
  selectedContentDomain = 'ALL',
  setSelectedContentDomain,
}) => {
  return (
    <div className="space-y-3 pt-1 animate-fade-in">
      {/* Volunteer Work Domains */}
      <div>
        <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-teal-400" />
            <span>
              {isAr ? 'تخصصات المبادرات الإنسانية والتطوعية' : 'Volunteer Initiative Domains'}
            </span>
          </span>
          {selectedVolunteerDomain !== 'ALL' && setSelectedVolunteerDomain && (
            <button
              type="button"
              onClick={() => setSelectedVolunteerDomain('ALL')}
              className="text-[10px] text-teal-400 hover:underline cursor-pointer"
            >
              {isAr ? 'عرض الكل' : 'Show All'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedVolunteerDomain && setSelectedVolunteerDomain('ALL')}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedVolunteerDomain === 'ALL'
                ? 'bg-teal-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {isAr ? 'كافة مجالات المبادرات' : 'All Volunteer Domains'}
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
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span className="text-sm shrink-0">{domain.icon}</span>
                <span>{isAr ? domain.nameAr : domain.nameEn}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Creator Content Domains */}
      <div className="pt-1 border-t border-slate-800/60">
        <div className="text-[11px] text-slate-400 font-bold flex items-center justify-between mb-1.5">
          <span className="flex items-center gap-1.5">
            <Video className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {isAr ? 'تخصصات صناع المحتوى والتوثيق الميداني' : 'Individual Creator Content Domains'}
            </span>
          </span>
          {selectedContentDomain !== 'ALL' && setSelectedContentDomain && (
            <button
              type="button"
              onClick={() => setSelectedContentDomain('ALL')}
              className="text-[10px] text-cyan-400 hover:underline cursor-pointer"
            >
              {isAr ? 'عرض الكل' : 'Show All'}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          <button
            type="button"
            onClick={() => setSelectedContentDomain && setSelectedContentDomain('ALL')}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer touch-manipulation min-h-[38px] active:scale-95 text-xs font-bold ${
              selectedContentDomain === 'ALL'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
            }`}
          >
            {isAr ? 'كافة مجالات التوثيق' : 'All Creator Domains'}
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
                    ? 'bg-cyan-500 text-slate-950 shadow-md'
                    : 'bg-slate-950 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <span className="text-sm shrink-0">{domain.icon}</span>
                <span>{isAr ? domain.nameAr : domain.nameEn}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

FilterDomainsTab.displayName = 'FilterDomainsTab';
