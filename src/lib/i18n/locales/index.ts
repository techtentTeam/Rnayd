import { ar } from './ar';
import { en } from './en';
import { fa } from './fa';
import { ur } from './ur';
import { TranslationSchema } from '../types';

export const rawTranslations: Record<string, TranslationSchema> = {
  ar,
  en,
  fa,
  ur,
};

export { ar, en, fa, ur };
