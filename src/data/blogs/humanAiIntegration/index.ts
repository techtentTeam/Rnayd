import type { Language } from '../../../types';
import type { StructuredBlogContent } from '../structuredTypes';
import { HUMAN_AI_CORE } from './localesCore';
import { HUMAN_AI_EURO } from './localesEuro';
import { HUMAN_AI_GLOBAL } from './localesGlobal';

export const HUMAN_AI_BLOG_LOCALES: Record<Language, StructuredBlogContent> = {
  ...HUMAN_AI_CORE,
  ...HUMAN_AI_EURO,
  ...HUMAN_AI_GLOBAL,
};

export function getHumanAiIntegrationBlog(lang?: Language): StructuredBlogContent {
  if (!lang) return HUMAN_AI_BLOG_LOCALES.ar;
  return HUMAN_AI_BLOG_LOCALES[lang] || HUMAN_AI_BLOG_LOCALES.en;
}
