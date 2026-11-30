// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { PublisherOwnerDevModal } from '../PublisherOwnerDevModal';

describe('PublisherOwnerDevModal — Owner 4-Sector Temp Dev Bypass UI', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the 4 numbered sector buttons in Arabic and delegates selection via callbacks', () => {
    const onSelectSector = vi.fn();
    const onClose = vi.fn();

    render(
      <PublisherOwnerDevModal
        isAr={true}
        onClose={onClose}
        onSelectSector={onSelectSector}
      />
    );

    const adopterBtn = screen.getByRole('button', { name: /الدخول إلى قطاع المتبني/i });
    const supporterBtn = screen.getByRole('button', { name: /الدخول إلى قطاع الداعم/i });
    const publisherBtn = screen.getByRole('button', { name: /الدخول إلى قطاع الناشر/i });
    const adminBtn = screen.getByRole('button', { name: /الدخول إلى شاشة المشرف/i });

    fireEvent.click(adopterBtn);
    fireEvent.click(supporterBtn);
    fireEvent.click(publisherBtn);
    fireEvent.click(adminBtn);

    expect(onSelectSector).toHaveBeenNthCalledWith(1, 'ADOPTER');
    expect(onSelectSector).toHaveBeenNthCalledWith(2, 'CONTENT_SUPPORTER');
    expect(onSelectSector).toHaveBeenNthCalledWith(3, 'PUBLISHER');
    expect(onSelectSector).toHaveBeenNthCalledWith(4, 'ADMIN');
  });

  it('disables sector buttons while loadingSector is active', () => {
    render(
      <PublisherOwnerDevModal
        isAr={true}
        loadingSector="ADMIN"
        onClose={vi.fn()}
        onSelectSector={vi.fn()}
      />
    );

    const adopterBtn = screen.getByRole('button', { name: /الدخول إلى قطاع المتبني/i });
    const adminBtn = screen.getByRole('button', { name: /الدخول إلى شاشة المشرف/i });

    expect(adopterBtn).toBeDisabled();
    expect(adminBtn).toBeDisabled();
  });
});
