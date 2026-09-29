import { Publisher } from '../types';
import { normalizeArabicText } from './contentCategorySearch';

/**
 * Unified Publisher Search Predicate (Protocol 18, Protocol 88, Law 99)
 * Single Source of Truth for text search matching across all portals and screens.
 * Performs deep Arabic text normalization on name, category, platform, location,
 * description, countryName, adoptionGoalText, and operationsScopeCountries.
 */
export function matchesUnifiedPublisherSearch(publisher: Publisher, rawQuery: string): boolean {
  const cleanQuery = rawQuery.trim();
  if (!cleanQuery) return true;
  const q = normalizeArabicText(cleanQuery);

  if (normalizeArabicText(publisher.name).includes(q)) return true;
  if (publisher.category && normalizeArabicText(publisher.category).includes(q)) return true;
  if (publisher.platform && normalizeArabicText(publisher.platform).includes(q)) return true;
  if (publisher.location && normalizeArabicText(publisher.location).includes(q)) return true;
  if (publisher.description && normalizeArabicText(publisher.description).includes(q)) return true;
  if (publisher.countryName && normalizeArabicText(publisher.countryName).includes(q)) return true;
  if (publisher.adoptionGoalText && normalizeArabicText(publisher.adoptionGoalText).includes(q)) return true;
  if (publisher.operationsScopeCountries?.some((c) => normalizeArabicText(c).includes(q))) return true;

  return false;
}
