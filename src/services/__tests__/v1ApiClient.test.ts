import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { v1ApiClient } from '../v1ApiClient';
import { governanceAuthService } from '../governanceAuthService';

describe('v1ApiClient (Hydration, ETag Concurrency & Proposals)', () => {
  beforeEach(() => {
    const sessionStore: Record<string, string> = {};
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => (k in sessionStore ? sessionStore[k] : null),
      setItem: (k: string, v: string) => {
        sessionStore[k] = String(v);
      },
      removeItem: (k: string) => {
        delete sessionStore[k];
      },
    });
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('hydrates V1 profile, caches ETag, sends If-Match on subsequent write, and surfaces 412 conflict', async () => {
    sessionStorage.setItem(
      'noor_scoped_session_token',
      JSON.stringify({
        role: 'SUPPORTER',
        recipientId: 'sup-test',
        timestamp: Date.now(),
        token: 'scoped-tok-123',
        serverVerified: true,
        mfaVerified: false,
      })
    );

    const fetchMock = vi.mocked(globalThis.fetch);
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'ok',
            profile: { name: 'Noor', isGhostMode: true, version: 3 },
            version: 3,
            etag: 'W/"v3"',
          }),
          { status: 200, headers: { ETag: 'W/"v3"' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: 'VERSION_CONFLICT',
            message: 'Version mismatch',
            currentVersion: 4,
            currentETag: 'W/"v4"',
          }),
          { status: 412, headers: { ETag: 'W/"v4"' } }
        )
      );

    const hydrated = await v1ApiClient.fetchProfileV1('SUPPORTER', { subjectId: 'sup-test' });
    expect(hydrated.success).toBe(true);
    expect(hydrated.etag).toBe('W/"v3"');
    expect(hydrated.profile?.isGhostMode).toBe(true);

    const writeRes = await v1ApiClient.toggleGhostModeV1('SUPPORTER', false, {
      subjectId: 'sup-test',
    });
    expect(writeRes.success).toBe(false);
    expect(writeRes.conflict).toBe(true);
    expect(writeRes.version).toBe(4);
    expect(writeRes.etag).toBe('W/"v4"');

    const secondCallHeaders = (fetchMock.mock.calls[1][1] as RequestInit).headers as Record<string, string>;
    expect(secondCallHeaders['If-Match']).toBe('W/"v3"');
  });

  it('fetches 304 Not Modified cleanly and handles ADMIN MFA requirement for fetchAllProposalsV1', async () => {
    sessionStorage.setItem(
      'noor_scoped_session_token',
      JSON.stringify({
        role: 'CONTENT_SUPPORTER',
        recipientId: 'cs-1',
        timestamp: Date.now(),
        token: 'scoped-cs-1',
        serverVerified: true,
        mfaVerified: false,
      })
    );

    const fetchMock = vi.mocked(globalThis.fetch);
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 304 }));

    const res304 = await v1ApiClient.fetchProfileV1('CONTENT_SUPPORTER', { subjectId: 'cs-1' });
    expect(res304.success).toBe(true);
    expect(res304.notModified).toBe(true);

    // Without ADMIN/AUDITOR token, fetchAllProposalsV1 fails closed
    const noAuth = await v1ApiClient.fetchAllProposalsV1();
    expect(noAuth.success).toBe(false);
    expect(noAuth.error).toBe('ADMIN_MFA_SESSION_REQUIRED');

    governanceAuthService.recordGovernanceSession('AUDITOR');
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: 'ok', proposals: [{ id: 'prop-1', status: 'PENDING' }] }), {
        status: 200,
      })
    );
    const withAuditor = await v1ApiClient.fetchAllProposalsV1();
    expect(withAuditor.success).toBe(true);
    expect(withAuditor.proposals?.length).toBe(1);
  });

  it('registers channels, lists owner channels, withdraws proposals, and strips privileged fields from submitChannelProposalV1', async () => {
    sessionStorage.setItem(
      'noor_scoped_session_token',
      JSON.stringify({
        role: 'PUBLISHER',
        recipientId: 'acct-pub-1',
        timestamp: Date.now(),
        token: 'pub-tok-123',
        serverVerified: true,
        mfaVerified: false,
      })
    );

    const fetchMock = vi.mocked(globalThis.fetch);
    fetchMock
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'created',
            publisher: { id: 'pub-901', name: 'قناة النور', version: 1 },
            version: 1,
            etag: 'W/"v1"',
          }),
          { status: 201, headers: { ETag: 'W/"v1"' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'ok',
            total: 1,
            publishers: [{ id: 'pub-901', name: 'قناة النور', version: 1 }],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 'created',
            publisher: { id: 'pub-901', name: 'قناة النور', version: 1 },
            proposal: { id: 'cup-901', status: 'PENDING' },
            version: 1,
          }),
          { status: 201 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ status: 'withdrawn', withdrawnProposalId: 'cup-901', publisherVersion: 1 }),
          { status: 200 }
        )
      );

    const reg = await v1ApiClient.registerPublisherV1({
      name: 'قناة النور',
      platform: 'Telegram',
      externalUrl: 'https://t.me/noor_relief',
      description: 'وصف ميداني موثق للقناة الإنسانية.',
      location: 'غزة',
      contactEmail: 'noor@example.org',
      digitalHarmonyAccepted: true,
    });
    expect(reg.success).toBe(true);
    expect(reg.publisher?.id).toBe('pub-901');

    const mine = await v1ApiClient.fetchMyPublishersV1();
    expect(mine.success).toBe(true);
    expect(mine.publishers?.length).toBe(1);

    await v1ApiClient.submitChannelProposalV1(
      {
        id: 'pub-901',
        name: 'قناة النور',
        avatar: '',
        location: 'غزة',
        description: 'وصف ميداني موثق للقناة الإنسانية.',
        category: 'FIELD_REPORTING',
        platform: 'Telegram',
        externalUrl: 'https://t.me/noor_relief',
        verificationLevel: 'PLATINUM',
        status: 'VERIFIED',
        lifecycleStage: 'ACTIVE_SUPPORT',
        totalVisitsFromPlatform: 999,
        lastImpressionTime: '',
        reportsCount: 0,
        trustScore: 100,
        joinedDate: '',
        contactPhone: '',
        contactEmail: 'noor@example.org',
        isGazaPilot: true,
        version: 1,
      },
      {
        changedFields: ['name'],
        currentSnapshot: { name: 'قناة النور' },
        proposedChanges: { name: 'قناة النور الميدانية' },
        justification: 'تحديث الاسم المعتمد للقناة.',
      }
    );

    const submitBody = JSON.parse(String((fetchMock.mock.calls[2][1] as RequestInit).body));
    expect(submitBody.baselinePublisher.status).toBeUndefined();
    expect(submitBody.baselinePublisher.verificationLevel).toBeUndefined();
    expect(submitBody.baselinePublisher.trustScore).toBeUndefined();
    expect(submitBody.baselinePublisher.isGazaPilot).toBeUndefined();

    const withdraw = await v1ApiClient.withdrawChannelProposalV1('pub-901', 'cup-901', 1);
    expect(withdraw.success).toBe(true);
    expect(withdraw.version).toBe(1);
  });

  it('fails closed with NO_SESSION_TOKEN for PUBLISHER V1 endpoints without auto-minting via /api/governance/session', async () => {
    const fetchMock = vi.mocked(globalThis.fetch);

    const mine = await v1ApiClient.fetchMyPublishersV1();
    const reg = await v1ApiClient.registerPublisherV1({
      name: 'قناة اختبار',
      platform: 'Telegram',
      externalUrl: 'https://t.me/test_only',
      description: 'وصف اختباري طويل بما يكفي للتحقق.',
      location: 'غزة',
      contactEmail: 'test@example.org',
      digitalHarmonyAccepted: true,
    });
    const withdraw = await v1ApiClient.withdrawChannelProposalV1('pub-901', 'cup-901', 1);

    expect(mine).toEqual({ success: false, error: 'NO_SESSION_TOKEN' });
    expect(reg.success).toBe(false);
    expect(reg.errorCode).toBe('NO_SESSION_TOKEN');
    expect(withdraw).toEqual({ success: false, error: 'NO_SESSION_TOKEN' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
