import { Publisher } from '../types';

export type PublisherStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'PENDING_VERIFICATION'
  | 'VERIFIED'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED'
  | 'FLAGGED'
  | 'DORMANT_CHANNEL';

export type ActorRole = 'PUBLISHER' | 'REVIEWER' | 'ADMIN' | 'SYSTEM';

/**
 * Sovereign Legal State Transitions Matrix (FSM)
 * Defines strictly authorized lifecycle progression and demotion paths.
 * Categorically prohibits direct transition from REJECTED to APPROVED (MUST REJECT).
 * Categorically prohibits regression from VERIFIED/APPROVED to PENDING.
 */
export const LEGAL_STATUS_TRANSITIONS: Record<string, string[]> = {
  DRAFT: ['PENDING', 'PENDING_VERIFICATION'],
  PENDING: ['VERIFIED', 'APPROVED', 'REJECTED', 'SUSPENDED'],
  PENDING_VERIFICATION: ['VERIFIED', 'APPROVED', 'REJECTED', 'SUSPENDED'],
  VERIFIED: ['DORMANT_CHANNEL', 'SUSPENDED', 'FLAGGED'],
  APPROVED: ['DORMANT_CHANNEL', 'SUSPENDED', 'FLAGGED'],
  REJECTED: ['PENDING', 'PENDING_VERIFICATION'], // Formal appeal pathway only. NEVER DIRECTLY TO APPROVED!
  SUSPENDED: ['PENDING', 'PENDING_VERIFICATION', 'FLAGGED'], // Requires formal re-evaluation
  FLAGGED: ['VERIFIED', 'APPROVED', 'SUSPENDED'],
  DORMANT_CHANNEL: ['VERIFIED', 'APPROVED', 'SUSPENDED'],
};

/**
 * Role-Based Transition Guards (Who is authorized to execute each transition)
 */
export const ROLE_TRANSITION_GUARDS: Record<string, ActorRole[]> = {
  'DRAFT->PENDING': ['PUBLISHER'],
  'DRAFT->PENDING_VERIFICATION': ['PUBLISHER'],
  'PENDING->VERIFIED': ['REVIEWER', 'ADMIN'],
  'PENDING->APPROVED': ['REVIEWER', 'ADMIN'],
  'PENDING->REJECTED': ['REVIEWER', 'ADMIN'],
  'PENDING_VERIFICATION->APPROVED': ['REVIEWER', 'ADMIN'],
  'PENDING_VERIFICATION->VERIFIED': ['REVIEWER', 'ADMIN'],
  'PENDING_VERIFICATION->REJECTED': ['REVIEWER', 'ADMIN'],
  'VERIFIED->DORMANT_CHANNEL': ['SYSTEM', 'ADMIN'],
  'APPROVED->DORMANT_CHANNEL': ['SYSTEM', 'ADMIN'],
  'VERIFIED->SUSPENDED': ['ADMIN', 'SYSTEM'],
  'APPROVED->SUSPENDED': ['ADMIN', 'SYSTEM'],
  'VERIFIED->FLAGGED': ['SYSTEM', 'ADMIN'],
  'APPROVED->FLAGGED': ['SYSTEM', 'ADMIN'],
  'FLAGGED->VERIFIED': ['ADMIN', 'REVIEWER'],
  'FLAGGED->APPROVED': ['ADMIN', 'REVIEWER'],
  'FLAGGED->SUSPENDED': ['ADMIN'],
  'DORMANT_CHANNEL->VERIFIED': ['SYSTEM', 'ADMIN', 'REVIEWER'],
  'DORMANT_CHANNEL->APPROVED': ['SYSTEM', 'ADMIN', 'REVIEWER'],
  'SUSPENDED->PENDING': ['ADMIN', 'REVIEWER'],
  'SUSPENDED->PENDING_VERIFICATION': ['ADMIN', 'REVIEWER'],
  'REJECTED->PENDING': ['PUBLISHER', 'ADMIN'],
  'REJECTED->PENDING_VERIFICATION': ['PUBLISHER', 'ADMIN'],
};

export interface StateTransitionResult {
  isLegal: boolean;
  previousStatus: string;
  newStatus: string;
  reason?: string;
  error?: string;
  updatedPublisher?: Publisher;
}

