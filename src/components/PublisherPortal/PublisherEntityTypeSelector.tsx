import React from 'react';
import { User, HeartHandshake } from 'lucide-react';
import { Language, PublisherEntityType } from '../../types';
import { getPublisherDictionary } from '../../lib/i18n/publisher';

interface PublisherEntityTypeSelectorProps {
  entityType: PublisherEntityType;
  onSelectEntityType: (type: PublisherEntityType) => void;
  isAr: boolean;
  lang?: Language;
}

/**
 * PublisherEntityTypeSelector
 * Sovereign UI Component - Handles selection between Independent Creator and Humanitarian Initiative
 * Complies with Protocol 18 (Dumb UI) & Zero-Wasted-Pixel Law
 */
export const PublisherEntityTypeSelector: React.FC<PublisherEntityTypeSelectorProps> = ({
  entityType,
  onSelectEntityType,
  isAr,
  lang,
}) => {
  const pDict = getPublisherDictionary(lang, isAr);

  const entityOptions: Array<{
    type: PublisherEntityType;
    title: string;
    desc: string;
    Icon: React.ComponentType<{ className?: string }>;
    activeCard: string;
    activeIcon: string;
    activeTitle: string;
  }> = [
    {
      type: 'INDIVIDUAL_CREATOR',
      title: pDict.entityCreatorTitle,
      desc: pDict.entityCreatorDesc,
      Icon: User,
      activeCard: 'bg-emerald-950/60 border-emerald-500/60 shadow-lg shadow-emerald-500/10',
      activeIcon: 'bg-emerald-500 text-slate-950 font-bold',
      activeTitle: 'text-emerald-300',
    },
    {
      type: 'COLLECTIVE_VOLUNTEER_INITIATIVE',
      title: pDict.entityInitiativeTitle,
      desc: pDict.entityInitiativeDesc,
      Icon: HeartHandshake,
      activeCard: 'bg-teal-950/60 border-teal-500/60 shadow-lg shadow-teal-500/10',
      activeIcon: 'bg-teal-400 text-slate-950 font-bold',
      activeTitle: 'text-teal-300',
    },
  ];

  return (
    <div
      id="publisher-entity-type-selector"
      className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3"
    >
      <label className="block text-xs font-bold text-slate-200">
        {pDict.entityTypeLabel}
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {entityOptions.map(({ type, title, desc, Icon, activeCard, activeIcon, activeTitle }) => {
          const isSelected = entityType === type;
          return (
            <button
              key={type}
              type="button"
              onClick={() => onSelectEntityType(type)}
              className={`p-3.5 rounded-xl border text-start transition cursor-pointer flex items-start gap-3 ${
                isSelected
                  ? activeCard
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700 text-slate-400'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  isSelected ? activeIcon : 'bg-slate-800 text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className={`text-xs font-bold ${isSelected ? activeTitle : 'text-slate-200'}`}>
                  {title}
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                  {desc}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
