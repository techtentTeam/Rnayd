import { describe, it, expect } from 'vitest';
import {
  buildNotificationNavigationContext,
  canNavigateNotificationAction,
  getRoleHeaderInfo,
  notificationMatchesRole,
  notificationOwnedByRole,
  resolveNotificationSessionContext,
  sanitizeNotificationsList,
  ScopedNotification,
  sortAndFilterNotifications,
} from '../notificationRoleUtils';
import { SovereignNotification } from '../../types';
import { SOVEREIGN_ROLES } from '../../config/headerNavConfig';

const sampleNotifications: SovereignNotification[] = [
  {
    id: 'n-supp',
    title: 'Support Logged',
    body: 'Supporter visit recorded',
    timestamp: new Date().toISOString(),
    isRead: false,
    targetRole: 'SUPPORTER',
  },
  {
    id: 'n-cs',
    title: 'CS Channel Activity',
    body: 'Content supporter channel notice',
    timestamp: new Date().toISOString(),
    isRead: false,
    targetRole: 'CONTENT_SUPPORTER',
  },
  {
    id: 'n-pub',
    title: 'FairScore Update',
    body: 'Publisher score recalculated',
    timestamp: new Date().toISOString(),
    isRead: false,
    targetRole: 'PUBLISHER',
  },
  {
    id: 'n-spon',
    title: 'Dalal Sponsorship',
    body: 'New sponsorship initiative',
    timestamp: new Date().toISOString(),
    isRead: false,
    targetRole: 'SPONSOR',
  },
  {
    id: 'n-admin',
    title: 'Verification Queue',
    body: 'New channel pending review',
    timestamp: new Date().toISOString(),
    isRead: false,
    targetRole: 'ADMIN',
  },
  {
    id: 'n-all',
    title: 'UN Radar Alert',
    body: 'IPC crisis update',
    timestamp: new Date().toISOString(),
    isRead: true,
    targetRole: 'ALL',
  },
];

