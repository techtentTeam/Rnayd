import React from 'react';
import { BookOpen, Compass, Feather, Shield, ShieldCheck } from 'lucide-react';

import { Language } from '../types';
import { translations } from '../lib/i18n';
import { buildHomeBlogCards } from './home/homeCardsConfig';

const BLOG_LINK_ICONS = [BookOpen, Compass, Feather, ShieldCheck] as const;

interface FooterProps {
  lang: Language;
  currentTab?: string;
  onOpenBlogModal?: (sectionId?: string) => void;
  onOpenAdminLogin?: () => void;
}

export const Footer: React.FC<FooterProps> = React.memo(({
  lang,
  currentTab = 'home',
  onOpenBlogModal,
  onOpenAdminLogin,
}) => {
  const t = translations[lang];
  const isHomeScreen = currentTab === 'home';
  const blogCards = React.useMemo(
    () => (isHomeScreen ? buildHomeBlogCards(t) : []),
    [isHomeScreen, t]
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
            <h4 className="text-slate-900 dark:text-white font-bold text-xs sm:text-sm mb-2.5 border-b border-stone-200 dark:border-slate-800 pb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{t.homeBlogsSectionPill}</span>
            </h4>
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
              <span>دخول الإدارة والمشرفين</span>
            </button>
          )}
          <p className="font-mono">
            التطوير والتصميم بواسطة Technotent Solutions
          </p>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';
