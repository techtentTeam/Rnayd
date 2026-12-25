import React from 'react';
import { BookOpen, Compass, Cpu, Feather, FileText, Layers, Shield, ShieldCheck } from 'lucide-react';

import { Language } from '../types';
import { translations } from '../lib/i18n';
import { getBlogUiLabels } from '../lib/i18n/blogUiLabels';
import {
  BLOG_CONCEPT_PAPER_SLUG,
  BLOG_HUMAN_AI_SLUG,
  BLOG_HUMAN_BELONGING_SLUG,
  BLOG_VALUE_LAYER_SLUG,
  BlogSlug,
} from '../lib/blogAddressUtils';
import { getHumanBelongingBlog } from '../data/blogs/humanBelonging';
import { getConceptPaperBlog } from '../data/blogs/conceptPaper';
import { getValueLayerBlog } from '../data/blogs/valueLayer';
import { getHumanAiIntegrationBlog } from '../data/blogs/humanAiIntegration';
import { buildHomeBlogCards } from './home/homeCardsConfig';

const BLOG_LINK_ICONS = [BookOpen, Compass, Feather, ShieldCheck] as const;

interface FooterProps {
  lang: Language;
  currentTab?: string;
  onOpenBlogModal?: (sectionId?: string, slug?: BlogSlug) => void;
  onOpenAdminLogin?: () => void;
}

