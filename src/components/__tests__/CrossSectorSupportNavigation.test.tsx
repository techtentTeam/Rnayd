// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { OpportunityFooterActions } from '../marketplace/opportunity/OpportunityFooterActions';
import { DalalSectorView } from '../DalalSectorView';
import { RaedaSectorView } from '../RaedaSectorView';
import { FocusedModeView } from '../FocusedModeView';
import { HybridImpactView } from '../HybridImpactView';
import { ContentSupporterRegistrationView } from '../ContentSupporterRegistrationView';
import { governanceAuthService } from '../../services/governanceAuthService';
import {
  DalalTransitionChannel,
  Publisher,
  RaedaSuccessArchive,
  SupporterAction,
} from '../../types';

const samplePublisher: Publisher = {
  id: 'pub-006',
  name: 'صوت الميدان',
  avatar: 'https://example.com/avatar.jpg',
  location: 'غزة',
  description: 'تغطية إنسانية موثقة',
  category: 'FIELD_REPORTING',
  platform: 'YouTube',
  externalUrl: 'https://youtube.com/@fieldvoice',
  verificationLevel: 'PLATINUM',
  status: 'VERIFIED',
  lifecycleStage: 'ACTIVE_SUPPORT',
  totalVisitsFromPlatform: 240,
  lastImpressionTime: '2026-11-20T10:00:00Z',
  reportsCount: 0,
  joinedDate: '2026-01-01',
  contactPhone: '+970599000006',
  contactEmail: 'field@noor-alamani.org',
  isGazaPilot: true,
  fairScore: 91,
};

const sampleDalalChannels: DalalTransitionChannel[] = [
  {
    id: 'dal-001',
    publisherId: 'pub-003',
    publisherName: 'مبادرة صمود الشباب - دير البلح',
    avatar: 'https://example.com/dalal.jpg',
    category: 'SHELTER_AND_FOOD',
    transitionDate: '2026-03-01',
    growthTargetVisits: 5000,
    currentVisitsAchieved: 3420,
    supportNeedsDescription: 'تعمل على بناء شراكات إغاثية مستدامة.',
    externalUrl: 'https://instagram.com/somood_youth_gaza',
    platform: 'Instagram',
  },
];

const sampleRaedaArchive: RaedaSuccessArchive[] = [
  {
    id: 'rae-001',
    publisherId: 'pub-099',
    publisherName: 'مستشفى الشفاء الميداني',
    avatar: 'https://example.com/raeda.jpg',
    graduationDate: '2026-02-15',
    totalOutboundVisitsAchieved: 18450,
    successStorySummary: 'حققت القناة انتشاراً واسعاً ومصدراً مستقلاً.',
    sustainabilitySource: 'شراكات دولية معتمدة',
    externalUrl: 'https://t.me/alshifa_medical_docs',
    platform: 'Telegram',
  },
];

const sampleActions: SupporterAction[] = [
  {
    id: 'act-1',
    publisherId: 'pub-006',
    publisherName: 'صوت الميدان',
    platform: 'YouTube',
    timestamp: '2026-11-20T10:00:00Z',
  },
];

