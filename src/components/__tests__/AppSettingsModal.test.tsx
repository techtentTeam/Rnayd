// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { AppSettingsModal } from '../AppSettingsModal';
import { getAppSettingsLabels } from '../../lib/appSettingsLabels';
import {
  PUB_ACTIVE_CHANNEL_KEY,
  PUB_LOGGED_IN_KEY,
  SETTINGS_SCOPED_PREFIX,
} from '../../lib/appSettingsConfig';
import { CONTENT_SUPPORTER_PROFILE_KEY, SUPPORTER_PROFILE_KEY } from '../../lib/supporterStorageSync';
import { governanceAuthService } from '../../services/governanceAuthService';
import { initialPublishers } from '../../data/initialData';

describe('AppSettingsModal Isolated Persona Views & Forensic Hardening', () => {
  const ar = getAppSettingsLabels('ar');

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('Visitor sees ONLY universal settings, account-gated PWA notice, no 0KB badge, and zero role leaks', () => {
    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="SUPPORTER"
        setRole={vi.fn()}
        onOpenPwaModal={vi.fn()}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.VISITOR);
    expect(document.getElementById('settings-language-select')).toBeInTheDocument();
    expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    expect(document.getElementById('settings-edit-profile-btn')).not.toBeInTheDocument();
    expect(screen.getByText(ar.pwaAccountRequiredNotice)).toBeInTheDocument();
    expect(screen.queryByText(ar.pwaOpenBtn)).not.toBeInTheDocument();
    expect(screen.queryByText('0KB')).not.toBeInTheDocument();
    expect(screen.queryByText(ar.supporterCacheTitle)).not.toBeInTheDocument();
    expect(screen.queryByText(ar.tempCacheTitle)).not.toBeInTheDocument();
    expect(screen.queryByText(/NA-SETTINGS-SOV/)).not.toBeInTheDocument();

    // Toggling Data Saver renders honest Battery Saver badge, never 0KB
    fireEvent.click(screen.getByRole('switch', { name: ar.dataSaverTitle }));
    expect(screen.getByText(ar.dataSaverBatteryBadge)).toBeInTheDocument();
    expect(screen.queryByText('0KB')).not.toBeInTheDocument();
  });

  it('Unauthenticated CONTENT_SUPPORTER, PUBLISHER, AUDITOR, and ADMIN all fail-closed to VISITOR', () => {
    for (const unauthRole of ['CONTENT_SUPPORTER', 'PUBLISHER', 'AUDITOR', 'ADMIN'] as const) {
      const { unmount } = render(
        <AppSettingsModal
          isOpen={true}
          onClose={vi.fn()}
          isReadingMode={false}
          onToggleReadingMode={vi.fn()}
          lang="ar"
          setLang={vi.fn()}
          role={unauthRole}
          setRole={vi.fn()}
          onOpenPwaModal={vi.fn()}
          onNavigateTab={vi.fn()}
        />
      );

      expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.VISITOR);
      expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
      expect(document.getElementById('settings-edit-profile-btn')).not.toBeInTheDocument();
      expect(screen.queryByText(ar.tempCacheTitle)).not.toBeInTheDocument();
      expect(screen.queryByText(ar.openAdminPortalBtn)).not.toBeInTheDocument();
      expect(screen.getByText(ar.pwaAccountRequiredNotice)).toBeInTheDocument();
      expect(screen.queryByText(ar.pwaOpenBtn)).not.toBeInTheDocument();
      unmount();
    }
  });

  it('Content Supporter with opened account sees Edit Profile, scoped channel reset, no static link card, and unlocked PWA', () => {
    window.localStorage.setItem(
      CONTENT_SUPPORTER_PROFILE_KEY,
      JSON.stringify({ id: 'cs-1', email: 'sup@noor.org', isGuest: false, role: 'CONTENT_SUPPORTER' })
    );

    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="CONTENT_SUPPORTER"
        setRole={vi.fn()}
        onOpenPwaModal={vi.fn()}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.CONTENT_SUPPORTER);
    const tabs = screen.getAllByRole('tab').map((t) => t.textContent);
    expect(tabs).toEqual([ar.tabGeneral, ar.tabContentSupporter]);
    expect(document.getElementById('settings-edit-profile-btn')).toBeInTheDocument();
    expect(screen.getByText(ar.contentSupporterCacheBtn)).toBeInTheDocument();
    expect(screen.queryByText(ar.ghostModeTitle)).not.toBeInTheDocument();
    expect(screen.queryByText(ar.outboundSecurityTitle)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: ar.tabGeneral }));
    expect(screen.getByText(ar.pwaOpenBtn)).toBeInTheDocument();
  });

  it('Verified Publisher sees isolated PUBLISHER wing and Edit Profile when Publisher session & channel are active', () => {
    window.sessionStorage.setItem(PUB_LOGGED_IN_KEY, 'true');
    window.sessionStorage.setItem(PUB_ACTIVE_CHANNEL_KEY, JSON.stringify(initialPublishers[0].id));
    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub');

    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="PUBLISHER"
        setRole={vi.fn()}
        publishers={initialPublishers}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.PUBLISHER);
    expect(document.getElementById('settings-edit-profile-btn')).toBeInTheDocument();
    expect(screen.getByText(ar.openPublisherPortalBtn)).toBeInTheDocument();
    expect(screen.queryByText(ar.ghostModeTitle)).not.toBeInTheDocument();
  });

  it('Active Sponsor sees SPONSOR wing with Ghost Mode and Sponsor Portal CTA', () => {
    window.sessionStorage.setItem('noor_supporter_logged_in', 'true');
    window.localStorage.setItem(
      SUPPORTER_PROFILE_KEY,
      JSON.stringify({ id: 'sp-77', email: 'patron@noor.org', isGuest: false, role: 'SUPPORTER' })
    );
    const onNavigate = vi.fn();

    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="SUPPORTER"
        setRole={vi.fn()}
        onNavigateTab={onNavigate}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.SPONSOR);
    const tabs = screen.getAllByRole('tab').map((t) => t.textContent);
    expect(tabs).toEqual([ar.tabGeneral, ar.tabSponsor]);
    expect(document.getElementById('settings-edit-profile-btn')).toBeInTheDocument();
    expect(screen.getByText(ar.ghostModeTitle)).toBeInTheDocument();
    expect(screen.getByText(ar.sponsorCacheBtn)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: ar.openSponsorPortalBtn }));
    expect(onNavigate).toHaveBeenCalledWith('supporter', undefined);
  });

  it('Verified Auditor sees AUDITOR wing with tempCache sweeper while verified ADMIN sees dedicated ADMIN wing', () => {
    governanceAuthService.recordGovernanceSession('AUDITOR');

    const { unmount } = render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="AUDITOR"
        setRole={vi.fn()}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.AUDITOR);
    expect(screen.getByText(ar.tempCacheTitle)).toBeInTheDocument();
    expect(screen.queryByText(ar.openAdminPortalBtn)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: ar.tabGeneral }));
    expect(screen.queryByText(ar.tempCacheTitle)).not.toBeInTheDocument();
    unmount();

    governanceAuthService.recordGovernanceSession('ADMIN');
    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="ADMIN"
        setRole={vi.fn()}
        onNavigateTab={vi.fn()}
      />
    );

    expect(screen.getByTestId('settings-persona-badge').textContent).toBe(ar.personaLabels.ADMIN);
    expect(screen.getByText(ar.openAdminPortalBtn)).toBeInTheDocument();
    expect(screen.getByText(ar.tempCacheTitle)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: ar.tabGeneral }));
    expect(screen.queryByText(ar.openAdminPortalBtn)).not.toBeInTheDocument();
  });

  it('writes preferences strictly into the active persona scope without contaminating visitor scope', () => {
    window.sessionStorage.setItem('noor_supporter_logged_in', 'true');
    window.localStorage.setItem(
      SUPPORTER_PROFILE_KEY,
      JSON.stringify({ id: 'sp-88', email: 's88@noor.org', isGuest: false, role: 'SUPPORTER' })
    );

    render(
      <AppSettingsModal
        isOpen={true}
        onClose={vi.fn()}
        isReadingMode={false}
        onToggleReadingMode={vi.fn()}
        lang="ar"
        setLang={vi.fn()}
        role="SUPPORTER"
        setRole={vi.fn()}
        onNavigateTab={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: ar.tabGeneral }));
    fireEvent.click(screen.getByRole('switch', { name: ar.dataSaverTitle }));

    expect(window.localStorage.getItem(`${SETTINGS_SCOPED_PREFIX}sponsor:sp-88`)).toContain('"dataSaver":true');
    expect(window.localStorage.getItem(`${SETTINGS_SCOPED_PREFIX}visitor`)).toBeNull();
  });
});
