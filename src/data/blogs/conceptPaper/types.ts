import type { Language } from '../../../types';

export interface ConceptPaperSection {
  id: string;
  number: string;
  heading: string;
  paragraphs: readonly string[];
  accent: 'emerald' | 'amber' | 'indigo' | 'teal';
  highlightLast?: boolean;
  highlightVariant?: 'soft' | 'rights';
}

export interface ConceptPaperBlogContent {
  lang: Language;
  dir: 'rtl' | 'ltr';
  paperTypeBadge: string;
  title: string;
  subtitle: string;
  authorLine: string;
  titleSectionLabel: string;
  noticeBadge: string;
  sections: readonly ConceptPaperSection[];
}
