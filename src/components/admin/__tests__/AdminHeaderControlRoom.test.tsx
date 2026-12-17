// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PrimaryNavTabsBar } from '../../header/PrimaryNavTabsBar';
import { AdminHeaderControlRoom } from '../AdminHeaderControlRoom';

afterEach(() => {
  cleanup();
});

describe('Header exclusion & Admin screen Governance / Error Dictionary placement', () => {
  it('never renders Error Dictionary or Governance/Admin buttons in the Header bar even for ADMIN or AUDITOR', () => {
    const setCurrentTab = vi.fn();

    const { rerender } = render(
      <PrimaryNavTabsBar
        currentTab="admin"
        setCurrentTab={setCurrentTab}
        lang="ar"
        role="ADMIN"
      />
    );

    expect(screen.queryByText('قاموس الأخطاء السيادي')).not.toBeInTheDocument();
    expect(screen.queryByText('الحوكمة والإدارة')).not.toBeInTheDocument();
    expect(document.getElementById('header-nav-errors-sector')).toBeNull();
    expect(document.getElementById('header-nav-admin-sector')).toBeNull();

    rerender(
      <PrimaryNavTabsBar
        currentTab="home"
        setCurrentTab={setCurrentTab}
        lang="ar"
        role="AUDITOR"
      />
    );

    expect(screen.queryByText('قاموس الأخطاء السيادي')).not.toBeInTheDocument();
    expect(screen.queryByText('الحوكمة والإدارة')).not.toBeInTheDocument();
  });

  it('renders both Governance & Admin and SSOT Error Dictionary controls inside AdminHeaderControlRoom and switches sub-tabs on click', () => {
    const setActiveSubTab = vi.fn();

    render(
      <AdminHeaderControlRoom
        auditLogs={[]}
        verificationQueue={[]}
        pendingChannelProposalsCount={0}
        reports={[]}
        securityPosture={{
          httpsActive: true,
          protocol: 'HTTPS / TLS (Edge-Terminated)',
          sessionSigningConfigured: true,
          mfaRequiredForGovernance: true,
          xContentTypeOptions: 'nosniff',
          referrerPolicy: 'strict-origin-when-cross-origin',
          sweeperScheduleMode: 'in-process-interval+cloud-scheduler',
          checkedAt: '2026-12-08T00:00:00.000Z',
          authoritySource: 'SOURCE_OF_TRUTH',
          reachable: true,
        }}
        activeSubTab="WEIGHTS"
        setActiveSubTab={setActiveSubTab}
        onRefreshSecurityPosture={vi.fn()}
        onLogout={vi.fn()}
      />
    );

    const governanceBtn = document.getElementById('admin-governance-card-btn') as HTMLButtonElement;
    const errorDictBtn = document.getElementById('admin-error-dictionary-card-btn') as HTMLButtonElement;

    expect(governanceBtn).toBeInTheDocument();
    expect(errorDictBtn).toBeInTheDocument();

    fireEvent.click(governanceBtn);
    expect(setActiveSubTab).toHaveBeenCalledWith('AUDIT');

    fireEvent.click(errorDictBtn);
    expect(setActiveSubTab).toHaveBeenCalledWith('ERRORS');
  });
});
