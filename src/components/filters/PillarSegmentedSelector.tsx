import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Globe, HeartHandshake, HelpCircle, User, X } from 'lucide-react';

import { PublisherEntityType, VolunteerWorkDomain, IndividualContentDomain, Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';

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
  const t = translations[lang] || translations.ar;
  const rtl = isRTL(lang);
  const [activeHelp, setActiveHelp] = useState<ActiveExplanation>(null);
  const helpRef = useRef<HTMLDivElement>(null);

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
      title: t.pillarAllTitle,
      desc: t.pillarAllDesc,
      icon: <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
      colorClass: 'border-emerald-300 text-emerald-800 dark:border-emerald-500/40 dark:text-emerald-300',
    },
    INDIVIDUAL_CREATOR: {
      title: t.pillarIndTitle,
      desc: t.pillarIndDesc,
      icon: <User className="w-4 h-4 text-sky-600 dark:text-sky-400" />,
      colorClass: 'border-sky-300 text-sky-800 dark:border-sky-500/40 dark:text-sky-300',
    },
    COLLECTIVE_VOLUNTEER_INITIATIVE: {
      title: t.pillarColTitle,
      desc: t.pillarColDesc,
      icon: <HeartHandshake className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
      colorClass: 'border-amber-300 text-amber-800 dark:border-amber-500/40 dark:text-amber-300',
    },
  }), [t]);

  return (
    <div
      id="pillar-segmented-selector-container"
      className="relative bg-[#F4EFE6] dark:bg-slate-950/95 border border-stone-200 dark:border-slate-800/90 p-1 sm:p-1.5 rounded-xl sm:rounded-2xl shadow-inner transition-all duration-200 w-full"
      ref={helpRef}
    >
      <div className="grid grid-cols-3 gap-1 sm:gap-1.5 w-full">
        {/* Option 1: ALL */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'ALL'
              ? 'bg-white border-emerald-500 text-slate-900 shadow-sm dark:bg-gradient-to-br dark:from-emerald-950/90 dark:via-slate-900 dark:to-slate-900/90 dark:border-emerald-500 dark:text-white'
              : 'bg-white/60 border-stone-200 text-slate-600 hover:text-slate-900 hover:bg-white hover:border-stone-300 dark:bg-slate-900/70 dark:border-slate-800/90 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80 dark:hover:border-slate-700'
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
                selectedEntityType === 'ALL' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'ALL' ? 'text-emerald-800 dark:text-emerald-300 font-extrabold' : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.pillarAllShort}
            </span>
          </button>

          <button
            type="button"
            aria-label={t.pillarAllHelpAria}
            aria-expanded={activeHelp === 'ALL'}
            onClick={(e) => handleToggleHelp('ALL', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'ALL'
                ? 'bg-[#7030A0] text-white border-[#7030A0] dark:border-[#8A44BE] shadow-sm'
                : 'bg-[#70AD47] border-[#5E9639]/60 text-slate-950 hover:bg-[#5E9639] dark:border-[#7FBC56]/50 dark:hover:bg-[#7FBC56]'
            }`}
            title={t.pillarExplainTooltip}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>

        {/* Option 2: INDIVIDUAL_CREATOR */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'INDIVIDUAL_CREATOR'
              ? 'bg-white border-sky-500 text-slate-900 shadow-sm dark:bg-gradient-to-br dark:from-sky-950/90 dark:via-slate-900 dark:to-slate-900/90 dark:border-sky-500 dark:text-white'
              : 'bg-white/60 border-stone-200 text-slate-600 hover:text-slate-900 hover:bg-white hover:border-stone-300 dark:bg-slate-900/70 dark:border-slate-800/90 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80 dark:hover:border-slate-700'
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
                selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-600 dark:text-sky-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'INDIVIDUAL_CREATOR' ? 'text-sky-800 dark:text-sky-300 font-extrabold' : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.pillarIndShort}
            </span>
          </button>

          <button
            type="button"
            aria-label={t.pillarIndHelpAria}
            aria-expanded={activeHelp === 'INDIVIDUAL_CREATOR'}
            onClick={(e) => handleToggleHelp('INDIVIDUAL_CREATOR', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'INDIVIDUAL_CREATOR'
                ? 'bg-sky-600 text-white border-sky-500 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-400 shadow-sm'
                : 'bg-[#70AD47] border-[#5E9639]/60 text-slate-950 hover:bg-[#5E9639] dark:border-[#7FBC56]/50 dark:hover:bg-[#7FBC56]'
            }`}
            title={t.pillarExplainTooltip}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>

        {/* Option 3: COLLECTIVE_VOLUNTEER_INITIATIVE */}
        <div
          className={`relative px-1.5 sm:px-2 py-1 sm:py-1.5 rounded-lg sm:rounded-xl border transition-all duration-200 flex items-center justify-between gap-1 min-h-[44px] ${
            selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
              ? 'bg-white border-amber-500 text-slate-900 shadow-sm dark:bg-gradient-to-br dark:from-amber-950/90 dark:via-slate-900 dark:to-slate-900/90 dark:border-amber-500 dark:text-white'
              : 'bg-white/60 border-stone-200 text-slate-600 hover:text-slate-900 hover:bg-white hover:border-stone-300 dark:bg-slate-900/70 dark:border-slate-800/90 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80 dark:hover:border-slate-700'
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
                selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            />
            <span
              className={`text-[11px] sm:text-xs md:text-sm font-bold truncate ${
                selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                  ? 'text-amber-800 dark:text-amber-300 font-extrabold'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
            >
              {t.pillarColShort}
            </span>
          </button>

          <button
            type="button"
            aria-label={t.pillarColHelpAria}
            aria-expanded={activeHelp === 'COLLECTIVE_VOLUNTEER_INITIATIVE'}
            onClick={(e) => handleToggleHelp('COLLECTIVE_VOLUNTEER_INITIATIVE', e)}
            className={`p-0.5 sm:p-1 rounded-full border shrink-0 transition-colors cursor-pointer focus:outline-none ${
              activeHelp === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
                ? 'bg-amber-600 text-white border-amber-500 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-400 shadow-sm'
                : 'bg-[#70AD47] border-[#5E9639]/60 text-slate-950 hover:bg-[#5E9639] dark:border-[#7FBC56]/50 dark:hover:bg-[#7FBC56]'
            }`}
            title={t.pillarExplainTooltip}
          >
            <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </button>
        </div>
      </div>

      {/* Floating Dynamic Explanation Popover Banner */}
      {activeHelp && (
        <div
          id="pillar-explanation-popover"
          className={`mt-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-700/80 shadow-xl dark:shadow-2xl backdrop-blur-xl animate-fadeIn ${
            rtl ? 'text-right' : 'text-left'
          }`}
        >
          <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-stone-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              {explanations[activeHelp].icon}
              <span className={explanations[activeHelp].colorClass}>
                {explanations[activeHelp].title}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCloseHelp}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-stone-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 transition-colors focus:outline-none"
              aria-label={t.pillarCloseExplainAria}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed font-normal">
            {explanations[activeHelp].desc}
          </p>
        </div>
      )}
    </div>
  );
});

PillarSegmentedSelector.displayName = 'PillarSegmentedSelector';
