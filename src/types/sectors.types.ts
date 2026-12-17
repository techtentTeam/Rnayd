/**
 * Noor Al-Amani Platform - Specialized Sectors & Governance Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Jasmine, Dalal, Raeda, Verification Queue, Reports, and Audit Integrity
 */

import { CategoryType } from './taxonomy.types';
import { PlatformType } from './platforms.types';

export interface JasmineCelebrity {
  id: string;
  celebrityName: string;
  titleRole: string;
  avatar: string;
  videoThumbnail: string;
  videoUrl: string;
  humanitarianStatement: string;
  verifiedBadge: boolean;
  sharedReferenceBioLink: string;
  endorsedCampaign: string;
  date: string;
  isAnonymous?: boolean;
  aliasName?: string;
  country?: string;
  countryCode?: string;
  category?: string;
  categoryKey?: string;
  supporterTypeKey?: string;
  platform?: PlatformType;
}

export interface DalalTransitionChannel {
  id: string;
  publisherId: string;
  publisherName: string;
  avatar: string;
  category: CategoryType;
  transitionDate: string;
  growthTargetVisits: number;
  currentVisitsAchieved: number;
  supportNeedsDescription: string;
  externalUrl: string;
  platform: PlatformType;
  location?: string;
}

export interface RaedaSuccessArchive {
  id: string;
  publisherId: string;
  publisherName: string;
  avatar: string;
  graduationDate: string;
  totalOutboundVisitsAchieved: number;
  successStorySummary: string;
  sustainabilitySource: string;
  externalUrl: string;
  platform: PlatformType;
  location?: string;
}

export type FieldProofType =
  | 'GEO_VIDEO'
  | 'COORDINATOR_ENDORSEMENT'
  | 'RELIEF_LICENSE'
  | 'SOCIAL_PRESENCE';

export interface RubricScores {
  identityAuthenticity: number;  // 0-25
  fieldPresenceProof: number;    // 0-25
  channelIntegrity: number;      // 0-25
  humanitarianAlignment: number; // 0-25
}

export interface VerificationQueueItem {
  id: string;
  publisherId: string;
  publisherName: string;
  phoneVerified: boolean;
  emailVerified: boolean;
  channelUrlValid: boolean;
  dataCompletenessScore: number;
  reviewStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'NEEDS_INFO';
  reviewerNotes?: string;
  submittedAt: string;
  evidenceLinks?: string[];
  fieldProofType?: FieldProofType;
  evidenceNotes?: string;
  rubricScores?: RubricScores;
  totalRubricScore?: number;
}

export interface ReportHistoryItem {
  id: string;
  reportId: string;
  previousStatus: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  newStatus: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  adminDecision?: string;
  changedBy: string;
  createdAt: string;
}

export interface ReportItem {
  id: string;
  publisherId: string;
  publisherName: string;
  reporterType: 'SUPPORTER' | 'AUDITOR' | 'AUTOMATED';
  reason: string;
  evidenceDetails?: string;
  resolutionNotes?: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED';
  createdAt: string;
  history?: ReportHistoryItem[];
}

export type AuditActionCategory = 'SECURITY' | 'PROCEDURAL' | 'TECHNICAL';

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: 'ADMIN' | 'REVIEWER' | 'SYSTEM' | 'AUDITOR';
  action: string;
  details: string;
  category?: AuditActionCategory;
  targetId?: string;
  targetType?:
    | 'PUBLISHER'
    | 'VERIFICATION_QUEUE'
    | 'FAIR_ENGINE'
    | 'SECURITY'
    | 'SECTOR'
    | 'REPORT'
    | 'CHANNEL_UPDATE_PROPOSAL';
  sequenceNumber?: number;
  previousHash?: string;
  recordHash?: string;
  serverTimestamp?: string;
}

export type SensitiveChannelField =
  | 'name'
  | 'platform'
  | 'externalUrl'
  | 'contactEmail'
  | 'contactPhone'
  | 'entityType'
  | 'fieldProofType'
  | 'evidenceLinks';

export type SafeChannelField =
  | 'description'
  | 'location'
  | 'countryName'
  | 'continent'
  | 'geopoliticalRegion'
  | 'crisisNature'
  | 'evidenceNotes'
  | 'monetizationNeedsNote';

export interface ChannelUpdateProposal {
  id: string;
  publisherId: string;
  publisherName: string;
  publisherPlatform: PlatformType;
  entityType?: import('./taxonomy.types').PublisherEntityType;
  changedFields: SensitiveChannelField[];
  currentSnapshot: Partial<Pick<import('./publisher.types').Publisher, SensitiveChannelField>>;
  proposedChanges: Partial<Pick<import('./publisher.types').Publisher, SensitiveChannelField>>;
  justification: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  urlSecurityVerified: boolean;
  submittedAt: string;
  submittedBy: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewerNotes?: string;
}

// ---------------------------------------------------------------------------
// Protocol 18 & 43: Decoupled Sovereign Feature Contracts
// ---------------------------------------------------------------------------

export interface SovereignCertificate {
  id: string;
  certificateNo: string;
  title: string;
  issueDate: string;
  issuer: string;
  status: 'verified' | 'archived' | 'active';
  category: string;
  hashSignature: string;
  type?: 'HONORARY' | 'JASMINE_ENDORSEMENT' | 'TRAFFIC_BOOST' | string;
  endorsedChannelId?: string;
  watermarkSeal?: string;
}

export interface SovereignVaultRecord {
  id: string;
  recordNo: string;
  type: string;
  targetChannel: string;
  impactMetrics: string;
  timestamp: string;
  ghostShielded: boolean;
  watermarkSeal: string;
}

export interface IntegrityChannelItem {
  id: string;
  name: string;
  status: 'clean' | 'shielded' | 'review' | 'warning';
  purityScore: number;
  lastAuditDate: string;
  violationsCount: number;
}

export type AccountTabType = import('./core.types').AdopterStageId;
