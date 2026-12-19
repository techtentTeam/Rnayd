import React, { memo, useCallback, useMemo } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Compass, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Language, RescuedStory } from '../types';
import { isRTL, translations } from '../lib/i18n';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { RescuedLivelihoodsSection } from './RescuedLivelihoodsSection';
import { buildHomeSectorCards, buildHomeStatCards } from './home/homeCardsConfig';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';

interface HomeScreenViewProps {
  lang: Language;
  onNavigateTab: (tab: string, context?: Record<string, unknown>) => void;
  totalPublishersCount: number;
  totalVisitsCount: number;
  dalalCount: number;
  raedaCount: number;
  stories?: RescuedStory[];
  isLoading?: boolean;
  onOpenBlogModal?: (sectionId?: string) => void;
  onOpenStoryUrl?: (url: string) => void;
}

export const HomeScreenViewComponent: React.FC<HomeScreenViewProps> = ({
  lang,
  onNavigateTab,
  totalPublishersCount,
  totalVisitsCount,
  dalalCount,
  raedaCount,
  stories = [],
  isLoading = false,
  onOpenStoryUrl,
}) => {
  const t = translations[lang];
  const rtl = isRTL(lang);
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

  const handleOpenStoryUrl = useCallback((url: string) => {
    if (onOpenStoryUrl) {
      onOpenStoryUrl(url);
      return;
    }
    const validation = sanitizeAndVerifyOutboundUrl(url);
    if (validation.isValid && validation.safeUrl) {
      window.open(validation.safeUrl, '_blank', 'noopener,noreferrer');
    } else {
      console.warn('[SECURITY] Blocked unverified or invalid story URL:', url);
    }
  }, [onOpenStoryUrl]);

  const statCards = useMemo(
    () =>
      buildHomeStatCards(t, {
        totalPublishersCount,
        totalVisitsCount,
        dalalCount,
        raedaCount,
      }),
    [t, totalPublishersCount, totalVisitsCount, dalalCount, raedaCount]
  );

  const sectorCards = useMemo(() => buildHomeSectorCards(t), [t]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-16 h-16 border-4 border-stone-200 dark:border-slate-800 rounded-full"></div>
          <div className="absolute w-16 h-16 border-4 border-transparent border-t-emerald-600 dark:border-t-emerald-500 rounded-full animate-spin"></div>
          <div className="w-6 h-6 bg-emerald-100 dark:bg-emerald-500/20 rounded-full animate-pulse flex items-center justify-center">
            <div className="w-2 h-2 bg-emerald-600 dark:bg-emerald-400 rounded-full"></div>
          </div>
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-slate-900 dark:text-white font-bold text-lg tracking-wide">
            {t.homeInitializingTitle}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs">
            {t.homeInitializingSubtitle}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-3.5 sm:space-y-4 lg:space-y-5 py-0.5">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full min-w-0 bg-gradient-to-br from-white via-emerald-50/45 to-amber-50/55 dark:from-slate-900/95 dark:via-slate-900/90 dark:to-slate-950 border border-emerald-200 dark:border-emerald-500/25 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 lg:p-6 shadow-lg shadow-emerald-900/5 dark:shadow-2xl dark:shadow-emerald-950/20 relative overflow-hidden group hover:border-emerald-300 dark:hover:border-emerald-500/40 transition-all duration-700"
      >
        <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] bg-emerald-300/20 dark:bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none group-hover:bg-emerald-300/30 dark:group-hover:bg-emerald-500/20 transition-all duration-1000"></div>
        <div className="absolute -bottom-32 -left-32 w-[28rem] h-[28rem] bg-amber-300/20 dark:bg-teal-500/15 rounded-full blur-[100px] pointer-events-none group-hover:bg-amber-300/30 dark:group-hover:bg-teal-500/20 transition-all duration-1000"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06)_0%,transparent_70%)] pointer-events-none"></div>

        <div className={`absolute top-3.5 sm:top-4 ${rtl ? 'left-3.5 sm:left-4' : 'right-3.5 sm:right-4'} z-20`}>
          <CognitiveHelpButton
            id="cqm-home-hero-btn"
            accent="emerald"
            isRtl={rtl}
            title={t.cqmHomeHeroTitle}
            purpose={t.cqmHomeHeroPurpose}
            controls={t.cqmHomeHeroControls}
            instructions={t.cqmHomeHeroInstructions}
            labels={cqmLabels}
          />
        </div>

        <div className="max-w-5xl mx-auto text-center space-y-3 sm:space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] sm:text-xs font-bold shadow-sm backdrop-blur-md">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{t.platformSubtitle}</span>
          </div>

          <h1 id="main-hero-title" className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black tracking-tight leading-snug drop-shadow-sm flex items-center justify-center gap-2 sm:gap-3">
            <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 dark:text-amber-400 shrink-0 animate-pulse" />
            <span className="bg-gradient-to-r from-slate-900 via-emerald-800 to-teal-700 dark:from-white dark:via-slate-100 dark:to-emerald-200 bg-clip-text text-transparent whitespace-pre-line">
              {t.heroTitle}
            </span>
          </h1>

          <p className="text-slate-700 dark:text-slate-200 text-xs sm:text-sm md:text-base leading-relaxed max-w-4xl mx-auto font-medium bg-white/85 dark:bg-slate-950/60 backdrop-blur-md p-3 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl border border-stone-200 dark:border-slate-800/80 shadow-sm dark:shadow-inner whitespace-pre-line">
            {t.heroDescription}
          </p>

          <div className="flex items-center justify-center gap-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 bg-[#FAF8F4]/95 dark:bg-slate-950/60 backdrop-blur-md py-2 px-3.5 rounded-xl max-w-2xl mx-auto border border-stone-200 dark:border-slate-800/80">
            <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{t.homeGovernanceDisclaimer}</span>
          </div>
        </div>
      </motion.section>

      {/* Platform Impact Stats */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4"
      >
        {statCards.map(({ key, cqmId, accent, borderClass, iconClass, Icon, value, label, title, purpose, controls, instructions }) => (
          <div
            key={key}
            className={`zero-waste-card relative w-full min-w-0 overflow-hidden bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 ${borderClass} rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center space-y-1 transition-all duration-300 hover:-translate-y-0.5 shadow-sm dark:shadow-md`}
          >
            <div className={`absolute top-2.5 ${rtl ? 'left-2.5' : 'right-2.5'}`}>
              <CognitiveHelpButton
                id={cqmId}
                accent={accent}
                isRtl={rtl}
                title={title}
                purpose={purpose}
                controls={controls}
                instructions={instructions}
                labels={cqmLabels}
              />
            </div>
            <Icon className={`w-6 h-6 ${iconClass} mx-auto mb-2`} />
            <div className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">{value}</div>
            <div className="text-xs text-slate-600 dark:text-slate-400 font-medium">{label}</div>
          </div>
        ))}
      </motion.section>

      {/* Primary Platform Sectors Quick Access */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.homeSectorsHeading}</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              {t.homeSectorsSubheading}
            </span>
            <CognitiveHelpButton
              id="cqm-home-sectors-btn"
              accent="emerald"
              isRtl={rtl}
              title={t.cqmHomeSectorsTitle}
              purpose={t.cqmHomeSectorsPurpose}
              controls={t.cqmHomeSectorsControls}
              instructions={t.cqmHomeSectorsInstructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5 lg:gap-4">
          {sectorCards.map((card) => {
            const SectorIcon = card.Icon;
            return (
              <div
                key={card.tab}
                role="button"
                tabIndex={0}
                onClick={() => onNavigateTab(card.tab)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onNavigateTab(card.tab);
                  }
                }}
                className={`zero-waste-card relative w-full min-w-0 overflow-hidden bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 ${card.borderClass} rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 space-y-2.5 sm:space-y-3 cursor-pointer transition-all duration-300 hover:-translate-y-1 group shadow-sm hover:shadow-md dark:shadow-lg`}
              >
                <div className={`absolute top-4 ${rtl ? 'left-4' : 'right-4'} z-10`}>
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
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center group-hover:scale-110 transition duration-300 ${card.iconBoxClass}`}>
                  <SectorIcon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className={`text-base font-bold text-slate-900 dark:text-white transition flex items-center justify-between ${card.titleHoverClass}`}>
                    <span>{card.title}</span>
                    <ArrowIcon className={`w-4 h-4 ${card.accentTextClass} opacity-0 group-hover:opacity-100 transition duration-300`} />
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">{card.desc}</p>
                </div>
                <div className={`pt-2 flex items-center gap-2 text-[11px] font-medium ${card.accentTextClass}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{card.badge}</span>
                </div>
              </div>
            );
          })}
        </div>
      </motion.section>

      <RescuedLivelihoodsSection
        lang={lang}
        stories={stories}
        onOpenStoryUrl={handleOpenStoryUrl}
      />
    </div>
  );
};

export const HomeScreenView = memo(HomeScreenViewComponent);
