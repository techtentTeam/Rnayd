// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, render, screen, fireEvent, cleanup } from '@testing-library/react';
import { createElement, useState } from 'react';
import type { Publisher, VerificationQueueItem } from '../../types';
import { initialPublishers } from '../../data/initialData';
import { INITIAL_PUBLISHER_FORM_DATA, resolvePublisherLoginEmail } from '../../services/publisherValidationService';
import { usePublisherPortalLogic } from '../usePublisherPortalLogic';
import { usePublisherChannelEdit } from '../usePublisherChannelEdit';
import { PublisherCredentialsSection } from '../../components/PublisherPortal/PublisherCredentialsSection';
import { v1ApiClient } from '../../services/v1ApiClient';
import { governanceAuthService } from '../../services/governanceAuthService';
import { supervisorLinksService } from '../../services/supervisorLinksService';
import { apiAdapter } from '../../services/apiAdapter';

describe('Publisher Portal Hooks Wave 2 (V1 SSOT Wiring & Governance Sync)', () => {
  const basePublisher: Publisher = {
    ...initialPublishers[0],
    id: 'pub-wave2-001',
    name: 'قناة الأمل الميدانية',
    platform: 'YouTube',
    externalUrl: 'https://youtube.com/@amal_field',
    contactEmail: 'owner.wave2@example.org',
    ownerIdentityId: 'usr-pub-wave2',
    version: 2,
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('persists new channel via registerPublisherV1 when publisher session is active and prevents phantom addition on server 409', async () => {
    window.sessionStorage.setItem('noor_publisher_logged_in', 'true');
    window.sessionStorage.setItem('noor_publisher_session_profile', JSON.stringify(basePublisher));
    window.sessionStorage.setItem('noor_publisher_active_channel_id', basePublisher.id);

    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub');
    vi.spyOn(governanceAuthService, 'verifyActiveSessionOnServer').mockResolvedValue({
      authenticated: true,
      unreachable: true,
    });
    vi.spyOn(supervisorLinksService, 'submitNomination').mockResolvedValue({
      id: 'nom-1',
      supporterId: 'sup-1',
      supporterName: 'Test',
      targetUrl: 'https://youtube.com/@new_wave2',
      createdAt: new Date().toISOString(),
      securityStatus: 'SAFE',
    });

    const registerSpy = vi
      .spyOn(v1ApiClient, 'registerPublisherV1')
      .mockResolvedValueOnce({
        success: false,
        error: 'Channel URL already exists',
        errorCode: 'DUPLICATE_CHANNEL_URL',
      })
      .mockResolvedValueOnce({
        success: true,
        publisher: {
          ...basePublisher,
          id: 'pub-srv-900',
          name: 'قناة غزة الحرة الثانية',
          externalUrl: 'https://youtube.com/@gaza_free_2',
          version: 1,
        },
        version: 1,
      });

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const [queue, setQueue] = useState<VerificationQueueItem[]>([]);
      const portal = usePublisherPortalLogic({
        publishers,
        setPublishers,
        setVerificationQueue: setQueue,
        lang: 'ar',
      });
      return { portal, publishers, queue };
    });

    act(() => {
      result.current.portal.handleUpdateFormField('name', 'قناة غزة الحرة الثانية');
      result.current.portal.handleUpdateFormField('location', 'غزة - الرمال');
      result.current.portal.handleUpdateFormField(
        'description',
        'تغطية ميدانية يومية وموثقة لحياة العائلات وجهود الإغاثة المستقلة.'
      );
      result.current.portal.handleUpdateFormField('platform', 'YouTube');
      result.current.portal.handleUpdateFormField('externalUrl', 'https://youtube.com/@gaza_free_2');
      result.current.portal.handleUpdateFormField('email', 'owner.wave2@example.org');
      result.current.portal.handleUpdateFormField('digitalHarmonyAccepted', true);
    });

    const fakeEvent = { preventDefault: vi.fn() } as unknown as React.FormEvent;

    // 1st attempt: server returns 409 DUPLICATE_CHANNEL_URL -> no phantom local channel
    await act(async () => {
      await result.current.portal.handleSubmit(fakeEvent);
    });
    expect(registerSpy).toHaveBeenCalledTimes(1);
    expect(result.current.publishers).toHaveLength(1);
    expect(result.current.portal.formError).toContain('مسجل مسبقاً');

    // 2nd attempt: server returns 201 -> merges authoritative server ID
    await act(async () => {
      await result.current.portal.handleSubmit(fakeEvent);
    });
    expect(registerSpy).toHaveBeenCalledTimes(2);
    expect(result.current.publishers[0].id).toBe('pub-srv-900');
    expect(result.current.queue[0].publisherId).toBe('pub-srv-900');
  });

  it('hydrates owned channels via fetchMyPublishersV1 on login and revokes session on logout', async () => {
    vi.spyOn(governanceAuthService, 'loginAccount').mockResolvedValue({
      success: true,
      profile: {
        id: 'usr-pub-wave2',
        name: 'مالك القناة',
        email: 'owner.wave2@example.org',
        role: 'PUBLISHER',
        covenantAccepted: true,
        emailVerified: true,
        isGuest: false,
      },
    });
    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub');
    vi.spyOn(governanceAuthService, 'verifyActiveSessionOnServer').mockResolvedValue({
      authenticated: true,
      unreachable: true,
    });
    const fetchMineSpy = vi.spyOn(v1ApiClient, 'fetchMyPublishersV1').mockResolvedValue({
      success: true,
      publishers: [
        basePublisher,
        {
          ...basePublisher,
          id: 'pub-wave2-002',
          name: 'القناة الميدانية الثانية',
          externalUrl: 'https://youtube.com/@amal_field_2',
        },
      ],
    });
    const clearSessionSpy = vi.spyOn(governanceAuthService, 'clearGovernanceSession');

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const portal = usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
      return { portal, publishers };
    });

    act(() => {
      result.current.portal.setLoginIdentifier('owner.wave2@example.org');
      result.current.portal.setLoginAccessCode('StrongPass!2026');
    });

    await act(async () => {
      await result.current.portal.handleLoginSubmit({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });

    expect(fetchMineSpy).toHaveBeenCalledTimes(1);
    expect(result.current.portal.isPublisherLoggedIn).toBe(true);
    expect(result.current.publishers.some((p) => p.id === 'pub-wave2-002')).toBe(true);

    act(() => {
      result.current.portal.handleLogout();
    });
    expect(clearSessionSpy).toHaveBeenCalledWith('PUBLISHER');
    expect(result.current.portal.isPublisherLoggedIn).toBe(false);
  });

  it('reconciles server cup-* proposal ID, handles 412 conflict without closing modal, and withdraws proposals via V1 API', async () => {
    vi.spyOn(v1ApiClient, 'fetchChannelProposalsV1').mockResolvedValue({
      success: true,
      proposals: [],
    });

    const submitSpy = vi
      .spyOn(v1ApiClient, 'submitChannelProposalV1')
      .mockResolvedValueOnce({
        success: false,
        conflict: true,
        error: 'VERSION_CONFLICT',
      })
      .mockResolvedValueOnce({
        success: true,
        version: 3,
        proposal: {
          id: 'cup-srv-777',
          publisherId: basePublisher.id,
          publisherName: basePublisher.name,
          publisherPlatform: 'YouTube',
          submittedBy: basePublisher.contactEmail,
          submittedAt: new Date().toISOString(),
          status: 'PENDING',
          changedFields: ['name'],
          currentSnapshot: { name: basePublisher.name },
          proposedChanges: { name: 'الاسم الجديد الموثق' },
          justification: 'تحديث الاسم الرسمي للقناة بعد التوثيق الميداني.',
          urlSecurityVerified: true,
        },
      });

    const withdrawSpy = vi.spyOn(v1ApiClient, 'withdrawChannelProposalV1').mockResolvedValue({
      success: true,
      version: 4,
    });

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const [sessionPub, setSessionPub] = useState<Publisher>(basePublisher);
      const edit = usePublisherChannelEdit({
        activeChannel: sessionPub,
        publishers,
        setPublishers,
        onSyncSessionPublisher: setSessionPub,
        isAr: true,
      });
      return { edit, publishers, sessionPub };
    });

    act(() => {
      result.current.edit.openEditModal();
    });
    act(() => {
      result.current.edit.updateDraftField('name', 'الاسم الجديد الموثق');
      result.current.edit.updateDraftField(
        'justification',
        'تحديث الاسم الرسمي للقناة بعد التوثيق الميداني.'
      );
    });

    // 412 Conflict keeps modal open and surfaces error
    let ok = true;
    await act(async () => {
      ok = await result.current.edit.submitChannelEdit();
    });
    expect(ok).toBe(false);
    expect(result.current.edit.isEditModalOpen).toBe(true);
    expect(result.current.edit.formError).toContain('412');

    // Success reconciles server cup-srv-777 ID & version=3 and closes modal
    await act(async () => {
      ok = await result.current.edit.submitChannelEdit();
    });
    expect(submitSpy).toHaveBeenCalledTimes(2);
    expect(ok).toBe(true);
    expect(result.current.edit.isEditModalOpen).toBe(false);
    expect(result.current.edit.pendingProposal?.id).toBe('cup-srv-777');
    expect(result.current.sessionPub.version).toBe(3);

    // Withdraw calls V1 endpoint and bumps version to 4
    await act(async () => {
      await result.current.edit.withdrawPendingProposal('cup-srv-777');
    });
    expect(withdrawSpy).toHaveBeenCalledWith(basePublisher.id, 'cup-srv-777', 3);
    expect(result.current.edit.pendingProposal).toBeNull();
    expect(result.current.sessionPub.version).toBe(4);
  });

  it('rejects NO_SESSION_TOKEN and NETWORK_FALLBACK without local phantom channel addition and overrides tampered logged-in email', async () => {
    window.sessionStorage.setItem('noor_publisher_logged_in', 'true');
    window.sessionStorage.setItem('noor_publisher_session_profile', JSON.stringify(basePublisher));
    window.sessionStorage.setItem('noor_publisher_active_channel_id', basePublisher.id);
    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub');
    vi.spyOn(governanceAuthService, 'verifyActiveSessionOnServer').mockResolvedValue({
      authenticated: true,
      unreachable: true,
    });

    const regSpy = vi
      .spyOn(v1ApiClient, 'registerPublisherV1')
      .mockResolvedValueOnce({ success: false, errorCode: 'NO_SESSION_TOKEN', error: 'No token' })
      .mockResolvedValueOnce({ success: false, errorCode: 'NETWORK_FALLBACK', error: 'Offline' });

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const portal = usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
      return { portal, publishers };
    });

    act(() => {
      result.current.portal.handleUpdateFormField('name', 'قناة بلا اتصال');
      result.current.portal.handleUpdateFormField('location', 'غزة');
      result.current.portal.handleUpdateFormField('platform', 'YouTube');
      result.current.portal.handleUpdateFormField('externalUrl', 'https://youtube.com/@no_phantom');
      result.current.portal.handleUpdateFormField('email', 'tampered+evil@gmail.com');
      result.current.portal.handleUpdateFormField('digitalHarmonyAccepted', true);
    });

    const ev = { preventDefault: vi.fn() } as unknown as React.FormEvent;
    await act(async () => {
      await result.current.portal.handleSubmit(ev);
    });
    expect(regSpy.mock.calls[0][0].contactEmail).toBe('owner.wave2@example.org');
    expect(result.current.publishers).toHaveLength(1);
    expect(result.current.portal.formError).toBeTruthy();

    await act(async () => {
      await result.current.portal.handleSubmit(ev);
    });
    expect(result.current.publishers).toHaveLength(1);
    expect(result.current.portal.formError).toBeTruthy();
  });

  it('locks contact email and phone as readOnly in PublisherCredentialsSection when adding channel in active session', () => {
    const onUpdateField = vi.fn();
    render(
      createElement(PublisherCredentialsSection, {
        isAr: true,
        lang: 'ar',
        isNewAccount: false,
        lockedEmail: true,
        lockedPhone: true,
        phoneInput: 'رقم الهاتف',
        emailInput: 'البريد الإلكتروني',
        formData: { ...INITIAL_PUBLISHER_FORM_DATA, email: 'owner@gmail.com', phone: '+970599111222' },
        onUpdateField,
      })
    );
    const emailInput = screen.getByDisplayValue('owner@gmail.com') as HTMLInputElement;
    const phoneInput = screen.getByDisplayValue('+970599111222') as HTMLInputElement;
    expect(emailInput.readOnly).toBe(true);
    expect(phoneInput.readOnly).toBe(true);
    expect(emailInput.getAttribute('aria-readonly')).toBe('true');
    fireEvent.change(emailInput, { target: { value: 'other+1@gmail.com' } });
    fireEvent.change(phoneInput, { target: { value: '00970599000000' } });
    expect(onUpdateField).not.toHaveBeenCalled();
  });

  it('rejects channel names and partial URLs on login without contacting /api/auth/login (anti-DoS)', async () => {
    expect(resolvePublisherLoginEmail('قناة الأمل الميدانية')).toBe('');
    expect(resolvePublisherLoginEmail('youtube.com/@amal_field')).toBe('');
    expect(resolvePublisherLoginEmail('  Owner.Wave2@Example.Org ')).toBe('owner.wave2@example.org');

    const loginSpy = vi.spyOn(governanceAuthService, 'loginAccount');
    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const portal = usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
      return { portal };
    });

    const ev = { preventDefault: vi.fn() } as unknown as React.FormEvent;
    for (const badIdentifier of ['غزة', 'youtube', 'قناة الأمل']) {
      act(() => {
        result.current.portal.setLoginIdentifier(badIdentifier);
        result.current.portal.setLoginAccessCode('WrongPass!123');
      });
      await act(async () => { await result.current.portal.handleLoginSubmit(ev); });
      expect(result.current.portal.loginError).toContain('البريد الإلكتروني المعتمد');
    }
    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('rejects forged publisher sessionStorage without auth token and fails closed on edit/withdraw fallback without audit flooding', async () => {
    window.sessionStorage.setItem('noor_publisher_logged_in', 'true');
    window.sessionStorage.setItem('noor_publisher_session_profile', JSON.stringify(basePublisher));
    window.sessionStorage.setItem('noor_publisher_active_channel_id', basePublisher.id);
    const { result: forged } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      return usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
    });
    expect(forged.current.isPublisherLoggedIn).toBe(false);
    expect(forged.current.loggedInPublisher).toBeNull();

    vi.spyOn(v1ApiClient, 'fetchChannelProposalsV1').mockResolvedValue({ success: true, proposals: [] });
    vi.spyOn(v1ApiClient, 'submitChannelProposalV1').mockResolvedValue({ success: false, error: 'NETWORK_FALLBACK' });
    vi.spyOn(v1ApiClient, 'withdrawChannelProposalV1').mockResolvedValue({ success: false, error: 'NO_SESSION_TOKEN' });
    const syncAuditSpy = vi.spyOn(apiAdapter, 'syncAuditLog');
    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
      const [sessionPub, setSessionPub] = useState<Publisher>(basePublisher);
      const edit = usePublisherChannelEdit({ activeChannel: sessionPub, publishers, setPublishers, onSyncSessionPublisher: setSessionPub, isAr: true });
      return { edit, publishers };
    });

    act(() => {
      result.current.edit.openEditModal();
      result.current.edit.updateDraftField('description', 'وصف ميداني محدث أطول من ثلاثين حرفاً للتحقق.');
    });
    let saved = true;
    await act(async () => { saved = await result.current.edit.submitChannelEdit(); });
    expect(saved).toBe(false);
    expect(result.current.edit.isEditModalOpen).toBe(true);
    expect(result.current.publishers[0].description).toBe(basePublisher.description);
    await act(async () => { await result.current.edit.withdrawPendingProposal('cup-local-1'); });
    expect(result.current.edit.formError).toBeTruthy();
    expect(syncAuditSpy).not.toHaveBeenCalled();
  });
});
