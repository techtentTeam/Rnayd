import React from 'react';
import { Globe, User, HeartHandshake, Check, Layers } from 'lucide-react';
import { PublisherEntityType, VolunteerWorkDomain, IndividualContentDomain, Language } from '../../types';

interface PillarSegmentedSelectorProps {
  lang: Language;
  selectedEntityType: PublisherEntityType | 'ALL';
  onSelectEntityType: (type: PublisherEntityType | 'ALL') => void;
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
}

export const PillarSegmentedSelector: React.FC<PillarSegmentedSelectorProps> = ({
  lang,
  selectedEntityType,
  onSelectEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
}) => {
  const isAr = lang === 'ar';

  return (
    <div
      id="pillar-segmented-selector-container"
      className="bg-slate-950/95 border border-slate-800/90 p-3.5 rounded-2xl space-y-3 shadow-inner"
    >
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-xs font-extrabold text-slate-100 flex items-center gap-1.5 tracking-wide">
          <Layers className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{isAr ? 'اختر شق المنصة المستهدف بالدعم والتبني:' : 'Select Target Platform Pillar:'}</span>
        </span>
        <span
          id="pillar-current-mode-badge"
          className="text-[10.5px] text-slate-300 font-semibold bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-800 shadow-sm"
        >
          {selectedEntityType === 'ALL'
            ? isAr ? 'عرض الشقين معاً' : 'Showing All Entities'
            : selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
            ? isAr ? 'قسم المبادرات الجماعية غير الربحية' : 'Collective Initiatives Section'
            : isAr ? 'قسم صناع المحتوى والأفراد' : 'Individual Creators Section'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Option 1: ALL */}
        <button
          id="pillar-selector-all-btn"
          type="button"
          onClick={() => {
            onSelectEntityType('ALL');
            if (selectedVolunteerDomain !== 'ALL') onSelectVolunteerDomain('ALL');
            if (onSelectContentDomain && selectedContentDomain !== 'ALL') onSelectContentDomain('ALL');
          }}
          className={`p-3 rounded-xl border text-right transition-all duration-200 flex flex-col justify-between gap-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 ${
            selectedEntityType === 'ALL'
              ? 'bg-gradient-to-br from-emerald-950/90 via-slate-900 to-slate-900/90 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.22)] text-white scale-[1.01]'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <Globe className={`w-4 h-4 ${selectedEntityType === 'ALL' ? 'text-emerald-400' : 'text-slate-400'}`} />
              <span className={selectedEntityType === 'ALL' ? 'text-emerald-300 font-extrabold' : 'text-slate-200'}>
                {isAr ? 'كافة القطاعات (الشقّان معاً)' : 'All Sectors (Both Pillars)'}
              </span>
            </span>
            {selectedEntityType === 'ALL' ? (
              <span className="p-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                <Check className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-slate-700" />
            )}
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-normal">
            {isAr
              ? 'استعراض شامل لجميع الأفراد الميدانيين وصناع المحتوى والمبادرات الجماعية التطوعية'
              : 'Comprehensive view of all individual creators and collective volunteer teams'}
          </p>
        </button>

        {/* Option 2: INDIVIDUAL_CREATOR */}
        <button
          id="pillar-selector-individual-btn"
          type="button"
          onClick={() => {
            onSelectEntityType('INDIVIDUAL_CREATOR');
            if (selectedVolunteerDomain !== 'ALL') onSelectVolunteerDomain('ALL');
          }}
          className={`p-3 rounded-xl border text-right transition-all duration-200 flex flex-col justify-between gap-1.5 focus:outline-none focus:ring-2 focus:ring-sky-500/50 ${
            selectedEntityType === 'INDIVIDUAL_CREATOR'
              ? 'bg-gradient-to-br from-sky-950/90 via-slate-900 to-slate-900/90 border-sky-500 shadow-[0_0_20px_rgba(14,165,233,0.25)] text-white scale-[1.01]'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <User className={`w-4 h-4 ${selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-400' : 'text-slate-400'}`} />
              <span className={selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-300 font-extrabold' : 'text-slate-200'}>
                {isAr ? 'الشق 1: الأفراد وصنّاع المحتوى' : 'Pillar 1: Individual Creators'}
              </span>
            </span>
            {selectedEntityType === 'INDIVIDUAL_CREATOR' ? (
              <span className="p-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/40">
                <Check className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-slate-700" />
            )}
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-normal">
            {isAr
              ? 'دعم محتوى الأفراد (يوميات، ترفيه، تثقيف، ألعاب، فنون ورسم، تقنية، طبخ، رياضة، بودكاست)'
              : 'Support individual creators (vlogs, entertainment, education, gaming, arts, tech, cooking, sports, podcast)'}
          </p>
        </button>

        {/* Option 3: COLLECTIVE_VOLUNTEER_INITIATIVE */}
        <button
          id="pillar-selector-collective-btn"
          type="button"
          onClick={() => {
            onSelectEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
            if (onSelectContentDomain && selectedContentDomain !== 'ALL') onSelectContentDomain('ALL');
          }}
          className={`p-3 rounded-xl border text-right transition-all duration-200 flex flex-col justify-between gap-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500/50 ${
            selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? 'bg-gradient-to-br from-amber-950/90 via-slate-900 to-slate-900/90 border-amber-500 shadow-[0_0_20px_rgba(245,158,11,0.28)] text-white scale-[1.01]'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <HeartHandshake className={`w-4 h-4 ${selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-amber-400' : 'text-slate-400'}`} />
              <span className={selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-amber-300 font-extrabold' : 'text-slate-200'}>
                {isAr ? 'الشق 2: المبادرات الجماعية (غير ربحية)' : 'Pillar 2: Collective Initiatives'}
              </span>
            </span>
            {selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
              <span className="p-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40">
                <Check className="w-3.5 h-3.5" />
              </span>
            ) : (
              <span className="w-3.5 h-3.5 rounded-full border border-slate-700" />
            )}
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed font-normal">
            {isAr
              ? 'فرق ومطابخ تكافلية وحفر آبار ومراكز إسعاف وإيواء لتبني المشاهير والداعمين وخدمة الإنسانية'
              : 'Non-profit volunteer teams for celebrity/supporter adoption in kitchens, wells, rescue, shelter'}
          </p>
        </button>
      </div>
    </div>
  );
};
