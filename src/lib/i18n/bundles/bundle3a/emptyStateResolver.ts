import type { Language, SortByType } from '../../../../types';
import type { TranslationSchema } from '../../types';

export interface AccordionEmptyResolveInput {
  lang: Language;
  title?: string;
  titleAr?: string;
  titleEn?: string;
  description?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  actionLabel?: string;
  actionLabelAr?: string;
  actionLabelEn?: string;
  badgeText?: string;
  badgeTextAr?: string;
  badgeTextEn?: string;
}

export interface AccordionEmptyResolvedCopy {
  title: string;
  description: string;
  actionLabel?: string;
  badgeText?: string;
}

export function resolveAccordionEmptyCopy(
  input: AccordionEmptyResolveInput
): AccordionEmptyResolvedCopy {
  const useAr = input.lang === 'ar';
  return {
    title: input.title ?? (useAr ? input.titleAr || '' : input.titleEn || input.titleAr || ''),
    description:
      input.description ??
      (useAr ? input.descriptionAr || '' : input.descriptionEn || input.descriptionAr || ''),
    actionLabel:
      input.actionLabel ??
      (input.actionLabelAr || input.actionLabelEn
        ? useAr
          ? input.actionLabelAr
          : input.actionLabelEn || input.actionLabelAr
        : undefined),
    badgeText:
      input.badgeText ??
      (input.badgeTextAr || input.badgeTextEn
        ? useAr
          ? input.badgeTextAr
          : input.badgeTextEn || input.badgeTextAr
        : undefined),
  };
}

export interface MarketplaceSortOption {
  value: SortByType;
  label: string;
  colorClass: string;
}

export function getMarketplaceSortOptions(t: TranslationSchema): MarketplaceSortOption[] {
  return [
    { value: 'FAIR', label: t.mktSortOptFair, colorClass: 'bg-white text-amber-800 dark:bg-slate-900 dark:text-amber-300' },
    { value: 'NEAR_MONETIZATION', label: t.mktSortOptNearMonetization, colorClass: 'bg-white text-amber-800 dark:bg-slate-900 dark:text-amber-300' },
    { value: 'LOGISTICS_VERINAQL', label: t.mktSortOptLogistics, colorClass: 'bg-white text-emerald-800 dark:bg-slate-900 dark:text-emerald-300' },
    { value: 'DALAL_SPONSORSHIP', label: t.mktSortOptDalal, colorClass: 'bg-white text-purple-800 dark:bg-slate-900 dark:text-purple-300' },
    { value: 'AI_UN_URGENCY', label: t.mktSortOptUnUrgency, colorClass: 'bg-white text-rose-800 dark:bg-slate-900 dark:text-rose-300' },
    { value: 'VISITS_ASC', label: t.mktSortOptLeastSupported, colorClass: 'bg-white text-cyan-800 dark:bg-slate-900 dark:text-cyan-300' },
    { value: 'NEWEST', label: t.mktSortOptNewest, colorClass: 'bg-white text-emerald-800 dark:bg-slate-900 dark:text-emerald-300' },
    { value: 'VERIFICATION', label: t.mktSortOptVerification, colorClass: 'bg-white text-indigo-800 dark:bg-slate-900 dark:text-indigo-300' },
  ];
}