export const Footer: React.FC<FooterProps> = React.memo(({
  lang,
  currentTab = 'home',
  onOpenBlogModal,
  onOpenAdminLogin,
}) => {
  const t = translations[lang];
  const uiLabels = React.useMemo(() => getBlogUiLabels(lang), [lang]);
  const isHomeScreen = currentTab === 'home';
  const blogCards = React.useMemo(
    () => (isHomeScreen ? buildHomeBlogCards(t) : []),
    [isHomeScreen, t]
  );
  const hbContent = React.useMemo(
    () => (isHomeScreen ? getHumanBelongingBlog(lang) : null),
    [isHomeScreen, lang]
  );
  const cpContent = React.useMemo(
    () => (isHomeScreen ? getConceptPaperBlog(lang) : null),
    [isHomeScreen, lang]
  );
  const vlContent = React.useMemo(
    () => (isHomeScreen ? getValueLayerBlog(lang) : null),
    [isHomeScreen, lang]
  );
  const haiContent = React.useMemo(
    () => (isHomeScreen ? getHumanAiIntegrationBlog(lang) : null),
    [isHomeScreen, lang]
  );

  return (
    <footer className="relative z-10 bg-[#F4EFE6] dark:bg-slate-950 border-t border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs pt-3.5 pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:pb-4 px-1.5 sm:px-2.5 md:px-3 lg:px-4 px-safe-edge mt-2.5">
      {isHomeScreen && (
        <div className="max-w-[1920px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          {/* Brand & Platform Philosophy */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-center bg-white/80 dark:bg-slate-900/65 border border-stone-200/80 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-sm space-y-2.5 min-w-0">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.platformName}</span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-6 sm:leading-7 text-xs sm:text-[13px] border-s-2 border-emerald-500/45 ps-3 text-start">
              {t.footerPhilosophyDesc}
            </p>
          </div>

          {/* Platform Blogs Quick Links (Home Screen Only) */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center bg-white/80 dark:bg-slate-900/65 border border-stone-200/80 dark:border-slate-800 rounded-2xl p-3.5 sm:p-4 shadow-sm min-w-0">
            <h4 className="text-slate-900 dark:text-white font-bold text-xs sm:text-sm mb-2 border-b border-stone-200 dark:border-slate-800 pb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.homeBlogsSectionPill}</span>
            </h4>
            <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              {uiLabels.sectionsShortcutGroup}
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {blogCards.map((card, idx) => {
                const BlogIcon = BLOG_LINK_ICONS[idx] || BookOpen;
                const linkId = `footer-blog-${card.sectionId}-link`;

                return (
                  <li key={card.sectionId}>
                    <button
                      id={linkId}
                      type="button"
                      onClick={() => onOpenBlogModal?.(card.sectionId)}
                      className={`w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border ${card.cardBorderClass} bg-[#FAF8F4]/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-900 text-slate-800 dark:text-slate-200`}
                    >
                      <BlogIcon className={`w-3.5 h-3.5 shrink-0 ${card.accentTextClass}`} />
                      <span className="text-xs font-semibold leading-snug line-clamp-2">
                        {card.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 pt-2 border-t border-stone-200/80 dark:border-slate-800/80 text-[11px] font-bold text-slate-600 dark:text-slate-400">
              {uiLabels.otherArticlesGroup}
            </p>
            <button
              id="footer-blog-human-belonging-link"
              type="button"
              onClick={() => onOpenBlogModal?.('hb-sec-title', BLOG_HUMAN_BELONGING_SLUG)}
              className="mt-2 w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-900 dark:text-white"
            >
              <span className="flex items-center gap-2 min-w-0">
                <Feather className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-snug truncate">
                    {hbContent?.title}
                  </span>
                  <span className="block text-[11px] font-medium text-emerald-800/80 dark:text-emerald-300/80 truncate">
                    {hbContent?.subtitle}
                  </span>
                </span>
              </span>
            </button>
            <button
              id="footer-blog-concept-paper-link"
              type="button"
              onClick={() => onOpenBlogModal?.('cp-sec-title', BLOG_CONCEPT_PAPER_SLUG)}
              className="mt-2 w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/25 hover:bg-amber-50 dark:hover:bg-amber-950/45 text-slate-900 dark:text-white"
            >
              <span className="flex items-center gap-2 min-w-0">
                <FileText className="w-3.5 h-3.5 shrink-0 text-amber-700 dark:text-amber-400" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-snug truncate">
                    {cpContent?.paperTypeBadge}: {cpContent?.title}
                  </span>
                  <span className="block text-[11px] font-medium text-amber-800/80 dark:text-amber-300/80 truncate">
                    {cpContent?.subtitle}
                  </span>
                </span>
              </span>
            </button>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <button
                id="footer-blog-value-layer-link"
                type="button"
                onClick={() => onOpenBlogModal?.('vl-sec-title', BLOG_VALUE_LAYER_SLUG)}
                className="w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border border-teal-300 dark:border-teal-500/40 bg-teal-50/70 dark:bg-teal-950/25 hover:bg-teal-50 dark:hover:bg-teal-950/45 text-slate-900 dark:text-white min-w-0"
              >
                <Layers className="w-3.5 h-3.5 shrink-0 text-teal-700 dark:text-teal-400" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-snug line-clamp-2">
                    {vlContent?.title}
                  </span>
                </span>
              </button>
              <button
                id="footer-blog-human-ai-link"
                type="button"
                onClick={() => onOpenBlogModal?.('hai-sec-title', BLOG_HUMAN_AI_SLUG)}
                className="w-full min-h-[44px] px-2.5 py-2 rounded-xl flex items-center gap-2 text-start transition-colors cursor-pointer touch-manipulation active:scale-[0.99] border border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/25 hover:bg-indigo-50 dark:hover:bg-indigo-950/45 text-slate-900 dark:text-white min-w-0"
              >
                <Cpu className="w-3.5 h-3.5 shrink-0 text-indigo-700 dark:text-indigo-400" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold leading-snug line-clamp-2">
                    {haiContent?.title}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div
        className={`max-w-[1920px] mx-auto flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 ${
          isHomeScreen ? 'border-t border-stone-300/60 dark:border-slate-900 mt-3.5 pt-3' : 'pt-0.5'
        }`}
      >
        <p className="flex items-center gap-1.5">
          {!isHomeScreen && <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          <span>© 2026 {t.platformName} - {t.footerArchitectUnit}.</span>
        </p>
        <div className="mt-1.5 sm:mt-0 flex items-center gap-3">
          {onOpenAdminLogin && (
            <button
              id="footer-admin-login-link"
              type="button"
              onClick={onOpenAdminLogin}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-stone-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Shield className="w-3 h-3 shrink-0" />
              <span>{uiLabels.adminLoginLabel}</span>
            </button>
          )}
          <p className="font-mono">
            {uiLabels.developedByLabel}
          </p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
