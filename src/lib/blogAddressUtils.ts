export const BLOG_CANONICAL_SLUG = 'reciprocal-attention-economy';

export interface BlogSectionMeta {
  id: string;
  titleAr: string;
  titleEn: string;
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

const VALID_BLOG_SECTION_IDS = new Set(BLOG_SECTIONS.map((s) => s.id));

export type BlogFontSize = 'normal' | 'lg' | 'xl';
const BLOG_FONT_SIZE_KEY = 'noor_blog_font_size';

/**
 * Validates any candidate section ID against the canonical whitelist.
 * Prevents broken anchors and section parameter spoofing.
 */
export function sanitizeBlogSection(sectionCandidate?: string | null): string {
  if (!sectionCandidate || typeof sectionCandidate !== 'string') {
    return 'sec-title';
  }
  const clean = sectionCandidate.trim();
  return VALID_BLOG_SECTION_IDS.has(clean) ? clean : 'sec-title';
}

/**
 * Parses deep-link blog parameters from window.location.search safely.
 */
export function parseBlogRouteFromSearch(search: string): {
  isOpen: boolean;
  sectionId: string;
} {
  try {
    const params = new URLSearchParams(search);
    const blogParam = params.get('blog');
    const sectionParam = params.get('section');
    const isOpen = blogParam === BLOG_CANONICAL_SLUG;
    return {
      isOpen,
      sectionId: sanitizeBlogSection(sectionParam),
    };
  } catch {
    return { isOpen: false, sectionId: 'sec-title' };
  }
}

/**
 * Builds a clean canonical URL rooted strictly at the current origin + pathname,
 * stripping untrusted query parameters while encoding the exact article & section.
 */
export function buildCanonicalBlogShareUrl(sectionId: string): string {
  const safeSection = sanitizeBlogSection(sectionId);
  if (typeof window === 'undefined') {
    return `/?tab=home&blog=${BLOG_CANONICAL_SLUG}&section=${encodeURIComponent(safeSection)}`;
  }
  const cleanUrl = new URL(`${window.location.origin}${window.location.pathname}`);
  cleanUrl.searchParams.set('tab', 'home');
  cleanUrl.searchParams.set('blog', BLOG_CANONICAL_SLUG);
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
