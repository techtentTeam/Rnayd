// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationBell } from '../NotificationBell';
import { AdminNotificationsDispatchTab } from '../admin/AdminNotificationsDispatchTab';
import { useNotifications } from '../../hooks/useNotifications';
import { eventBus } from '../../services/eventBus';
import { UserRole } from '../../types';

const BellHarness: React.FC<{ role: UserRole; currentTab?: string }> = ({ role, currentTab = 'home' }) => {
  const notificationState = useNotifications(role, currentTab, 'ar');
  return <NotificationBell lang="ar" role={role} notificationState={notificationState} />;
};

describe('NotificationBell Per-Persona Isolation & Visitor Admin Messaging', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('role=VISITOR')) {
          return {
            ok: true,
            json: async () => ({
              status: 'ok',
              notifications: [
                {
                  id: 'srv-visitor-1',
                  title: 'ترحيب الإدارة بالزوار',
                  body: 'رسالة مباشرة من الإدارة لكل زائر للمنصة',
                  timestamp: new Date().toISOString(),
                  isRead: false,
                  targetRole: 'VISITOR',
                  type: 'INFO',
                },
                {
                  id: 'srv-all-1',
                  title: 'تحديث الرادار الأممي',
                  body: 'نشرة عامة متاحة للجميع',
                  timestamp: new Date().toISOString(),
                  isRead: false,
                  targetRole: 'ALL',
                  type: 'INFO',
                },
              ],
            }),
          } as Response;
        }
        return {
          ok: true,
          json: async () => ({
            status: 'ok',
            notifications: [
              {
                id: 'srv-cs-1',
                title: 'تنبيه داعم المحتوى',
                body: 'رسالة مخصصة لداعم المحتوى فقط',
                timestamp: new Date().toISOString(),
                isRead: false,
                targetRole: 'CONTENT_SUPPORTER',
                type: 'INFO',
              },
              {
                id: 'srv-pub-1',
                title: 'تحديث بوابة الناشر',
                body: 'مخصص للناشر الموثق فقط',
                timestamp: new Date().toISOString(),
                isRead: false,
                targetRole: 'PUBLISHER',
                type: 'SYSTEM',
              },
            ],
          }),
        } as Response;
      })
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('delivers Admin VISITOR messages to Visitor Bell without leaking other roles or directive jargon, and persists read state', async () => {
    render(<BellHarness role="SUPPORTER" currentTab="home" />);

    const bellBtn = await screen.findByRole('button', { name: /بوابة الزائر/ });
    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(bellBtn);

    expect(await screen.findByText('ترحيب الإدارة بالزوار')).toBeInTheDocument();
    expect(screen.getByText('تحديث الرادار الأممي')).toBeInTheDocument();
    expect(screen.getByText('رسالة إدارة للزوار')).toBeInTheDocument();
    expect(screen.queryByText('تنبيه داعم المحتوى')).not.toBeInTheDocument();
    expect(screen.queryByText('تحديث بوابة الناشر')).not.toBeInTheDocument();
    expect(screen.queryByText(/NA-SOV-DIRECTIVE/)).not.toBeInTheDocument();

    // Admin dispatches a live message targeted to VISITOR -> reaches Visitor bell instantaneously
    act(() => {
      eventBus.publish('ADMIN_NOTIFICATION_DISPATCHED', {
        id: 'live-adm-vis-1',
        title: 'إشعار مباشر عاجل للزوار',
        body: 'تم تحديث الدليل الإنساني المفتوح',
        timestamp: new Date().toISOString(),
        isRead: false,
        targetRole: 'VISITOR',
        type: 'WARNING',
      });
    });

    expect(await screen.findByText('إشعار مباشر عاجل للزوار')).toBeInTheDocument();

    // Mark all read persists locally for Visitor
    const markAllBtn = screen.getByRole('button', { name: /تحديد تنبيهاتي كمقروءة/ });
    fireEvent.click(markAllBtn);
    const savedReadIds = JSON.parse(window.localStorage.getItem('noor_visitor_read_notif_ids') || '[]') as string[];
    expect(savedReadIds).toContain('srv-visitor-1');
    expect(savedReadIds).toContain('live-adm-vis-1');
  });

  it('keeps unauthenticated PUBLISHER in Visitor isolation while isolating opened CONTENT_SUPPORTER account', async () => {
    const { rerender } = render(<BellHarness role="PUBLISHER" currentTab="publisher" />);
    await act(async () => {
      await Promise.resolve();
    });

    const visitorBell = await screen.findByRole('button', { name: /بوابة الزائر/ });
    fireEvent.click(visitorBell);
    expect(await screen.findByText('ترحيب الإدارة بالزوار')).toBeInTheDocument();
    expect(screen.queryByText('تحديث بوابة الناشر')).not.toBeInTheDocument();

    // Now open real CONTENT_SUPPORTER account
    window.localStorage.setItem(
      'noor_content_supporter_profile',
      JSON.stringify({
        id: 'cs-real-1',
        email: 'supporter@example.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
      })
    );

    rerender(<BellHarness role="CONTENT_SUPPORTER" currentTab="contentSupporter" />);
    await act(async () => {
      await Promise.resolve();
    });

    expect(await screen.findByText('تنبيه داعم المحتوى')).toBeInTheDocument();
    expect(screen.queryByText('ترحيب الإدارة بالزوار')).not.toBeInTheDocument();
    expect(screen.queryByText('تحديث بوابة الناشر')).not.toBeInTheDocument();
  });

  it('allows Admin to dispatch Visitor notifications via AdminNotificationsDispatchTab', async () => {
    const onDispatch = vi.fn(async () => true);
    render(
      <AdminNotificationsDispatchTab
        isSubmitting={false}
        dispatchStatus={null}
        sentHistory={[]}
        onDispatch={onDispatch}
        onClearStatus={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText('عنوان الإشعار'), {
      target: { value: 'رسالة إدارية للزوار' },
    });
    fireEvent.change(screen.getByLabelText('نص الرسالة'), {
      target: { value: 'مرحباً بكم في منصة نور الأماني' },
    });
    fireEvent.click(screen.getByRole('button', { name: /إرسال الإشعار الآن/ }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(onDispatch).toHaveBeenCalledWith({
      targetRole: 'VISITOR',
      title: 'رسالة إدارية للزوار',
      body: 'مرحباً بكم في منصة نور الأماني',
      type: 'INFO',
    });
  });
});