describe('notificationRoleUtils — Protocol 12 & Law 99 Role Matrix', () => {
  it('routes verification & admin notices to AUDITOR without falling back to SUPPORTER (F-01)', () => {
    const auditorVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'AUDITOR')
    );
    expect(auditorVisible.map((n) => n.id)).toEqual(['n-admin', 'n-all']);
    expect(getRoleHeaderInfo('AUDITOR').badgeEn).toBe('Integrity Auditor Portal');
  });

  it('strictly isolates CONTENT_SUPPORTER from SUPPORTER and ADMIN queues (F-02)', () => {
    const csVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'CONTENT_SUPPORTER')
    );
    expect(csVisible.map((n) => n.id)).toEqual(['n-cs', 'n-all']);
    expect(csVisible.some((n) => n.id === 'n-admin')).toBe(false);
    expect(csVisible.some((n) => n.id === 'n-supp')).toBe(false);

    const suppVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'SUPPORTER')
    );
    expect(suppVisible.map((n) => n.id)).toEqual(['n-supp', 'n-all']);
    expect(suppVisible.some((n) => n.id === 'n-cs')).toBe(false);
  });

  it('aligns CELEBRITY role with SPONSOR notifications for both display and clearing (F-03)', () => {
    const celebVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'CELEBRITY')
    );
    expect(celebVisible.map((n) => n.id)).toEqual(['n-spon', 'n-all']);

    const remainingAfterClear = sampleNotifications.filter(
      (n) => !notificationOwnedByRole(n, 'CELEBRITY')
    );
    expect(remainingAfterClear.some((n) => n.id === 'n-spon')).toBe(false);
    expect(remainingAfterClear.some((n) => n.id === 'n-supp')).toBe(true);
    expect(remainingAfterClear.some((n) => n.id === 'n-pub')).toBe(true);
    expect(remainingAfterClear.some((n) => n.id === 'n-admin')).toBe(true);
  });

  it('maps CELEBRITY targetTab in headerNavConfig to celebrityCovenant (F-05)', () => {
    const celebrityRole = SOVEREIGN_ROLES.find((r) => r.role === 'CELEBRITY');
    expect(celebrityRole?.targetTab).toBe('celebrityCovenant');
  });

  it('enforces 14-day TTL and 50-item storage cap (Protocol 20)', () => {
    const now = Date.now();
    const expired: SovereignNotification = {
      id: 'n-old',
      title: 'Expired',
      body: 'Old notice',
      timestamp: new Date(now - 15 * 24 * 60 * 60 * 1000).toISOString(),
      isRead: true,
    };
    const many = Array.from({ length: 60 }, (_, idx) => ({
      id: `n-${idx}`,
      title: `Notice ${idx}`,
      body: 'Active notice',
      timestamp: new Date(now - idx * 1000).toISOString(),
      isRead: false,
    }));

    const sanitized = sanitizeNotificationsList([expired, ...many], now);
    expect(sanitized.some((n) => n.id === 'n-old')).toBe(false);
    expect(sanitized.length).toBe(50);
  });

  it('isolates Guest visitors on public tabs to ALL broadcasts only and protects account alerts', () => {
    const guestCtx = resolveNotificationSessionContext('SUPPORTER', {
      currentTab: 'home',
      hasSessionActivity: false,
    });
    expect(guestCtx.isGuestMode).toBe(true);
    expect(getRoleHeaderInfo('SUPPORTER', guestCtx.isGuestMode).badgeEn).toBe(
      'Guest Visitor (Public)'
    );

    const guestVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'SUPPORTER', guestCtx)
    );
    expect(guestVisible.map((n) => n.id)).toEqual(['n-all']);
    expect(notificationOwnedByRole(sampleNotifications[0], 'SUPPORTER', guestCtx)).toBe(false);

    const portalCtx = resolveNotificationSessionContext('SUPPORTER', {
      currentTab: 'supporter',
    });
    expect(portalCtx.isGuestMode).toBe(false);
    const portalVisible = sampleNotifications.filter((n) =>
      notificationMatchesRole(n, 'SUPPORTER', portalCtx)
    );
    expect(portalVisible.map((n) => n.id)).toEqual(['n-supp', 'n-all']);
  });

  it('strictly isolates recipientId-targeted notifications between accounts sharing the same role', () => {
    const userAContext = resolveNotificationSessionContext('SUPPORTER', {
      supporterId: 'sup-user-a',
      supporterIsGuest: false,
      currentTab: 'home',
    });
    const userBContext = resolveNotificationSessionContext('SUPPORTER', {
      supporterId: 'sup-user-b',
      supporterIsGuest: false,
      currentTab: 'home',
    });

    const userScopedNotices: ScopedNotification[] = [
      { ...sampleNotifications[0], id: 'n-user-a', recipientId: 'sup-user-a' },
      { ...sampleNotifications[0], id: 'n-user-b', recipientId: 'sup-user-b' },
      sampleNotifications[5],
    ];

    expect(
      userScopedNotices
        .filter((n) => notificationMatchesRole(n, 'SUPPORTER', userAContext))
        .map((n) => n.id)
    ).toEqual(['n-user-a', 'n-all']);

    expect(
      userScopedNotices
        .filter((n) => notificationMatchesRole(n, 'SUPPORTER', userBContext))
        .map((n) => n.id)
    ).toEqual(['n-user-b', 'n-all']);

    expect(notificationOwnedByRole(userScopedNotices[1], 'SUPPORTER', userAContext)).toBe(false);
    expect(notificationOwnedByRole(userScopedNotices[0], 'SUPPORTER', userAContext)).toBe(true);
  });

  it('sorts unread-first then timestamp DESC and filters by ALL/UNREAD/PUBLIC/SCOPED deterministically', () => {
    const baseMs = Date.now();
    const unsorted: ScopedNotification[] = [
      { ...sampleNotifications[4], id: 'read-newest', isRead: true, timestamp: new Date(baseMs).toISOString(), targetRole: 'ALL' },
      { ...sampleNotifications[0], id: 'unread-older', isRead: false, timestamp: new Date(baseMs - 60000).toISOString(), targetRole: 'SUPPORTER' },
      { ...sampleNotifications[0], id: 'unread-newest', isRead: false, timestamp: new Date(baseMs - 1000).toISOString(), targetRole: 'SUPPORTER' },
    ];

    expect(sortAndFilterNotifications(unsorted, 'ALL').map((n) => n.id)).toEqual([
      'unread-newest',
      'unread-older',
      'read-newest',
    ]);
    expect(sortAndFilterNotifications(unsorted, 'UNREAD').map((n) => n.id)).toEqual([
      'unread-newest',
      'unread-older',
    ]);
    expect(sortAndFilterNotifications(unsorted, 'PUBLIC').map((n) => n.id)).toEqual(['read-newest']);
    expect(sortAndFilterNotifications(unsorted, 'SCOPED').map((n) => n.id)).toEqual([
      'unread-newest',
      'unread-older',
    ]);
  });

  it('prevents AUDITOR clear action from deleting ADMIN/SYSTEM notices and retains newest items at cap', () => {
    const adminNotice: SovereignNotification = { ...sampleNotifications[3], targetRole: 'ADMIN' };
    const auditorNotice: SovereignNotification = { ...sampleNotifications[3], id: 'n-aud', targetRole: 'AUDITOR' };
    expect(notificationOwnedByRole(adminNotice, 'AUDITOR')).toBe(false);
    expect(notificationOwnedByRole(auditorNotice, 'AUDITOR')).toBe(true);
    expect(notificationOwnedByRole(adminNotice, 'ADMIN')).toBe(true);

    const now = Date.now();
    const olderFifty = Array.from({ length: 50 }, (_, i) => ({
      id: `old-${i}`,
      title: `Old ${i}`,
      body: 'Body',
      timestamp: new Date(now - (i + 10) * 1000).toISOString(),
      isRead: true,
    }));
    const newestOutOfOrder: SovereignNotification = {
      id: 'newest-tail',
      title: 'Newest',
      body: 'Arrived out of order',
      timestamp: new Date(now).toISOString(),
      isRead: false,
    };
    const sanitized = sanitizeNotificationsList([...olderFifty, newestOutOfOrder], now);
    expect(sanitized.length).toBe(50);
    expect(sanitized[0].id).toBe('newest-tail');
  });

  it('guards actionTab navigation by role and builds unified navigationContext payloads (Artery 4)', () => {
    const adminQueueNotice: ScopedNotification = {
      id: 'n-queue',
      title: 'Verification Queue',
      body: 'Pending review',
      timestamp: new Date().toISOString(),
      isRead: false,
      targetRole: 'ADMIN',
      actionTab: 'admin',
      actionContext: { targetAdminTab: 'VERIFICATION' },
    };

    expect(canNavigateNotificationAction(adminQueueNotice, 'ADMIN')).toBe(true);
    expect(canNavigateNotificationAction(adminQueueNotice, 'AUDITOR')).toBe(false);
    expect(canNavigateNotificationAction(adminQueueNotice, 'SUPPORTER')).toBe(false);
    expect(canNavigateNotificationAction({ ...adminQueueNotice, actionTab: 'analytics' }, 'AUDITOR')).toBe(true);
    expect(canNavigateNotificationAction({ ...adminQueueNotice, actionTab: undefined }, 'ADMIN')).toBe(false);

    expect(buildNotificationNavigationContext(adminQueueNotice)).toEqual({
      source: 'notification',
      notificationId: 'n-queue',
      targetAdminTab: 'VERIFICATION',
    });
    expect(buildNotificationNavigationContext({ ...adminQueueNotice, actionTab: undefined })).toBeUndefined();
  });

  it('delivers Admin VISITOR notifications to Visitors while isolating all unauthenticated sessions from private role alerts', () => {
    const visitorNotice: ScopedNotification = {
      id: 'n-visitor-admin',
      title: 'رسالة إدارة للزوار',
      body: 'أهلاً بزوار منصة نور الأماني',
      timestamp: new Date().toISOString(),
      isRead: false,
      targetRole: 'VISITOR',
    };

    const guestCtx = resolveNotificationSessionContext('SUPPORTER', {
      currentTab: 'home',
      hasSponsorSession: false,
      supporterIsGuest: true,
    });
    expect(guestCtx.isGuestMode).toBe(true);

    const mixedNotices: ScopedNotification[] = [...sampleNotifications, visitorNotice];
    const visitorVisible = mixedNotices.filter((n) =>
      notificationMatchesRole(n, 'SUPPORTER', guestCtx)
    );
    expect(visitorVisible.map((n) => n.id)).toEqual(['n-all', 'n-visitor-admin']);

    // Unauthenticated PUBLISHER / AUDITOR / ADMIN sessions fall back cleanly to Visitor isolation
    const unauthPubCtx = resolveNotificationSessionContext('PUBLISHER', { hasPublisherSession: false });
    expect(unauthPubCtx.isGuestMode).toBe(true);
    expect(
      mixedNotices.filter((n) => notificationMatchesRole(n, 'PUBLISHER', unauthPubCtx)).map((n) => n.id)
    ).toEqual(['n-all', 'n-visitor-admin']);

    const unauthAdminCtx = resolveNotificationSessionContext('ADMIN', { hasGovernanceSession: false });
    expect(unauthAdminCtx.isGuestMode).toBe(true);
    expect(
      mixedNotices.filter((n) => notificationMatchesRole(n, 'ADMIN', unauthAdminCtx)).map((n) => n.id)
    ).toEqual(['n-all', 'n-visitor-admin']);
  });
});
