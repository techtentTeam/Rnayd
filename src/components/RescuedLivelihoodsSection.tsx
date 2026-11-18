import React, { useState, useCallback, useMemo } from 'react';
import { CheckCircle2, ChevronDown, ExternalLink, HeartHandshake, MapPin, Quote, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Language, RescuedStory } from '../types';
import { isRTL, translations } from '../lib/i18n';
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
  const isAr = lang === 'ar';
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
      className="bg-slate-900/90 border border-slate-800 hover:border-teal-500/40 rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 relative"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      {/* Background Accent Glow */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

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
        className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-850/60 transition group select-none min-h-[64px] w-full relative z-10"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400 shrink-0 shadow-inner group-hover:scale-105 transition duration-300">
            <HeartHandshake className="w-5 h-5 text-teal-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-500/15 text-teal-300 text-[11px] font-bold border border-teal-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                <span>{isAr ? 'قصص حقيقية من الميدان' : 'Real Field Impact Stories'}</span>
              </span>
              <span className="text-xs bg-teal-500/20 text-teal-300 border border-teal-500/30 font-mono px-2 py-0.5 rounded-full font-bold">
                {stories.length}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-tight pt-1 group-hover:text-teal-200 transition">
              {isAr ? 'قسم "أنقذت رزقي" (Rescued My Livelihood)' : 'Rescued My Livelihood Archive'}
            </h2>
          </div>
        </div>

        {/* Toggle Control Button */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-teal-300 hover:text-white hover:border-teal-500/50 hover:bg-slate-900 transition text-xs font-bold min-h-[42px] cursor-pointer touch-manipulation active:scale-95 shadow-md"
            title={isOpen ? (isAr ? 'طي القسم' : 'Collapse') : (isAr ? 'عرض القصص' : 'View Stories')}
          >
            <span>{isOpen ? (isAr ? 'طَي القسم' : 'Collapse') : (isAr ? 'تصفح القصص الموثقة' : 'Explore Stories')}</span>
            <ChevronDown className={`w-4 h-4 text-teal-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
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
            className="overflow-hidden border-t border-slate-800/80 bg-slate-950/40 relative z-10"
          >
            <div className="p-5 sm:p-6 md:p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {stories.map((story) => (
          <div
            key={story.id}
            className="bg-slate-950 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-6 space-y-4 shadow-xl transition-all duration-300 hover:-translate-y-1 group relative flex flex-col justify-between"
          >
            <div className="space-y-3">
              {/* Creator Info Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={story.publisherAvatar}
                    alt={story.publisherName}
                    className="w-12 h-12 rounded-xl object-cover border border-teal-500/30 shadow-md group-hover:scale-105 transition shrink-0"
                  />
                  <div>
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span>{isAr ? story.publisherName : (story.publisherNameEn || story.publisherName)}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    </h3>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                      <span>{isAr ? story.location : (story.locationEn || story.location)}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20 px-2.5 py-1 rounded-lg">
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
                <h4 className="text-sm font-bold text-teal-300 flex items-center gap-1.5 leading-snug">
                  <Quote className="w-4 h-4 text-teal-400 shrink-0 rotate-180" />
                  <span>{isAr ? story.storyTitle : (story.storyTitleEn || story.storyTitle)}</span>
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-medium bg-slate-900/60 p-3.5 rounded-xl border border-slate-800/80">
                  {isAr ? story.storyContent : (story.storyContentEn || story.storyContent)}
                </p>
              </div>
            </div>

            {/* Impact Metric & External Link */}
            <div className="pt-3 border-t border-slate-900 flex items-center justify-between gap-2 text-xs">
              <span className="font-mono text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/20">
                {isAr ? story.impactMetric : (story.impactMetricEn || story.impactMetric)}
              </span>

              {onOpenStoryUrl && (
                <button
                  type="button"
                  onClick={() => onOpenStoryUrl(story.platformUrl)}
                  className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 rounded-xl transition min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                  title={isAr ? 'زيارة القناة المذكورة' : 'Visit Creator Channel'}
                >
                  <ExternalLink className="w-3.5 h-3.5 text-teal-400" />
                </button>
              )}
            </div>
          </div>
        ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
});

RescuedLivelihoodsSection.displayName = 'RescuedLivelihoodsSection';

