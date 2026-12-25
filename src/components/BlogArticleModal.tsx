import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Feather,
  FileText,
  List,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language } from '../types';
import { isRTL } from '../lib/i18n/translator';
import { getBundle3cKnowledge } from '../lib/i18n/bundles/bundle3c';
import {
  BLOG_CANONICAL_SLUG,
  BLOG_CONCEPT_PAPER_SLUG,
  BLOG_HUMAN_BELONGING_SLUG,
  BlogFontSize,
  BlogSlug,
  buildCanonicalBlogShareUrl,
  copyVerifiedTextToClipboard,
  loadBlogFontSize,
  sanitizeBlogSection,
  sanitizeBlogSlug,
  saveBlogFontSize,
} from '../lib/blogAddressUtils';
import { getBlogUiLabels } from '../lib/i18n/blogUiLabels';
import { getAdjacentBlogs, resolveBlogModalMeta } from '../lib/blogViewResolver';
import { getReciprocalAttentionBlog } from '../data/blogs/reciprocalAttention';
import { BlogArticleBody } from './knowledge/BlogArticleBody';
import { HumanBelongingBlogBody } from './knowledge/HumanBelongingBlogBody';
import { ConceptPaperBlogBody } from './knowledge/ConceptPaperBlogBody';
import { StructuredBlogBody } from './knowledge/StructuredBlogBody';
import { BlogPortalSwitcher } from './knowledge/BlogPortalSwitcher';
import { BlogArticleHero } from './knowledge/BlogArticleHero';
import { BlogPrevNextNav } from './knowledge/BlogPrevNextNav';

interface BlogArticleModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  isReadingMode?: boolean;
  onToggleReadingMode?: (active: boolean) => void;
  initialSection?: string;
  articleSlug?: BlogSlug;
  onSelectArticle?: (slug: BlogSlug) => void;
}

