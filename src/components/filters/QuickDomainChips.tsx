import React from 'react';
import { Sparkles, HeartHandshake, User, MapPin, X } from 'lucide-react';
import {
  GeopoliticalRegionCode,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
  Language,
} from '../../types';
import { VOLUNTEER_WORK_DOMAINS, INDIVIDUAL_CONTENT_DOMAINS } from '../../lib/geoData';

interface QuickDomainChipsProps {
  lang: Language;
  selectedEntityType: PublisherEntityType | 'ALL';
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
  selectedGeopoliticalRegion: GeopoliticalRegionCode | 'ALL';
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  availableCountries: string[];
  creatorDomainCounts?: Record<string, number>;
  volunteerDomainCounts?: Record<string, number>;
  countryPublisherCounts?: Record<string, number>;
}

export const QuickDomainChips: React.FC<QuickDomainChipsProps> = ({
  lang,
  selectedEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
  selectedGeopoliticalRegion,
  selectedCountry,
  onSelectCountry,
  availableCountries,
  creatorDomainCounts = {},
  volunteerDomainCounts = {},
  countryPublisherCounts = {},
}) => {
  const isAr = lang === 'ar';

  // Calculate active creator domains matching current filters
  const activeCreatorDomainsCount = INDIVIDUAL_CONTENT_DOMAINS.filter(
    (d) => (creatorDomainCounts[d.code] || 0) > 0
  ).length;
  const totalCreatorsCount = Object.values(creatorDomainCounts).reduce((a, b) => a + b, 0);

  // Calculate active volunteer domains matching current filters
  const activeVolunteerDomainsCount = VOLUNTEER_WORK_DOMAINS.filter(
    (d) => (volunteerDomainCounts[d.code] || 0) > 0
  ).length;
  const totalVolunteersCount = Object.values(volunteerDomainCounts).reduce((a, b) => a + b, 0);

  return (
    <div id="quick-domain-and-country-chips-section" className="space-y-3">
      {/* Quick Chips Row: Individual Creator Content vs Volunteer Work Domains */}
      {selectedEntityType === 'INDIVIDUAL_CREATOR' ? (
        <div id="quick-chips-creator-container" className="pt-2 border-t border-slate-800/60 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-sky-300">
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span id="quick-chips-creator-label">
                {isAr
                  ? `الانتقاء السريع لمجالات محتوى الأفراد (${activeCreatorDomainsCount} من ${INDIVIDUAL_CONTENT_DOMAINS.length} متاح بالتصفية):`
                  : `Quick Creator Fields (${activeCreatorDomainsCount} of ${INDIVIDUAL_CONTENT_DOMAINS.length} active in filter):`}
              </span>
            </div>
            {selectedContentDomain !== 'ALL' && (
              <button
                id="quick-chips-clear-creator-btn"
                type="button"
                onClick={() => onSelectContentDomain && onSelectContentDomain('ALL')}
                className="text-[11px] text-sky-400 hover:text-sky-300 transition flex items-center gap-1 font-semibold hover:underline"
              >
                <X className="w-3 h-3" />
                <span>{isAr ? 'عرض الكل' : 'Clear'}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              id="quick-chip-creator-all"
              type="button"
              onClick={() => onSelectContentDomain && onSelectContentDomain('ALL')}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border min-h-[36px] flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                selectedContentDomain === 'ALL'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/60 font-bold shadow-[0_0_12px_rgba(14,165,233,0.2)]'
                  : 'bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              <span>🌟</span>
              <span>{isAr ? 'كافة المجالات' : 'All Fields'}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${selectedContentDomain === 'ALL' ? 'bg-sky-500/40 text-sky-200' : 'bg-slate-800 text-slate-400'}`}>
                {totalCreatorsCount}
              </span>
            </button>
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
              const isSelected = selectedContentDomain === domain.code;
              const count = creatorDomainCounts[domain.code] || 0;
              return (
                <button
                  key={domain.code}
                  id={`quick-chip-creator-${domain.code.toLowerCase()}`}
                  type="button"
                  onClick={() => onSelectContentDomain && onSelectContentDomain(isSelected ? 'ALL' : domain.code)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border min-h-[36px] cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-sky-500 text-white border-sky-400 font-bold shadow-[0_0_12px_rgba(14,165,233,0.35)] scale-[1.02]'
                      : count > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-700/90 hover:border-sky-500/50'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-sm">{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : count > 0
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        : 'bg-slate-800/80 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
        <div id="quick-chips-volunteer-container" className="pt-2 border-t border-slate-800/60 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span id="quick-chips-volunteer-label">
                {isAr
                  ? `الانتقاء السريع لمجالات المبادرات الجماعية (${activeVolunteerDomainsCount} من ${VOLUNTEER_WORK_DOMAINS.length} متاح بالتصفية):`
                  : `Quick Volunteer Domains (${activeVolunteerDomainsCount} of ${VOLUNTEER_WORK_DOMAINS.length} active in filter):`}
              </span>
            </div>
            {selectedVolunteerDomain !== 'ALL' && (
              <button
                id="quick-chips-clear-volunteer-btn"
                type="button"
                onClick={() => onSelectVolunteerDomain('ALL')}
                className="text-[11px] text-amber-400 hover:text-amber-300 transition flex items-center gap-1 font-semibold hover:underline"
              >
                <X className="w-3 h-3" />
                <span>{isAr ? 'عرض الكل' : 'Clear'}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              id="quick-chip-volunteer-all"
              type="button"
              onClick={() => onSelectVolunteerDomain('ALL')}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border min-h-[36px] flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                selectedVolunteerDomain === 'ALL'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 font-bold shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                  : 'bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              <span>🤝</span>
              <span>{isAr ? 'كافة المجالات' : 'All Domains'}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${selectedVolunteerDomain === 'ALL' ? 'bg-amber-500/40 text-amber-200' : 'bg-slate-800 text-slate-400'}`}>
                {totalVolunteersCount}
              </span>
            </button>
            {VOLUNTEER_WORK_DOMAINS.map((domain) => {
              const isSelected = selectedVolunteerDomain === domain.code;
              const count = volunteerDomainCounts[domain.code] || 0;
              return (
                <button
                  key={domain.code}
                  id={`quick-chip-volunteer-${domain.code.toLowerCase()}`}
                  type="button"
                  onClick={() => onSelectVolunteerDomain(isSelected ? 'ALL' : domain.code)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border min-h-[36px] cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_0_12px_rgba(245,158,11,0.35)] scale-[1.02]'
                      : count > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-700/90 hover:border-amber-500/50'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-sm">{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-slate-950/30 text-slate-950'
                        : count > 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800/80 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div id="quick-chips-dual-container" className="pt-2 border-t border-slate-800/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span id="quick-chips-dual-label">
                {isAr ? 'الانتقاء السريع للمجالات التخصصية (الشقان معاً):' : 'Dual-Pillar Quick Domain Filters:'}
              </span>
            </span>
            {(selectedContentDomain !== 'ALL' || selectedVolunteerDomain !== 'ALL') && (
              <button
                id="quick-chips-clear-dual-btn"
                type="button"
                onClick={() => {
                  if (onSelectContentDomain) onSelectContentDomain('ALL');
                  onSelectVolunteerDomain('ALL');
                }}
                className="text-[11px] text-rose-400 hover:text-rose-300 transition flex items-center gap-1 font-semibold hover:underline"
              >
                <X className="w-3 h-3" />
                <span>{isAr ? 'إلغاء التخصيص' : 'Reset All'}</span>
              </button>
            )}
          </div>

          {/* Creators quick chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[10.5px] font-bold text-sky-300 bg-sky-950/80 px-2.5 py-1 rounded-lg border border-sky-500/30 flex items-center gap-1 shadow-sm">
              <User className="w-3 h-3 text-sky-400" />
              <span>{isAr ? 'صناع المحتوى:' : 'Creators:'}</span>
            </span>
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
              const isSelected = selectedContentDomain === domain.code;
              const count = creatorDomainCounts[domain.code] || 0;
              return (
                <button
                  key={domain.code}
                  id={`quick-chip-dual-creator-${domain.code.toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    if (onSelectContentDomain) {
                      onSelectVolunteerDomain('ALL');
                      onSelectContentDomain(isSelected ? 'ALL' : domain.code);
                    }
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border min-h-[34px] cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-sky-500 text-white border-sky-400 font-bold shadow-[0_0_10px_rgba(14,165,233,0.35)] scale-[1.02]'
                      : count > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-700/90 hover:border-sky-500/50'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-xs">{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-white/25 text-white'
                        : count > 0
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        : 'bg-slate-800/80 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Volunteer quick chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <span className="shrink-0 text-[10.5px] font-bold text-amber-300 bg-amber-950/80 px-2.5 py-1 rounded-lg border border-amber-500/30 flex items-center gap-1 shadow-sm">
              <HeartHandshake className="w-3 h-3 text-amber-400" />
              <span>{isAr ? 'المبادرات الجماعية:' : 'Initiatives:'}</span>
            </span>
            {VOLUNTEER_WORK_DOMAINS.map((domain) => {
              const isSelected = selectedVolunteerDomain === domain.code;
              const count = volunteerDomainCounts[domain.code] || 0;
              return (
                <button
                  key={domain.code}
                  id={`quick-chip-dual-volunteer-${domain.code.toLowerCase()}`}
                  type="button"
                  onClick={() => {
                    if (onSelectContentDomain) onSelectContentDomain('ALL');
                    onSelectVolunteerDomain(isSelected ? 'ALL' : domain.code);
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border min-h-[34px] cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_0_10px_rgba(245,158,11,0.35)] scale-[1.02]'
                      : count > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-700/90 hover:border-amber-500/50'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-xs">{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-slate-950/30 text-slate-950'
                        : count > 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800/80 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cascading Country Quick Filter Pills */}
      {availableCountries.length > 0 && selectedGeopoliticalRegion !== 'ALL' && (
        <div id="quick-chips-country-container" className="pt-2 border-t border-slate-800/60 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-rose-300">
              <MapPin className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span id="quick-chips-country-label">
                {isAr
                  ? `دول الإقليم ومسرح العمليات الميداني (${availableCountries.length} دولة):`
                  : `Region Countries & Field Theaters (${availableCountries.length}):`}
              </span>
            </div>
            {selectedCountry !== 'ALL' && (
              <button
                id="quick-chips-clear-country-btn"
                type="button"
                onClick={() => onSelectCountry('ALL')}
                className="text-[11px] text-rose-400 hover:text-rose-300 transition flex items-center gap-1 font-semibold hover:underline"
              >
                <X className="w-3 h-3" />
                <span>{isAr ? 'كافة دول الإقليم' : 'All Countries'}</span>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scroll-smooth [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              id="quick-chip-country-all"
              type="button"
              onClick={() => onSelectCountry('ALL')}
              className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border min-h-[36px] flex items-center gap-1 cursor-pointer active:scale-95 ${
                selectedCountry === 'ALL'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 font-bold shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                  : 'bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-white border-slate-800'
              }`}
            >
              <span>🏳️</span>
              <span>{isAr ? 'جميع دول الإقليم' : 'All Region Countries'}</span>
            </button>
            {availableCountries.map((cName, idx) => {
              const isSelected = selectedCountry === cName;
              const cCount = countryPublisherCounts[cName] || 0;
              return (
                <button
                  key={idx}
                  id={`quick-chip-country-${idx}`}
                  type="button"
                  onClick={() => onSelectCountry(isSelected ? 'ALL' : cName)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all border min-h-[36px] cursor-pointer active:scale-95 ${
                    isSelected
                      ? 'bg-rose-500 text-slate-950 border-rose-400 font-bold shadow-[0_0_12px_rgba(244,63,94,0.35)] scale-[1.02]'
                      : cCount > 0
                      ? 'bg-slate-950/90 hover:bg-slate-900 text-slate-200 hover:text-white border-slate-700/90 hover:border-rose-500/50'
                      : 'bg-slate-950/50 text-slate-500 hover:text-slate-300 border-slate-800/60 opacity-60 hover:opacity-100'
                  }`}
                >
                  <span className="text-xs">📍</span>
                  <span>{cName}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-slate-950/30 text-slate-950'
                        : cCount > 0
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800/80 text-slate-500'
                    }`}
                  >
                    {cCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
