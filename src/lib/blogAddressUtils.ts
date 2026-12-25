export const BLOG_CANONICAL_SLUG = 'reciprocal-attention-economy';
export const BLOG_HUMAN_BELONGING_SLUG = 'attention-and-human-belonging';
export const BLOG_CONCEPT_PAPER_SLUG = 'reciprocal-attention-concept-paper';
export const BLOG_VALUE_LAYER_SLUG = 'value-redistribution-layer';
export const BLOG_HUMAN_AI_SLUG = 'human-ai-integration-economy';

export type BlogSlug =
  | typeof BLOG_CANONICAL_SLUG
  | typeof BLOG_HUMAN_BELONGING_SLUG
  | typeof BLOG_CONCEPT_PAPER_SLUG
  | typeof BLOG_VALUE_LAYER_SLUG
  | typeof BLOG_HUMAN_AI_SLUG;

export interface BlogSectionMeta {
  id: string;
  titleAr: string;
  titleEn: string;
}

export interface BlogCatalogEntry {
  slug: BlogSlug;
  titleAr: string;
  subtitleAr: string;
  authorAr: string;
  defaultSectionId: string;
  sections: readonly BlogSectionMeta[];
}

export const BLOG_SECTIONS: readonly BlogSectionMeta[] = [
  { id: 'sec-title', titleAr: 'عنوان المقال والمؤلف', titleEn: 'Title & Author' },
  { id: 'sec-intro', titleAr: 'مقدمة: دور التقنية وإنسانيتها', titleEn: 'Intro: Tech & Humanity' },
  { id: 'sec-1', titleAr: 'أولًا: إعادة الإنسان إلى مركز التقنية', titleEn: '1. Human at the Center' },
  { id: 'sec-2', titleAr: 'ثانيًا: تحويل الاتصال إلى علاقة إنسانية', titleEn: '2. Connection to Human Rel.' },
  { id: 'sec-3', titleAr: 'ثالثًا: تحويل الانتباه إلى مسؤولية', titleEn: '3. Attention as Responsibility' },
  { id: 'sec-4', titleAr: 'رابعًا: بناء ثقافة المشاركة اليومية', titleEn: '4. Daily Participation Culture' },
  { id: 'sec-5', titleAr: 'خامسًا: التقنية كجسر بين المجتمعات', titleEn: '5. Tech as Bridge' },
  { id: 'sec-6', titleAr: 'سادسًا: من المنافسة إلى التكامل', titleEn: '6. Competition to Integration' },
  { id: 'sec-7', titleAr: 'سابعًا: الإنسان والكوكب... مسؤولية مشتركة', titleEn: '7. Human & Planet' },
  { id: 'sec-8', titleAr: 'ثامنًا: حضارة يقودها الأثر والميثاق الحضاري', titleEn: '8. Impact Civil. & Covenant' },
] as const;

export const HUMAN_BELONGING_BLOG_SECTIONS: readonly BlogSectionMeta[] = [
  { id: 'hb-sec-title', titleAr: 'عنوان المقال والمؤلف', titleEn: 'Title & Author' },
  { id: 'hb-sec-1', titleAr: 'أولًا: الوجدان... الثروة الإنسانية المشتركة', titleEn: '1. Conscience: Shared Human Wealth' },
  { id: 'hb-sec-2', titleAr: 'ثانيًا: الخير... سلوك قبل أن يكون عطاء', titleEn: '2. Goodness as Behavior' },
  { id: 'hb-sec-3', titleAr: 'ثالثًا: العدالة تبدأ بإتاحة الفرصة', titleEn: '3. Justice Begins with Opportunity' },
  { id: 'hb-sec-4', titleAr: 'رابعًا: من التعاطف إلى المشاركة', titleEn: '4. From Empathy to Participation' },
  { id: 'hb-sec-5', titleAr: 'خامسًا: بناء ثقافة إنسانية جديدة', titleEn: '5. Building a New Human Culture' },
  { id: 'hb-sec-6', titleAr: 'سادسًا: الإنسان والكوكب... مسؤولية واحدة', titleEn: '6. Human & Planet: One Responsibility' },
  { id: 'hb-sec-7', titleAr: 'سابعًا: التقنية في خدمة الوجدان', titleEn: '7. Technology Serving Conscience' },
  { id: 'hb-sec-8', titleAr: 'ثامنًا: غاية النظرية', titleEn: '8. Purpose of the Theory' },
] as const;

export const CONCEPT_PAPER_BLOG_SECTIONS: readonly BlogSectionMeta[] = [
  { id: 'cp-sec-title', titleAr: 'عنوان الورقة والمؤلف', titleEn: 'Title & Author' },
  { id: 'cp-sec-summary', titleAr: 'الملخص', titleEn: 'Abstract' },
  { id: 'cp-sec-rights', titleAr: 'حقوق الفكرة والنظرية', titleEn: 'Concept & Theory Rights' },
] as const;

