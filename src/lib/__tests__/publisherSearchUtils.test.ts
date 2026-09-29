import { describe, it, expect } from 'vitest';
import { matchesUnifiedPublisherSearch } from '../publisherSearchUtils';
import { Publisher } from '../../types';

describe('matchesUnifiedPublisherSearch', () => {
  const samplePublisher: Publisher = {
    id: 'pub-test-01',
    name: 'أحمد الإنساني الميداني',
    avatar: 'https://images.unsplash.com/test',
    category: 'HUMANITARIAN_AID',
    platform: 'YouTube',
    location: 'غزة - خانيونس',
    countryName: 'فلسطين',
    description: 'توثيق الإغاثة وتوزيع الطرود الغذائية',
    adoptionGoalText: 'كفالة معدات التصوير والإنتاج الإنساني',
    operationsScopeCountries: ['فلسطين', 'الأردن'],
    subscribersCount: '50K',
    externalUrl: 'https://youtube.com/@ahmed',
    status: 'VERIFIED',
    verificationLevel: 'GOLD',
    lifecycleStage: 'ACTIVE_SUPPORT',
    totalVisitsFromPlatform: 120,
    reportsCount: 0,
    joinedDate: '2026-01-01',
    contactPhone: '+970599000000',
    contactEmail: 'ahmed@example.com',
    isGazaPilot: true,
    lastImpressionTime: new Date().toISOString(),
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    continent: 'ASIA',
    crisisNature: 'WAR_CONFLICT',
    entityType: 'INDIVIDUAL_CREATOR',
    volunteerDomain: 'GENERAL_HUMANITARIAN_AID',
    contentDomain: 'INDEPENDENT_JOURNALISM_PODCAST',
  };

  it('returns true on empty or whitespace-only query', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, '')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, '   ')).toBe(true);
  });

  it('matches by name with Arabic normalization (ignoring hamza and tashkeel)', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'احمد')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'أحمد')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'إنساني')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'انساني')).toBe(true);
  });

  it('matches by location and countryName', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'غزة')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'خانيونس')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'فلسطين')).toBe(true);
  });

  it('matches by adoptionGoalText', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'معدات التصوير')).toBe(true);
  });

  it('matches by operationsScopeCountries', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'الاردن')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'الأردن')).toBe(true);
  });

  it('matches by description and category', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'الطرود الغذائية')).toBe(true);
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'HUMANITARIAN_AID')).toBe(true);
  });

  it('returns false when no field matches query', () => {
    expect(matchesUnifiedPublisherSearch(samplePublisher, 'طوكيو')).toBe(false);
  });
});
