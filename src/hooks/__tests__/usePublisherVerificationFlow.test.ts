// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, render, screen, fireEvent } from '@testing-library/react';
import { createElement, useState } from 'react';
import type { Publisher, VerificationQueueItem } from '../../types';
import { initialPublishers } from '../../data/initialData';
import { usePublisherPortalLogic } from '../usePublisherPortalLogic';
import { PUB_FORM_DRAFT_KEY } from '../usePublisherSessionPortfolio';
import {
  INITIAL_PUBLISHER_FORM_DATA,
  buildRegisteredPublisher,
  isDefaultPublisherDraft,
  loadPublisherFormDraft,
  toRegisterPublisherV1Payload,
  validatePublisherForm,
} from '../../services/publisherValidationService';
import { PublisherCredentialsSection } from '../../components/PublisherPortal/PublisherCredentialsSection';
import { PublisherTaxonomySection } from '../../components/PublisherPortal/PublisherTaxonomySection';
import { SupporterExploreChannelCard } from '../../components/SupporterPortal/SupporterExploreChannelCard';
import { useGeoHierarchy } from '../useGeoHierarchy';
import { governanceAuthService } from '../../services/governanceAuthService';
import { v1ApiClient } from '../../services/v1ApiClient';
import { supervisorLinksService } from '../../services/supervisorLinksService';
import {
  buildBaselinePublisherRecord,
  createRegisteredPublisherRecord,
  registerPublisherSchema,
} from '../../../server/v1ProposalSchemas';

