import React, { memo, useCallback, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Award, BookOpen, CheckCircle2, ChevronDown, Compass, ExternalLink, Feather, Lock, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, RescuedStory } from '../types';
import { isRTL, translations } from '../lib/i18n';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { RescuedLivelihoodsSection } from './RescuedLivelihoodsSection';
import { HomeFeaturedBlogCards } from './home/HomeFeaturedBlogCards';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';

interface HomeScreenViewProps {
  lang: Language;
  onNavigateTab: (tab: string) => void;
  totalPublishersCount: number;
  totalVisitsCount: number;
  dalalCount: number;
  raedaCount: number;
  stories?: RescuedStory[];
  isLoading?: boolean;
  onOpenBlogModal?: (sectionId?: string) => void;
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
  onOpenBlogModal,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';
  const rtl = isRTL(lang);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;
  const [isBlogsOpen, setIsBlogsOpen] = useState(false);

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

  const toggleBlogsAccordion = useCallback(() => {
    setIsBlogsOpen((prev) => !prev);
  }, []);

  const handleOpenBlogModalClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenBlogModal?.('sec-title');
  }, [onOpenBlogModal]);

  const handleNavigateJasmine = useCallback(() => {
    onNavigateTab('jasmine');
  }, [onNavigateTab]);

  const handleNavigateDalal = useCallback(() => {
    onNavigateTab('dalal');
  }, [onNavigateTab]);

  const handleNavigateRaeda = useCallback(() => {
    onNavigateTab('raeda');
  }, [onNavigateTab]);

  const handleOpenStoryUrl = useCallback((url: string) => {
    const validation = sanitizeAndVerifyOutboundUrl(url);
    if (validation.isValid && validation.safeUrl) {
      window.open(validation.safeUrl, '_blank', 'noopener,noreferrer');
    } else {
      console.warn('[SECURITY] Blocked unverified or invalid story URL:', url);
    }
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="relative flex items-center justify-center">
          {/* Outer Ring */}
          <div className="absolute w-16 h-16 border-4 border-slate-800 rounded-full"></div>
          {/* Spinning Ring */}
          <div className="absolute w-16 h-16 border-4 border-transparent border-t-emerald-500 rounded-full animate-spin"></div>
          {/* Inner Icon/Dot */}
          <div className="w-6 h-6 bg-emerald-500/20 rounded-full animate-pulse flex items-center justify-center">
            <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
          </div>
        </div>
        <div className="text-center space-y-2">
          <h3 className="text-white font-bold text-lg tracking-wide">
            {isAr ? 'جاري تهيئة المنصة...' : 'Initializing Platform...'}
          </h3>
          <p className="text-slate-400 text-xs">
            {isAr ? 'نور الأماني - محرك الفرص العادلة' : 'Noor Al-Amani - Fair Opportunity Engine'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 py-2">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="bg-gradient-to-b from-slate-900/95 via-slate-900/90 to-slate-950 border border-emerald-500/25 rounded-3xl p-6 md:p-12 shadow-2xl shadow-emerald-950/20 relative overflow-hidden group hover:border-emerald-500/40 transition-all duration-700"
      >
        {/* Atmospheric Glow Accents */}
        <div className="absolute -top-32 -right-32 w-[28rem] h-[28rem] bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none group-hover:bg-emerald-500/20 transition-all duration-1000"></div>
        <div className="absolute -bottom-32 -left-32 w-[28rem] h-[28rem] bg-teal-500/15 rounded-full blur-[100px] pointer-events-none group-hover:bg-teal-500/20 transition-all duration-1000"></div>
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

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          {/* Sovereign Glass Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-xs font-bold shadow-sm backdrop-blur-md">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{t.platformSubtitle}</span>
          </div>

          {/* Heading with Luminous Gradient */}
          <h1 id="main-hero-title" className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black tracking-tight leading-snug drop-shadow-sm flex items-center justify-center gap-3">
            <Sparkles className="w-8 h-8 text-amber-400 shrink-0 animate-pulse" />
            <span className="bg-gradient-to-r from-white via-slate-100 to-emerald-200 bg-clip-text text-transparent whitespace-pre-line">
              {t.heroTitle}
            </span>
          </h1>

          {/* Core Human Statement in Frosted Glass Container */}
          <p className="text-slate-200 text-sm md:text-base leading-relaxed max-w-3xl mx-auto font-medium bg-slate-950/60 backdrop-blur-md p-6 rounded-2xl border border-slate-800/80 shadow-inner whitespace-pre-line">
            {t.heroDescription}
          </p>

          {/* Non-Hosting Disclaimer */}
          <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-400 bg-slate-950/60 backdrop-blur-md py-2.5 px-5 rounded-xl max-w-xl mx-auto border border-slate-800/80">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              {isAr
                ? 'التزام حوكمي: لا تستضيف المنصة أي فيديوهات، وتنقل المستخدم للقناة الأصلية مباشرة.'
                : 'Governance Policy: Platform never hosts video streams and redirects directly to original channels.'}
            </span>
          </div>
        </div>
      </motion.section>



      {/* Platform Impact Stats */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <div className="relative bg-slate-900 border border-slate-800 hover:border-emerald-500/30 rounded-2xl p-5 text-center space-y-1 transition-all duration-300 hover:-translate-y-0.5 shadow-md">
          <div className={`absolute top-2.5 ${rtl ? 'left-2.5' : 'right-2.5'}`}>
            <CognitiveHelpButton
              id="cqm-home-stat-channels-btn"
              accent="emerald"
              isRtl={rtl}
              title={t.cqmHomeStatChannelsTitle}
              purpose={t.cqmHomeStatChannelsPurpose}
              controls={t.cqmHomeStatChannelsControls}
              instructions={t.cqmHomeStatChannelsInstructions}
              labels={cqmLabels}
            />
          </div>
          <Users className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
          <div className="text-2xl md:text-3xl font-extrabold text-white">{totalPublishersCount}</div>
          <div className="text-xs text-slate-400 font-medium">
            {isAr ? 'قنوات إنسانية معتمدة' : 'Verified Channels'}
          </div>
        </div>

        <div className="relative bg-slate-900 border border-slate-800 hover:border-teal-500/30 rounded-2xl p-5 text-center space-y-1 transition-all duration-300 hover:-translate-y-0.5 shadow-md">
          <div className={`absolute top-2.5 ${rtl ? 'left-2.5' : 'right-2.5'}`}>
            <CognitiveHelpButton
              id="cqm-home-stat-visits-btn"
              accent="teal"
              isRtl={rtl}
              title={t.cqmHomeStatVisitsTitle}
              purpose={t.cqmHomeStatVisitsPurpose}
              controls={t.cqmHomeStatVisitsControls}
              instructions={t.cqmHomeStatVisitsInstructions}
              labels={cqmLabels}
            />
          </div>
          <ExternalLink className="w-6 h-6 text-teal-400 mx-auto mb-2" />
          <div className="text-2xl md:text-3xl font-extrabold text-white">{totalVisitsCount.toLocaleString()}</div>
          <div className="text-xs text-slate-400 font-medium">
            {isAr ? 'توجيه خارجي مباشر' : 'Outbound Redirections'}
          </div>
        </div>

        <div className="relative bg-slate-900 border border-slate-800 hover:border-amber-500/30 rounded-2xl p-5 text-center space-y-1 transition-all duration-300 hover:-translate-y-0.5 shadow-md">
          <div className={`absolute top-2.5 ${rtl ? 'left-2.5' : 'right-2.5'}`}>
            <CognitiveHelpButton
              id="cqm-home-stat-dalal-btn"
              accent="amber"
              isRtl={rtl}
              title={t.cqmHomeStatDalalTitle}
              purpose={t.cqmHomeStatDalalPurpose}
              controls={t.cqmHomeStatDalalControls}
              instructions={t.cqmHomeStatDalalInstructions}
              labels={cqmLabels}
            />
          </div>
          <BookOpen className="w-6 h-6 text-amber-400 mx-auto mb-2" />
          <div className="text-2xl md:text-3xl font-extrabold text-white">{dalalCount}</div>
          <div className="text-xs text-slate-400 font-medium">
            {isAr ? 'قنوات مرحلة التمكين (دلال)' : 'Dalal Transition Stage'}
          </div>
        </div>

        <div className="relative bg-slate-900 border border-slate-800 hover:border-indigo-500/30 rounded-2xl p-5 text-center space-y-1 transition-all duration-300 hover:-translate-y-0.5 shadow-md">
          <div className={`absolute top-2.5 ${rtl ? 'left-2.5' : 'right-2.5'}`}>
            <CognitiveHelpButton
              id="cqm-home-stat-raeda-btn"
              accent="indigo"
              isRtl={rtl}
              title={t.cqmHomeStatRaedaTitle}
              purpose={t.cqmHomeStatRaedaPurpose}
              controls={t.cqmHomeStatRaedaControls}
              instructions={t.cqmHomeStatRaedaInstructions}
              labels={cqmLabels}
            />
          </div>
          <Award className="w-6 h-6 text-indigo-400 mx-auto mb-2" />
          <div className="text-2xl md:text-3xl font-extrabold text-white">{raedaCount}</div>
          <div className="text-xs text-slate-400 font-medium">
            {isAr ? 'قصص تخرج مكتفية (رائدة)' : 'Raeda Success Archive'}
          </div>
        </div>
      </motion.section>

      {/* Primary Platform Sectors Quick Access */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-400" />
            <span>{isAr ? 'قطاعات المنصة الرئيسية' : 'Platform Specialized Sectors'}</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">
              {isAr ? 'مسارات حوكمية متكاملة' : 'Governed Integrated Framework'}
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* Jasmine Sector */}
          <div
            onClick={handleNavigateJasmine}
            className="relative bg-slate-900 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-6 space-y-4 cursor-pointer transition-all duration-300 hover:-translate-y-1 group shadow-lg"
          >
            <div className={`absolute top-4 ${rtl ? 'left-4' : 'right-4'} z-10`}>
              <CognitiveHelpButton
                id="cqm-home-jasmine-btn"
                accent="amber"
                isRtl={rtl}
                title={t.cqmHomeJasmineTitle}
                purpose={t.cqmHomeJasminePurpose}
                controls={t.cqmHomeJasmineControls}
                instructions={t.cqmHomeJasmineInstructions}
                labels={cqmLabels}
              />
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition duration-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition flex items-center justify-between">
                <span>{t.jasmineSector}</span>
                <ArrowIcon className="w-4 h-4 text-amber-400 opacity-0 group-hover:opacity-100 transition duration-300" />
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {t.jasmineDesc}
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-amber-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'رابط مرجعي موحد بدون إعلانات' : 'Unified Reference Bio Link'}</span>
            </div>
          </div>

          {/* Dalal Sector */}
          <div
            onClick={handleNavigateDalal}
            className="relative bg-slate-900 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-6 space-y-4 cursor-pointer transition-all duration-300 hover:-translate-y-1 group shadow-lg"
          >
            <div className={`absolute top-4 ${rtl ? 'left-4' : 'right-4'} z-10`}>
              <CognitiveHelpButton
                id="cqm-home-dalal-btn"
                accent="teal"
                isRtl={rtl}
                title={t.cqmHomeDalalTitle}
                purpose={t.cqmHomeDalalPurpose}
                controls={t.cqmHomeDalalControls}
                instructions={t.cqmHomeDalalInstructions}
                labels={cqmLabels}
              />
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 group-hover:scale-110 transition duration-300">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-teal-300 transition flex items-center justify-between">
                <span>{t.dalalSector}</span>
                <ArrowIcon className="w-4 h-4 text-teal-400 opacity-0 group-hover:opacity-100 transition duration-300" />
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {t.dalalDesc}
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-teal-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'مرحلة الانتقال والتمكين الذاتي' : 'Growth & Self-Sustainability'}</span>
            </div>
          </div>

          {/* Raeda Sector */}
          <div
            onClick={handleNavigateRaeda}
            className="relative bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-6 space-y-4 cursor-pointer transition-all duration-300 hover:-translate-y-1 group shadow-lg"
          >
            <div className={`absolute top-4 ${rtl ? 'left-4' : 'right-4'} z-10`}>
              <CognitiveHelpButton
                id="cqm-home-raeda-btn"
                accent="indigo"
                isRtl={rtl}
                title={t.cqmHomeRaedaTitle}
                purpose={t.cqmHomeRaedaPurpose}
                controls={t.cqmHomeRaedaControls}
                instructions={t.cqmHomeRaedaInstructions}
                labels={cqmLabels}
              />
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition duration-300">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition flex items-center justify-between">
                <span>{t.raedaSector}</span>
                <ArrowIcon className="w-4 h-4 text-indigo-400 opacity-0 group-hover:opacity-100 transition duration-300" />
              </h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                {t.raedaDesc}
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2 text-[11px] text-indigo-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isAr ? 'تأثيث أرشيف النجاح وإفساح الطابور' : 'Success Stories & Space Creation'}</span>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Dedicated Container for Blogs & Theoretical Papers (Collapsible Accordion) */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 rounded-3xl relative overflow-hidden shadow-xl transition-all duration-300"
      >
        <div
          onClick={toggleBlogsAccordion}
          role="button"
          tabIndex={0}
          aria-expanded={isBlogsOpen}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleBlogsAccordion();
            }
          }}
          className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-slate-800/30 transition select-none"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/15 text-emerald-400 text-xs font-bold px-3 py-1 rounded-full border border-emerald-500/30">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? 'قسم المدونات والأوراق الفكرية' : 'Blogs & Theoretical Papers'}</span>
              </span>
              <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-300 text-xs font-semibold px-2.5 py-0.5 rounded-lg border border-slate-700">
                <Feather className="w-3.5 h-3.5 text-emerald-400" />
                <span>{isAr ? 'بقلم: فايز الجبالي' : 'By: Fayez Al-Jebali'}</span>
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight pt-1">
              {isAr ? 'المدونات والمقالات الفكرية المرجعية' : 'Featured Reference Blogs & Articles'}
            </h2>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              id="btn-open-blog-main-header"
              type="button"
              onClick={handleOpenBlogModalClick}
              className="flex items-center gap-2 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 font-bold text-xs px-4 py-2.5 rounded-xl transition hover:scale-105 active:scale-95 min-h-[42px] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'تصفح جميع المدونات والورقة الفكرية' : 'Browse All Blogs'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleBlogsAccordion();
              }}
              aria-label={isBlogsOpen ? (isAr ? 'طي قسم المدونات' : 'Collapse Blogs') : (isAr ? 'توسيع قسم المدونات' : 'Expand Blogs')}
              className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-950/90 border border-slate-800 text-emerald-300 hover:text-white hover:border-emerald-500/50 hover:bg-slate-900 transition text-xs font-bold min-h-[42px] cursor-pointer active:scale-95"
            >
              <span>{isBlogsOpen ? (isAr ? 'طي' : 'Collapse') : (isAr ? 'عرض' : 'Expand')}</span>
              <ChevronDown className={`w-4 h-4 text-emerald-400 transition-transform duration-300 ${isBlogsOpen ? 'rotate-180' : ''}`} />
            </button>

            <CognitiveHelpButton
              id="cqm-home-blogs-accordion-btn"
              accent="emerald"
              isRtl={rtl}
              title={t.cqmHomeBlogsTitle}
              purpose={t.cqmHomeBlogsPurpose}
              controls={t.cqmHomeBlogsControls}
              instructions={t.cqmHomeBlogsInstructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        {/* 4 Interactive Cards for Blogs (Accordion Content Body) */}
        <AnimatePresence initial={false}>
          {isBlogsOpen && (
            <motion.div
              key="blogs-accordion-content"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-slate-800 bg-slate-950/30"
            >
              <div className="p-5 sm:p-6 md:p-8">
                <HomeFeaturedBlogCards
                  lang={lang}
                  isAr={isAr}
                  onOpenBlogModal={onOpenBlogModal}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>

      {/* 3. Rescued Livelihoods Stories (أنقذت رزقي) */}
      <RescuedLivelihoodsSection
        lang={lang}
        stories={stories}
        onOpenStoryUrl={handleOpenStoryUrl}
      />
    </div>
  );
};

export const HomeScreenView = memo(HomeScreenViewComponent);


