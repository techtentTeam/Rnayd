import {
  IntegrityChannelItem,
  Language,
  Publisher,
  SovereignCertificate,
  SovereignVaultRecord,
} from '../../types';
import {
  SupporterProfileData,
  SUPPORTER_TRACKED_DISK_FIELDS,
  buildSupporterDiskPatch,
} from '../../types/supporter.types';
import { getLocalizedInitialSupporterProfile } from '../../lib/i18n/bundles/bundle3b';

export type { SupporterProfileData };
export { SUPPORTER_TRACKED_DISK_FIELDS, buildSupporterDiskPatch };

export const getInitialSupporterProfile = (
  langOrIsAr: Language | boolean = 'ar'
): SupporterProfileData => getLocalizedInitialSupporterProfile(langOrIsAr);

export const getRadarChannelItems = (sponsoredPublishers: Publisher[]): IntegrityChannelItem[] => {
  if (sponsoredPublishers.length === 0) {
    return [];
  }

  return sponsoredPublishers.map((p, idx) => ({
    id: p.id,
    name: p.name,
    status: p.reportsCount > 0 ? 'review' : idx % 2 === 0 ? 'clean' : 'shielded',
    purityScore: p.trustScore || 98,
    lastAuditDate: p.lastPublishDate || p.joinedDate || new Date().toISOString().split('T')[0],
    violationsCount: p.reportsCount || 0,
  }));
};

export const getSupporterCertificates = (
  _langOrIsAr: Language | boolean = 'ar'
): SovereignCertificate[] => [];

export const getSupporterVaultRecords = (
  _langOrIsAr: Language | boolean,
  _isGhostMode: boolean
): SovereignVaultRecord[] => [];
