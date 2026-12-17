// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { ContentSupporterPortalView } from '../ContentSupporterPortalView';
import { governanceAuthService } from '../../services/governanceAuthService';
import { Publisher } from '../../types';
import {
  CONTENT_SUPPORTER_PROFILE_KEY,
  FROZEN_CHANNELS_KEY,
  SUPPORTED_CHANNELS_KEY,
  writeContentSupporterFrozenStorage,
} from '../../lib/supporterStorageSync';

vi.mock('../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

const samplePublishers: Publisher[] = [
  {
    id: 'pub-001',
    name: 'صوت الأمل الميداني',
    avatar: '',
    location: 'غزة',
    description: 'تغطية إنسانية موثقة',
    category: 'FIELD_REPORTING',
    platform: 'YouTube',
    externalUrl: 'https://youtube.com/@hopevoice',
    verificationLevel: 'PLATINUM',
    status: 'VERIFIED',
    lifecycleStage: 'ACTIVE_SUPPORT',
    totalVisitsFromPlatform: 120,
    lastImpressionTime: '2026-11-20T10:00:00Z',
    reportsCount: 0,
    joinedDate: '2026-01-01',
    contactPhone: '+970599000001',
    contactEmail: 'hope@noor-alamani.org',
    isGazaPilot: true,
    subscribersCount: '25K',
    trustScore: 95,
    fairScore: 88,
    adoptionGoalText: 'هدف كفالة خاص بقطاع الياسمين',
  },
  {
    id: 'pub-002',
    name: 'مبادرة نبض الإغاثة',
    avatar: '',
    location: 'خان يونس',
    description: 'مبادرة إغاثية ميدانية',
    category: 'HUMANITARIAN_AID',
    platform: 'Telegram',
    externalUrl: 'https://t.me/nabd_relief',
    verificationLevel: 'GOLD',
    status: 'VERIFIED',
    lifecycleStage: 'ACTIVE_SUPPORT',
    totalVisitsFromPlatform: 80,
    lastImpressionTime: '2026-11-20T10:00:00Z',
    reportsCount: 0,
    joinedDate: '2026-02-01',
    contactPhone: '+970599000002',
    contactEmail: 'nabd@noor-alamani.org',
    isGazaPilot: true,
    subscribersCount: '12K',
    trustScore: 90,
    fairScore: 84,
  },
];

describe('ContentSupporterPortalView Strict Guest Gate & Unified Auth Convergence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('renders ONLY unified Login/Register card for visitors with zero cockpit stats, frozen channels, or guest bypass', () => {
    window.localStorage.setItem(SUPPORTED_CHANNELS_KEY, JSON.stringify(['pub-001']));
    window.localStorage.setItem(FROZEN_CHANNELS_KEY, JSON.stringify(['pub-001']));

    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
      />
    );

    expect(screen.getByText('إنشاء حساب داعم محتوى')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'إنشاء حساب' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'تسجيل الدخول' })).toBeInTheDocument();

    expect(screen.queryByText('إجمالي قنوات حسابك')).not.toBeInTheDocument();
    expect(screen.queryByText('دعم نشط حالياً')).not.toBeInTheDocument();
    expect(screen.queryByText('مرشحة لدلال')).not.toBeInTheDocument();
    expect(screen.queryByText(/المجمّدة/)).not.toBeInTheDocument();
    expect(screen.queryByText('صوت الأمل الميداني')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('بحث في قنوات حسابك...')).not.toBeInTheDocument();
    expect(screen.queryByText(/المتابعة كداعم زائر فوري/)).not.toBeInTheDocument();
  });

  it('shows pending selected channel banner from Core Platform and delivers pendingPublisherId upon signup with covenant', async () => {
    vi.spyOn(governanceAuthService, 'authenticateContentSupporter').mockResolvedValueOnce({
      success: true,
      token: 'SOV-HMAC-v1.signup-token',
      profile: {
        id: 'cs-saeed',
        name: 'سعيد الداعم',
        email: 'saeed@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
      },
    });

    const onAuthSuccess = vi.fn();
    const onClearNavigationContext = vi.fn();

    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        navigationContext={{
          pendingSupportPublisherId: 'pub-002',
          pendingSupportPublisherName: 'مبادرة نبض الإغاثة',
          pendingSupportPlatform: 'Telegram',
          fromCoreSupport: true,
        }}
        onClearNavigationContext={onClearNavigationContext}
        onAuthSuccess={onAuthSuccess}
      />
    );

    expect(screen.getByText('القناة المختارة للدعم:')).toBeInTheDocument();
    expect(screen.getByText('مبادرة نبض الإغاثة')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('مثال: أحمد عبد الله'), {
      target: { value: 'سعيد الداعم' },
    });
    fireEvent.change(screen.getByPlaceholderText('email@example.com'), {
      target: { value: 'saeed@noor-alamani.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('********'), {
      target: { value: 'secret123' },
    });
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /موافقة وإنشاء الحساب/ }));

    await waitFor(() => {
      expect(onClearNavigationContext).toHaveBeenCalledTimes(1);
      expect(onAuthSuccess).toHaveBeenCalledWith('pub-002');
    });

    const savedProfile = JSON.parse(window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY)!);
    expect(savedProfile.email).toBe('saeed@noor-alamani.org');
    expect(savedProfile.isGuest).toBe(false);
  });

  it('starts opened supporter cockpit with 0 default channels and invokes onAfterLogout cleanly on logout', () => {
    const onAfterLogout = vi.fn();
    window.localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'cs-saeed',
        name: 'سعيد الداعم',
        email: 'saeed@noor-alamani.org',
        isGuest: false,
        role: 'CONTENT_SUPPORTER',
      })
    );

    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        onAfterLogout={onAfterLogout}
      />
    );

    expect(screen.getByText('سعيد الداعم')).toBeInTheDocument();
    expect(screen.getByText('لم تختر أي قنوات بعد من شاشة المنصة الرئيسية')).toBeInTheDocument();
    expect(screen.queryByText('صوت الأمل الميداني')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'تسجيل الخروج' }));

    expect(onAfterLogout).toHaveBeenCalledTimes(1);
    expect(screen.getByText('إنشاء حساب داعم محتوى')).toBeInTheDocument();
    expect(screen.queryByText('إجمالي قنوات حسابك')).not.toBeInTheDocument();
    expect(window.localStorage.getItem(CONTENT_SUPPORTER_PROFILE_KEY)).toBeNull();
  });

  it('hides Jasmine sponsorship badges and disables Watch button for frozen channels in Content Supporter portfolio', () => {
    window.localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'cs-frozen-test',
        name: 'نورة',
        email: 'noura@noor-alamani.org',
        isGuest: false,
        role: 'CONTENT_SUPPORTER',
      })
    );
    writeContentSupporterFrozenStorage(['pub-001'], 'cs-frozen-test');

    const onOpenPublisherLink = vi.fn();
    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        supportedChannelIds={['pub-001']}
        onOpenPublisherLink={onOpenPublisherLink}
      />
    );

    expect(screen.getByText('صوت الأمل الميداني')).toBeInTheDocument();
    expect(screen.queryByText('مكفولة بالياسمين')).not.toBeInTheDocument();
    expect(screen.queryByText('هدف كفالة خاص بقطاع الياسمين')).not.toBeInTheDocument();

    const frozenWatchBtn = screen.getByRole('button', { name: /الدعم مجمّد/ });
    expect(frozenWatchBtn).toBeDisabled();
    fireEvent.click(frozenWatchBtn);
    expect(onOpenPublisherLink).not.toHaveBeenCalled();
  });

  it('shows EmailVerificationGate when registration requires email activation and ForgotPasswordPanel from login tab', async () => {
    vi.spyOn(governanceAuthService, 'authenticateContentSupporter').mockResolvedValueOnce({
      success: false,
      verificationRequired: true,
      deliveryChannel: 'PREVIEW_SANDBOX',
      devPreview: {
        code: '246810',
        actionUrl: 'https://noor-alamani.org/?authAction=verify-email&token=t-1',
        expiresMinutes: 15,
      },
      profile: {
        id: 'cs-verify-user',
        name: 'طارق',
        email: 'tariq@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
      },
    });
    vi.spyOn(governanceAuthService, 'verifyEmail').mockResolvedValueOnce({
      success: true,
      token: 'SOV-HMAC-v1.active',
      profile: {
        id: 'cs-verify-user',
        name: 'طارق',
        email: 'tariq@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
        emailVerified: true,
      },
    });

    const onAuthSuccess = vi.fn();
    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        onAuthSuccess={onAuthSuccess}
      />
    );

    // Check forgot password link from login tab first
    fireEvent.click(screen.getByRole('tab', { name: 'تسجيل الدخول' }));
    const forgotBtn = screen.getByRole('button', { name: /نسيت كلمة المرور/ });
    fireEvent.click(forgotBtn);
    expect(screen.getByText('استعادة كلمة المرور')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /العودة إلى تسجيل الدخول/ }));
    fireEvent.click(screen.getByRole('tab', { name: 'إنشاء حساب' }));

    fireEvent.change(screen.getByPlaceholderText('مثال: أحمد عبد الله'), {
      target: { value: 'طارق الداعم' },
    });
    fireEvent.change(screen.getByPlaceholderText('email@example.com'), {
      target: { value: 'tariq@noor-alamani.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('********'), {
      target: { value: 'StrongPwd!2026' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /موافقة وإنشاء الحساب/ }));

    await waitFor(() => {
      expect(screen.getByText('تأكيد البريد الإلكتروني وتفعيل الحساب')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('••••••'), {
      target: { value: '246810' },
    });
    fireEvent.click(screen.getByRole('button', { name: /تأكيد التفعيل والدخول/ }));

    await waitFor(() => {
      expect(onAuthSuccess).toHaveBeenCalled();
    });
  });

  it('renders unified Return to Home button across login, register, forgot-password, and email-verification cards', async () => {
    vi.spyOn(governanceAuthService, 'registerAccount').mockResolvedValueOnce({
      success: false,
      verificationRequired: true,
      deliveryChannel: 'PREVIEW_SANDBOX',
      devPreview: {
        code: '112233',
        actionUrl: 'https://noor-alamani.org/?authAction=verify-email&token=tok',
        expiresMinutes: 15,
      },
      profile: {
        id: 'cs-home-test',
        name: 'سالم',
        email: 'salem@noor-alamani.org',
        role: 'CONTENT_SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
      },
    });

    const onBackToHome = vi.fn();
    render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        onBackToHome={onBackToHome}
      />
    );

    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('tab', { name: 'تسجيل الدخول' }));
    fireEvent.click(screen.getByRole('button', { name: /نسيت كلمة المرور/ }));
    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: /العودة إلى تسجيل الدخول/ }));
    fireEvent.click(screen.getByRole('tab', { name: 'إنشاء حساب' }));
    fireEvent.change(screen.getByPlaceholderText('مثال: أحمد عبد الله'), {
      target: { value: 'سالم الداعم' },
    });
    fireEvent.change(screen.getByPlaceholderText('email@example.com'), {
      target: { value: 'salem@noor-alamani.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('********'), {
      target: { value: 'StrongPwd!2026' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /موافقة وإنشاء الحساب/ }));

    await waitFor(() => {
      expect(screen.getByText('تأكيد البريد الإلكتروني وتفعيل الحساب')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(3);
  });

  it('renders accessible avatar fallback instead of empty src="" and produces zero React src warnings', () => {
    window.localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({
        id: 'cs-avatar-check',
        name: 'ليلى',
        email: 'layla@noor-alamani.org',
        isGuest: false,
        role: 'CONTENT_SUPPORTER',
      })
    );

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(
      <ContentSupporterPortalView
        lang="ar"
        publishers={samplePublishers}
        supportedChannelIds={['pub-001']}
      />
    );

    const imgs = Array.from(container.querySelectorAll('img'));
    expect(imgs.some((img) => (img.getAttribute('src') ?? '') === '')).toBe(false);
    expect(screen.getByRole('img', { name: 'صوت الأمل الميداني' })).toBeInTheDocument();

    const emptySrcWarnings = errorSpy.mock.calls.filter((args) =>
      args.some((arg) => typeof arg === 'string' && arg.includes('empty string') && arg.includes('src'))
    );
    expect(emptySrcWarnings).toEqual([]);
  });
});
