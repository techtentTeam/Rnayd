import type { Language } from '../../../types';

export type ReciprocalSectionAccent =
  | 'emerald'
  | 'amber'
  | 'teal'
  | 'indigo'
  | 'cyan'
  | 'purple'
  | 'rose'
  | 'sky';

export interface ReciprocalAttentionSection {
  id: string;
  number: string;
  accent: ReciprocalSectionAccent;
  heading: string;
  paragraphs: readonly string[];
  highlightLast?: boolean;
}

export interface ReciprocalAttentionBlogContent {
  lang: Language;
  dir: 'rtl' | 'ltr';
  title: string;
  subtitle: string;
  authorLine: string;
  titleSectionLabel: string;
  introSectionLabel: string;
  noticeBadge: string;
  introParagraphs: readonly [string, string];
  sections: readonly ReciprocalAttentionSection[];
  covenantTitle: string;
  covenantBody: string;
  summaryTitle: string;
  summaryBody: string;
}