export const BlogArticleModal: React.FC<BlogArticleModalProps> = ({
  isOpen,
  onClose,
  lang,
  isReadingMode = false,
  onToggleReadingMode,
  initialSection = 'sec-title',
  articleSlug = BLOG_CANONICAL_SLUG,
  onSelectArticle,
}) => {
  const rtl = isRTL(lang);
  const activeSlug = sanitizeBlogSlug(articleSlug);
  const isHumanBelonging = activeSlug === BLOG_HUMAN_BELONGING_SLUG;
  const isConceptPaper = activeSlug === BLOG_CONCEPT_PAPER_SLUG;
  const k = useMemo(() => getBundle3cKnowledge(lang), [lang]);
  const raContent = useMemo(() => getReciprocalAttentionBlog(lang), [lang]);
  const uiLabels = useMemo(() => getBlogUiLabels(lang), [lang]);
  const blogMeta = useMemo(() => resolveBlogModalMeta(activeSlug, lang), [activeSlug, lang]);
  const adjacentBlogs = useMemo(() => getAdjacentBlogs(activeSlug, lang), [activeSlug, lang]);
  const activeHeaderTitle = blogMeta.headerTitle;
  const sectionsList = blogMeta.sectionsList;
  const hbLabels = useMemo(
    () => ({ categoryBadge: k.blogCategoryBadge, rightsBadge: k.blogRightsBadge, originalNotice: blogMeta.noticeBadge, readTime: k.blogReadTime, certifiedBadge: k.blogCertifiedBadge }),
    [k, blogMeta.noticeBadge]
  );

  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [fontSize, setFontSize] = useState<BlogFontSize>(() => loadBlogFontSize());
  const [activeSection, setActiveSection] = useState<string>(() => sanitizeBlogSection(initialSection, activeSlug));

  useEffect(() => {
    if (!isOpen) return;
    const safeTarget = sanitizeBlogSection(initialSection, activeSlug);
    setActiveSection(safeTarget);
    const timer = window.setTimeout(() => {
      document.getElementById(safeTarget)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [isOpen, initialSection, activeSlug]);

  const handleChangeFontSize = useCallback((nextSize: BlogFontSize) => {
    setFontSize(nextSize);
    saveBlogFontSize(nextSize);
  }, []);

  const handleCopyLink = useCallback(async () => {
    const canonicalShareUrl = buildCanonicalBlogShareUrl(activeSection, activeSlug);
    const succeeded = await copyVerifiedTextToClipboard(canonicalShareUrl);
    setCopyStatus(succeeded ? 'copied' : 'failed');
    window.setTimeout(() => setCopyStatus('idle'), 2500);
  }, [activeSection, activeSlug]);

  const scrollToSection = useCallback((id: string) => {
    const safeId = sanitizeBlogSection(id, activeSlug);
    setActiveSection(safeId);
    document.getElementById(safeId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [activeSlug]);

  if (!isOpen) return null;

  const fontClasses: Record<BlogFontSize, string> = {
    normal: 'text-sm sm:text-base leading-relaxed',
    lg: 'text-base sm:text-lg leading-relaxed',
    xl: 'text-lg sm:text-xl leading-loose',
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          dir={rtl ? 'rtl' : 'ltr'}
          initial={{ opacity: 0, scale: 0.96, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl max-h-[92vh] bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 my-auto"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200 dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/80 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tracking-wider uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{k.blogReaderLabel}</span>
                </span>
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate max-w-xs sm:max-w-md">
                  {activeHeaderTitle}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {onToggleReadingMode && (
                <button
                  type="button"
                  aria-pressed={isReadingMode}
                  onClick={() => onToggleReadingMode(!isReadingMode)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                    isReadingMode
                      ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/40 shadow-sm'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                  title={k.blogReadingModeTitle}
                >
                  <BookOpen className={`w-3.5 h-3.5 ${isReadingMode ? 'text-amber-600 dark:text-amber-400' : 'text-slate-950'}`} />
                  <span className="hidden sm:inline">{isReadingMode ? k.blogReadingActive : k.blogReadingCalm}</span>
                </button>
              )}

              {/* Font Size Selector */}
              <div className="flex items-center gap-1 bg-stone-100 dark:bg-slate-800/80 p-1 rounded-xl border border-stone-200 dark:border-slate-700/60">
                <button
                  type="button"
                  aria-pressed={fontSize === 'normal'}
                  onClick={() => handleChangeFontSize('normal')}
                  className={`px-2 py-0.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                    fontSize === 'normal' ? 'bg-[#7030A0] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                  title={k.blogFontNormalTitle}
                >
                  A
                </button>
                <button
                  type="button"
                  aria-pressed={fontSize === 'lg'}
                  onClick={() => handleChangeFontSize('lg')}
                  className={`px-2 py-0.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                    fontSize === 'lg' ? 'bg-[#7030A0] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                  title={k.blogFontLargeTitle}
                >
                  A+
                </button>
                <button
                  type="button"
                  aria-pressed={fontSize === 'xl'}
                  onClick={() => handleChangeFontSize('xl')}
                  className={`px-2 py-0.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                    fontSize === 'xl' ? 'bg-[#7030A0] text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                  }`}
                  title={k.blogFontXlTitle}
                >
                  A++
                </button>
              </div>

              {/* Share Button */}
              <button
                type="button"
                onClick={handleCopyLink}
                aria-label={k.blogShareAria}
                title={k.blogShareTitle}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-slate-950" />
                    <span className="text-slate-950">{k.blogCopied}</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 text-rose-950" />
                    <span className="text-rose-950">{k.blogCopyFailed}</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-slate-950" />
                    <span>{k.blogShareBtn}</span>
                  </>
                )}
              </button>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                aria-label={k.blogCloseAria}
                className="p-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {onSelectArticle && (
            <BlogPortalSwitcher activeSlug={activeSlug} onSelectArticle={onSelectArticle} lang={lang} />
          )}

          {/* Quick Dropdown Options List Navigation */}
          <div className="bg-[#F4EFE6] dark:bg-slate-950/95 border-b border-stone-200 dark:border-slate-800/80 p-3 px-4 sm:px-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shrink-0 backdrop-blur-md">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center shrink-0">
                <List className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              </div>

              <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2 max-w-xl">
                <label htmlFor="blog-section-select" className="text-xs font-bold text-emerald-800 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  {k.blogJumpLabel}
                </label>

                <div className="relative flex-1">
                  <select
                    id="blog-section-select"
                    value={activeSection}
                    onChange={(e) => scrollToSection(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 text-emerald-800 dark:text-emerald-300 font-bold text-xs sm:text-sm py-2 px-3.5 pe-9 rounded-xl border border-emerald-300 dark:border-emerald-500/40 hover:border-emerald-500 dark:hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none cursor-pointer transition shadow-inner"
                  >
                    {sectionsList.map((sec) => (
                      <option key={sec.id} value={sec.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100 py-1.5 font-medium">
                        {sec.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-emerald-700 dark:text-emerald-400 absolute end-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium shrink-0 self-end sm:self-center">
              <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">{k.blogFullVisible}</span>
              <span className="inline sm:hidden">{k.blogFullBelow}</span>
            </div>
          </div>

          {/* Main Layout: Sidebar Navigation + Article Content */}
          <div className="flex-1 overflow-hidden flex flex-col lg:flex-row">
            {/* Desktop Table of Contents Sidebar */}
            <aside className="hidden lg:block w-80 bg-[#FAF8F4] dark:bg-slate-950/90 border-e border-stone-200 dark:border-slate-800/80 p-5 overflow-y-auto space-y-4 shrink-0">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-400 border-b border-stone-200 dark:border-slate-800/80 pb-3">
                <List className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                <span>{k.blogTocHeading}</span>
              </div>

              <nav className="space-y-1.5">
                {sectionsList.map((sec) => {
                  const isActive = activeSection === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => scrollToSection(sec.id)}
                      className={`w-full text-start flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs transition duration-200 cursor-pointer ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-500/30 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-stone-100 dark:hover:bg-slate-900/80'
                      }`}
                    >
                      <span className="truncate">{sec.label}</span>
                      {isActive &&
                        (rtl ? (
                          <ChevronLeft className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        ))}
                    </button>
                  );
                })}
              </nav>

              {/* Author Badge in Sidebar */}
              <div className="pt-4 border-t border-stone-200 dark:border-slate-800/80 space-y-2 text-xs">
                <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-stone-200 dark:border-slate-800 space-y-1">
                  <div className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                    <Feather className="w-3.5 h-3.5" />
                    <span>{k.blogAuthorLabel}</span>
                  </div>
                  <div className="text-slate-900 dark:text-white font-semibold">{blogMeta.authorName}</div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">{k.blogAuthorRole}</div>
                </div>
              </div>
            </aside>

            {/* Complete Article Body Scroll */}
            <main className="flex-1 p-5 sm:p-8 md:p-10 overflow-y-auto space-y-8 text-slate-800 dark:text-slate-200 scroll-smooth reading-content-card">
              {blogMeta.structuredContent ? (
                <StructuredBlogBody heroId={blogMeta.heroId} content={blogMeta.structuredContent} fontClass={fontClasses[fontSize]} labels={hbLabels} />
              ) : isConceptPaper ? (
                <ConceptPaperBlogBody fontClass={fontClasses[fontSize]} labels={hbLabels} lang={lang} />
              ) : isHumanBelonging ? (
                <HumanBelongingBlogBody fontClass={fontClasses[fontSize]} labels={hbLabels} lang={lang} />
              ) : (
                <>
                  <BlogArticleHero
                    id="sec-title"
                    title={raContent.title}
                    subtitle={raContent.subtitle}
                    authorLine={raContent.authorLine}
                    labels={hbLabels}
                    dir={raContent.dir}
                  />
                  <BlogArticleBody fontClass={fontClasses[fontSize]} lang={lang} />
                </>
              )}
              {onSelectArticle && (
                <BlogPrevNextNav
                  prev={adjacentBlogs.prev}
                  next={adjacentBlogs.next}
                  prevLabel={uiLabels.prevBlogLabel}
                  nextLabel={uiLabels.nextBlogLabel}
                  rtl={rtl}
                  onSelectArticle={onSelectArticle}
                />
              )}
            </main>
          </div>

          {/* Bottom Action Footer */}
          <div className="p-4 sm:p-5 border-t border-stone-200 dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/90 shrink-0 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium hidden sm:inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{k.blogFooterRights}</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-bold shadow-lg shadow-[#7030A0]/25 transition active:scale-95 ms-auto cursor-pointer"
            >
              {k.blogCloseReturnBtn}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
