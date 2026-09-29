import { Publisher } from '../types';

export type PublisherStatus = 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'DORMANT_CHANNEL';

/**
 * Sovereign Legal State Transitions Matrix (FSM)
 * Defines strictly authorized lifecycle progression and demotion paths.
 * Categorically prohibits regression from VERIFIED to PENDING.
 */
export const LEGAL_STATUS_TRANSITIONS: Record<PublisherStatus, PublisherStatus[]> = {
  PENDING: ['VERIFIED', 'SUSPENDED'],
  VERIFIED: ['DORMANT_CHANNEL', 'SUSPENDED'],
  DORMANT_CHANNEL: ['VERIFIED', 'SUSPENDED'],
  SUSPENDED: ['PENDING'], // Requires formal re-evaluation via Governance Committee
};

export interface StateTransitionResult {
  isLegal: boolean;
  previousStatus: PublisherStatus;
  newStatus: PublisherStatus;
  reason?: string;
  error?: string;
  updatedPublisher?: Publisher;
}

/**
 * Validates whether a state transition from 'from' to 'to' is legally permitted.
 */
export function isValidStateTransition(from: PublisherStatus, to: PublisherStatus): boolean {
  if (from === to) return true; // Idempotent same-state confirmation
  const allowedNextStates = LEGAL_STATUS_TRANSITIONS[from];
  return allowedNextStates ? allowedNextStates.includes(to) : false;
}

/**
 * Safe, Atomic State Transition Engine with Monotonic Versioning
 * Prevents race condition regressions and illegal states.
 */
export function transitionPublisherState(
  currentPublisher: Publisher,
  targetStatus: PublisherStatus,
  options?: {
    reason?: string;
    overrideGracePeriod?: boolean;
    actor?: string;
  }
): StateTransitionResult {
  const currentStatus = currentPublisher.status;

  // 1. Same-status Idempotency
  if (currentStatus === targetStatus) {
    return {
      isLegal: true,
      previousStatus: currentStatus,
      newStatus: targetStatus,
      updatedPublisher: currentPublisher,
    };
  }

  // 2. Strict Invariant: Never allow VERIFIED -> PENDING regression
  if (currentStatus === 'VERIFIED' && targetStatus === 'PENDING') {
    return {
      isLegal: false,
      previousStatus: currentStatus,
      newStatus: currentStatus,
      error: 'ILLEGAL_REGRESSION: Cannot revert a VERIFIED publisher back to PENDING status.',
    };
  }

  // 3. FSM Matrix Legality Check
  if (!isValidStateTransition(currentStatus, targetStatus)) {
    return {
      isLegal: false,
      previousStatus: currentStatus,
      newStatus: currentStatus,
      error: `ILLEGAL_TRANSITION: Transition from '${currentStatus}' to '${targetStatus}' is strictly prohibited by Sovereign FSM.`,
    };
  }

  // 4. Grace Period Protection (10 minutes) against Sweeper Race
  // If publisher was verified within the last 10 minutes, prevent immediate demotion by automated sweeper
  if (
    currentStatus === 'VERIFIED' &&
    targetStatus === 'DORMANT_CHANNEL' &&
    !options?.overrideGracePeriod &&
    currentPublisher.lastStateTransitionTimestamp
  ) {
    const elapsedMs = Date.now() - new Date(currentPublisher.lastStateTransitionTimestamp).getTime();
    const GRACE_PERIOD_MS = 10 * 60 * 1000; // 10 minutes
    if (elapsedMs < GRACE_PERIOD_MS) {
      return {
        isLegal: false,
        previousStatus: currentStatus,
        newStatus: currentStatus,
        error: `GRACE_PERIOD_ACTIVE: Publisher was recently transitioned (${Math.round(elapsedMs / 1000)}s ago). Sweeper demotion suppressed.`,
      };
    }
  }

  // 5. Monotonic Version Increment & Clean State Generation
  const newVersion = (currentPublisher.version || 1) + 1;
  const nowIso = new Date().toISOString();

  const updatedPublisher: Publisher = {
    ...currentPublisher,
    status: targetStatus,
    version: newVersion,
    lastStateTransitionTimestamp: nowIso,
    updatedAt: nowIso,
    dormantReason: targetStatus === 'DORMANT_CHANNEL' ? options?.reason : undefined,
  };

  return {
    isLegal: true,
    previousStatus: currentStatus,
    newStatus: targetStatus,
    reason: options?.reason,
    updatedPublisher,
  };
}
