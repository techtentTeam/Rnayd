import type { Language } from '../../../types';
import type { StructuredBlogContent } from '../structuredTypes';
import { VALUE_LAYER_CORE } from './localesCore';
import { VALUE_LAYER_EURO } from './localesEuro';
import { VALUE_LAYER_GLOBAL } from './localesGlobal';

export const VALUE_LAYER_BLOG_LOCALES: Record<Language, StructuredBlogContent> = {
  ...VALUE_LAYER_CORE,
  ...VALUE_LAYER_EURO,
  ...VALUE_LAYER_GLOBAL,
};

export function getValueLayerBlog(lang?: Language): StructuredBlogContent {
  if (!lang) return VALUE_LAYER_BLOG_LOCALES.ar;
  return VALUE_LAYER_BLOG_LOCALES[lang] || VALUE_LAYER_BLOG_LOCALES.en;
}
