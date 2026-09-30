import { describe, it, expect } from 'vitest';
import {
  validateStateTransition,
  assertValidTransition,
  transitionPublisherState,
  PublisherStatus,
  ActorRole,
} from '../publisherStateMachine';
import { Publisher } from '../../types';

describe('Sovereign State Machine Validator & Matrix (HCDS)', () => {
  const createMockPublisher = (status: any, version = 1, lastTime?: string): Publisher => ({
    id: 'pub-test-01',
    name: 'صانع محتوى إنساني تجريبي',
    avatar: 'https://example.com/avatar.jpg',
    location: 'غزة',
    description: 'قناة توثيقية إغاثية',
    category: 'FIELD_REPORTING',
    platform: 'YouTube',
    externalUrl: 'https://youtube.com/@humanitarian_voice',
    verificationLevel: 'BASIC',
    status: status,
    lifecycleStage: 'ACTIVE_SUPPORT',
    totalVisitsFromPlatform: 10,
    lastImpressionTime: new Date().toISOString(),
    reportsCount: 0,
    joinedDate: '2026-01-01',
    contactPhone: '+970599000000',
    contactEmail: 'voice@example.com',
    isGazaPilot: true,
    version,
    lastStateTransitionTimestamp: lastTime || new Date().toISOString(),
  });

  describe('1. Direct Transition Barrier: REJECTED -> APPROVED (MUST REJECT)', () => {
    it('categorically rejects direct jump from REJECTED to APPROVED for any role', () => {
      const roles: ActorRole[] = ['ADMIN', 'REVIEWER', 'PUBLISHER', 'SYSTEM'];
      roles.forEach((role) => {
        const result = validateStateTransition('REJECTED', 'APPROVED', role);
        expect(result.isValid).toBe(false);
        expect(result.error).toContain('CRITICAL_SECURITY_VIOLATION');
      });
    });

    it('categorically rejects direct jump from REJECTED to VERIFIED for any role', () => {
      const result = validateStateTransition('REJECTED', 'VERIFIED', 'ADMIN');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('CRITICAL_SECURITY_VIOLATION');
    });

    it('throws error when assertValidTransition is called on REJECTED -> APPROVED', () => {
      expect(() => {
        assertValidTransition('REJECTED', 'APPROVED', 'ADMIN');
      }).toThrowError(/\[FSM_GUARD_REJECTION\]/);
    });

    it('allows legal appeal pipeline: REJECTED -> PENDING_VERIFICATION -> APPROVED', () => {
      // Step 1: Publisher appeals rejection
      const appealResult = validateStateTransition('REJECTED', 'PENDING_VERIFICATION', 'PUBLISHER');
      expect(appealResult.isValid).toBe(true);

      // Step 2: Reviewer approves after formal review
      const approveResult = validateStateTransition('PENDING_VERIFICATION', 'APPROVED', 'REVIEWER');
      expect(approveResult.isValid).toBe(true);
    });
  });

  describe('2. Anti-Regression Barrier (VERIFIED/APPROVED -> PENDING)', () => {
    it('prohibits reverting an active verified channel back to pending', () => {
      const result = validateStateTransition('VERIFIED', 'PENDING', 'ADMIN');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('ILLEGAL_REGRESSION');
    });

    it('prohibits reverting an approved channel back to draft', () => {
      const result = validateStateTransition('APPROVED', 'DRAFT', 'ADMIN');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('ILLEGAL_STATE_TRANSITION');
    });
  });

  describe('3. Role-Based Access Control (RBAC) Guards', () => {
    it('prohibits a PUBLISHER from self-approving a channel', () => {
      const result = validateStateTransition('PENDING_VERIFICATION', 'APPROVED', 'PUBLISHER');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('UNAUTHORIZED_ROLE');
    });

    it('allows REVIEWER and ADMIN to approve verification requests', () => {
      expect(validateStateTransition('PENDING_VERIFICATION', 'APPROVED', 'REVIEWER').isValid).toBe(true);
      expect(validateStateTransition('PENDING_VERIFICATION', 'APPROVED', 'ADMIN').isValid).toBe(true);
    });
  });

  describe('4. Grace Period & Race Condition Resolution (Admin Approve vs Cron Sweeper)', () => {
    it('blocks automated sweeper from demoting a recently verified channel (Grace Period Active)', () => {
      const recentlyApprovedPub = createMockPublisher('VERIFIED', 2, new Date().toISOString());
      const sweeperResult = transitionPublisherState(recentlyApprovedPub, 'DORMANT_CHANNEL', {
        actorRole: 'SYSTEM',
        reason: 'Automated sweeper',
      });

      expect(sweeperResult.isLegal).toBe(false);
      expect(sweeperResult.error).toContain('GRACE_PERIOD_ACTIVE');
      expect(sweeperResult.newStatus).toBe('VERIFIED');
    });

    it('allows demotion after grace period expires (>10 minutes elapsed)', () => {
      const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000).toISOString();
      const oldPub = createMockPublisher('VERIFIED', 2, elevenMinutesAgo);

      const sweeperResult = transitionPublisherState(oldPub, 'DORMANT_CHANNEL', {
        actorRole: 'SYSTEM',
        reason: 'Inactivity 45+ days',
      });

      expect(sweeperResult.isLegal).toBe(true);
      expect(sweeperResult.newStatus).toBe('DORMANT_CHANNEL');
      expect(sweeperResult.updatedPublisher?.version).toBe(3);
    });

    it('resolves concurrent write race: Admin Approve followed by Sweeper leaves channel VERIFIED', () => {
      // T0: Publisher is PENDING
      const pubT0 = createMockPublisher('PENDING', 1);

      // T1: Admin executes APPROVE
      const adminResult = transitionPublisherState(pubT0, 'VERIFIED', {
        actorRole: 'REVIEWER',
        reason: 'Committee approval',
      });
      expect(adminResult.isLegal).toBe(true);
      const pubT1 = adminResult.updatedPublisher!;
      expect(pubT1.status).toBe('VERIFIED');
      expect(pubT1.version).toBe(2);

      // T1 concurrent: Automated Sweeper attempts to write DORMANT_CHANNEL immediately
      const sweeperResult = transitionPublisherState(pubT1, 'DORMANT_CHANNEL', {
        actorRole: 'SYSTEM',
      });

      // T2 Final State Check: Sweeper must be REJECTED by grace period, channel stays VERIFIED
      expect(sweeperResult.isLegal).toBe(false);
      const finalState = sweeperResult.isLegal ? sweeperResult.updatedPublisher! : pubT1;
      expect(finalState.status).toBe('VERIFIED');
      expect(finalState.version).toBe(2);
    });
  });
});
