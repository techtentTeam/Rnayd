import type { Language } from '../../types';

export type StructuredBlogAccent =
  | 'emerald'
  | 'teal'
  | 'amber'
  | 'indigo'
  | 'cyan'
  | 'purple'
  | 'rose'
  | 'sky';

export interface StructuredBlogSection {
  id: string;
  number: string;
  heading: string;
  accent: StructuredBlogAccent;
  paragraphs: readonly string[];
  bullets?: readonly string[];
  highlightLast?: boolean;
  highlightVariant?: 'soft' | 'covenant';
}

export interface StructuredBlogContent {
  lang: Language;
  dir: 'rtl' | 'ltr';
  categoryBadge: string;
  title: string;
  subtitle: string;
  authorLine: string;
  titleSectionLabel: string;
  noticeBadge: string;
  sections: readonly StructuredBlogSection[];
}
