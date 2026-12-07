import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { CognitiveHelpButton } from '../common/CognitiveHelpButton';
import { buildHomeBlogCards } from './homeCardsConfig';

interface HomeFeaturedBlogCardsProps {
  lang?: Language;
  isAr?: boolean;
  onOpenBlogModal?: (sectionId?: string) => void;
}

export const HomeFeaturedBlogCards: React.FC<HomeFeaturedBlogCardsProps> = React.memo(({
  lang,
  isAr,
  onOpenBlogModal,
}) => {
  const activeLang = resolveUiLang(lang, isAr);
  const t = translations[activeLang];
  const rtl = isRTL(activeLang);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const blogCards = useMemo(() => buildHomeBlogCards(t), [t]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {blogCards.map((card) => (
        <div
          key={card.sectionId}
          role="button"
          tabIndex={0}
          onClick={() => onOpenBlogModal?.(card.sectionId)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenBlogModal?.(card.sectionId);
            }
          }}
          className={`bg-white dark:bg-slate-950 border ${card.cardBorderClass} rounded-2xl p-5 space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group relative shadow-sm hover:shadow-md dark:shadow-lg`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md border ${card.badgeClass}`}>
              {card.badge}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <ArrowIcon className={`w-4 h-4 ${card.accentTextClass} opacity-0 group-hover:opacity-100 transition duration-300`} />
              <CognitiveHelpButton
                id={card.cqmId}
                accent={card.accent}
                isRtl={rtl}
                title={card.cqmTitle}
                purpose={card.cqmPurpose}
                controls={card.cqmControls}
                instructions={card.cqmInstructions}
                labels={cqmLabels}
              />
            </div>
          </div>

          <h3 className={`text-base font-bold text-slate-900 dark:text-white transition leading-snug ${card.titleHoverClass}`}>
            {card.title}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{card.summary}</p>

          <div className={`pt-2 flex items-center justify-between text-xs font-bold border-t border-stone-200 dark:border-slate-900 ${card.accentTextClass}`}>
            <span className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{card.cta}</span>
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{card.author}</span>
          </div>
        </div>
      ))}
    </div>
  );
});

HomeFeaturedBlogCards.displayName = 'HomeFeaturedBlogCards';
