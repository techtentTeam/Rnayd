import React from 'react';
import { HeartHandshake, Zap } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';
import { TranslatedPublisherFields } from '../../../hooks/usePublisherCardAutoTranslation';

interface OpportunityAdoptionBoxProps {
  publisher: Publisher;
  cardTexts: TranslatedPublisherFields;
  lang: Language;
}

export const OpportunityAdoptionBox: React.FC<OpportunityAdoptionBoxProps> = React.memo(({
  publisher,
  cardTexts,
  lang,
}) => {
  if (!publisher.adoptionGoalText) return null;

  const t = translations[lang] || translations.ar;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div
      className={`rounded-xl p-2.5 text-[11px] border space-y-1.5 ${
        isCollective
          ? 'bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-500/30 dark:text-amber-200/90'
          : 'bg-sky-50/80 border-sky-200 text-sky-900 dark:bg-sky-950/30 dark:border-sky-500/30 dark:text-sky-200/90'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5 font-bold flex-wrap">
        {isCollective ? (
          <>
            <div className="flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span className="text-amber-800 dark:text-amber-300">
                {t.adoptionGoalLabelCollective}
              </span>
            </div>
            {/* Collective Adoption Scope Tag */}
            <span className="bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md border dark:border-amber-500/40 flex items-center gap-1">
              <span>{publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' ? '🌾' : '🤝'}</span>
              <span>
                {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE'
                  ? t.adoptionGoalFamineTag
                  : t.adoptionGoalReliefTag}
              </span>
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span className="text-sky-800 dark:text-sky-300">
                {t.adoptionGoalLabelCreator}
              </span>
            </div>
            {/* Creator Empowerment Type Tag */}
            <span className="bg-sky-100 text-sky-800 border-sky-300 dark:bg-sky-500/20 dark:text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded-md border dark:border-sky-500/40 flex items-center gap-1">
              <span>🎯</span>
              <span>
                {publisher.isNearMonetization
                  ? t.adoptionGoalMonetizationTag
                  : t.adoptionGoalReachTag}
              </span>
            </span>
          </>
        )}
      </div>
      <p className="leading-relaxed text-slate-700 dark:text-slate-300 text-[11px]">
        {cardTexts.adoptionGoalText || publisher.adoptionGoalText}
      </p>
      {!isCollective && publisher.monetizationNeedsNote && (
        <div className="mt-1 pt-1.5 border-t border-sky-200 dark:border-sky-500/20 text-[10px] text-sky-800 dark:text-sky-300/90 font-medium flex items-center gap-1">
          <span>⚡ {t.remainingNeedLabel}</span>
          <span className="text-slate-800 dark:text-slate-200">{cardTexts.monetizationNeedsNote || publisher.monetizationNeedsNote}</span>
        </div>
      )}
    </div>
  );
});

OpportunityAdoptionBox.displayName = 'OpportunityAdoptionBox';
