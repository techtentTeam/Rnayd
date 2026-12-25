import type { Language } from '../../../types';
import type { ReciprocalAttentionBlogContent } from './types';
import { RECIPROCAL_ATTENTION_CORE } from './localesCore';
import { RECIPROCAL_ATTENTION_EURO } from './localesEuro';
import { RECIPROCAL_ATTENTION_GLOBAL } from './localesGlobal';

export type { ReciprocalAttentionBlogContent, ReciprocalAttentionSection } from './types';

export const RECIPROCAL_ATTENTION_BLOG_LOCALES: Record<Language, ReciprocalAttentionBlogContent> = {
  ...RECIPROCAL_ATTENTION_CORE,
  ...RECIPROCAL_ATTENTION_EURO,
  ...RECIPROCAL_ATTENTION_GLOBAL,
};

export function getReciprocalAttentionBlog(lang?: Language): ReciprocalAttentionBlogContent {
  if (!lang) return RECIPROCAL_ATTENTION_BLOG_LOCALES.ar;
  return RECIPROCAL_ATTENTION_BLOG_LOCALES[lang] || RECIPROCAL_ATTENTION_BLOG_LOCALES.en;
}
