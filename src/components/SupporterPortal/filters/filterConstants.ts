import { CategoryType, PlatformType } from '../../../types';
import {
  PLATFORMS_REGISTRY,
  PROMINENT_HOTSPOTS,
  getUnifiedHotspotFilterList,
  getUnifiedCategoriesList,
} from '../../../lib/geoData';

export { getUnifiedHotspotFilterList, getUnifiedCategoriesList };

/**
 * CATEGORIES_LIST
 * Unified Single Source of Truth fed dynamically from getUnifiedCategoriesList in geoData.
 * Compliant with Protocol 18 (SSOT & Decoupling) and [CMD-2026-1014-CONTENT-DOMAINS-SSOT-UNIFICATION-190].
 */
export const CATEGORIES_LIST: { id: CategoryType | 'ALL'; labelAr: string; labelEn: string; icon?: string }[] =
  getUnifiedCategoriesList('ar');

export const PLATFORMS_LIST: { id: PlatformType | 'ALL'; labelAr: string; labelEn: string }[] = [
  { id: 'ALL', labelAr: 'كافة المنصات', labelEn: 'All Platforms' },
  ...PLATFORMS_REGISTRY.map((p) => ({
    id: p.type,
    nameAr: p.nameAr,
    labelAr: p.nameAr,
    labelEn: p.nameEn,
  })),
];

export interface RegionHotspotOption {
  id: string;
  nameAr: string;
  nameEn: string;
  icon?: string;
  unTag?: string;
}

/**
 * HOTSPOTS_LIST
 * Unified Single Source of Truth fed dynamically from PROMINENT_HOTSPOTS in geoData.
 * Compliant with Protocol 18 (SSOT & Decoupling) and [CMD-2026-1014-GEO-FILTERING-SSOT-001].
 */
export const HOTSPOTS_LIST: RegionHotspotOption[] = PROMINENT_HOTSPOTS.map((h) => ({
  id: h.country,
  nameAr: h.titleAr,
  nameEn: h.titleEn,
  icon: h.icon,
  unTag: h.unTag,
}));
