import React from 'react';
import { HeartHandshake, Zap } from 'lucide-react';
import { Language, Publisher } from '../../../types';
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

  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div
      className={`rounded-xl p-2.5 text-[11px] border space-y-1.5 ${
        isCollective
          ? 'bg-amber-950/30 border-amber-500/30 text-amber-200/90'
          : 'bg-sky-950/30 border-sky-500/30 text-sky-200/90'
      }`}
    >
      <div className="flex items-center justify-between gap-1.5 font-bold flex-wrap">
        {isCollective ? (
          <>
            <div className="flex items-center gap-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-amber-300">
                {lang === 'ar'
                  ? 'هدف التبني للمشاهير والداعمين:'
                  : 'Adoption Goal (Celebrities & Supporters):'}
              </span>
            </div>
            {/* Collective Adoption Scope Tag */}
            <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-1">
              <span>{publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' ? '🌾' : '🤝'}</span>
              <span>
                {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE'
                  ? lang === 'ar'
                    ? 'استجابة مجاعة طارئة IPC-5'
                    : 'Emergency Famine Response'
                  : lang === 'ar'
                  ? 'تبني إغاثي ميداني'
                  : 'Field Relief Adoption'}
              </span>
            </span>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-sky-300">
                {lang === 'ar'
                  ? 'هدف تمكين المحتوى والتأهيل الرقمي:'
                  : 'Content Empowerment Goal:'}
              </span>
            </div>
            {/* Creator Empowerment Type Tag */}
            <span className="bg-sky-500/20 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-sky-500/40 flex items-center gap-1">
              <span>🎯</span>
              <span>
                {publisher.isNearMonetization
                  ? lang === 'ar'
                    ? 'تسريع شروط الربح'
                    : 'Monetization Speed'
                  : lang === 'ar'
                  ? 'دعم المشاهدات والوصول'
                  : 'Reach & Views Boost'}
              </span>
            </span>
          </>
        )}
      </div>
      <p className="leading-relaxed text-slate-300 text-[11px]">
        {cardTexts.adoptionGoalText || publisher.adoptionGoalText}
      </p>
      {!isCollective && publisher.monetizationNeedsNote && (
        <div className="mt-1 pt-1.5 border-t border-sky-500/20 text-[10px] text-sky-300/90 font-medium flex items-center gap-1">
          <span>⚡ {lang === 'ar' ? 'الاحتياج الرقمي المتبقي:' : 'Remaining Need:'}</span>
          <span className="text-slate-200">{cardTexts.monetizationNeedsNote || publisher.monetizationNeedsNote}</span>
        </div>
      )}
    </div>
  );
});

OpportunityAdoptionBox.displayName = 'OpportunityAdoptionBox';
