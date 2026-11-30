// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SupporterCockpitHeader } from '../SupporterCockpitHeader';

vi.mock('../../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

describe('SupporterCockpitHeader Account Gate & Sponsorship Removal', () => {
  afterEach(() => {
    cleanup();
  });

  const baseProps = {
    isAr: true,
    totalSupportedCount: 2,
    activeCount: 2,
    frozenCount: 0,
    dalalCandidatesCount: 1,
    raedaSuccessCount: 0,
    onNavigateToDirectory: vi.fn(),
    onOpenQuickEdit: vi.fn(),
    onFilterDalal: vi.fn(),
    onFilterRaeda: vi.fn(),
  };

  it('renders null with zero guest or spoofed metadata when visitor is a guest or account is not opened', () => {
    const { container } = render(
      <SupporterCockpitHeader
        {...baseProps}
        isAccountOpened={false}
        supporterProfile={{
          id: 'sup-guest',
          name: 'داعم زائر فوري',
          titleRole: 'سفير إنساني وكفيل مؤسسي معتمد',
          mainRegion: 'الشرق الأوسط',
          email: '',
          isGuest: true,
        }}
      />
    );

    expect(container.firstChild).toBeNull();
    expect(screen.queryByText('تعديل بياناتي')).not.toBeInTheDocument();
    expect(screen.queryByText('تصفح كداعم زائر')).not.toBeInTheDocument();
    expect(screen.queryByText('تسجيل الدخول / فتح حساب')).not.toBeInTheDocument();
    expect(screen.queryByText(/سفير إنساني وكفيل مؤسسي معتمد/)).not.toBeInTheDocument();
  });

  it('shows Edit Profile and Logout buttons only when account is genuinely opened and hides zero-count tiles including Dalal', () => {
    const onLogoutAccount = vi.fn();
    const { rerender } = render(
      <SupporterCockpitHeader
        {...baseProps}
        dalalCandidatesCount={0}
        onLogoutAccount={onLogoutAccount}
        frozenCount={1}
        raedaSuccessCount={1}
        isAccountOpened={true}
        supporterProfile={{
          id: 'sup-101',
          name: 'أحمد عبد الله',
          email: 'ahmad@noor-alamani.org',
          isGuest: false,
        }}
      />
    );

    expect(screen.getByText('تعديل بياناتي')).toBeInTheDocument();
    expect(screen.getByText('حساب معتمد')).toBeInTheDocument();
    const logoutBtn = screen.getByRole('button', { name: 'تسجيل الخروج' });
    expect(logoutBtn).toBeInTheDocument();
    fireEvent.click(logoutBtn);
    expect(onLogoutAccount).toHaveBeenCalledTimes(1);
    expect(screen.getByText('مجمّد مؤقتاً')).toBeInTheDocument();
    expect(screen.getByText('نجاحات قنواتك في رائدة')).toBeInTheDocument();
    expect(screen.queryByText('مرشحة لدلال')).not.toBeInTheDocument();
    expect(screen.queryByText('قطاع الكفالة')).not.toBeInTheDocument();

    rerender(
      <SupporterCockpitHeader
        {...baseProps}
        dalalCandidatesCount={2}
        onLogoutAccount={onLogoutAccount}
        frozenCount={0}
        raedaSuccessCount={0}
        isAccountOpened={true}
        supporterProfile={{
          id: 'sup-101',
          name: 'أحمد عبد الله',
          email: 'ahmad@noor-alamani.org',
          isGuest: false,
        }}
      />
    );
    expect(screen.getByText('مرشحة لدلال')).toBeInTheDocument();
    expect(screen.queryByText('مجمّد مؤقتاً')).not.toBeInTheDocument();
  });
});