/**
 * Pure State Machine Validator
 */
export function validateStateTransition(
  from: string,
  to: string,
  actorRole: ActorRole = 'ADMIN'
): { isValid: boolean; error?: string } {
  // 1. Same-state Idempotency
  if (from === to) {
    return { isValid: true };
  }

  // 2. Strict Invariant: Absolute Barrier against REJECTED -> APPROVED / VERIFIED
  if (from === 'REJECTED' && (to === 'APPROVED' || to === 'VERIFIED')) {
    return {
      isValid: false,
      error: 'CRITICAL_SECURITY_VIOLATION: Direct transition from REJECTED to APPROVED/VERIFIED is strictly prohibited. Entity must undergo formal appeal pipeline (REJECTED -> PENDING_VERIFICATION -> APPROVED).',
    };
  }

  // 3. Strict Invariant: Anti-Regression Barrier (VERIFIED/APPROVED -> PENDING)
  if ((from === 'VERIFIED' || from === 'APPROVED') && (to === 'PENDING' || to === 'PENDING_VERIFICATION')) {
    return {
      isValid: false,
      error: `ILLEGAL_REGRESSION: Cannot revert an active '${from}' publisher back to '${to}'.`,
    };
  }

  // 4. Matrix Legality Check
  const allowedNextStates = LEGAL_STATUS_TRANSITIONS[from];
  if (!allowedNextStates || !allowedNextStates.includes(to)) {
    return {
      isValid: false,
      error: `ILLEGAL_STATE_TRANSITION: Transition from '${from}' to '${to}' is not in the authorized FSM matrix.`,
    };
  }

  // 5. Role Authorization Check
  const transitionKey = `${from}->${to}`;
  const authorizedRoles = ROLE_TRANSITION_GUARDS[transitionKey];
  if (authorizedRoles && !authorizedRoles.includes(actorRole)) {
    return {
      isValid: false,
      error: `UNAUTHORIZED_ROLE: Role '${actorRole}' is not permitted to execute transition '${transitionKey}'. Required: ${authorizedRoles.join(', ')}.`,
    };
  }

  return { isValid: true };
}

/**
 * Validates whether a state transition from 'from' to 'to' is legally permitted.
 */
export function isValidStateTransition(from: string, to: string, actorRole: ActorRole = 'ADMIN'): boolean {
  return validateStateTransition(from, to, actorRole).isValid;
}

/**
 * Assertive Guard: Throws on invalid transition to enforce deterministic integrity
 */
export function assertValidTransition(from: string, to: string, actorRole: ActorRole = 'ADMIN'): void {
  const result = validateStateTransition(from, to, actorRole);
  if (!result.isValid) {
    throw new Error(`[FSM_GUARD_REJECTION] ${result.error}`);
  }
}

/**
 * Safe, Atomic State Transition Engine with Monotonic Versioning
 * Prevents race condition regressions and illegal states.
 */
export function transitionPublisherState(
  currentPublisher: Publisher,
  targetStatus: any,
  options?: {
    reason?: string;
    overrideGracePeriod?: boolean;
    actorRole?: ActorRole;
  }
): StateTransitionResult {
  const currentStatus = currentPublisher.status;
  const actor = options?.actorRole || 'ADMIN';

  // 1. Validation via Pure Validator
  const validation = validateStateTransition(currentStatus, targetStatus, actor);
  if (!validation.isValid) {
    return {
      isLegal: false,
      previousStatus: currentStatus,
      newStatus: currentStatus,
      error: validation.error,
    };
  }

  // 2. Same-status Idempotency Return
  if (currentStatus === targetStatus) {
    return {
      isLegal: true,
      previousStatus: currentStatus,
      newStatus: targetStatus,
      updatedPublisher: currentPublisher,
    };
  }

  // 3. Grace Period Protection (10 minutes) against Sweeper Race
  if (
    (currentStatus === 'VERIFIED' || (currentStatus as string) === 'APPROVED') &&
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
        error: `GRACE_PERIOD_ACTIVE: Publisher was recently verified (${Math.round(elapsedMs / 1000)}s ago). Sweeper demotion suppressed.`,
      };
    }
  }

  // 4. Monotonic Version Increment & Clean State Generation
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
