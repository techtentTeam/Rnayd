// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { PublisherHeaderEntryCard } from '../PublisherHeaderEntryCard';

vi.mock('../../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

describe('PublisherHeaderEntryCard — Publisher Logout Button Gate', () => {
  afterEach(() => {
    cleanup();
  });

  it('shows Login button when not logged in and shows Logout button when logged in', () => {
    const onLogout = vi.fn();
    const onToggleLogin = vi.fn();

    const { rerender } = render(
      <PublisherHeaderEntryCard
        isAr={true}
        authMode="OVERVIEW"
        isLoggedIn={false}
        onOpenOwnerDevModal={vi.fn()}
        onToggleLogin={onToggleLogin}
        onOpenRegister={vi.fn()}
        onLogout={onLogout}
      />
    );

    expect(screen.getByRole('button', { name: /تسجيل الدخول/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /تسجيل الخروج/ })).not.toBeInTheDocument();

    rerender(
      <PublisherHeaderEntryCard
        isAr={true}
        authMode="OVERVIEW"
        isLoggedIn={true}
        onOpenOwnerDevModal={vi.fn()}
        onToggleLogin={onToggleLogin}
        onOpenRegister={vi.fn()}
        onLogout={onLogout}
      />
    );

    expect(screen.queryByRole('button', { name: /تسجيل الدخول/ })).not.toBeInTheDocument();
    const logoutBtn = screen.getByRole('button', { name: /تسجيل الخروج/ });
    expect(logoutBtn).toBeInTheDocument();
    fireEvent.click(logoutBtn);
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
