import type { Language } from '../../../types';

export interface HumanBelongingSection {
  id: string;
  number: string;
  heading: string;
  paragraphs: readonly string[];
  accent: 'emerald' | 'amber' | 'teal' | 'indigo' | 'cyan' | 'purple' | 'rose' | 'sky';
  highlightLast?: boolean;
  highlightVariant?: 'soft' | 'covenant';
}

export interface HumanBelongingBlogContent {
  lang: Language;
  dir: 'rtl' | 'ltr';
  title: string;
  subtitle: string;
  authorLine: string;
  titleSectionLabel: string;
  noticeBadge: string;
  sections: readonly HumanBelongingSection[];
}