export const VALUE_LAYER_BLOG_SECTIONS: readonly BlogSectionMeta[] = [
  { id: 'vl-sec-title', titleAr: 'عنوان المقال والمؤلف', titleEn: 'Title & Author' },
  { id: 'vl-sec-intro', titleAr: 'مقدمة: مولد الاقتصاد التبادلي للانتباه', titleEn: 'Intro' },
  { id: 'vl-sec-1', titleAr: 'الإنسان... السلعة الاقتصادية التي لا يملكها أحد', titleEn: '1. Human as Economic Asset' },
  { id: 'vl-sec-2', titleAr: 'من اقتصاد الاستهلاك إلى اقتصاد توجيه القيمة', titleEn: '2. Value Direction' },
  { id: 'vl-sec-3', titleAr: 'طبقة اقتصادية جديدة في الاقتصاد العالمي', titleEn: '3. New Economic Layer' },
  { id: 'vl-sec-4', titleAr: 'المستخدم... من مستهلك إلى موزع للقيمة', titleEn: '4. User as Value Distributor' },
  { id: 'vl-sec-5', titleAr: 'أثر اقتصادي يتجاوز الفرد', titleEn: '5. Beyond the Individual' },
  { id: 'vl-sec-6', titleAr: 'علاقة رابحة لجميع الأطراف', titleEn: '6. Win-Win Relationship' },
  { id: 'vl-sec-7', titleAr: 'اقتصاد لا يقوم على الإحسان', titleEn: '7. Not Based on Charity' },
  { id: 'vl-sec-8', titleAr: 'نحو إعادة تعريف الثروة الرقمية', titleEn: '8. Redefining Digital Wealth' },
] as const;

export const HUMAN_AI_BLOG_SECTIONS: readonly BlogSectionMeta[] = [
  { id: 'hai-sec-title', titleAr: 'عنوان المقال والمؤلف', titleEn: 'Title & Author' },
  { id: 'hai-sec-intro', titleAr: 'مقدمة: عصر الإنتاج الذكي وتكامل الأدوار', titleEn: 'Intro' },
  { id: 'hai-sec-1', titleAr: 'من استبدال الوظائف إلى تدوير الأدوار الاقتصادية', titleEn: '1. Rotating Economic Roles' },
  { id: 'hai-sec-2', titleAr: 'تدوير القيمة لا تدوير الوظائف فقط', titleEn: '2. Circulating Value' },
  { id: 'hai-sec-3', titleAr: 'دورة اقتصادية تكاملية', titleEn: '3. Integrated Economic Cycle' },
  { id: 'hai-sec-4', titleAr: 'اقتصاد يضيف ولا يستبدل', titleEn: '4. Adds Rather Than Replaces' },
  { id: 'hai-sec-5', titleAr: 'نحو اقتصاد تعاوني بين الإنسان والآلة', titleEn: '5. Human-Machine Cooperation' },
] as const;

export const BLOG_CATALOG: readonly BlogCatalogEntry[] = [
  {
    slug: BLOG_CANONICAL_SLUG,
    titleAr: 'البعد الحضاري لنظرية اقتصاد الانتباه التبادلي',
    subtitleAr: 'كيف يمكن للتقنية أن تستعيد دورها الإنساني؟',
    authorAr: 'فايز الجبالي',
    defaultSectionId: 'sec-title',
    sections: BLOG_SECTIONS,
  },
  {
    slug: BLOG_HUMAN_BELONGING_SLUG,
    titleAr: 'اقتصاد الانتباه... والانتماء الإنساني',
    subtitleAr: 'عندما يتحول الخير من شعور إلى ممارسة',
    authorAr: 'فايز الجبالي',
    defaultSectionId: 'hb-sec-title',
    sections: HUMAN_BELONGING_BLOG_SECTIONS,
  },
  {
    slug: BLOG_CONCEPT_PAPER_SLUG,
    titleAr: 'نظرية اقتصاد الانتباه التبادلي',
    subtitleAr: 'نحو طبقة اقتصادية جديدة لإعادة توزيع القيمة الرقمية عالميًا',
    authorAr: 'فايز الجبالي',
    defaultSectionId: 'cp-sec-title',
    sections: CONCEPT_PAPER_BLOG_SECTIONS,
  },
  {
    slug: BLOG_VALUE_LAYER_SLUG,
    titleAr: 'اقتصاد الانتباه: طبقة اقتصادية جديدة تعيد توزيع القيمة الرقمية',
    subtitleAr: 'من اقتصاد استهلاك الانتباه إلى اقتصاد توجيه القيمة الرقمية',
    authorAr: 'فايز الجبالي',
    defaultSectionId: 'vl-sec-title',
    sections: VALUE_LAYER_BLOG_SECTIONS,
  },
  {
    slug: BLOG_HUMAN_AI_SLUG,
    titleAr: 'البعد الخامس: اقتصاد التكامل بين الإنسان والذكاء الاصطناعي',
    subtitleAr: 'نحو دورة اقتصادية جديدة في عصر الإنتاج الذكي',
    authorAr: 'فايز الجبالي',
    defaultSectionId: 'hai-sec-title',
    sections: HUMAN_AI_BLOG_SECTIONS,
  },
] as const;

