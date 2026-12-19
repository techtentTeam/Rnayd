import { describe, it, expect } from 'vitest';
import {
  filterDalalItemsByGeo,
  getDalalCountryOptions,
  getDalalRegionOptions,
  isCountryValidForRegion,
  isDalalGeoUnlocked,
} from '../dalalGeoFilter';
import { mapDalalChannelToPublisher } from '../../services/sectorPublisherMapper';
import type { DalalTransitionChannel, Publisher } from '../../types';

const makeChannel = (
  id: string,
  publisherId: string,
  name: string,
  location?: string
): DalalTransitionChannel => ({
  id,
  publisherId,
  publisherName: name,
  avatar: '',
  category: 'SHELTER_AND_FOOD',
  transitionDate: '2026-03-01',
  growthTargetVisits: 5000,
  currentVisitsAchieved: 2500,
  supportNeedsDescription: 'دعم ميداني مستمر',
  externalUrl: `https://youtube.com/@${id}`,
  platform: 'YouTube',
  ...(location ? { location } : {}),
});

const gazaPub: Publisher = {
  id: 'pub-gaza',
  name: 'صمود غزة',
  avatar: '',
  location: 'غزة',
  countryName: 'فلسطين (غزة)',
  continent: 'ASIA',
  geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
  operationsScopeCountries: ['فلسطين (غزة)'],
  description: 'تغطية إنسانية',
  category: 'SHELTER_AND_FOOD',
  platform: 'YouTube',
  externalUrl: 'https://youtube.com/@gaza',
  verificationLevel: 'GOLD',
  status: 'VERIFIED',
  lifecycleStage: 'DALAL_TRANSITION',
  totalVisitsFromPlatform: 2500,
  lastImpressionTime: '2026-03-01',
  reportsCount: 0,
  joinedDate: '2026-03-01',
  contactPhone: '',
  contactEmail: '',
  isGazaPilot: false,
};

const sudanPub: Publisher = {
  ...gazaPub,
  id: 'pub-sudan',
  name: 'أمل السودان',
  location: 'الخرطوم',
  countryName: 'السودان',
  continent: 'AFRICA',
  geopoliticalRegion: 'NORTH_AFRICA_NILE',
  operationsScopeCountries: ['السودان'],
};

describe('dalalGeoFilter — Freeze Gate & Region/Country Filtering', () => {
  const mappedItems = [
    mapDalalChannelToPublisher(makeChannel('dal-1', 'pub-gaza', 'صمود غزة'), {
      defaultLocation: 'فلسطين',
      canonicalDefaultCountry: 'فلسطين',
      linkedPublisher: gazaPub,
    }),
    mapDalalChannelToPublisher(makeChannel('dal-2', 'pub-sudan', 'أمل السودان'), {
      defaultLocation: 'فلسطين',
      canonicalDefaultCountry: 'فلسطين',
      linkedPublisher: sudanPub,
    }),
    mapDalalChannelToPublisher(makeChannel('dal-3', 'pub-standalone', 'صوت مستقل'), {
      defaultLocation: 'Palestine',
      canonicalDefaultCountry: 'فلسطين',
    }),
  ];

  it('keeps channels strictly frozen when neither region nor country is selected', () => {
    expect(isDalalGeoUnlocked('', '')).toBe(false);
    expect(filterDalalItemsByGeo(mappedItems, '', '')).toEqual([]);
  });

  it('unlocks channels by geopolitical region and cascades country options to that region', () => {
    expect(isDalalGeoUnlocked('MIDDLE_EAST_LEVANT', '')).toBe(true);
    const levantItems = filterDalalItemsByGeo(mappedItems, 'MIDDLE_EAST_LEVANT', '');
    expect(levantItems.map((item) => item.source.id)).toEqual(['dal-1', 'dal-3']);

    const sudanRegionItems = filterDalalItemsByGeo(mappedItems, 'NORTH_AFRICA_NILE', '');
    expect(sudanRegionItems.map((item) => item.source.id)).toEqual(['dal-2']);

    const levantCountries = getDalalCountryOptions(mappedItems, 'MIDDLE_EAST_LEVANT', 'ar');
    expect(levantCountries.map((c) => c.key)).toEqual([
      'فلسطين (غزة والضفة)',
      'لبنان',
      'سوريا',
      'العراق',
      'الأردن',
    ]);
    expect(levantCountries.find((c) => c.key === 'فلسطين (غزة والضفة)')?.count).toBe(2);
    expect(levantCountries.find((c) => c.key === 'لبنان')?.count).toBe(0);
  });

  it('allows direct unlocking and narrowing by country across region variants', () => {
    expect(isDalalGeoUnlocked('', 'السودان')).toBe(true);
    const sudanDirect = filterDalalItemsByGeo(mappedItems, '', 'السودان');
    expect(sudanDirect.map((item) => item.source.id)).toEqual(['dal-2']);

    // Narrowing inside MIDDLE_EAST_LEVANT to Palestine matches both 'فلسطين (غزة)' and standalone 'فلسطين'
    const narrowedPalestine = filterDalalItemsByGeo(
      mappedItems,
      'MIDDLE_EAST_LEVANT',
      'فلسطين (غزة والضفة)'
    );
    expect(narrowedPalestine.map((item) => item.source.id)).toEqual(['dal-1', 'dal-3']);

    // Narrowing to Lebanon returns empty within region
    expect(filterDalalItemsByGeo(mappedItems, 'MIDDLE_EAST_LEVANT', 'لبنان')).toEqual([]);
  });

  it('computes accurate region counts and validates countries against new region selections', () => {
    const regions = getDalalRegionOptions(mappedItems, 'en');
    expect(regions.find((r) => r.code === 'MIDDLE_EAST_LEVANT')?.count).toBe(2);
    expect(regions.find((r) => r.code === 'NORTH_AFRICA_NILE')?.count).toBe(1);

    expect(isCountryValidForRegion('السودان', 'NORTH_AFRICA_NILE')).toBe(true);
    expect(isCountryValidForRegion('السودان', 'MIDDLE_EAST_LEVANT')).toBe(false);
    expect(isCountryValidForRegion('السودان', '')).toBe(true);
  });
});
