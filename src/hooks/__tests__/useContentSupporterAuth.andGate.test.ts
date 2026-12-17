// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAppState } from '../useAppState';
import { useContentSupporterAuth } from '../useContentSupporterAuth';
import { governanceAuthService } from '../../services/governanceAuthService';
import { v1ApiClient } from '../../services/v1ApiClient';
import { findMatchingFaqAnswer } from '../../data/assistantKnowledge';
import {
  CONTENT_SUPPORTER_PROFILE_KEY,
  clearContentSupporterAccountOnDisk,
  markKnownContentSupporterAccount,
} from '../../lib/supporterStorageSync';

describe('Content Supporter Core Gate & Unified Auth Hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    window.history.replaceState(null, '', '/');
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation(() => ({
        matches: false,
        media: '',
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initializes useAppState with 0 guest supported channels and routes Core Support click to unified Auth when guest', () => {
    const { result } = renderHook(() => useAppState());

    expect(result.current.isContentSupporterOpened).toBe(false);
    expect(result.current.supportedChannelIds).toEqual([]);

    act(() => {
      result.current.handleToggleSupport('pub-001');
    });

    expect(result.current.supportedChannelIds).toEqual([]);
    expect(result.current.currentTab).toBe('contentSupporterRegister');
    expect(result.current.navigationContext).toEqual(
      expect.objectContaining({
        pendingSupportPublisherId: 'pub-001',
        fromCoreSupport: true,
        authInitialMode: 'REGISTER',
      })
    );
  });

  it('routes returning logged-out users with known account to LOGIN mode across Dalal/Raeda/Core and opens useContentSupporterAuth in login tab', () => {
    markKnownContentSupporterAccount('returning@noor-alamani.org', 'مستخدم سابق');
    clearContentSupporterAccountOnDisk('cs-returning');

    const { result } = renderHook(() => useAppState());

    act(() => {
      result.current.handleToggleSupport('dal-001');
    });

    expect(result.current.currentTab).toBe('contentSupporterRegister');
    expect(result.current.navigationContext).toEqual(
      expect.objectContaining({
        pendingSupportPublisherId: 'pub-003',
        fromCoreSupport: true,
        authInitialMode: 'LOGIN',
        knownEmail: 'returning@noor-alamani.org',
      })
    );

    const { result: authResult } = renderHook(() =>
      useContentSupporterAuth({
        lang: 'ar',
        navigationContext: result.current.navigationContext,
        onAuthSuccess: vi.fn(),
      })
    );

    expect(authResult.current.isLoginMode).toBe(true);
    expect(authResult.current.formData.email).toBe('returning@noor-alamani.org');
  });

  it('allows toggling and idempotent channel addition once Content Supporter account is opened', () => {
    window.localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'cs-ahmad',
        name: 'أحمد',
        email: 'ahmad@noor-alamani.org',
        isGuest: false,
        role: 'CONTENT_SUPPORTER',
      })
    );

    const { result } = renderHook(() => useAppState());
    expect(result.current.isContentSupporterOpened).toBe(true);
    expect(result.current.supportedChannelIds).toEqual([]);

    act(() => {
      result.current.addSupportedChannel('pub-2');
    });
    expect(result.current.supportedChannelIds).toEqual(['pub-002']);

    act(() => {
      result.current.addSupportedChannel('pub-002');
    });
    expect(result.current.supportedChannelIds).toEqual(['pub-002']);

    act(() => {
      result.current.handleToggleSupport('pub-002');
    });
    expect(result.current.supportedChannelIds).toEqual([]);
  });

  it('enforces covenant acceptance, password visibility toggle, server auth errors, and attaches pending channel', async () => {
    const authSpy = vi
      .spyOn(governanceAuthService, 'authenticateContentSupporter')
      .mockResolvedValueOnce({ success: false, errorCode: 'ACCOUNT_ALREADY_EXISTS' })
      .mockResolvedValueOnce({
        success: true,
        token: 'SOV-HMAC-v1.test',
        profile: {
          id: 'cs-omar-1',
          name: 'عمر',
          email: 'omar@noor-alamani.org',
          role: 'CONTENT_SUPPORTER',
          isGuest: false,
          covenantAccepted: true,
        },
      })
      .mockResolvedValueOnce({ success: false, errorCode: 'INVALID_CREDENTIALS' });

    const onAuthSuccess = vi.fn();
    const onClearNavigationContext = vi.fn();

    const { result } = renderHook(() =>
      useContentSupporterAuth({
        lang: 'ar',
        navigationContext: {
          pendingSupportPublisherId: 'pub-3',
          pendingSupportPublisherName: 'مبادرة العطاء',
        },
        onClearNavigationContext,
        onAuthSuccess,
      })
    );

    expect(result.current.showPassword).toBe(false);
    act(() => {
      result.current.toggleShowPassword();
    });
    expect(result.current.showPassword).toBe(true);

    act(() => {
      result.current.updateField('name', 'عمر');
      result.current.updateField('email', 'guest@noor-alamani.org');
      result.current.updateField('password', 'Secret123!');
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });

    expect(result.current.fieldErrors.email).toBeDefined();
    expect(result.current.fieldErrors.covenant).toBeDefined();
    expect(onAuthSuccess).not.toHaveBeenCalled();
    expect(authSpy).not.toHaveBeenCalled();

    act(() => {
      result.current.updateField('email', 'omar@noor-alamani.org');
      result.current.toggleCovenant();
    });

    // First server call: duplicate email 409
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });
    expect(result.current.fieldErrors.email).toContain('مسجل مسبقاً');
    expect(onAuthSuccess).not.toHaveBeenCalled();

    // Second server call: success
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });
    expect(onClearNavigationContext).toHaveBeenCalledTimes(1);
    expect(onAuthSuccess).toHaveBeenCalledWith('pub-003');

    // Switch to login mode and verify 401 INVALID_CREDENTIALS
    act(() => {
      result.current.setMode(true);
      result.current.updateField('password', 'wrongpass');
    });
    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });
    expect(result.current.fieldErrors.password).toBeDefined();
  });

  it('resolves updated Supporter Guest Gate FAQ in assistantKnowledge', () => {
    const answer = findMatchingFaqAnswer('لماذا تظهر شاشة تسجيل الدخول في بوابة الداعم الإنساني عند النقر على دعم القناة؟', 'ar');
    expect(answer).toContain('0 قناة');
    expect(answer).toContain('بطاقة موحدة');
  });

  it('opens verification gate on registration, completes activation via OTP, and handles forgot/reset password', async () => {
    vi.spyOn(governanceAuthService, 'authenticateContentSupporter').mockResolvedValueOnce({
      success: false,
      verificationRequired: true,
      deliveryChannel: 'PREVIEW_SANDBOX',
      devPreview: {
        code: '654321',
        actionUrl: 'https://noor-alamani.org/?authAction=verify-email&token=tok-1&role=CONTENT_SUPPORTER',
        expiresMinutes: 15,
      },
      profile: {
        id: 'cs-nadia-1',
        name: 'نادية',
        email: 'nadia@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
        emailVerified: false,
      },
    });

    const verifySpy = vi.spyOn(governanceAuthService, 'verifyEmail').mockResolvedValueOnce({
      success: true,
      token: 'SOV-HMAC-v1.verified',
      profile: {
        id: 'cs-nadia-1',
        name: 'نادية',
        email: 'nadia@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
        emailVerified: true,
      },
    });

    const forgotSpy = vi.spyOn(governanceAuthService, 'requestPasswordReset').mockResolvedValueOnce({
      success: true,
      status: 'RESET_DISPATCHED',
      deliveryChannel: 'PREVIEW_SANDBOX',
      devPreview: {
        code: '112233',
        actionUrl: 'https://noor-alamani.org/?authAction=reset-password&token=rst-1',
        expiresMinutes: 15,
      },
    });
    const resetSpy = vi.spyOn(governanceAuthService, 'resetPassword').mockResolvedValueOnce({
      success: true,
      status: 'PASSWORD_RESET_SUCCESS',
    });

    const onAuthSuccess = vi.fn();
    const { result } = renderHook(() =>
      useContentSupporterAuth({
        lang: 'ar',
        navigationContext: { pendingSupportPublisherId: 'pub-5' },
        onAuthSuccess,
      })
    );

    act(() => {
      result.current.updateField('name', 'نادية');
      result.current.updateField('email', 'nadia@noor-alamani.org');
      result.current.updateField('password', 'NadiaPass!2026');
      result.current.toggleCovenant();
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });

    expect(result.current.emailAuth.pendingVerification?.email).toBe('nadia@noor-alamani.org');
    expect(onAuthSuccess).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.emailAuth.submitVerificationCode('654321');
    });

    expect(verifySpy).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'nadia@noor-alamani.org', code: '654321' })
    );
    expect(onAuthSuccess).toHaveBeenCalledWith('pub-005');

    // Forgot & reset flow
    act(() => {
      result.current.emailAuth.openForgotPassword('nadia@noor-alamani.org');
    });
    await act(async () => {
      await result.current.emailAuth.submitForgotRequest();
    });
    expect(forgotSpy).toHaveBeenCalled();
    expect(result.current.emailAuth.forgotStep).toBe('RESET');

    act(() => {
      result.current.emailAuth.setResetCode('112233');
      result.current.emailAuth.setNewPassword('NewNadia!2027');
      result.current.emailAuth.setConfirmNewPassword('NewNadia!2027');
    });
    await act(async () => {
      await result.current.emailAuth.submitResetPassword();
    });
    expect(resetSpy).toHaveBeenCalled();
    expect(result.current.emailAuth.forgotStep).toBe('DONE');
    expect(result.current.isLoginMode).toBe(true);
  });

  it('forwards all 15 supported language codes (e.g. fr) intact to v1ApiClient.syncProfileV1 without ar/en truncation', async () => {
    vi.spyOn(governanceAuthService, 'authenticateContentSupporter').mockResolvedValueOnce({
      success: true,
      token: 'SOV-HMAC-v1.fr-signup',
      profile: {
        id: 'cs-claire-fr',
        name: 'Claire Dupont',
        email: 'claire@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
      },
    });
    const syncSpy = vi.spyOn(v1ApiClient, 'syncProfileV1').mockResolvedValueOnce({
      success: true,
      version: 1,
    });

    const onAuthSuccess = vi.fn();
    const { result } = renderHook(() =>
      useContentSupporterAuth({
        lang: 'fr',
        onAuthSuccess,
      })
    );

    act(() => {
      result.current.updateField('name', 'Claire Dupont');
      result.current.updateField('email', 'claire@noor-alamani.org');
      result.current.updateField('password', 'ClairePass!2026');
      result.current.toggleCovenant();
    });

    await act(async () => {
      await result.current.handleSubmit({ preventDefault: () => {} } as React.FormEvent);
    });

    expect(syncSpy).toHaveBeenCalledWith(
      'CONTENT_SUPPORTER',
      expect.objectContaining({ id: 'cs-claire-fr', email: 'claire@noor-alamani.org' }),
      expect.objectContaining({ subjectId: 'cs-claire-fr', mode: 'quick_edit', lang: 'fr' })
    );
    expect(onAuthSuccess).toHaveBeenCalled();
  });
});
