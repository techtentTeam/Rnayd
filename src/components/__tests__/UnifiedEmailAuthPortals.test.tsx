// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SupporterRegistrationEntry } from '../SupporterPortal/SupporterRegistrationEntry';
import { PublisherLoginForm } from '../PublisherPortal/PublisherLoginForm';
import { AdminGatekeeper } from '../admin/AdminGatekeeper';
import { SettingsAuditorMfaBox } from '../header/SettingsAuditorMfaBox';
import { SupporterPortalView } from '../SupporterPortalView';
import { CovenantHeader } from '../covenant/CovenantHeader';
import { governanceAuthService } from '../../services/governanceAuthService';
import { getInitialSupporterProfile } from '../SupporterPortal/supporterMockData';
import { getAppSettingsLabels } from '../../lib/appSettingsLabels';
import { defaultFairEngineWeights } from '../../lib/fairEngine';

vi.mock('../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

describe('Unified SSOT Auth Convergence across Supporter & Publisher Portals', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('SupporterRegistrationEntry enforces password, routes register through SSOT EmailVerificationGate, and activates Sponsor cockpit', async () => {
    const regSpy = vi.spyOn(governanceAuthService, 'registerAccount').mockResolvedValueOnce({
      success: false,
      verificationRequired: true,
      deliveryChannel: 'PREVIEW_SANDBOX',
      devPreview: {
        code: '778899',
        actionUrl: 'https://noor-alamani.org/?authAction=verify-email&token=sup-tok',
        expiresMinutes: 15,
      },
      profile: {
        id: 'sup-khalid',
        name: 'د. خالد الكفيل',
        email: 'khalid@noor-alamani.org',
        role: 'SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
      },
    });
    const verifySpy = vi.spyOn(governanceAuthService, 'verifyEmail').mockResolvedValueOnce({
      success: true,
      token: 'SOV-HMAC-v1.sup-active',
      profile: {
        id: 'sup-khalid',
        name: 'د. خالد الكفيل',
        email: 'khalid@noor-alamani.org',
        role: 'SUPPORTER',
        isGuest: false,
        covenantAccepted: true,
        emailVerified: true,
      },
    });

    const onLoginSuccess = vi.fn();
    render(
      <SupporterRegistrationEntry
        isAr={true}
        isLoggedIn={false}
        supporterProfile={getInitialSupporterProfile(true)}
        onLoginSuccess={onLoginSuccess}
        onLogout={vi.fn()}
      />
    );

    fireEvent.change(screen.getByPlaceholderText(/د. سلمان الكواري/), {
      target: { value: 'د. خالد الكفيل' },
    });
    fireEvent.change(screen.getByPlaceholderText('supporter@sovereign.org'), {
      target: { value: 'khalid@noor-alamani.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('********'), {
      target: { value: 'SponsorPass!2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: /إكمال فتح الحساب وتفعيل القمرة/ }));

    await waitFor(() => {
      expect(regSpy).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'SUPPORTER', email: 'khalid@noor-alamani.org' })
      );
      expect(screen.getByText('تأكيد البريد الإلكتروني وتفعيل الحساب')).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText('••••••'), {
      target: { value: '778899' },
    });
    fireEvent.click(screen.getByRole('button', { name: /تأكيد التفعيل والدخول/ }));

    await waitFor(() => {
      expect(verifySpy).toHaveBeenCalled();
      expect(onLoginSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it('SupporterLoginForm exposes Forgot Password panel and unified Return to Home button', () => {
    const onBackToHome = vi.fn();
    render(
      <SupporterRegistrationEntry
        isAr={true}
        isLoggedIn={false}
        supporterProfile={getInitialSupporterProfile(true)}
        onLoginSuccess={vi.fn()}
        onLogout={vi.fn()}
        onBackToHome={onBackToHome}
      />
    );

    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /دخول حساب قائم/ }));
    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(2);

    fireEvent.click(screen.getByRole('button', { name: /نسيت كلمة المرور/ }));
    expect(screen.getByText('استعادة كلمة المرور')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(3);
  });

  it('PublisherLoginForm enforces password toggle, invokes onForgotPassword, and invokes onBackToHome', () => {
    const onForgotPassword = vi.fn();
    const onBackToHome = vi.fn();
    render(
      <PublisherLoginForm
        isAr={true}
        lang="ar"
        loginIdentifier="channel@noor-alamani.org"
        loginAccessCode="PubPass!2026"
        loginError={null}
        loginSuccessMsg={null}
        onLoginIdentifierChange={vi.fn()}
        onLoginAccessCodeChange={vi.fn()}
        onClose={vi.fn()}
        onOwnerQuickLogin={vi.fn()}
        onForgotPassword={onForgotPassword}
        onBackToHome={onBackToHome}
        onSubmit={vi.fn()}
      />
    );

    const pwdInput = screen.getByPlaceholderText('••••••••') as HTMLInputElement;
    expect(pwdInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /إظهار كلمة المرور/ }));
    expect(pwdInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: /نسيت كلمة المرور/ }));
    expect(onForgotPassword).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
  });

  it('AdminGatekeeper toggles PIN visibility and invokes onBackToHome', () => {
    const onBackToHome = vi.fn();
    render(
      <AdminGatekeeper
        lang="ar"
        adminEmail="admin@nooralamani.gov"
        setAdminEmail={vi.fn()}
        adminPasscode="2026"
        setAdminPasscode={vi.fn()}
        onLogin={vi.fn()}
        onBackToHome={onBackToHome}
      />
    );

    const pinInput = screen.getByPlaceholderText('أدخل رمز الحوكمة السيادي...') as HTMLInputElement;
    expect(pinInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: /إظهار كلمة المرور/ }));
    expect(pinInput.type).toBe('text');

    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
  });

  it('AdminGatekeeper renders localized English labels when lang="en"', () => {
    render(
      <AdminGatekeeper
        lang="en"
        adminEmail="admin@nooralamani.gov"
        setAdminEmail={vi.fn()}
        adminPasscode="2026"
        setAdminPasscode={vi.fn()}
        onLogin={vi.fn()}
        onBackToHome={vi.fn()}
      />
    );

    expect(screen.getByText('System Administrator Sign In')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter sovereign governance PIN...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Verify & Enter Operations Room/i })).toBeInTheDocument();
  });

  it('SettingsAuditorMfaBox toggles PIN visibility with localized aria labels', () => {
    const labels = getAppSettingsLabels('en');
    render(
      <SettingsAuditorMfaBox
        labels={labels}
        isGovernanceVerified={false}
        pin="2026"
        onPinChange={vi.fn()}
        mfaStep="PIN"
        mfaCode=""
        onMfaCodeChange={vi.fn()}
        mfaDevPreview={null}
        authError={null}
        isSubmitting={false}
        onSubmit={vi.fn()}
        onResetStep={vi.fn()}
        onLogout={vi.fn()}
      />
    );

    const pinInput = screen.getByPlaceholderText(labels.auditorPinPlaceholder) as HTMLInputElement;
    expect(pinInput.type).toBe('password');
    fireEvent.click(screen.getByRole('button', { name: labels.auditorShowPinAria }));
    expect(pinInput.type).toBe('text');
    fireEvent.click(screen.getByRole('button', { name: labels.auditorHidePinAria }));
    expect(pinInput.type).toBe('password');
  });

  it('SupporterPortalView blocks unauthenticated sponsor bypass via fromCovenant navigationContext', () => {
    render(
      <SupporterPortalView
        supporterActions={[]}
        publishers={[]}
        setPublishers={vi.fn()}
        weights={defaultFairEngineWeights}
        lang="ar"
        onRecordAction={vi.fn()}
        navigationContext={{ fromCovenant: true }}
        onBackToHome={vi.fn()}
      />
    );

    // Must remain on registration/login gate rather than bypassing into Sponsor cockpit
    expect(screen.getByTestId('auth-return-home-btn')).toBeInTheDocument();
    expect(screen.getByText('بوابة الدعم الإنساني وحساب الكفيل')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /تفعيل وضع الشبح/ })).not.toBeInTheDocument();
  });

  it('CovenantHeader renders unified AuthReturnHomeButton and invokes onBackToHome', () => {
    const onBackToHome = vi.fn();
    render(
      <CovenantHeader
        isAr={true}
        lang="ar"
        onBackToSupporterPortal={vi.fn()}
        onBackToHome={onBackToHome}
      />
    );

    fireEvent.click(screen.getByTestId('auth-return-home-btn'));
    expect(onBackToHome).toHaveBeenCalledTimes(1);
  });
});
