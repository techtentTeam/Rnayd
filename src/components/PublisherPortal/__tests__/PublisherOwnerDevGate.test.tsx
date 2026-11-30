// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { isOwnerDevPortalEnabled } from '../../../lib/devSandboxGate';
import { PublisherHeaderEntryCard } from '../PublisherHeaderEntryCard';
import { PublisherLoginForm } from '../PublisherLoginForm';
import { PublisherOwnerDevModal } from '../PublisherOwnerDevModal';

describe('PublisherOwnerDevGate — Fail-Closed Visibility & Consolidated Modal', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    cleanup();
  });

  it('hides the temporary owner dev portal button by default when VITE_ENABLE_OWNER_DEV_MODAL is not true', () => {
    vi.stubEnv('VITE_ENABLE_OWNER_DEV_MODAL', 'false');
    expect(isOwnerDevPortalEnabled()).toBe(false);

    render(
      <PublisherHeaderEntryCard
        isAr={true}
        lang="ar"
        authMode="OVERVIEW"
        onOpenOwnerDevModal={vi.fn()}
        onToggleLogin={vi.fn()}
        onOpenRegister={vi.fn()}
      />
    );

    expect(screen.queryByText('DEV')).not.toBeInTheDocument();
  });

  it('shows the temporary owner dev portal button only when both DEV and VITE_ENABLE_OWNER_DEV_MODAL=true are active', () => {
    vi.stubEnv('VITE_ENABLE_OWNER_DEV_MODAL', 'true');
    expect(isOwnerDevPortalEnabled()).toBe(true);

    const onOpenOwnerDevModal = vi.fn();
    render(
      <PublisherHeaderEntryCard
        isAr={true}
        lang="ar"
        authMode="OVERVIEW"
        onOpenOwnerDevModal={onOpenOwnerDevModal}
        onToggleLogin={vi.fn()}
        onOpenRegister={vi.fn()}
      />
    );

    const devBadge = screen.getByText('DEV');
    expect(devBadge).toBeInTheDocument();
    fireEvent.click(devBadge.closest('button')!);
    expect(onOpenOwnerDevModal).toHaveBeenCalledTimes(1);
  });

  it('never renders a duplicate dev bypass box inside PublisherLoginForm', () => {
    vi.stubEnv('VITE_ENABLE_OWNER_DEV_MODAL', 'true');

    render(
      <PublisherLoginForm
        isAr={true}
        lang="ar"
        loginIdentifier=""
        loginAccessCode=""
        loginError={null}
        loginSuccessMsg={null}
        onLoginIdentifierChange={vi.fn()}
        onLoginAccessCodeChange={vi.fn()}
        onClose={vi.fn()}
        onOwnerQuickLogin={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    expect(screen.queryByText('DEV MODE')).not.toBeInTheDocument();
  });

  it('closes PublisherOwnerDevModal on Escape when idle and blocks Escape while busy', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <PublisherOwnerDevModal
        isAr={true}
        loadingSector={null}
        onClose={onClose}
        onSelectSector={vi.fn()}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <PublisherOwnerDevModal
        isAr={true}
        loadingSector="ADMIN"
        onClose={onClose}
        onSelectSector={vi.fn()}
      />
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