describe('Publisher Verified-Account State Machine (Post-OTP Retry & 0-Channel Login)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  it('keeps account authenticated after OTP verification if POST /api/v1/publishers fails, allowing retry without re-registering', async () => {
    const registerAccSpy = vi.spyOn(governanceAuthService, 'registerAccount').mockResolvedValue({
      success: true,
      verificationRequired: true,
      deliveryChannel: 'SMTP',
      profile: {
        id: 'acct-new-01',
        name: 'فريق الإغاثة',
        email: 'relief.new@example.org',
        role: 'PUBLISHER',
        covenantAccepted: true,
        emailVerified: false,
        isGuest: false,
      },
    });
    vi.spyOn(governanceAuthService, 'verifyEmail').mockResolvedValue({
      success: true,
      token: 'SOV-HMAC-v1.pub-new',
      profile: {
        id: 'acct-new-01',
        name: 'فريق الإغاثة',
        email: 'relief.new@example.org',
        role: 'PUBLISHER',
        covenantAccepted: true,
        emailVerified: true,
        isGuest: false,
      },
    });
    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub-new');
    vi.spyOn(governanceAuthService, 'verifyActiveSessionOnServer').mockResolvedValue({
      authenticated: true,
      unreachable: true,
    });
    vi.spyOn(supervisorLinksService, 'submitNomination').mockResolvedValue({
      id: 'nom-new-1',
      supporterId: 'sup-1',
      supporterName: 'Relief',
      targetUrl: 'https://youtube.com/@relief_fixed',
      createdAt: new Date().toISOString(),
      securityStatus: 'SAFE',
    });

    const regV1Spy = vi
      .spyOn(v1ApiClient, 'registerPublisherV1')
      .mockResolvedValueOnce({
        success: false,
        error: 'Duplicate channel URL',
        errorCode: 'DUPLICATE_CHANNEL_URL',
      })
      .mockResolvedValueOnce({
        success: true,
        publisher: {
          ...initialPublishers[0],
          id: 'pub-created-201',
          name: 'قناة الإغاثة الميدانية',
          externalUrl: 'https://youtube.com/@relief_fixed',
          contactEmail: 'relief.new@example.org',
          ownerIdentityId: 'acct-new-01',
          version: 1,
        },
        version: 1,
      });

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([]);
      const [queue, setQueue] = useState<VerificationQueueItem[]>([]);
      const portal = usePublisherPortalLogic({
        publishers,
        setPublishers,
        setVerificationQueue: setQueue,
        lang: 'ar',
      });
      return { portal, publishers, queue };
    });

    act(() => {
      result.current.portal.setAuthMode('REGISTER');
      result.current.portal.handleUpdateFormField('name', 'قناة الإغاثة الميدانية');
      result.current.portal.handleUpdateFormField('continent', 'AFRICA');
      result.current.portal.handleUpdateFormField('geopoliticalRegion', 'NORTH_AFRICA_NILE');
      result.current.portal.handleUpdateFormField('countryName', 'السودان');
      result.current.portal.handleUpdateFormField('crisisNature', 'FAMINE_FOOD_CRISIS');
      result.current.portal.handleUpdateFormField('category', 'HUMANITARIAN_AID');
      result.current.portal.handleUpdateFormField('location', 'الخرطوم - الميدان');
      result.current.portal.handleUpdateFormField('platform', 'YouTube');
      result.current.portal.handleUpdateFormField('externalUrl', 'https://youtube.com/@relief_dup');
      result.current.portal.handleUpdateFormField('email', 'relief.new@example.org');
      result.current.portal.handleUpdateFormField('accountPassword', 'StrongPass!2026');
      result.current.portal.handleUpdateFormField('description', 'تغطية إغاثية ميدانية موثقة لخدمة الأسر المتضررة.');
      result.current.portal.handleUpdateFormField('digitalHarmonyAccepted', true);
    });

    const ev = { preventDefault: vi.fn() } as unknown as React.FormEvent;
    await act(async () => {
      await result.current.portal.handleSubmit(ev);
    });
    expect(registerAccSpy).toHaveBeenCalledTimes(1);
    expect(result.current.portal.emailAuth.pendingVerification?.email).toBe('relief.new@example.org');

    // Verify OTP -> registerPublisherV1 fails with 409 DUPLICATE_CHANNEL_URL
    await act(async () => {
      await result.current.portal.emailAuth.submitVerificationCode('123456');
    });

    expect(regV1Spy).toHaveBeenCalledTimes(1);
    expect(result.current.portal.isPublisherLoggedIn).toBe(true);
    expect(result.current.portal.verifiedAccount?.email).toBe('relief.new@example.org');
    expect(result.current.portal.loggedInPublisher).toBeNull();
    expect(result.current.portal.authMode).toBe('REGISTER');
    expect(result.current.portal.formError).toBeTruthy();

    // Fix URL and resubmit -> skips registerAccount and creates channel directly on server
    act(() => {
      result.current.portal.handleUpdateFormField('externalUrl', 'https://youtube.com/@relief_fixed');
    });
    await act(async () => {
      await result.current.portal.handleSubmit(ev);
    });

    expect(registerAccSpy).toHaveBeenCalledTimes(1);
    expect(regV1Spy).toHaveBeenCalledTimes(2);
    expect(result.current.portal.loggedInPublisher?.id).toBe('pub-created-201');
    expect(result.current.publishers).toHaveLength(1);
  });

  it('routes verified login with 0 server channels straight to REGISTER without synthesizing a placeholder channel', async () => {
    vi.spyOn(governanceAuthService, 'loginAccount').mockResolvedValue({
      success: true,
      profile: {
        id: 'acct-empty-01',
        name: 'ناشر بلا قناة',
        email: 'no.channel@example.org',
        role: 'PUBLISHER',
        covenantAccepted: true,
        emailVerified: true,
        isGuest: false,
      },
    });
    vi.spyOn(governanceAuthService, 'getAuthToken').mockReturnValue('SOV-HMAC-v1.pub-empty');
    vi.spyOn(governanceAuthService, 'verifyActiveSessionOnServer').mockResolvedValue({
      authenticated: true,
      unreachable: true,
    });
    vi.spyOn(v1ApiClient, 'fetchMyPublishersV1').mockResolvedValue({
      success: true,
      publishers: [],
    });

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([]);
      const portal = usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
      return { portal, publishers };
    });

    act(() => {
      result.current.portal.setLoginIdentifier('no.channel@example.org');
      result.current.portal.setLoginAccessCode('StrongPass!2026');
    });

    await act(async () => {
      await result.current.portal.handleLoginSubmit({
        preventDefault: vi.fn(),
      } as unknown as React.FormEvent);
    });

    expect(result.current.portal.isPublisherLoggedIn).toBe(true);
    expect(result.current.portal.verifiedAccount?.email).toBe('no.channel@example.org');
    expect(result.current.portal.loggedInPublisher).toBeNull();
    expect(result.current.portal.authMode).toBe('REGISTER');
  });

  it('stores form draft only in sessionStorage, purges legacy localStorage drafts, and wipes formData + storage on logout', () => {
    window.localStorage.setItem(
      PUB_FORM_DRAFT_KEY,
      JSON.stringify({ phone: '+970599999999', evidenceNotes: 'Coordinator Ali 0599123456' })
    );
    const loaded = loadPublisherFormDraft(PUB_FORM_DRAFT_KEY);
    expect(loaded).toEqual(INITIAL_PUBLISHER_FORM_DATA);
    expect(window.localStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();

    const { result } = renderHook(() => {
      const [publishers, setPublishers] = useState<Publisher[]>([]);
      return usePublisherPortalLogic({ publishers, setPublishers, lang: 'ar' });
    });

    act(() => {
      result.current.handleUpdateFormField('phone', '+970599111222');
      result.current.handleUpdateFormField('email', 'field.pub@example.org');
      result.current.handleUpdateFormField('location', 'غزة - الشجاعية');
      result.current.handleUpdateFormField('evidenceLink', 'https://youtube.com/@proof_clip');
      result.current.handleUpdateFormField('evidenceNotes', 'منسق ميداني: أحمد 0599888777');
    });

    expect(window.localStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(PUB_FORM_DRAFT_KEY)).toContain('0599888777');

    act(() => {
      result.current.handleLogout();
    });

    expect(result.current.formData).toEqual(INITIAL_PUBLISHER_FORM_DATA);
    expect(window.sessionStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();
    expect(window.localStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();

    window.sessionStorage.setItem(PUB_FORM_DRAFT_KEY, '{"phone":"+970599000111"}');
    window.localStorage.setItem(PUB_FORM_DRAFT_KEY, '{"phone":"+970599000111"}');
    governanceAuthService.clearGovernanceSession('PUBLISHER');
    expect(window.sessionStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();
    expect(window.localStorage.getItem(PUB_FORM_DRAFT_KEY)).toBeNull();
  });

  it('displays locked sessionContact email and phone in PublisherCredentialsSection without mutating formData', () => {
    render(
      createElement(PublisherCredentialsSection, {
        isAr: true,
        lang: 'ar',
        isNewAccount: false,
        lockedEmail: true,
        lockedPhone: true,
        sessionContact: { email: 'locked.owner@example.org', phone: '+970599333444' },
        phoneInput: 'رقم الهاتف',
        emailInput: 'البريد الإلكتروني',
        formData: INITIAL_PUBLISHER_FORM_DATA,
        onUpdateField: vi.fn(),
      })
    );
    expect((screen.getByDisplayValue('locked.owner@example.org') as HTMLInputElement).readOnly).toBe(true);
    expect((screen.getByDisplayValue('+970599333444') as HTMLInputElement).readOnly).toBe(true);
  });

  it('CMD-244: initializes neutral empty geo/crisis/category defaults and rejects omitted explicit selections', () => {
    expect(INITIAL_PUBLISHER_FORM_DATA.continent).toBe('');
    expect(INITIAL_PUBLISHER_FORM_DATA.geopoliticalRegion).toBe('');
    expect(INITIAL_PUBLISHER_FORM_DATA.countryName).toBe('');
    expect(INITIAL_PUBLISHER_FORM_DATA.crisisNature).toBe('');
    expect(INITIAL_PUBLISHER_FORM_DATA.category).toBe('');
    expect(isDefaultPublisherDraft(INITIAL_PUBLISHER_FORM_DATA)).toBe(true);

    const { result: geo } = renderHook(() => useGeoHierarchy({ continent: '', geopoliticalRegion: '' }));
    expect(geo.current.availableRegions).toEqual([]);
    expect(geo.current.availableCountries).toEqual([]);

    const missingGeo = validatePublisherForm(
      { ...INITIAL_PUBLISHER_FORM_DATA, name: 'قناة السودان', externalUrl: 'https://t.me/sudan_aid', location: 'بورتسودان', email: 'aid@sudan.org', category: 'HUMANITARIAN_AID', digitalHarmonyAccepted: true },
      [],
      true
    );
    expect(missingGeo.isValid).toBe(false);
    expect(missingGeo.error).toContain('القارة والإقليم');

    const missingLoc = validatePublisherForm(
      { ...INITIAL_PUBLISHER_FORM_DATA, name: 'قناة السودان', continent: 'AFRICA', geopoliticalRegion: 'NORTH_AFRICA_NILE', countryName: 'السودان', crisisNature: 'FAMINE_FOOD_CRISIS', category: 'HUMANITARIAN_AID', location: '', externalUrl: 'https://t.me/sudan_aid', email: 'aid@sudan.org', digitalHarmonyAccepted: true },
      [],
      false
    );
    expect(missingLoc.isValid).toBe(false);

    const missingCat = validatePublisherForm(
      { ...INITIAL_PUBLISHER_FORM_DATA, name: 'قناة المحيط', continent: 'OCEANIA', countryName: 'فانواتو', crisisNature: 'NATURAL_DISASTER', location: 'بورت فيلا', externalUrl: 'https://t.me/vanuatu_aid', email: 'aid@vanuatu.org', digitalHarmonyAccepted: true },
      [],
      true
    );
    expect(missingCat.isValid).toBe(false);
    expect(missingCat.error).toContain('التصنيف الأساسي');

    const oceaniaOk = validatePublisherForm(
      { ...INITIAL_PUBLISHER_FORM_DATA, name: 'قناة المحيط', description: 'وصف ميداني موثق لمبادرة الإغاثة في جزر المحيط.', continent: 'OCEANIA', crisisNature: 'NATURAL_DISASTER', category: 'HUMANITARIAN_AID', location: 'بورت فيلا', externalUrl: 'https://t.me/vanuatu_aid', email: 'aid@vanuatu.org', digitalHarmonyAccepted: true },
      [],
      true
    );
    expect(oceaniaOk.isValid).toBe(true);
  });

  it('CMD-244: emits empty avatar (no Unsplash), isGazaPilot=false, neutral server schema, and renders card icon fallback cleanly', () => {
    const pub = buildRegisteredPublisher(
      { ...INITIAL_PUBLISHER_FORM_DATA, name: 'مبادرة دارفور', externalUrl: 'https://t.me/darfur_relief', location: 'الفاشر', continent: 'AFRICA', geopoliticalRegion: 'NORTH_AFRICA_NILE', countryName: 'السودان', crisisNature: 'FAMINE_FOOD_CRISIS', category: 'SHELTER_AND_FOOD', digitalHarmonyAccepted: true },
      { name: 'مبادرة دارفور', url: 'https://t.me/darfur_relief', email: 'relief@darfur.org', phone: '', location: 'الفاشر', description: 'إغاثة عاجلة' },
      true,
      'قيد المراجعة'
    );
    expect(pub.avatar).toBe('');
    expect(pub.isGazaPilot).toBe(false);
    expect(pub.continent).toBe('AFRICA');

    const parsed = registerPublisherSchema.parse({
      name: 'مبادرة دولية محايدة', platform: 'Telegram', externalUrl: 'https://t.me/neutral_init',
      description: 'وصف ميداني لإغاثة المتضررين من الكوارث الطبيعية.', location: 'أديس أبابا',
      contactEmail: 'info@neutral.org', digitalHarmonyAccepted: true,
    });
    expect(parsed.continent).toBeUndefined();
    expect(parsed.geopoliticalRegion).toBeUndefined();
    expect(parsed.crisisNature).toBeUndefined();

    const baseline = buildBaselinePublisherRecord({
      publisherId: 'pub-neutral-1', safeUrl: 'https://t.me/neutral_init', cleanEvidenceLinks: [], now: '2026-12-11T00:00:00Z',
    });
    expect(baseline.continent).toBeUndefined();
    expect(baseline.crisisNature).toBeUndefined();

    const { container } = render(
      createElement(SupporterExploreChannelCard, {
        publisher: pub, isAr: true, lang: 'ar', isAdopted: false,
        onToggleSponsorship: vi.fn(), onSelectOutboundPublisher: vi.fn(), onReportPublisher: vi.fn(),
      })
    );
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'مبادرة دارفور' })).toBeTruthy();
  });

  it('CMD-249: syncs manual multi-axis humanitarian selections to formData, strips promoted secondary, and persists via server schema', () => {
    let latestForm = { ...INITIAL_PUBLISHER_FORM_DATA, entityType: 'COLLECTIVE_VOLUNTEER_INITIATIVE' as const };
    const Wrapper = () => {
      const [form, setForm] = useState(latestForm);
      latestForm = form;
      return createElement(PublisherTaxonomySection, {
        entityType: 'COLLECTIVE_VOLUNTEER_INITIATIVE',
        formData: form,
        onUpdateField: (field, value) => setForm((prev) => ({ ...prev, [field]: value })),
      });
    };
    render(createElement(Wrapper));
    fireEvent.click(screen.getByRole('button', { name: /المصفوفة الخماسية/ }));
    const secButtons = screen.getAllByRole('button', { name: '+ إضافة كمساندة' });
    fireEvent.click(secButtons[0]);
    expect(latestForm.humanitarianSecondaryCategoryIds?.length).toBe(1);
    const promotedSecId = latestForm.humanitarianSecondaryCategoryIds?.[0];
    fireEvent.click(screen.getAllByRole('button', { name: 'تعيين كأم رئيسية' })[0]);
    expect(latestForm.humanitarianPrimaryCategoryId).toBe(promotedSecId);
    expect(latestForm.humanitarianSecondaryCategoryIds).not.toContain(promotedSecId);

    fireEvent.click(screen.getByRole('button', { name: /المحور 2: نوع التدخل/ }));
    fireEvent.click(screen.getByRole('button', { name: /علاج ورعاية طبية وإسعاف/ }));
    expect(latestForm.humanitarianInterventionIds).toContain('int-medical-treatment');

    fireEvent.click(screen.getByRole('button', { name: /المحور 3: الفئات المستفيدة/ }));
    fireEvent.click(screen.getByRole('button', { name: /كبار السن والمسنون طريحو الفراش/ }));
    expect(latestForm.humanitarianBeneficiaryIds).toContain('ben-elderly');

    fireEvent.click(screen.getByRole('button', { name: /المحور 4: سياق الأزمة/ }));
    fireEvent.click(screen.getByRole('button', { name: /زلزال وكوارث جيولوجية مفاجئة/ }));
    expect(latestForm.humanitarianContextIds).toContain('ctx-earthquake-destruction');

    fireEvent.click(screen.getByRole('button', { name: /المحور 5: مرحلة التدخل/ }));
    fireEvent.click(screen.getByRole('button', { name: /التعافي المبكر واستعادة سبل العيش/ }));
    expect(latestForm.humanitarianPhaseId).toBe('phase-recovery');

    const payload = toRegisterPublisherV1Payload(
      { ...latestForm, name: 'مبادرة إغاثية', externalUrl: 'https://t.me/hum_249', location: 'حلب', continent: 'ASIA', geopoliticalRegion: 'MIDDLE_EAST_LEVANT', countryName: 'سوريا', crisisNature: 'NATURAL_DISASTER', digitalHarmonyAccepted: true },
      { name: 'مبادرة إغاثية', url: 'https://t.me/hum_249', email: 'hum249@example.org', phone: '', location: 'حلب', description: 'توثيق ميداني لإغاثة المتضررين من الكوارث.' },
      'ar'
    );
    const parsed = registerPublisherSchema.parse(payload);
    const rec = createRegisteredPublisherRecord({
      id: 'pub-249-1', ownerId: 'acct-249', safeUrl: 'https://t.me/hum_249', cleanEvidenceLinks: [], payload: parsed, now: '2026-12-13T00:00:00Z',
    });
    expect(rec.humanitarianPrimaryCategoryId).toBe(latestForm.humanitarianPrimaryCategoryId);
    expect(rec.humanitarianInterventionIds).toEqual(latestForm.humanitarianInterventionIds);
    expect(rec.humanitarianBeneficiaryIds).toEqual(latestForm.humanitarianBeneficiaryIds);
    expect(rec.humanitarianContextIds).toEqual(latestForm.humanitarianContextIds);
    expect(rec.humanitarianPhaseId).toBe(latestForm.humanitarianPhaseId);
  });
});