const VALID_BLOG_SLUGS = new Set<string>(BLOG_CATALOG.map((entry) => entry.slug));
const VALID_SECTION_IDS_BY_SLUG: Record<BlogSlug, Set<string>> = {
  [BLOG_CANONICAL_SLUG]: new Set(BLOG_SECTIONS.map((s) => s.id)),
  [BLOG_HUMAN_BELONGING_SLUG]: new Set(HUMAN_BELONGING_BLOG_SECTIONS.map((s) => s.id)),
  [BLOG_CONCEPT_PAPER_SLUG]: new Set(CONCEPT_PAPER_BLOG_SECTIONS.map((s) => s.id)),
  [BLOG_VALUE_LAYER_SLUG]: new Set(VALUE_LAYER_BLOG_SECTIONS.map((s) => s.id)),
  [BLOG_HUMAN_AI_SLUG]: new Set(HUMAN_AI_BLOG_SECTIONS.map((s) => s.id)),
};

export type BlogFontSize = 'normal' | 'lg' | 'xl';
const BLOG_FONT_SIZE_KEY = 'noor_blog_font_size';

export function sanitizeBlogSlug(slugCandidate?: string | null): BlogSlug {
  if (!slugCandidate || typeof slugCandidate !== 'string') {
    return BLOG_CANONICAL_SLUG;
  }
  const clean = slugCandidate.trim();
  return VALID_BLOG_SLUGS.has(clean) ? (clean as BlogSlug) : BLOG_CANONICAL_SLUG;
}

export function getBlogCatalogEntry(slug: BlogSlug): BlogCatalogEntry {
  return BLOG_CATALOG.find((entry) => entry.slug === slug) || BLOG_CATALOG[0];
}

export function getBlogSections(slug: BlogSlug): readonly BlogSectionMeta[] {
  return getBlogCatalogEntry(slug).sections;
}

/**
 * Validates any candidate section ID against the canonical whitelist for its blog entity.
 * Prevents broken anchors and section parameter spoofing.
 */
export function sanitizeBlogSection(
  sectionCandidate?: string | null,
  slug: BlogSlug = BLOG_CANONICAL_SLUG
): string {
  const entry = getBlogCatalogEntry(slug);
  if (!sectionCandidate || typeof sectionCandidate !== 'string') {
    return entry.defaultSectionId;
  }
  const clean = sectionCandidate.trim();
  return VALID_SECTION_IDS_BY_SLUG[entry.slug].has(clean) ? clean : entry.defaultSectionId;
}

/**
 * Parses deep-link blog parameters from window.location.search safely.
 */
export function parseBlogRouteFromSearch(search: string): {
  isOpen: boolean;
  slug: BlogSlug;
  sectionId: string;
} {
  try {
    const params = new URLSearchParams(search);
    const blogParam = params.get('blog');
    const sectionParam = params.get('section');
    const isOpen = Boolean(blogParam && VALID_BLOG_SLUGS.has(blogParam.trim()));
    const slug = sanitizeBlogSlug(blogParam);
    return {
      isOpen,
      slug,
      sectionId: sanitizeBlogSection(sectionParam, slug),
    };
  } catch {
    return { isOpen: false, slug: BLOG_CANONICAL_SLUG, sectionId: 'sec-title' };
  }
}

/**
 * Builds a clean canonical URL rooted strictly at the current origin + pathname,
 * stripping untrusted query parameters while encoding the exact article & section.
 */
export function buildCanonicalBlogShareUrl(
  sectionId: string,
  slug: BlogSlug = BLOG_CANONICAL_SLUG
): string {
  const safeSlug = sanitizeBlogSlug(slug);
  const safeSection = sanitizeBlogSection(sectionId, safeSlug);
  if (typeof window === 'undefined') {
    return `/?tab=home&blog=${safeSlug}&section=${encodeURIComponent(safeSection)}`;
  }
  const cleanUrl = new URL(`${window.location.origin}${window.location.pathname}`);
  cleanUrl.searchParams.set('tab', 'home');
  cleanUrl.searchParams.set('blog', safeSlug);
  cleanUrl.searchParams.set('section', safeSection);
  return cleanUrl.toString();
}

/**
 * Copies text to clipboard and resolves with accurate boolean verification
 * to prevent false-positive copy confirmations.
 */
export async function copyVerifiedTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function loadBlogFontSize(): BlogFontSize {
  try {
    const saved = localStorage.getItem(BLOG_FONT_SIZE_KEY);
    if (saved === 'normal' || saved === 'lg' || saved === 'xl') {
      return saved;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'normal';
}

export function saveBlogFontSize(size: BlogFontSize): void {
  try {
    localStorage.setItem(BLOG_FONT_SIZE_KEY, size);
  } catch {
    // Ignore storage write errors
  }
}
