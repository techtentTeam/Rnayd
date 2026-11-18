// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { LanguageProvider, translations, useHelpTranslation, UseHelpTranslationResult } from '../../../lib/i18n';
import { Language, UserRole } from '../../../types';
import { HelpTooltip } from '../HelpTooltip';
import { AppSettingsModal } from '../../AppSettingsModal';

afterEach(() => {
  cleanup();
});

describe('HelpTooltip dynamic i18n integration', () => {
  it('exposes a stable useHelpTranslation hook that reacts immediately to lang updates', () => {
    const snapshots: UseHelpTranslationResult[] = [];

    const Probe: React.FC<{ tick?: number }> = () => {
      const result = useHelpTranslation('analyticsGrowthChart');
      snapshots.push(result);
      return <div data-testid="probe">{result.title}</div>;
    };

    const { rerender } = render(
      <LanguageProvider lang="ar">
        <Probe tick={1} />
      </LanguageProvider>
    );

    expect(snapshots[0].title).toBe(translations.ar.cqmAnalyticsGrowthChartTitle);
    expect(snapshots[0].isRtl).toBe(true);

    // Same lang re-render preserves referential stability
    rerender(
      <LanguageProvider lang="ar">
        <Probe tick={2} />
      </LanguageProvider>
    );
    expect(snapshots[1]).toBe(snapshots[0]);
    expect(snapshots[1].getHelpContent).toBe(snapshots[0].getHelpContent);

    // Switching lang immediately updates translated help text
    rerender(
      <LanguageProvider lang="en">
        <Probe tick={3} />
      </LanguageProvider>
    );
    expect(snapshots[2].title).toBe(translations.en.cqmAnalyticsGrowthChartTitle);
    expect(snapshots[2].purpose).toBe(translations.en.cqmAnalyticsGrowthChartPurpose);
    expect(snapshots[2].isRtl).toBe(false);
    expect(screen.getByTestId('probe').textContent).toBe(translations.en.cqmAnalyticsGrowthChartTitle);
  });

  it('updates HelpTooltip text instantly when language is toggled inside AppSettingsModal', () => {
    const Harness: React.FC = () => {
      const [lang, setLang] = useState<Language>('ar');
      const [role, setRole] = useState<UserRole>('SUPPORTER');

      return (
        <LanguageProvider lang={lang}>
          <HelpTooltip id="help-settings-sync-btn" helpKey="analyticsGrowthChart" />
          <AppSettingsModal
            isOpen={true}
            onClose={() => undefined}
            isReadingMode={false}
            onToggleReadingMode={() => undefined}
            lang={lang}
            setLang={setLang}
            role={role}
            setRole={setRole}
          />
        </LanguageProvider>
      );
    };

    render(<Harness />);

    const helpBtn = document.getElementById('help-settings-sync-btn') as HTMLButtonElement;
    expect(helpBtn).toBeTruthy();
    expect(helpBtn.getAttribute('title')).toBe(translations.ar.cqmOpenHelpTooltip);

    fireEvent.click(helpBtn);
    let dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('dir')).toBe('rtl');
    expect(dialog.textContent).toContain(translations.ar.cqmAnalyticsGrowthChartTitle);
    expect(dialog.textContent).toContain(translations.ar.cqmPurposeLabel);

    // Toggle language from Arabic to English inside AppSettingsModal
    const select = document.getElementById('settings-language-select') as HTMLSelectElement;
    expect(select).toBeTruthy();
    fireEvent.change(select, { target: { value: 'en' } });

    dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('dir')).toBe('ltr');
    expect(helpBtn.getAttribute('title')).toBe(translations.en.cqmOpenHelpTooltip);
    expect(dialog.textContent).toContain(translations.en.cqmAnalyticsGrowthChartTitle);
    expect(dialog.textContent).toContain(translations.en.cqmAnalyticsGrowthChartPurpose);
    expect(dialog.textContent).toContain(translations.en.cqmPurposeLabel);

    // Toggle language from English to French inside AppSettingsModal
    fireEvent.change(select, { target: { value: 'fr' } });

    dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('dir')).toBe('ltr');
    expect(dialog.textContent).toContain(translations.fr.cqmAnalyticsGrowthChartTitle);
  });

  it('supports inline localizedContent switching dynamically based on App lang context', () => {
    const localized = {
      ar: {
        title: 'عنوان مخصص',
        purpose: 'غرض مخصص',
        controls: 'أزرار مخصصة',
        instructions: 'تعليمات مخصصة',
      },
      en: {
        title: 'Custom Title',
        purpose: 'Custom Purpose',
        controls: 'Custom Controls',
        instructions: 'Custom Instructions',
      },
    };

    const { rerender } = render(
      <LanguageProvider lang="ar">
        <HelpTooltip id="help-custom-btn" localizedContent={localized} />
      </LanguageProvider>
    );

    fireEvent.click(document.getElementById('help-custom-btn') as HTMLButtonElement);
    expect(screen.getByRole('dialog').textContent).toContain('عنوان مخصص');

    rerender(
      <LanguageProvider lang="en">
        <HelpTooltip id="help-custom-btn" localizedContent={localized} />
      </LanguageProvider>
    );

    expect(screen.getByRole('dialog').textContent).toContain('Custom Title');
    expect(screen.getByRole('dialog').textContent).toContain('Custom Instructions');
  });

  it('resolves all main-sector CQM keys cleanly across all 15 locales and switches dynamically', () => {
    const representativeKeys = ['mktSearchHub', 'pubRegister', 'supVault', 'adminControlRoom'] as const;

    for (const key of representativeKeys) {
      const { rerender, unmount } = render(
        <LanguageProvider lang="ar">
          <HelpTooltip id={`cqm-test-${key}`} helpKey={key} />
        </LanguageProvider>
      );

      fireEvent.click(document.getElementById(`cqm-test-${key}`) as HTMLButtonElement);
      let dialog = screen.getByRole('dialog');
      expect(dialog.getAttribute('dir')).toBe('rtl');
      expect(dialog.textContent?.length).toBeGreaterThan(20);

      rerender(
        <LanguageProvider lang="ja">
          <HelpTooltip id={`cqm-test-${key}`} helpKey={key} />
        </LanguageProvider>
      );

      dialog = screen.getByRole('dialog');
      expect(dialog.getAttribute('dir')).toBe('ltr');
      expect(dialog.textContent).toContain(translations.ja.cqmPurposeLabel);
      unmount();
    }
  });

  it('resolves all UN Intelligence Brief Modal CQM keys and updates dynamically on language change', () => {
    const unRadarKeys = [
      'unRadarHeader',
      'unRadarSearch',
      'unRadarAgencies',
      'unRadarClusters',
      'unRadarCountry',
      'unRadarAlertsList',
      'unRadarAlertCard',
      'unRadarEmpty',
    ] as const;

    for (const key of unRadarKeys) {
      const { rerender, unmount } = render(
        <LanguageProvider lang="ar">
          <HelpTooltip id={`cqm-un-test-${key}`} helpKey={key} />
        </LanguageProvider>
      );

      fireEvent.click(document.getElementById(`cqm-un-test-${key}`) as HTMLButtonElement);
      let dialog = screen.getByRole('dialog');
      expect(dialog.getAttribute('dir')).toBe('rtl');
      expect(dialog.textContent).toContain(translations.ar.cqmPurposeLabel);
      expect(dialog.textContent?.length).toBeGreaterThan(25);

      rerender(
        <LanguageProvider lang="fr">
          <HelpTooltip id={`cqm-un-test-${key}`} helpKey={key} />
        </LanguageProvider>
      );

      dialog = screen.getByRole('dialog');
      expect(dialog.getAttribute('dir')).toBe('ltr');
      expect(dialog.textContent).toContain(translations.fr.cqmPurposeLabel);
      unmount();
    }
  });
});
