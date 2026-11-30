/**
 * Noor Al-Amani Platform - Publisher & FairEngine Core Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Publisher Entity, Unified Card Contracts, and FairEngine Weights
 */

import { Language, LifecycleStage } from './core.types';
import { PlatformType } from './platforms.types';
import {
  CategoryType,
  VerificationTier,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  PublisherEntityType,
  VolunteerWorkDomain,
  IndividualContentDomain,
} from './taxonomy.types';

import { FieldProofType, RubricScores } from './sectors.types';

export interface FairScoreHistoryRecord {
  id: string;
  publisherId: string;
  score: number;
  reason: string;
  timestamp: string;
}

export interface Publisher {
  id: string;
  name: string;
  avatar: string;
  location: string;
  description: string;
  category: CategoryType;
  platform: PlatformType;
  externalUrl: string;
  verificationLevel: VerificationTier;
  status: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'DORMANT_CHANNEL';
  lifecycleStage: LifecycleStage;
  totalVisitsFromPlatform: number;
  lastImpressionTime: string;
  lastPublishDate?: string;
  dormantReason?: string;
  reportsCount: number;
  trustScore?: number;
  dataCompletenessScore?: number;
  version?: number;
  updatedAt?: string;
  lastStateTransitionTimestamp?: string;
  joinedDate: string;
  contactPhone: string;
  contactEmail: string;
  isGazaPilot: boolean;
  continent?: ContinentCode;
  geopoliticalRegion?: GeopoliticalRegionCode;
  crisisNature?: CrisisNatureType;
  countryName?: string;
  entityType?: PublisherEntityType;
  isNonProfitVolunteer?: boolean;
  volunteerDomain?: VolunteerWorkDomain;
  contentDomain?: IndividualContentDomain;
  primaryCategoryId?: string;
  primaryCategoryPath?: string[];
  secondaryCategoryIds?: string[];
  // Humanitarian initiative profile multi-axis taxonomy fields
  humanitarianPrimaryCategoryId?: string;
  humanitarianSecondaryCategoryIds?: string[];
  humanitarianInterventionIds?: string[];
  humanitarianBeneficiaryIds?: string[];
  humanitarianContextIds?: string[];
  humanitarianPhaseId?: string;
  teamMembersCount?: string;
  operationsScopeCountries?: string[];
  adoptionGoalText?: string;
  targetBeneficiariesCount?: string;
  fairScore?: number;
  subscribersCount?: string;
  fairScoreHistory?: FairScoreHistoryRecord[];
  monetizationProgressPercent?: number;
  watchTimeProgressPercent?: number;
  subscribersProgressPercent?: number;
  monetizationNeedsNote?: string;
  isNearMonetization?: boolean;
  ownerIdentityId?: string;
  evidenceLinks?: string[];
  fieldProofType?: FieldProofType;
  evidenceNotes?: string;
  rubricScores?: RubricScores;
  digitalHarmonyAccepted?: boolean;
  harmonyAgreementSignedAt?: string;
}

/**
 * UNIFIED PUBLISHER CARD CONTRACT (واجهة بيانات موحدة لبطاقات الناشرين في جميع القطاعات)
 * [الأمر السيادي رقم 1.1] [CMD-2026-0915-UNIFIED-CARD-CONTRACT-001]
 * Protocols: Protocol 18 (Sovereign Decoupling), Protocol 43 (Loose Coupling), Protocol 88 (Resource Shield)
 */
export type PublisherCardVariant =
  | 'marketplace'
  | 'supporter-portfolio'
  | 'spotlight'
  | 'compact-near-monetization'
  | 'near-monetization'
  | 'supporter-explore'
  | 'raeda-archive';

export interface PublisherCardProps {
  /** The core publisher entity data (SSOT) */
  publisher?: Publisher;
  /** Optional backward-compatible alias for publisher */
  pub?: Publisher;
  /** Visual presentation mode across platform sectors */
  variant?: PublisherCardVariant;
  /** UI language ('ar' | 'en') */
  lang?: Language;
  /** Quick RTL / Arabic boolean flag */
  isAr?: boolean;
  /** AI UN Radar Ranking toggle */
  isAiUnRankingEnabled?: boolean;
  /** Whether the channel is active in supporter's personal adoption portfolio */
  isSupported?: boolean;
  /** Highlighting state for focused/queried channel */
  isFocused?: boolean;
  /** Tactical freeze state for adoption rotation in supporter portfolio */
  isFrozen?: boolean;
  /** Computed FairEngine rank index */
  rankIndex?: number;
  /** Enables Cognitive Question Mark (CQM) button on contextual cards */
  showCognitiveHelp?: boolean;
  /** Delegate event: Open publisher's verified external platform link */
  onOpenPublisher?: (publisher: Publisher) => void;
  /** Backward-compatible alias for onOpenPublisher */
  onOpen?: (publisher: Publisher) => void;
  /** Backward-compatible alias for opening publisher link in widgets */
  onOpenPublisherLink?: (publisher: Publisher) => void;
  /** Delegate event: Add or adopt channel in supporter portfolio */
  onSupportChannel?: (channelId: string) => void;
  /** Delegate event: Toggle freeze status in supporter portfolio */
  onToggleFreeze?: (channelId: string, channelName: string) => void;
  /** Delegate event: Remove channel from supporter portfolio */
  onRemove?: (channelId: string, channelName: string) => void;
  /** Delegate event: Navigate to core platform opportunity view */
  onViewInCore?: (channelId: string) => void;
  /** Backward-compatible alias for onViewInCore */
  onViewPublisherInCore?: (channelId: string) => void;
  /** Additional navigation handler for spotlight view */
  onNavigateCore?: () => void;
  /** Explorer / Adoption specific states and callbacks */
  isAdopted?: boolean;
  onToggleSponsorship?: (publisherId: string) => void;
  onSelectOutboundPublisher?: (publisher: Publisher) => void;
  onReportPublisher?: (publisher: Publisher) => void;
  /** Supporter / Sponsor specific callbacks and attributes */
  isGodfather?: boolean;
  onSendGuidance?: (publisherId: string) => void;
  onCancelSponsorship?: (publisherId: string) => void;
  /** Raeda Sector success archive metadata */
  raedaArchiveItem?: any;
  onInspectCrossSector?: (publisherName: string) => void;
}

/**
 * Single Source of Truth (SSOT) for determining whether a channel qualifies
 * as a "Godfather" (Full Sovereign Adoption) sponsorship or Guidance & Support.
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export function isGodfatherSponsorship(pub: Publisher): boolean {
  return (
    pub.verificationLevel === 'PLATINUM' ||
    pub.isGazaPilot === true ||
    (typeof pub.fairScore === 'number' && pub.fairScore >= 60)
  );
}

export interface RescuedStory {
  id: string;
  publisherName: string;
  publisherNameEn?: string;
  publisherAvatar: string;
  location: string;
  locationEn?: string;
  storyTitle: string;
  storyTitleEn?: string;
  storyContent: string;
  storyContentEn?: string;
  date: string;
  impactMetric: string;
  impactMetricEn?: string;
  platformUrl: string;
  platform: PlatformType;
}

export interface FairEngineWeights {
  visitsWeight: number;
  verificationWeight: number;
  trustScoreWeight: number;
  reportPenaltyWeight: number;
  recencyWeight: number;
  lifecycleStageWeight: number;
}