describe('Cross-Sector Support Button Navigation & Register/Login Switch', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('triggers onSupport from Core OpportunityFooterActions', () => {
    const onSupport = vi.fn();
    render(
      <OpportunityFooterActions
        publisher={samplePublisher}
        lang="ar"
        isSupported={false}
        onOpen={vi.fn()}
        onSupport={onSupport}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /إضافة القناة إلى حسابك/ }));
    expect(onSupport).toHaveBeenCalledTimes(1);
  });

  it('triggers onToggleSupport with canonical publisherId in DalalSectorView and RaedaSectorView', () => {
    const onDalalSupport = vi.fn();
    render(
      <DalalSectorView
        channels={sampleDalalChannels}
        lang="ar"
        onToggleSupport={onDalalSupport}
      />
    );
    // Dalal cards remain frozen until user chooses Region or Country
    expect(document.getElementById('dalal-geo-frozen-gate')).toBeInTheDocument();
    expect(screen.queryByText('مبادرة صمود الشباب - دير البلح')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('الإقليم الجيوسياسي'), {
      target: { value: 'MIDDLE_EAST_LEVANT' },
    });
    expect(screen.getByText('مبادرة صمود الشباب - دير البلح')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /إضافة القناة إلى حسابك/ }));
    expect(onDalalSupport).toHaveBeenCalledWith('pub-003');

    fireEvent.click(document.getElementById('dalal-geo-reset-btn')!);
    expect(document.getElementById('dalal-geo-frozen-gate')).toBeInTheDocument();
    expect(screen.queryByText('مبادرة صمود الشباب - دير البلح')).not.toBeInTheDocument();

    cleanup();

    const onRaedaSupport = vi.fn();
    render(
      <RaedaSectorView
        archiveList={sampleRaedaArchive}
        lang="ar"
        onToggleSupport={onRaedaSupport}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /إضافة القناة إلى حسابك/ }));
    expect(onRaedaSupport).toHaveBeenCalledWith('pub-099');
  });

  it('sanitizes standalone fallback outbound links in DalalSectorView and RaedaSectorView and avoids synthetic 2026-01-01 / isGazaPilot: true injection', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    // 1. Unsafe link ('javascript:...') in standalone DalalSectorView must be blocked by outbound sanitizer after country unlock
    const unsafeDalal: DalalTransitionChannel[] = [
      {
        ...sampleDalalChannels[0],
        id: 'dal-unsafe',
        publisherId: 'pub-unsafe',
        externalUrl: 'javascript:alert(document.cookie)',
      },
    ];
    render(<DalalSectorView channels={unsafeDalal} lang="ar" />);
    expect(screen.queryByRole('button', { name: /ساهم باللمسة الأخيرة/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('التضييق حسب الدولة'), {
      target: { value: 'فلسطين (غزة والضفة)' },
    });
    fireEvent.click(screen.getByRole('button', { name: /ساهم باللمسة الأخيرة/ }));
    fireEvent.click(screen.getByRole('button', { name: 'متابعة إلى المنصة الأصلية' }));
    expect(openSpy).not.toHaveBeenCalled();

    cleanup();

    // 2. Valid HTTPS link in standalone RaedaSectorView is sanitized before opening, and parent callback receives deterministic metadata
    const onOpenPublisherLink = vi.fn();
    render(
      <RaedaSectorView
        archiveList={sampleRaedaArchive}
        lang="ar"
        onOpenPublisherLink={onOpenPublisherLink}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /زيارة القناة المكتفية/ }));
    fireEvent.click(screen.getByRole('button', { name: 'متابعة إلى المنصة الأصلية' }));
    expect(onOpenPublisherLink).toHaveBeenCalledTimes(1);
    const passedPub = onOpenPublisherLink.mock.calls[0][0] as Publisher;
    expect(passedPub.id).toBe('pub-099');
    expect(passedPub.joinedDate).toBe('2026-02-15');
    expect(passedPub.isGazaPilot).toBe(false);
  });

  it('triggers onToggleSupport and closes Focus overlay for guests in FocusedModeView', () => {
    const onToggleSupport = vi.fn();
    const onClose = vi.fn();

    render(
      <FocusedModeView
        publishers={[samplePublisher]}
        lang="ar"
        onRecordAction={vi.fn()}
        onClose={onClose}
        onToggleSupport={onToggleSupport}
        isContentSupporterOpened={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /إضافة القناة إلى حسابك/ }));
    expect(onToggleSupport).toHaveBeenCalledWith('pub-006');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('triggers onToggleSupport in HybridImpactView without firing outbound card click', () => {
    const onToggleSupport = vi.fn();
    const onOpenPublisherLink = vi.fn();

    render(
      <HybridImpactView
        publishers={[samplePublisher]}
        supporterActions={sampleActions}
        lang="ar"
        setCurrentTab={vi.fn()}
        onOpenPublisherLink={onOpenPublisherLink}
        onToggleSupport={onToggleSupport}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /إضافة القناة إلى حسابك/ }));
    expect(onToggleSupport).toHaveBeenCalledWith('pub-006');
    expect(onOpenPublisherLink).not.toHaveBeenCalled();
  });

  it('shows quick switch to Sign In when registering with an existing email in ContentSupporterRegistrationView', async () => {
    vi.spyOn(governanceAuthService, 'authenticateContentSupporter').mockResolvedValueOnce({
      success: false,
      errorCode: 'ACCOUNT_ALREADY_EXISTS',
    });

    render(
      <ContentSupporterRegistrationView
        lang="ar"
        publishers={[samplePublisher]}
        onRegisterSuccess={vi.fn()}
      />
    );

    expect(screen.getByText('إنشاء حساب داعم محتوى')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('مثال: أحمد عبد الله'), {
      target: { value: 'مستخدم مكرر' },
    });
    fireEvent.change(screen.getByPlaceholderText('email@example.com'), {
      target: { value: 'existing@noor-alamani.org' },
    });
    fireEvent.change(screen.getByPlaceholderText('********'), {
      target: { value: 'Secret123!' },
    });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /موافقة وإنشاء الحساب/ }));

    await waitFor(() => {
      expect(screen.getByText(/مسجل مسبقاً/)).toBeInTheDocument();
    });

    // Quick-switch button directly next to duplicate email error transitions to Sign In preserving email
    const errEl = document.getElementById('cs-auth-email-err');
    const quickSwitchBtn = errEl?.parentElement?.querySelector('button');
    expect(quickSwitchBtn).toBeTruthy();
    fireEvent.click(quickSwitchBtn!);

    expect(screen.getByText('تسجيل الدخول كداعم محتوى')).toBeInTheDocument();
    expect(
      (screen.getByPlaceholderText('email@example.com') as HTMLInputElement).value
    ).toBe('existing@noor-alamani.org');
  });
});
