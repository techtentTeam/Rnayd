import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Globe, HeartHandshake, HelpCircle, User, X } from 'lucide-react';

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

type ActiveExplanation = 'ALL' | 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE' | null;

export const PillarSegmentedSelector: React.FC<PillarSegmentedSelectorProps> = React.memo(({
  lang,
  selectedEntityType,
  onSelectEntityType,
  selectedVolunteerDomain,
  onSelectVolunteerDomain,
  selectedContentDomain = 'ALL',
  onSelectContentDomain,
}) => {
  const isAr = lang === 'ar';
  const [activeHelp, setActiveHelp] = useState<ActiveExplanation>(null);
  const helpRef = useRef<HTMLDivElement>(null);

  // Close popup when clicking outside
  useEffect(() => {
    if (!activeHelp) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (helpRef.current && !helpRef.current.contains(event.target as Node)) {
        setActiveHelp(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeHelp]);

  const handleSelectAll = useCallback(() => {
    onSelectEntityType('ALL');
    if (selectedVolunteerDomain !== 'ALL') onSelectVolunteerDomain('ALL');
    if (onSelectContentDomain && selectedContentDomain !== 'ALL') onSelectContentDomain('ALL');
  }, [onSelectEntityType, selectedVolunteerDomain, onSelectVolunteerDomain, onSelectContentDomain, selectedContentDomain]);

  const handleSelectIndividual = useCallback(() => {
    onSelectEntityType('INDIVIDUAL_CREATOR');
    if (selectedVolunteerDomain !== 'ALL') onSelectVolunteerDomain('ALL');
  }, [onSelectEntityType, selectedVolunteerDomain, onSelectVolunteerDomain]);

  const handleSelectCollective = useCallback(() => {
    onSelectEntityType('COLLECTIVE_VOLUNTEER_INITIATIVE');
    if (onSelectContentDomain && selectedContentDomain !== 'ALL') onSelectContentDomain('ALL');
  }, [onSelectEntityType, onSelectContentDomain, selectedContentDomain]);

  const handleToggleHelp = useCallback((type: 'ALL' | 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE', e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    setActiveHelp((prev) => (prev === type ? null : type));
  }, []);

  const handleCloseHelp = useCallback(() => {
    setActiveHelp(null);
  }, []);

  const explanations = useMemo<Record<
    'ALL' | 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE',
    { title: string; desc: string; icon: React.ReactNode; colorClass: string }
  >>(() => ({
    ALL: {
      title: isAr ? 'كافة القطاعات (الشقّان معاً)' : 'All Sectors (Both Pillars)',
      desc: isAr
        ? 'استعراض شامل لجميع الأفراد الميدانيين وصناع المحتوى والمبادرات الجماعية التطوعية.'
        : 'Comprehensive view of all individual creators and collective volunteer teams.',
      icon: <Globe className="w-4 h-4 text-emerald-400" />,
      colorClass: 'border-emerald-500/40 text-emerald-300',
    },
    INDIVIDUAL_CREATOR: {
      title: isAr ? 'الشق 1: الأفراد وصنّاع المحتوى' : 'Pillar 1: Individual Creators',
      desc: isAr
        ? 'دعم محتوى الأفراد (يوميات، ترفيه، تثقيف، ألعاب، فنون ورسم، تقنية، طبخ، رياضة، بودكاست).'
        : 'Support individual creators (vlogs, entertainment, education, gaming, arts, tech, cooking, sports, podcast).',
      icon: <User className="w-4 h-4 text-sky-400" />,
      colorClass: 'border-sky-500/40 text-sky-300',
    },
    COLLECTIVE_VOLUNTEER_INITIATIVE: {
      title: isAr ? 'الشق 2: المبادرات الجماعية (غير ربحية)' : 'Pillar 2: Collective Initiatives',
      desc: isAr
        ? 'فرق ومطابخ تكافلية وحفر آبار ومراكز إسعاف وإيواء لتبني المشاهير والداعمين وخدمة الإنسانية.'
        : 'Non-profit volunteer teams for celebrity/supporter adoption in kitchens, wells, rescue, shelter.',
      icon: <HeartHandshake className="w-4 h-4 text-amber-400" />,
      colorClass: 'border-amber-500/40 text-amber-300',
    },
  }), [isAr]);

  return (
    <div
      id="pillar-segmented-selector-container"
      className="relative bg-slate-950/95 border border-slate-800/90 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl shadow-inner transition-all duration-200 w-full"
      ref={helpRef}
    >
      {/* 3 Buttons in a Single Row (Horizontal Alignment on Mobile and Desktop) */}
      <div className="grid grid-cols-3 gap-1 sm:gap-1.5 w-full">
        {/* Option 1: ALL */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'ALL'
              ? 'bg-gradient-to-br from-emerald-950/90 via-slate-900 to-slate-900/90 border-emerald-500 shadow-[0_0_16px_rgba(16,185,129,0.25)] text-white'
              : 'bg-slate-900/70 border-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <button
            id="pillar-selector-all-btn"
            type="button"
            onClick={handleSelectAll}
            className="flex items-center gap-1.5 min-w-0 flex-1 justify-center sm:justify-start text-start h-full py-1.5 px-1 focus:outline-none cursor-pointer select-none active:scale-[0.98] transition-transform"
          >
            <Globe
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
                selectedEntityType === 'ALL' ? 'text-emerald-400' : 'text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'ALL' ? 'text-emerald-300 font-extrabold' : 'text-slate-200'
              }`}
            >
              {isAr ? 'كافة القطاعات' : 'All Sectors'}
            </span>
          </button>

          {/* Help Question Mark Button */}
          <button
            type="button"
            aria-label={isAr ? 'شرح خيار كافة القطاعات' : 'Explain All Sectors'}
            aria-expanded={activeHelp === 'ALL'}
            onClick={(e) => handleToggleHelp('ALL', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'ALL'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-emerald-300 hover:border-emerald-500/50'
            }`}
            title={isAr ? 'انقر لعرض الشرح' : 'Click to explain'}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>

        {/* Option 2: INDIVIDUAL_CREATOR */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'INDIVIDUAL_CREATOR'
              ? 'bg-gradient-to-br from-sky-950/90 via-slate-900 to-slate-900/90 border-sky-500 shadow-[0_0_16px_rgba(14,165,233,0.28)] text-white'
              : 'bg-slate-900/70 border-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <button
            id="pillar-selector-individual-btn"
            type="button"
            onClick={handleSelectIndividual}
            className="flex items-center gap-1.5 min-w-0 flex-1 justify-center sm:justify-start text-start h-full py-1.5 px-1 focus:outline-none cursor-pointer select-none active:scale-[0.98] transition-transform"
          >
            <User
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
                selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-400' : 'text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-300 font-extrabold' : 'text-slate-200'
              }`}
            >
              {isAr ? 'صنّاع المحتوى' : 'Creators'}
            </span>
          </button>

          {/* Help Question Mark Button */}
          <button
            type="button"
            aria-label={isAr ? 'شرح شق صناع المحتوى والأفراد' : 'Explain Individual Creators'}
            aria-expanded={activeHelp === 'INDIVIDUAL_CREATOR'}
            onClick={(e) => handleToggleHelp('INDIVIDUAL_CREATOR', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'INDIVIDUAL_CREATOR'
                ? 'bg-sky-500 text-slate-950 border-sky-400 shadow-[0_0_8px_rgba(14,165,233,0.5)]'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-sky-300 hover:border-sky-500/50'
            }`}
            title={isAr ? 'انقر لعرض الشرح' : 'Click to explain'}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>

        {/* Option 3: COLLECTIVE_VOLUNTEER_INITIATIVE */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? 'bg-gradient-to-br from-amber-950/90 via-slate-900 to-slate-900/90 border-amber-500 shadow-[0_0_16px_rgba(245,158,11,0.28)] text-white'
              : 'bg-slate-900/70 border-slate-800/90 text-slate-300 hover:text-white hover:bg-slate-800/80 hover:border-slate-700'
          }`}
        >
          <button
            id="pillar-selector-collective-btn"
            type="button"
            onClick={handleSelectCollective}
            className="flex items-center gap-1.5 min-w-0 flex-1 justify-center sm:justify-start text-start h-full py-1.5 px-1 focus:outline-none cursor-pointer select-none active:scale-[0.98] transition-transform"
          >
            <HeartHandshake
              className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-colors ${
                selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-amber-400' : 'text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                  ? 'text-amber-300 font-extrabold'
                  : 'text-slate-200'
              }`}
            >
              {isAr ? 'المبادرات والفرق' : 'Initiatives'}
            </span>
          </button>

          {/* Help Question Mark Button */}
          <button
            type="button"
            aria-label={isAr ? 'شرح شق المبادرات الجماعية' : 'Explain Collective Initiatives'}
            aria-expanded={activeHelp === 'COLLECTIVE_VOLUNTEER_INITIATIVE'}
            onClick={(e) => handleToggleHelp('COLLECTIVE_VOLUNTEER_INITIATIVE', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                : 'bg-slate-800/80 border-slate-700/80 text-slate-400 hover:text-amber-300 hover:border-amber-500/50'
            }`}
            title={isAr ? 'انقر لعرض الشرح' : 'Click to explain'}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Dynamic Explanation Popover Banner */}
      {activeHelp && (
        <div
          id="pillar-explanation-popover"
          className="mt-2 p-3 rounded-xl bg-slate-900 border border-slate-700/80 shadow-2xl backdrop-blur-xl animate-fadeIn text-right"
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {explanations[activeHelp].icon}
              <span className={explanations[activeHelp].colorClass}>
                {explanations[activeHelp].title}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCloseHelp}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label={isAr ? 'إغلاق الشرح' : 'Close explanation'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed font-normal">
            {explanations[activeHelp].desc}
          </p>
        </div>
      )}
    </div>
  );
});

PillarSegmentedSelector.displayName = 'PillarSegmentedSelector';
