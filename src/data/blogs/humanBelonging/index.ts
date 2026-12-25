import type { Language } from '../../../types';
import type { HumanBelongingBlogContent } from './types';
import { HUMAN_BELONGING_CORE } from './localesCore';
import { HUMAN_BELONGING_EURO } from './localesEuro';
import { HUMAN_BELONGING_GLOBAL } from './localesGlobal';

export type { HumanBelongingBlogContent, HumanBelongingSection } from './types';

export const HUMAN_BELONGING_BLOG_LOCALES: Record<Language, HumanBelongingBlogContent> = {
  ...HUMAN_BELONGING_CORE,
  ...HUMAN_BELONGING_EURO,
  ...HUMAN_BELONGING_GLOBAL,
};

export function getHumanBelongingBlog(lang?: Language): HumanBelongingBlogContent {
  if (!lang) return HUMAN_BELONGING_BLOG_LOCALES.ar;
  return HUMAN_BELONGING_BLOG_LOCALES[lang] || HUMAN_BELONGING_BLOG_LOCALES.en;
}
