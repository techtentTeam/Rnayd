import React, { useState, useCallback, useMemo } from 'react';
import { CheckCircle2, ChevronDown, ExternalLink, HeartHandshake, MapPin, Quote, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Language, RescuedStory } from '../types';
import { getLocalizedRescuedStory, isRTL, translations } from '../lib/i18n';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';

interface RescuedLivelihoodsSectionProps {
  lang: Language;
  stories: RescuedStory[];
  onOpenStoryUrl?: (url: string) => void;
  defaultOpen?: boolean;
}

export const RescuedLivelihoodsSection: React.FC<RescuedLivelihoodsSectionProps> = React.memo(({
  lang,
  stories,
  onOpenStoryUrl,
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const rtl = isRTL(lang);
  const t = translations[lang];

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

  const toggleAccordion = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 hover:border-teal-300 dark:hover:border-teal-500/40 rounded-3xl overflow-hidden shadow-md dark:shadow-2xl transition-all duration-300 relative"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      {/* Background Accent Glow */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-teal-400/15 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Accordion Interactive Header */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        onClick={toggleAccordion}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleAccordion();
          }
        }}
        className="p-3.5 sm:p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:bg-stone-50/80 dark:hover:bg-slate-800/60 transition group select-none min-h-[58px] w-full relative z-10"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 flex items-center justify-center text-teal-600 dark:text-teal-400 shrink-0 shadow-sm dark:shadow-inner group-hover:scale-105 transition duration-300">
            <HeartHandshake className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-teal-500/15 text-teal-800 dark:text-teal-300 text-[11px] font-bold border border-teal-200 dark:border-teal-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>{t.rescuedSectionBadge}</span>
              </span>
              <span className="text-xs bg-teal-100 dark:bg-teal-500/20 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-500/30 font-mono px-2 py-0.5 rounded-full font-bold">
                {stories.length}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight pt-1 group-hover:text-teal-700 dark:group-hover:text-teal-200 transition">
              {t.rescuedSectionTitle}
            </h2>
          </div>
        </div>

        {/* Toggle Control Button */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition text-xs font-bold min-h-[42px] cursor-pointer touch-manipulation active:scale-95 shadow-sm dark:shadow-md"
            title={isOpen ? t.rescuedCollapseTooltip : t.rescuedExpandTooltip}
          >
            <span>{isOpen ? t.rescuedCollapseBtn : t.rescuedExpandBtn}</span>
            <ChevronDown className={`w-4 h-4 text-slate-950 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>

          <CognitiveHelpButton
            id="cqm-home-stories-accordion-btn"
            accent="teal"
            isRtl={rtl}
            title={t.cqmHomeStoriesTitle}
            purpose={t.cqmHomeStoriesPurpose}
            controls={t.cqmHomeStoriesControls}
            instructions={t.cqmHomeStoriesInstructions}
            labels={cqmLabels}
          />
        </div>
      </div>

      {/* Accordion Collapsible Content Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="stories-accordion-content"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-stone-200 dark:border-slate-800/80 bg-[#FAF8F4] dark:bg-slate-950/40 relative z-10"
          >
            <div className="p-3 sm:p-4 space-y-3.5">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {stories.map((story) => {
          const copy = getLocalizedRescuedStory(story, lang);
          return (
            <div
              key={story.id}
              className="zero-waste-card w-full min-w-0 overflow-hidden bg-white dark:bg-slate-950 border border-stone-200 dark:border-slate-800 hover:border-teal-400 dark:hover:border-teal-500/50 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-sm hover:shadow-md dark:shadow-xl transition-all duration-300 hover:-translate-y-0.5 group relative flex flex-col justify-between"
            >
              <div className="space-y-2.5 min-w-0">
                {/* Creator Info Header */}
                <div className="flex flex-wrap sm:flex-nowrap items-start justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <img
                      src={story.publisherAvatar}
                      alt={copy.publisherName}
                      className="w-12 h-12 rounded-xl object-cover border border-teal-200 dark:border-teal-500/30 shadow-sm dark:shadow-md group-hover:scale-105 transition shrink-0"
                    />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span>{copy.publisherName}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{copy.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono font-bold bg-teal-50 dark:bg-teal-500/10 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-500/20 px-2.5 py-1 rounded-lg">
                      {story.platform}
                    </span>
                    <CognitiveHelpButton
                      id={`cqm-home-story-${story.id}-btn`}
                      accent="teal"
                      isRtl={rtl}
                      title={t.cqmHomeStoryCardTitle}
                      purpose={t.cqmHomeStoryCardPurpose}
                      controls={t.cqmHomeStoryCardControls}
                      instructions={t.cqmHomeStoryCardInstructions}
                      labels={cqmLabels}
                    />
                  </div>
                </div>

                {/* Title & Quote */}
                <div className="space-y-2 pt-1">
                  <h4 className="text-sm font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5 leading-snug">
                    <Quote className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 rotate-180" />
                    <span>{copy.storyTitle}</span>
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium bg-[#FAF8F4] dark:bg-slate-900/60 p-3.5 rounded-xl border border-stone-200 dark:border-slate-800/80">
                    {copy.storyContent}
                  </p>
                </div>
              </div>

              {/* Impact Metric & External Link */}
              <div className="pt-3 border-t border-stone-200 dark:border-slate-900 flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[11px] font-bold text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-500/20">
                  {copy.impactMetric}
                </span>

                {onOpenStoryUrl && (
                  <button
                    type="button"
                    onClick={() => onOpenStoryUrl(story.platformUrl)}
                    className="p-2 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-xl transition min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                    title={t.rescuedVisitChannelTooltip}
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
});

RescuedLivelihoodsSection.displayName = 'RescuedLivelihoodsSection';

