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

export interface JasmineOEmbedResult {
  verified: boolean;
  provider?: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo';
  canonicalUrl?: string;
  title?: string;
  authorName?: string;
  thumbnailUrl?: string;
  reason?: string;
  error?: string;
}
