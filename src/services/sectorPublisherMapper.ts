import type {
  CategoryType,
  DalalTransitionChannel,
  Publisher,
  RaedaSuccessArchive,
} from '../types';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { normalizeChannelId } from '../lib/supporterStorageSync';
import { findRegionAndContinentForCountry } from '../lib/geo/continentsAndRegions';

export interface MappedSectorPublisherItem<T> {
  source: T;
  canonicalId: string;
  progressPercent?: number;
  cardPublisher: Publisher;
  outboundPublisher: Publisher;
}

export interface OutboundDispatchOutcome {
  opened: boolean;
  safeUrl?: string;
  violationType?: string;
  verifiedBy?: 'parent_artery' | 'fallback_sanitizer';
}

export function calculateDalalProgressPercent(channel: DalalTransitionChannel): number {
  const target = Number(channel.growthTargetVisits) || 0;
  const achieved = Number(channel.currentVisitsAchieved) || 0;
  if (target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((achieved / target) * 100)));
}

export function buildPublishersLookup(publishers?: Publisher[]): Map<string, Publisher> {
  const map = new Map<string, Publisher>();
  if (!Array.isArray(publishers)) return map;
  for (const pub of publishers) {
    if (!pub?.id) continue;
    map.set(pub.id, pub);
    const norm = normalizeChannelId(pub.id);
    if (norm) map.set(norm, pub);
  }
  return map;
}

export function mapDalalChannelToPublisher(
  channel: DalalTransitionChannel,
  options: {
    defaultLocation?: string;
    canonicalDefaultCountry?: string;
    linkedPublisher?: Publisher;
  } = {}
): MappedSectorPublisherItem<DalalTransitionChannel> {
  const linked = options.linkedPublisher;
  const canonicalId = normalizeChannelId(channel.publisherId || channel.id);
  const progressPercent = calculateDalalProgressPercent(channel);
  const resolvedLocation = channel.location || linked?.location || options.defaultLocation || '';
  const resolvedCountryName =
    linked?.countryName || channel.location || options.canonicalDefaultCountry || resolvedLocation;
  const inferredGeo =
    !linked?.geopoliticalRegion || !linked?.continent
      ? findRegionAndContinentForCountry(resolvedCountryName || resolvedLocation)
      : null;
  const resolvedRegion = linked?.geopoliticalRegion || inferredGeo?.regionCode;
  const resolvedContinent = linked?.continent || inferredGeo?.continentCode;
  const resolvedOpsScope = linked?.operationsScopeCountries;
  const resolvedJoinedDate = linked?.joinedDate || channel.transitionDate || '';
  const resolvedImpression = linked?.lastImpressionTime || channel.transitionDate || '';
  const resolvedVerification = linked?.verificationLevel || 'GOLD';
  const resolvedIsGazaPilot = linked?.isGazaPilot ?? false;

  const base: Publisher = {
    id: channel.id,
    name: channel.publisherName,
    platform: channel.platform || linked?.platform || 'YouTube',
    externalUrl: channel.externalUrl,
    category: channel.category,
    subscribersCount: String(channel.growthTargetVisits),
    avatar: channel.avatar || linked?.avatar || '',
    location: resolvedLocation,
    ...(resolvedCountryName ? { countryName: resolvedCountryName } : {}),
    ...(resolvedContinent ? { continent: resolvedContinent } : {}),
    ...(resolvedRegion ? { geopoliticalRegion: resolvedRegion } : {}),
    ...(resolvedOpsScope?.length ? { operationsScopeCountries: resolvedOpsScope } : {}),
    description: channel.supportNeedsDescription,
    verificationLevel: resolvedVerification,
    status: linked?.status || 'VERIFIED',
    lifecycleStage: 'DALAL_TRANSITION',
    isNearMonetization: true,
    monetizationProgressPercent: progressPercent,
    monetizationNeedsNote: channel.supportNeedsDescription,
    totalVisitsFromPlatform: channel.currentVisitsAchieved,
    lastImpressionTime: resolvedImpression,
    reportsCount: linked?.reportsCount ?? 0,
    joinedDate: resolvedJoinedDate,
    contactPhone: '',
    contactEmail: '',
    isGazaPilot: resolvedIsGazaPilot,
    ...(typeof linked?.fairScore === 'number' ? { fairScore: linked.fairScore } : {}),
  };

  const outboundPublisher: Publisher = {
    ...base,
    id: channel.publisherId || channel.id,
  };

  return {
    source: channel,
    canonicalId,
    progressPercent,
    cardPublisher: base,
    outboundPublisher,
  };
}

export function mapRaedaArchiveToPublisher(
  item: RaedaSuccessArchive,
  options: {
    defaultCategory: CategoryType;
    defaultLocation?: string;
    linkedPublisher?: Publisher;
  }
): MappedSectorPublisherItem<RaedaSuccessArchive> {
  const linked = options.linkedPublisher;
  const canonicalId = normalizeChannelId(item.publisherId || item.id);
  const resolvedLocation = item.location || linked?.location || options.defaultLocation || '';
  const resolvedJoinedDate = item.graduationDate || linked?.joinedDate || '';
  const resolvedImpression = linked?.lastImpressionTime || item.graduationDate || '';
  const resolvedVerification = linked?.verificationLevel || 'PLATINUM';
  const resolvedIsGazaPilot = linked?.isGazaPilot ?? false;

  const base: Publisher = {
    id: item.id,
    name: item.publisherName,
    platform: item.platform || linked?.platform || 'YouTube',
    externalUrl: item.externalUrl,
    category: linked?.category || options.defaultCategory,
    subscribersCount: String(item.totalOutboundVisitsAchieved),
    avatar: item.avatar || linked?.avatar || '',
    location: resolvedLocation,
    description: item.successStorySummary,
    verificationLevel: resolvedVerification,
    status: linked?.status || 'VERIFIED',
    lifecycleStage: 'RAEDA_SUCCESS',
    totalVisitsFromPlatform: item.totalOutboundVisitsAchieved,
    lastImpressionTime: resolvedImpression,
    reportsCount: linked?.reportsCount ?? 0,
    joinedDate: resolvedJoinedDate,
    contactPhone: '',
    contactEmail: '',
    isGazaPilot: resolvedIsGazaPilot,
    ...(typeof linked?.fairScore === 'number' ? { fairScore: linked.fairScore } : {}),
  };

  const outboundPublisher: Publisher = {
    ...base,
    id: item.publisherId || item.id,
  };

  return {
    source: item,
    canonicalId,
    cardPublisher: base,
    outboundPublisher,
  };
}

export function dispatchSectorOutboundLink(
  publisher: Publisher,
  onOpenPublisherLink?: (publisher: Publisher) => void
): OutboundDispatchOutcome {
  if (onOpenPublisherLink) {
    onOpenPublisherLink(publisher);
    return {
      opened: true,
      safeUrl: publisher.externalUrl,
      verifiedBy: 'parent_artery',
    };
  }

  const verification = sanitizeAndVerifyOutboundUrl(publisher.externalUrl, publisher.platform);
  if (!verification.isValid || !verification.safeUrl) {
    return {
      opened: false,
      violationType: verification.violationType || 'MALFORMED',
    };
  }

  if (typeof window !== 'undefined' && typeof window.open === 'function') {
    window.open(verification.safeUrl, '_blank', 'noopener,noreferrer');
  }

  return {
    opened: true,
    safeUrl: verification.safeUrl,
    verifiedBy: 'fallback_sanitizer',
  };
}
