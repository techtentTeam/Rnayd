import {
  CategoryType,
  ContinentCode,
  CrisisNatureType,
  FieldProofType,
  GeopoliticalRegionCode,
  IndividualContentDomain,
  PlatformType,
  Publisher,
  PublisherEntityType,
  VerificationQueueItem,
  VolunteerWorkDomain,
} from '../types';
import { governanceAuthService } from './governanceAuthService';

export interface RegisterPublisherV1Payload {
  name: string;
  platform: PlatformType;
  externalUrl: string;
  description: string;
  location: string;
  countryName?: string;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  category?: CategoryType;
  entityType?: PublisherEntityType;
  primaryCategoryId?: string;
  primaryCategoryPath?: string[];
  secondaryCategoryIds?: string[];
  humanitarianPrimaryCategoryId?: string;
  humanitarianSecondaryCategoryIds?: string[];
  humanitarianInterventionIds?: string[];
  humanitarianBeneficiaryIds?: string[];
  humanitarianContextIds?: string[];
  humanitarianPhaseId?: string;
  volunteerDomain?: VolunteerWorkDomain;
  contentDomain?: IndividualContentDomain;
  fieldProofType?: FieldProofType;
  contactEmail?: string;
  contactPhone?: string;
  evidenceLinks?: string[];
  evidenceNotes?: string;
  monetizationNeedsNote?: string;
  digitalHarmonyAccepted: true;
}

export function buildSafeProposalBaseline(publisher: Publisher) {
  return {
    id: publisher.id,
    name: publisher.name,
    platform: publisher.platform,
    externalUrl: publisher.externalUrl,
    description: publisher.description,
    location: publisher.location,
    countryName: publisher.countryName,
    continent: publisher.continent,
    geopoliticalRegion: publisher.geopoliticalRegion,
    crisisNature: publisher.crisisNature,
    entityType: publisher.entityType,
    fieldProofType: publisher.fieldProofType,
    contactEmail: publisher.contactEmail,
    contactPhone: publisher.contactPhone,
    evidenceLinks: publisher.evidenceLinks,
  };
}

async function resolvePublisherToken(): Promise<string | null> {
  return governanceAuthService.getAuthToken('PUBLISHER');
}

export function createPublisherV1Api(publisherETagCache: Map<string, string>) {
  return {
    async fetchMyPublishersV1(): Promise<{
      success: boolean;
      publishers?: Publisher[];
      error?: string;
    }> {
      try {
        const token = await resolvePublisherToken();
        if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };

        const res = await fetch('/api/v1/publishers/mine', {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { success: false, error: data.message || data.error || `HTTP_${res.status}` };
        }
        const list = Array.isArray(data.publishers) ? (data.publishers as Publisher[]) : [];
        for (const pub of list) {
          if (pub?.id && pub?.version) {
            publisherETagCache.set(pub.id, `W/"v${pub.version}"`);
          }
        }
        return { success: true, publishers: list };
      } catch {
        return { success: false, error: 'NETWORK_FALLBACK' };
      }
    },

    async registerPublisherV1(
      payload: RegisterPublisherV1Payload
    ): Promise<{
      success: boolean;
      publisher?: Publisher;
      verificationQueueItem?: VerificationQueueItem;
      version?: number;
      etag?: string;
      error?: string;
      errorCode?: string;
    }> {
      try {
        const token = await resolvePublisherToken();
        if (!token) return { success: false, error: 'NO_SESSION_TOKEN', errorCode: 'NO_SESSION_TOKEN' };

        const res = await fetch('/api/v1/publishers', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        const nextEtag = res.headers.get('ETag') || data.etag;
        if (data.publisher?.id && nextEtag) {
          publisherETagCache.set(String(data.publisher.id), String(nextEtag));
        }
        if (!res.ok) {
          return {
            success: false,
            error: data.message || data.error || `HTTP_${res.status}`,
            errorCode: data.error,
          };
        }
        return {
          success: true,
          publisher: data.publisher,
          verificationQueueItem: data.verificationQueueItem,
          version: data.version,
          etag: nextEtag || undefined,
        };
      } catch {
        return { success: false, error: 'NETWORK_FALLBACK', errorCode: 'NETWORK_FALLBACK' };
      }
    },

    async withdrawChannelProposalV1(
      publisherId: string,
      proposalId: string,
      expectedVersion?: number
    ): Promise<{
      success: boolean;
      conflict?: boolean;
      version?: number;
      error?: string;
      errorCode?: string;
    }> {
      try {
        const token = await resolvePublisherToken();
        if (!token) return { success: false, error: 'NO_SESSION_TOKEN', errorCode: 'NO_SESSION_TOKEN' };

        const headers: Record<string, string> = {
          Authorization: `Bearer ${token}`,
        };
        const knownETag =
          publisherETagCache.get(publisherId) ||
          (expectedVersion ? `W/"v${expectedVersion}"` : undefined);
        if (knownETag) {
          headers['If-Match'] = knownETag;
        }

        const res = await fetch(
          `/api/v1/publishers/${encodeURIComponent(publisherId)}/proposals/${encodeURIComponent(proposalId)}`,
          { method: 'DELETE', headers }
        );
        const data = await res.json().catch(() => ({}));
        const nextEtag = res.headers.get('ETag') || data.etag;
        if (nextEtag) {
          publisherETagCache.set(publisherId, String(nextEtag));
        }
        if (res.status === 412 || res.status === 409) {
          return {
            success: false,
            conflict: true,
            version: data.currentVersion,
            error: data.message || 'VERSION_CONFLICT',
            errorCode: data.error,
          };
        }
        if (!res.ok) {
          return {
            success: false,
            error: data.message || data.error || `HTTP_${res.status}`,
            errorCode: data.error,
          };
        }
        return {
          success: true,
          version: data.publisherVersion,
        };
      } catch {
        return { success: false, error: 'NETWORK_FALLBACK', errorCode: 'NETWORK_FALLBACK' };
      }
    },
  };
}
