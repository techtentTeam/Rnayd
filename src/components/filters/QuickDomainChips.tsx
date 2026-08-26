import React from 'react';
import { Sparkles, HeartHandshake, User, MapPin } from 'lucide-react';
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
}) => {
  const isAr = lang === 'ar';

  return (
    <>
      {/* Quick Chips Row: Individual Creator Content vs Volunteer Work Domains */}
      {selectedEntityType === 'INDIVIDUAL_CREATOR' ? (
        <div className="pt-2 border-t border-slate-800/60">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-300">
              <Sparkles className="w-3.5 h-3.5 text-blue-400" />
              <span>{isAr ? 'مجالات محتوى الأفراد وصنّاع المحتوى (انتقاء سريع):' : 'Individual Creator Content Fields (Quick Select):'}</span>
            </div>
            {selectedContentDomain !== 'ALL' && (
              <button
                onClick={() => onSelectContentDomain && onSelectContentDomain('ALL')}
                className="text-[10px] text-blue-400 hover:text-blue-300 underline"
              >
                {isAr ? 'إلغاء فلترة المجال' : 'Clear Field'
              }</button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => onSelectContentDomain && onSelectContentDomain('ALL')}
              className={`shrink-0 px-3 py-1 rounded-xl text-[11px] font-medium transition border ${
                selectedContentDomain === 'ALL'
                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/50 font-bold'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border-slate-800'
              }`}
            >
              {isAr ? 'كافة مجالات الأفراد' : 'All Creator Fields'}
            </button>
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
              const isSelected = selectedContentDomain === domain.code;
              return (
                <button
                  key={domain.code}
                  onClick={() => onSelectContentDomain && onSelectContentDomain(isSelected ? 'ALL' : domain.code)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-medium transition border ${
                    isSelected
                      ? 'bg-blue-500 text-white border-blue-400 font-bold shadow-[0_0_10px_rgba(59,130,246,0.3)]'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
        <div className="pt-2 border-t border-slate-800/60">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? 'مجالات العمليات التطوعية الإنسانية غير الربحية (انتقاء سريع):' : 'Volunteer Humanitarian Service Domains (Quick Select):'}</span>
            </div>
            {selectedVolunteerDomain !== 'ALL' && (
              <button
                onClick={() => onSelectVolunteerDomain('ALL')}
                className="text-[10px] text-amber-400 hover:text-amber-300 underline"
              >
                {isAr ? 'إلغاء فلترة المجال' : 'Clear Domain'}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => onSelectVolunteerDomain('ALL')}
              className={`shrink-0 px-3 py-1 rounded-xl text-[11px] font-medium transition border ${
                selectedVolunteerDomain === 'ALL'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 font-bold'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border-slate-800'
              }`}
            >
              {isAr ? 'كافة المجالات' : 'All Domains'}
            </button>
            {VOLUNTEER_WORK_DOMAINS.map((domain) => {
              const isSelected = selectedVolunteerDomain === domain.code;
              return (
                <button
                  key={domain.code}
                  onClick={() => onSelectVolunteerDomain(isSelected ? 'ALL' : domain.code)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-medium transition border ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="pt-2 border-t border-slate-800/60 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isAr ? 'الانتقاء السريع للمجالات التخصصية (الشقان معاً):' : 'Dual-Pillar Quick Domain Filters:'}</span>
            </span>
            {(selectedContentDomain !== 'ALL' || selectedVolunteerDomain !== 'ALL') && (
              <button
                onClick={() => {
                  if (onSelectContentDomain) onSelectContentDomain('ALL');
                  onSelectVolunteerDomain('ALL');
                }}
                className="text-[10px] text-rose-400 hover:text-rose-300 underline font-medium"
              >
                {isAr ? 'إلغاء فلترة المجالات' : 'Reset Domain Filters'}
              </button>
            )}
          </div>

          {/* Creators quick chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="shrink-0 text-[10px] font-bold text-sky-400 bg-sky-950/70 px-2 py-0.5 rounded-md border border-sky-500/30 flex items-center gap-1">
              <User className="w-3 h-3 text-sky-400" />
              <span>{isAr ? 'صناع المحتوى:' : 'Creators:'}</span>
            </span>
            {INDIVIDUAL_CONTENT_DOMAINS.map((domain) => {
              const isSelected = selectedContentDomain === domain.code;
              return (
                <button
                  key={domain.code}
                  onClick={() => {
                    if (onSelectContentDomain) {
                      onSelectVolunteerDomain('ALL');
                      onSelectContentDomain(isSelected ? 'ALL' : domain.code);
                    }
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium transition border ${
                    isSelected
                      ? 'bg-sky-500 text-white border-sky-400 font-bold shadow-[0_0_8px_rgba(14,165,233,0.4)] scale-105'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                </button>
              );
            })}
          </div>

          {/* Volunteer quick chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="shrink-0 text-[10px] font-bold text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded-md border border-amber-500/30 flex items-center gap-1">
              <HeartHandshake className="w-3 h-3 text-amber-400" />
              <span>{isAr ? 'المبادرات:' : 'Initiatives:'}</span>
            </span>
            {VOLUNTEER_WORK_DOMAINS.map((domain) => {
              const isSelected = selectedVolunteerDomain === domain.code;
              return (
                <button
                  key={domain.code}
                  onClick={() => {
                    if (onSelectContentDomain) onSelectContentDomain('ALL');
                    onSelectVolunteerDomain(isSelected ? 'ALL' : domain.code);
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] font-medium transition border ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-[0_0_8px_rgba(245,158,11,0.4)] scale-105'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{domain.icon}</span>
                  <span>{isAr ? domain.nameAr : domain.nameEn}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cascading Country Quick Filter Pills */}
      {availableCountries.length > 0 && selectedGeopoliticalRegion !== 'ALL' && (
        <div className="pt-2 border-t border-slate-800/60">
          <div className="flex items-center gap-1.5 mb-2 text-[11px] font-semibold text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-rose-400" />
            <span>{isAr ? 'تخصيص الفلترة على دولة معينة داخل هذا الإقليم ومسرح العمليات:' : 'Filter to specific country / operations theatre in this region:'}</span>
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <button
              onClick={() => onSelectCountry('ALL')}
              className={`shrink-0 px-2.5 py-1 rounded-xl text-[11px] font-medium transition border ${
                selectedCountry === 'ALL'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 font-bold'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border-slate-800'
              }`}
            >
              {isAr ? 'جميع دول الإقليم' : 'All Region Countries'}
            </button>
            {availableCountries.map((cName, idx) => {
              const isSelected = selectedCountry === cName;
              return (
                <button
                  key={idx}
                  onClick={() => onSelectCountry(isSelected ? 'ALL' : cName)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-medium transition border ${
                    isSelected
                      ? 'bg-rose-500 text-slate-950 border-rose-400 font-bold shadow-[0_0_10px_rgba(244,63,94,0.3)]'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>📍</span>
                  <span>{cName}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
};
