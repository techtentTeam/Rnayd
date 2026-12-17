// @vitest-environment jsdom
import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildApprovedPublisherSnapshot,
  buildReactivatedPublisherSnapshot,
  persistReactivationToServer,
  persistVerificationApprovalToServer,
  syncDormantTransitionsToServer,
} from '../adminGovernanceActions';
import { apiAdapter } from '../apiAdapter';
import { cronSterilizationService } from '../cronSterilizationService';
import { runDormantChannelSweeper } from '../../lib/dormantSweeper';
import { initialPublishers } from '../../data/seed/publishersData';
import { initialVerificationQueue } from '../../data/seed/governanceData';
import { V1SovereignStore } from '../../../server/v1Store';
import { IdentityAuthEngine } from '../../../server/identityAuthEngine';
import {
  configureMfaStateFilePath,
  createMfaChallengeForRole,
  purgeExpiredMfaChallenges,
  resetMfaRoleLockoutsForTests,
} from '../../../server/mfaEngine';
import express from 'express';
import {
  issueServerToken,
  purgeExpiredIdentityAuthState,
  purgeExpiredRevokedTokens,
  registerAuthRoutes,
  revokeServerToken,
} from '../../../server/governanceAuth';

describe('Admin, Audit & Sweeper Hardening Suite', () => {
  const originalFetch = globalThis.fetch;
  let tmpDir: string;

  beforeEach(() => {
    localStorage.clear();
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'noor-admin-sweeper-'));
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    configureMfaStateFilePath(null);
    vi.restoreAllMocks();
    vi.useRealTimers();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('aligns seeded verification queue IDs with initialPublishers and clears dormantReason cleanly on V1SovereignStore', () => {
    const seededIds = new Set(initialPublishers.map((p) => p.id));
    for (const qItem of initialVerificationQueue) {
      expect(seededIds.has(qItem.publisherId)).toBe(true);
    }

    const dbPath = path.join(tmpDir, 'v1.json');
    const store = new V1SovereignStore(dbPath);
    store.seedPublishersIfEmpty(initialPublishers);

    const demoted = store.updatePublisherGovernanceStatus({
      publisherId: 'pub-001',
      status: 'DORMANT_CHANNEL',
      dormantReason: 'تجاوز 45 يوماً',
    });
    expect(demoted.ok).toBe(true);
    if (demoted.ok) {
      expect(demoted.publisher.dormantReason).toBe('تجاوز 45 يوماً');
    }

    const reactivated = store.updatePublisherGovernanceStatus({
      publisherId: 'pub-001',
      status: 'VERIFIED',
      dormantReason: null,
      lastPublishDate: '2026-12-08T12:00:00Z',
    });
    expect(reactivated.ok).toBe(true);
    if (reactivated.ok) {
      expect(reactivated.publisher.status).toBe('VERIFIED');
      expect(reactivated.publisher.dormantReason).toBeUndefined();
    }
  });

  it('enforces FSM transitions on both manual reactivation and dormantSweeper auto-reactivation', () => {
    const dormantPub = {
      ...initialPublishers[0],
      status: 'DORMANT_CHANNEL' as const,
      dormantReason: 'خمول مؤقت',
      lastPublishDate: new Date().toISOString(),
      version: 2,
    };

    const manual = buildReactivatedPublisherSnapshot(dormantPub, '2026-12-08T12:00:00Z');
    expect(manual.isLegal).toBe(true);
    expect(manual.updatedPublisher?.status).toBe('VERIFIED');
    expect(manual.updatedPublisher?.dormantReason).toBeUndefined();
    expect(manual.updatedPublisher?.version).toBe(3);

    const suspendedPub = {
      ...initialPublishers[0],
      status: 'SUSPENDED' as const,
    };
    const illegal = buildReactivatedPublisherSnapshot(suspendedPub, '2026-12-08T12:00:00Z');
    expect(illegal.isLegal).toBe(false);

    const sweeperResult = runDormantChannelSweeper([dormantPub]);
    expect(sweeperResult.reactivatedCount).toBe(1);
    expect(sweeperResult.updatedPublishers[0].status).toBe('VERIFIED');
    expect(sweeperResult.updatedPublishers[0].dormantReason).toBeUndefined();
    expect(sweeperResult.updatedPublishers[0].version).toBe(3);
    expect(sweeperResult.updatedPublishers[0].lastStateTransitionTimestamp).toBeTruthy();

    const approved = buildApprovedPublisherSnapshot(
      { ...initialPublishers[0], status: 'PENDING', verificationLevel: 'BASIC' },
      'PLATINUM',
      94
    );
    expect(approved.status).toBe('VERIFIED');
    expect(approved.verificationLevel).toBe('PLATINUM');
    expect(approved.lifecycleStage).toBe('ACTIVE_SUPPORT');
    expect(approved.trustScore).toBe(94);
  });

  it('fails closed on verification/reactivation server rejection and syncs dormant transitions', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 403,
      json: async () => ({ error: 'MFA_REQUIRED' }),
    } as Response) as unknown as typeof fetch;

    const approvalFail = await persistVerificationApprovalToServer({
      item: initialVerificationQueue[0],
      updatedQueue: initialVerificationQueue,
      approvedTier: 'GOLD',
      totalRubric: 82,
    });
    expect(approvalFail.ok).toBe(false);

    const reactFail = await persistReactivationToServer(
      'pub-001',
      '2026-12-08T12:00:00Z',
      {
        id: 'aud-1',
        timestamp: '2026-12-08T12:00:00Z',
        actor: 'Admin',
        role: 'ADMIN',
        action: 'REACTIVATE',
        details: 'test',
      }
    );
    expect(reactFail.ok).toBe(false);
    expect(reactFail.error).toBe('MFA_REQUIRED');

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ status: 'updated' }),
    } as Response) as unknown as typeof fetch;

    const prev = [{ ...initialPublishers[0], status: 'VERIFIED' as const }];
    const next = [{ ...initialPublishers[0], status: 'DORMANT_CHANNEL' as const, dormantReason: '45 days inactive' }];
    const syncRes = await syncDormantTransitionsToServer(prev, next);
    expect(syncRes.syncedCount).toBe(1);
    expect(syncRes.failedIds).toEqual([]);
  });

  it('reads truthful transport and session posture from /api/health without fake client encryption toggles', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        status: 'ok',
        securityPosture: {
          sessionSigningConfigured: true,
          mfaRequiredForGovernance: true,
          xContentTypeOptions: 'nosniff',
          referrerPolicy: 'strict-origin-when-cross-origin',
        },
        sweeper: { mode: 'in-process-interval+cloud-scheduler' },
        timestamp: '2026-12-08T12:00:00.000Z',
      }),
    } as Response) as unknown as typeof fetch;

    const posture = await apiAdapter.fetchSecurityPosture();
    expect(posture.reachable).toBe(true);
    expect(posture.sessionSigningConfigured).toBe(true);
    expect(posture.mfaRequiredForGovernance).toBe(true);
    expect(posture.authoritySource).toBe('SOURCE_OF_TRUTH');
    expect(posture.sweeperScheduleMode).toBe('in-process-interval+cloud-scheduler');
  });

  it('performs real local sterilization without synthetic counts and surfaces local-only vs server-synced sweeper states', async () => {
    localStorage.setItem('temp_draft_1', 'abc');
    localStorage.setItem('cache_expired_99', 'xyz');
    localStorage.setItem(
      'noor_scoped_session_token',
      JSON.stringify({ role: 'PUBLISHER', token: 'old', expiresAt: Date.now() - 5000 })
    );
    const oversizedLogs = Array.from({ length: 205 }, (_, idx) => ({ id: `l-${idx}` }));
    localStorage.setItem('noor_audit_logs', JSON.stringify(oversizedLogs));

    const localReport = await cronSterilizationService.executeSterilizationCycle();
    expect(localReport.purgedTempKeysCount).toBe(2);
    expect(localReport.clearedSessionsCount).toBe(1);
    expect(localReport.purgedStaleAuditLogs).toBe(5);
    expect(localReport.totalCleanedCount).toBe(8);
    expect(localStorage.getItem('temp_draft_1')).toBeNull();
    expect(localStorage.getItem('noor_scoped_session_token')).toBeNull();

    // Clean pass yields strictly 0 (no artificial stub numbers)
    const cleanPass = await cronSterilizationService.executeSterilizationCycle();
    expect(cleanPass.totalCleanedCount).toBe(0);

    // Without ADMIN session token, triggerCronSweeper marks serverSynced: false truthfully
    const localOnlyResult = await apiAdapter.triggerCronSweeper();
    expect(localOnlyResult.serverSynced).toBe(false);
    expect(localOnlyResult.status).toBe('LOCAL_ONLY');
  });

  it('actually purges expired MFA challenges, IdentityAuth challenges, and revoked tokens on the server', () => {
    const mfaPath = path.join(tmpDir, 'mfa.json');
    const revokedPath = path.join(tmpDir, 'revoked.json');
    const accountsPath = path.join(tmpDir, 'accounts.json');

    configureMfaStateFilePath(mfaPath);
    resetMfaRoleLockoutsForTests();
    const challenge = createMfaChallengeForRole('ADMIN', 'admin@nooralamani.gov');
    expect(challenge.locked).toBe(false);
    if (!challenge.locked) {
      // Before expiration: 0 purged
      expect(purgeExpiredMfaChallenges(Date.now()).purgedChallenges).toBe(0);
      // After expiration (> 5 minutes): 1 purged
      expect(purgeExpiredMfaChallenges(challenge.expiresAt + 1000).purgedChallenges).toBe(1);
    }

    registerAuthRoutes(express(), {
      identityAccountsFilePath: accountsPath,
      revokedTokensFilePath: revokedPath,
    });
    const issued = issueServerToken({ role: 'ADMIN', sub: 'admin-1', mfaVerified: true });
    expect(revokeServerToken(issued.token)).toBe(true);
    expect(purgeExpiredRevokedTokens(Date.now())).toBe(0);
    expect(purgeExpiredRevokedTokens(issued.expiresAt + 1000)).toBe(1);
    expect(purgeExpiredIdentityAuthState(Date.now())).toEqual({ purgedChallenges: 0, clearedLockouts: 0 });

    const engine = new IdentityAuthEngine({ accountsFilePath: accountsPath });
    expect(engine.purgeExpiredState(Date.now())).toEqual({ purgedChallenges: 0, clearedLockouts: 0 });
  });
});
