import type { Language } from '../../../types';
import type { ConceptPaperBlogContent } from './types';
import { CONCEPT_PAPER_CORE } from './localesCore';
import { CONCEPT_PAPER_EURO } from './localesEuro';
import { CONCEPT_PAPER_GLOBAL } from './localesGlobal';

export type { ConceptPaperBlogContent, ConceptPaperSection } from './types';

export const CONCEPT_PAPER_BLOG_LOCALES: Record<Language, ConceptPaperBlogContent> = {
  ...CONCEPT_PAPER_CORE,
  ...CONCEPT_PAPER_EURO,
  ...CONCEPT_PAPER_GLOBAL,
};

export function getConceptPaperBlog(lang?: Language): ConceptPaperBlogContent {
  if (!lang) return CONCEPT_PAPER_BLOG_LOCALES.ar;
  return CONCEPT_PAPER_BLOG_LOCALES[lang] || CONCEPT_PAPER_BLOG_LOCALES.en;
}
