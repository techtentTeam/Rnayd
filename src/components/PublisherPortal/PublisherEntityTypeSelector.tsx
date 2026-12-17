import React from 'react';
import { User, HeartHandshake } from 'lucide-react';
import { Language, PublisherEntityType } from '../../types';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';

interface PublisherEntityTypeSelectorProps {
  entityType: PublisherEntityType;
  onSelectEntityType: (type: PublisherEntityType) => void;
  isAr?: boolean;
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
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang);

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
      activeCard: 'bg-emerald-50 border-emerald-400 shadow-md shadow-emerald-500/10 dark:bg-emerald-950/60 dark:border-emerald-500/60 dark:shadow-lg dark:shadow-emerald-500/10',
      activeIcon: 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-bold',
      activeTitle: 'text-emerald-800 dark:text-emerald-300',
    },
    {
      type: 'COLLECTIVE_VOLUNTEER_INITIATIVE',
      title: pDict.entityInitiativeTitle,
      desc: pDict.entityInitiativeDesc,
      Icon: HeartHandshake,
      activeCard: 'bg-teal-50 border-teal-400 shadow-md shadow-teal-500/10 dark:bg-teal-950/60 dark:border-teal-500/60 dark:shadow-lg dark:shadow-teal-500/10',
      activeIcon: 'bg-teal-600 text-white dark:bg-teal-400 dark:text-slate-950 font-bold',
      activeTitle: 'text-teal-800 dark:text-teal-300',
    },
  ];

  return (
    <div
      id="publisher-entity-type-selector"
      className="bg-[#FAF8F4] dark:bg-slate-950 p-4 rounded-xl border border-stone-200 dark:border-slate-800 space-y-3"
    >
      <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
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
                  : 'bg-white border-stone-200 hover:border-stone-300 text-slate-600 dark:bg-slate-900/80 dark:border-slate-800 dark:hover:border-slate-700 dark:text-slate-400'
              }`}
            >
              <div
                className={`p-2 rounded-lg shrink-0 ${
                  isSelected ? activeIcon : 'bg-[#F4EFE6] text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className={`text-xs font-bold ${isSelected ? activeTitle : 'text-slate-800 dark:text-slate-200'}`}>
                  {title}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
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
