import {
  IntegrityChannelItem,
  Language,
  Publisher,
  SovereignCertificate,
  SovereignVaultRecord,
} from '../../types';
import {
  getLocalizedInitialSupporterProfile,
  getLocalizedSupporterCertificates,
  getLocalizedSupporterVaultRecords,
} from '../../lib/i18n/bundles/bundle3b';

export interface SupporterProfileData {
  id: string;
  name: string;
  email: string;
  titleRole: string;
  avatar: string;
  verifiedTier: string;
  videoUrl: string;
  statement: string;
  referenceLink: string;
  sponsoredPublisherIds: string[];
  // Order 062 & Order 008: Regional, Creator & Classifier Schema
  mainRegion: string;
  targetTerritory: string;
  country?: string;
  supporterCategory?: string;
  publicChannelName: string;
  platform: string;
  contentCategory: string;
  introVideoUrl: string;
}

export const SUPPORTER_TRACKED_DISK_FIELDS: ReadonlyArray<keyof SupporterProfileData> = [
  'name',
  'email',
  'titleRole',
  'avatar',
  'publicChannelName',
  'platform',
  'contentCategory',
  'introVideoUrl',
  'videoUrl',
  'mainRegion',
  'targetTerritory',
  'statement',
  'country',
  'supporterCategory',
];

export function buildSupporterDiskPatch(profile: SupporterProfileData) {
  return {
    name: profile.name,
    email: profile.email,
    titleRole: profile.titleRole,
    avatar: profile.avatar,
    publicChannelName: profile.publicChannelName,
    platform: profile.platform,
    contentCategory: profile.contentCategory,
    introVideoUrl: profile.introVideoUrl,
    videoUrl: profile.videoUrl,
    mainRegion: profile.mainRegion,
    targetTerritory: profile.targetTerritory,
    statement: profile.statement,
    country: profile.country,
    supporterCategory: profile.supporterCategory,
    sponsoredPublisherIds: profile.sponsoredPublisherIds,
  };
}

export const getInitialSupporterProfile = (
  langOrIsAr: Language | boolean = 'ar'
): SupporterProfileData => getLocalizedInitialSupporterProfile(langOrIsAr);

export const getRadarChannelItems = (sponsoredPublishers: Publisher[]): IntegrityChannelItem[] => {
  if (sponsoredPublishers.length === 0) {
    return [
      {
        id: 'pub-demo-01',
        name: 'قناة بصمات حرفية ومصنوعات خان يونس',
        status: 'clean',
        purityScore: 100,
        lastAuditDate: '2026-08-04',
        violationsCount: 0,
      },
      {
        id: 'pub-demo-02',
        name: 'قناة تمكين أسر الشمال الحرفية',
        status: 'shielded',
        purityScore: 98,
        lastAuditDate: '2026-08-03',
        violationsCount: 0,
      },
    ];
  }

  return sponsoredPublishers.map((p, idx) => ({
    id: p.id,
    name: p.name,
    status: idx % 3 === 0 ? 'clean' : idx % 3 === 1 ? 'shielded' : 'review',
    purityScore: p.trustScore || 98,
    lastAuditDate: p.lastPublishDate || p.joinedDate || '2026-08-04',
    violationsCount: 0,
  }));
};

export const getSupporterCertificates = (
  langOrIsAr: Language | boolean = 'ar'
): SovereignCertificate[] => getLocalizedSupporterCertificates(langOrIsAr);

export const getSupporterVaultRecords = (
  langOrIsAr: Language | boolean,
  isGhostMode: boolean
): SovereignVaultRecord[] => getLocalizedSupporterVaultRecords(langOrIsAr, isGhostMode);
