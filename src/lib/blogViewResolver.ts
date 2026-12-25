import type { Language } from '../types';
import {
  BLOG_CANONICAL_SLUG,
  BLOG_CATALOG,
  BLOG_CONCEPT_PAPER_SLUG,
  BLOG_HUMAN_AI_SLUG,
  BLOG_HUMAN_BELONGING_SLUG,
  BLOG_VALUE_LAYER_SLUG,
  type BlogSlug,
} from './blogAddressUtils';
import { getReciprocalAttentionBlog } from '../data/blogs/reciprocalAttention';
import { getHumanBelongingBlog } from '../data/blogs/humanBelonging';
import { getConceptPaperBlog } from '../data/blogs/conceptPaper';
import { getValueLayerBlog } from '../data/blogs/valueLayer';
import { getHumanAiIntegrationBlog } from '../data/blogs/humanAiIntegration';
import type { StructuredBlogContent } from '../data/blogs/structuredTypes';

export interface BlogModalTocItem {
  id: string;
  label: string;
}

export interface AdjacentBlogLink {
  slug: BlogSlug;
  title: string;
}

export interface ResolvedBlogModalMeta {
  headerTitle: string;
  noticeBadge: string;
  authorName: string;
  sectionsList: BlogModalTocItem[];
  heroId: string;
  structuredContent: StructuredBlogContent | null;
}

function extractAuthorName(authorLine: string): string {
  const idx = authorLine.search(/[:：]/);
  if (idx === -1) return authorLine.trim();
  const stripped = authorLine.slice(idx + 1).trim();
  return stripped || authorLine.trim();
}

export function resolveBlogModalMeta(slug: BlogSlug, lang: Language): ResolvedBlogModalMeta {
  if (slug === BLOG_HUMAN_BELONGING_SLUG) {
    const hb = getHumanBelongingBlog(lang);
    return {
      headerTitle: hb.title,
      noticeBadge: hb.noticeBadge,
      authorName: extractAuthorName(hb.authorLine),
      heroId: 'hb-sec-title',
      structuredContent: null,
      sectionsList: [
        { id: 'hb-sec-title', label: hb.titleSectionLabel },
        ...hb.sections.map((s) => ({ id: s.id, label: s.heading })),
      ],
    };
  }
  if (slug === BLOG_CONCEPT_PAPER_SLUG) {
    const cp = getConceptPaperBlog(lang);
    return {
      headerTitle: cp.title,
      noticeBadge: cp.noticeBadge,
      authorName: extractAuthorName(cp.authorLine),
      heroId: 'cp-sec-title',
      structuredContent: null,
      sectionsList: [
        { id: 'cp-sec-title', label: cp.titleSectionLabel },
        ...cp.sections.map((s) => ({ id: s.id, label: s.heading })),
      ],
    };
  }
  if (slug === BLOG_VALUE_LAYER_SLUG) {
    const vl = getValueLayerBlog(lang);
    return {
      headerTitle: vl.title,
      noticeBadge: vl.noticeBadge,
      authorName: extractAuthorName(vl.authorLine),
      heroId: 'vl-sec-title',
      structuredContent: vl,
      sectionsList: [
        { id: 'vl-sec-title', label: vl.titleSectionLabel },
        ...vl.sections.map((s) => ({ id: s.id, label: s.heading })),
      ],
    };
  }
  if (slug === BLOG_HUMAN_AI_SLUG) {
    const hai = getHumanAiIntegrationBlog(lang);
    return {
      headerTitle: hai.title,
      noticeBadge: hai.noticeBadge,
      authorName: extractAuthorName(hai.authorLine),
      heroId: 'hai-sec-title',
      structuredContent: hai,
      sectionsList: [
        { id: 'hai-sec-title', label: hai.titleSectionLabel },
        ...hai.sections.map((s) => ({ id: s.id, label: s.heading })),
      ],
    };
  }
  const ra = getReciprocalAttentionBlog(lang);
  return {
    headerTitle: ra.title,
    noticeBadge: ra.noticeBadge,
    authorName: extractAuthorName(ra.authorLine),
    heroId: 'sec-title',
    structuredContent: null,
    sectionsList: [
      { id: 'sec-title', label: ra.titleSectionLabel },
      { id: 'sec-intro', label: ra.introSectionLabel },
      ...ra.sections.map((s) => ({ id: s.id, label: s.heading })),
    ],
  };
}

export function getBlogSwitcherTitles(lang: Language): Record<BlogSlug, string> {
  const ra = getReciprocalAttentionBlog(lang);
  const hb = getHumanBelongingBlog(lang);
  const cp = getConceptPaperBlog(lang);
  const vl = getValueLayerBlog(lang);
  const hai = getHumanAiIntegrationBlog(lang);
  return {
    [BLOG_CANONICAL_SLUG]: ra.title,
    [BLOG_HUMAN_BELONGING_SLUG]: hb.title,
    [BLOG_CONCEPT_PAPER_SLUG]: `${cp.paperTypeBadge}: ${cp.title}`,
    [BLOG_VALUE_LAYER_SLUG]: vl.title,
    [BLOG_HUMAN_AI_SLUG]: hai.title,
  };
}

export function getAdjacentBlogs(
  slug: BlogSlug,
  lang: Language
): { prev: AdjacentBlogLink | null; next: AdjacentBlogLink | null } {
  const index = BLOG_CATALOG.findIndex((entry) => entry.slug === slug);
  if (index === -1) return { prev: null, next: null };
  const titles = getBlogSwitcherTitles(lang);
  const prevEntry = index > 0 ? BLOG_CATALOG[index - 1] : null;
  const nextEntry = index < BLOG_CATALOG.length - 1 ? BLOG_CATALOG[index + 1] : null;
  return {
    prev: prevEntry ? { slug: prevEntry.slug, title: titles[prevEntry.slug] } : null,
    next: nextEntry ? { slug: nextEntry.slug, title: titles[nextEntry.slug] } : null,
  };
}
