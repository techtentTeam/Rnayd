import React, { useCallback } from 'react';
import { Globe, HeartHandshake, User } from 'lucide-react';
import { PublisherEntityType, VolunteerWorkDomain, IndividualContentDomain, Language } from '../../types';
import { translations } from '../../lib/i18n';

interface PillarSegmentedSelectorProps {
  lang: Language;
  selectedEntityType: PublisherEntityType | 'ALL';
  onSelectEntityType: (type: PublisherEntityType | 'ALL') => void;
  selectedVolunteerDomain: VolunteerWorkDomain | 'ALL';
  onSelectVolunteerDomain: (domain: VolunteerWorkDomain | 'ALL') => void;
  selectedContentDomain?: IndividualContentDomain | 'ALL';
  onSelectContentDomain?: (domain: IndividualContentDomain | 'ALL') => void;
}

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

  const options = [
    {
      id: 'pillar-selector-all-btn',
      value: 'ALL' as const,
      label: t.pillarAllShort,
      icon: Globe,
      onClick: handleSelectAll,
    },
    {
      id: 'pillar-selector-individual-btn',
      value: 'INDIVIDUAL_CREATOR' as const,
      label: t.pillarIndShort,
      icon: User,
      onClick: handleSelectIndividual,
    },
    {
      id: 'pillar-selector-collective-btn',
      value: 'COLLECTIVE_VOLUNTEER_INITIATIVE' as const,
      label: t.pillarColShort,
      icon: HeartHandshake,
      onClick: handleSelectCollective,
    },
  ];

  return (
    <div
      id="pillar-segmented-selector-container"
      className="inline-flex items-center gap-1 bg-stone-100 dark:bg-slate-950 border border-stone-200 dark:border-slate-800 p-1 rounded-xl w-full sm:w-auto"
    >
      {options.map(({ id, value, label, icon: Icon, onClick }) => {
        const isSelected = selectedEntityType === value;
        return (
          <button
            key={value}
            id={id}
            type="button"
            onClick={onClick}
            aria-pressed={isSelected}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap min-h-[34px] ${
              isSelected
                ? 'bg-[#7030A0] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-white/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
});

PillarSegmentedSelector.displayName = 'PillarSegmentedSelector';
