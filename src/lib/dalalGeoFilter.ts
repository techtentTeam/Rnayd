import type { DalalTransitionChannel, GeopoliticalRegionCode, Language, Publisher } from '../types';
import type { MappedSectorPublisherItem } from '../services/sectorPublisherMapper';
import {
  GEOPOLITICAL_REGIONS,
  findRegionAndContinentForCountry,
  getAllConfiguredCountries,
  getCountriesForRegion,
} from './geo/continentsAndRegions';
import { matchesCountry } from './corePlatformFilters';
import { getLocalizedRegionLabel } from './i18n/publisher/geoLabels';
import { getLocalizedCountryLabel } from './i18n/publisher/countryLabels';

export interface DalalRegionOption {
  code: GeopoliticalRegionCode;
  label: string;
  count: number;
}

export interface DalalCountryOption {
  key: string;
  label: string;
  count: number;
}

export function isDalalGeoUnlocked(
  selectedRegion: GeopoliticalRegionCode | '',
  selectedCountry: string
): boolean {
  return Boolean(selectedRegion || selectedCountry);
}

export function resolveDalalItemRegion(publisher: Publisher): GeopoliticalRegionCode | undefined {
  if (publisher.geopoliticalRegion) return publisher.geopoliticalRegion;
  const candidate = publisher.countryName || publisher.location || '';
  return findRegionAndContinentForCountry(candidate)?.regionCode;
}

export function isCountryValidForRegion(
  countryKey: string,
  regionCode: GeopoliticalRegionCode | ''
): boolean {
  if (!countryKey) return true;
  if (!regionCode) return true;
  const regionCountries = getCountriesForRegion(regionCode);
  if (regionCountries.includes(countryKey)) return true;
  return findRegionAndContinentForCountry(countryKey)?.regionCode === regionCode;
}

export function getDalalRegionOptions(
  items: MappedSectorPublisherItem<DalalTransitionChannel>[],
  lang: Language
): DalalRegionOption[] {
  const counts = new Map<GeopoliticalRegionCode, number>();
  for (const item of items) {
    const region = resolveDalalItemRegion(item.cardPublisher);
    if (region) {
      counts.set(region, (counts.get(region) || 0) + 1);
    }
  }

  return Object.values(GEOPOLITICAL_REGIONS).map((region) => ({
    code: region.code,
    label: getLocalizedRegionLabel(region.code, lang),
    count: counts.get(region.code) || 0,
  }));
}

export function getDalalCountryOptions(
  items: MappedSectorPublisherItem<DalalTransitionChannel>[],
  selectedRegion: GeopoliticalRegionCode | '',
  lang: Language
): DalalCountryOption[] {
  const regionItems = selectedRegion
    ? items.filter((item) => resolveDalalItemRegion(item.cardPublisher) === selectedRegion)
    : items;

  const baseCountries = selectedRegion
    ? [...getCountriesForRegion(selectedRegion)]
    : getAllConfiguredCountries();

  for (const item of regionItems) {
    const rawCountry = (item.cardPublisher.countryName || item.cardPublisher.location || '').trim();
    if (!rawCountry) continue;
    const alreadyCovered = baseCountries.some(
      (candidate) =>
        candidate === rawCountry || matchesCountry({ ...item.cardPublisher }, candidate)
    );
    if (!alreadyCovered) {
      baseCountries.push(rawCountry);
    }
  }

  return baseCountries.map((countryKey) => ({
    key: countryKey,
    label: getLocalizedCountryLabel(countryKey, lang),
    count: regionItems.filter((item) => matchesCountry(item.cardPublisher, countryKey)).length,
  }));
}

export function filterDalalItemsByGeo(
  items: MappedSectorPublisherItem<DalalTransitionChannel>[],
  selectedRegion: GeopoliticalRegionCode | '',
  selectedCountry: string
): MappedSectorPublisherItem<DalalTransitionChannel>[] {
  if (!isDalalGeoUnlocked(selectedRegion, selectedCountry)) {
    return [];
  }

  return items.filter((item) => {
    if (selectedRegion && resolveDalalItemRegion(item.cardPublisher) !== selectedRegion) {
      return false;
    }
    if (selectedCountry && !matchesCountry(item.cardPublisher, selectedCountry)) {
      return false;
    }
    return true;
  });
}
