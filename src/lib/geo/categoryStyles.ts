import { CategoryType, Language } from '../../types';
import { getCategoryLabel } from '../i18n';

export interface CategoryStyleDefinition {
  code: CategoryType;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  icon: string;
}

export const CATEGORY_STYLES: Record<CategoryType, CategoryStyleDefinition> = {
  FIELD_REPORTING: {
    code: 'FIELD_REPORTING',
    badgeBg: 'bg-emerald-950/60',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-800/50',
    icon: '📹',
  },
  RELIEF_AND_MEDICAL: {
    code: 'RELIEF_AND_MEDICAL',
    badgeBg: 'bg-cyan-950/60',
    badgeText: 'text-cyan-300',
    badgeBorder: 'border-cyan-800/50',
    icon: '🏥',
  },
  SHELTER_AND_FOOD: {
    code: 'SHELTER_AND_FOOD',
    badgeBg: 'bg-amber-950/60',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-800/50',
    icon: '🍲',
  },
  CIVIL_DEFENSE_RESCUE: {
    code: 'CIVIL_DEFENSE_RESCUE',
    badgeBg: 'bg-rose-950/60',
    badgeText: 'text-rose-300',
    badgeBorder: 'border-rose-800/50',
    icon: '🚨',
  },
  YOUTH_AND_RESILIENCE: {
    code: 'YOUTH_AND_RESILIENCE',
    badgeBg: 'bg-purple-950/60',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-800/50',
    icon: '🌱',
  },
  COMMUNITY_NEWS: {
    code: 'COMMUNITY_NEWS',
    badgeBg: 'bg-blue-950/60',
    badgeText: 'text-blue-300',
    badgeBorder: 'border-blue-800/50',
    icon: '📢',
  },
  CRISIS_ZONE: {
    code: 'CRISIS_ZONE',
    badgeBg: 'bg-red-950/60',
    badgeText: 'text-red-300',
    badgeBorder: 'border-red-800/50',
    icon: '⚠️',
  },
  HUMANITARIAN_AID: {
    code: 'HUMANITARIAN_AID',
    badgeBg: 'bg-teal-950/60',
    badgeText: 'text-teal-300',
    badgeBorder: 'border-teal-800/50',
    icon: '🤝',
  },
  ECO_INITIATIVE: {
    code: 'ECO_INITIATIVE',
    badgeBg: 'bg-lime-950/60',
    badgeText: 'text-lime-300',
    badgeBorder: 'border-lime-800/50',
    icon: '🌿',
  },
  INNOVATION_HUB: {
    code: 'INNOVATION_HUB',
    badgeBg: 'bg-indigo-950/60',
    badgeText: 'text-indigo-300',
    badgeBorder: 'border-indigo-800/50',
    icon: '💡',
  },
};

export function getCategoryStyle(category?: CategoryType): CategoryStyleDefinition {
  if (!category || !CATEGORY_STYLES[category]) {
    return CATEGORY_STYLES.FIELD_REPORTING;
  }
  return CATEGORY_STYLES[category];
}

export interface UnifiedCategoryOption {
  id: CategoryType | 'ALL';
  labelAr: string;
  labelEn: string;
  label: string;
  icon?: string;
  code?: CategoryType;
}

/**
 * getUnifiedCategoriesList
 * Sovereign Single Source of Truth generating all humanitarian category options dynamically.
 * Complies with Protocol 18 (SSOT & Decoupling) and [CMD-2026-1014-CONTENT-DOMAINS-SSOT-UNIFICATION-190].
 */
export function getUnifiedCategoriesList(lang: Language = 'ar'): UnifiedCategoryOption[] {
  const isAr = lang === 'ar';
  const allOption: UnifiedCategoryOption = {
    id: 'ALL',
    labelAr: 'كافة التصنيفات',
    labelEn: 'All Categories',
    label: isAr ? 'كافة التصنيفات' : 'All Categories',
    icon: '🌐',
  };

  const categories = (Object.keys(CATEGORY_STYLES) as CategoryType[]).map((catKey) => {
    const style = CATEGORY_STYLES[catKey];
    const labelAr = getCategoryLabel(catKey, 'ar');
    const labelEn = getCategoryLabel(catKey, 'en');
    return {
      id: catKey,
      code: catKey,
      labelAr,
      labelEn,
      label: isAr ? labelAr : labelEn,
      icon: style.icon,
    };
  });

  return [allOption, ...categories];
}
