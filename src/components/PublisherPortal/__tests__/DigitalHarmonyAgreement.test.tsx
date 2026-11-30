// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { DigitalHarmonyAgreement } from '../DigitalHarmonyAgreement';

afterEach(() => {
  cleanup();
});

describe('DigitalHarmonyAgreement (Publisher Governance Charter UI)', () => {
  it('renders charter clauses and unsigned status in Arabic', () => {
    const onToggleAccepted = vi.fn();
    render(
      <DigitalHarmonyAgreement
        isAr={true}
        accepted={false}
        onToggleAccepted={onToggleAccepted}
        publisherName="قناة الأمل الميدانية"
        entityType="INDIVIDUAL_CREATOR"
      />
    );

    expect(
      screen.getByText('ميثاق التناغم الرقمي والحوكمة والشفافية للناشرين')
    ).toBeTruthy();
    expect(screen.getByText('مطلوب التوقيع قبل التفعيل')).toBeTruthy();
    expect(screen.getByText('1. الشفافية ودقة الأدلة الميدانية')).toBeTruthy();
    expect(screen.getByText('4. الحوكمة وقابلية التدقيق الميداني')).toBeTruthy();

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    expect(checkbox.getAttribute('aria-required')).toBe('true');

    fireEvent.click(checkbox);
    expect(onToggleAccepted).toHaveBeenCalledWith(true);
  });

  it('renders signed status and English charter copy when accepted', () => {
    const onToggleAccepted = vi.fn();
    render(
      <DigitalHarmonyAgreement
        isAr={false}
        accepted={true}
        onToggleAccepted={onToggleAccepted}
        publisherName="Field Relief Collective"
        entityType="COLLECTIVE_VOLUNTEER_INITIATIVE"
      />
    );

    expect(
      screen.getByText('Publisher Digital Harmony, Governance & Transparency Charter')
    ).toBeTruthy();
    expect(screen.getByText('Digitally Signed')).toBeTruthy();
    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(onToggleAccepted).toHaveBeenCalledWith(false);
  });

  it('respects disabled state and shows error highlight styling when hasError is true', () => {
    const onToggleAccepted = vi.fn();
    const { container } = render(
      <DigitalHarmonyAgreement
        isAr={true}
        accepted={false}
        onToggleAccepted={onToggleAccepted}
        disabled={true}
        hasError={true}
      />
    );

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.disabled).toBe(true);
    const section = container.querySelector('#digital-harmony-agreement');
    expect(section?.className).toContain('border-rose-500/60');
  });
});
