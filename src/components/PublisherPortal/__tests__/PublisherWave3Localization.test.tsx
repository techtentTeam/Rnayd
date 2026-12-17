// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { Language, Publisher } from '../../../types';
import {
  PUBLISHER_TRANSLATIONS,
  getLocalizedContinentLabel,
  getLocalizedCountryLabel,
  getLocalizedPlatformDescription,
  getLocalizedPlatformRegionTag,
  getLocalizedRegionLabel,
  getPublisherDictionary,
} from '../../../lib/i18n/publisher';
import { PLATFORMS_REGISTRY } from '../../../lib/geoData';
import { buildDraftFromPublisher } from '../../../lib/channelUpdateGovernance';
import { INITIAL_PUBLISHER_FORM_DATA } from '../../../services/publisherValidationService';
import { PublisherLoginForm } from '../PublisherLoginForm';
import { PublisherSessionBanner } from '../PublisherSessionBanner';
import { PublisherChannelEditModal } from '../PublisherChannelEditModal';
import { PublisherEntityTypeSelector } from '../PublisherEntityTypeSelector';
import { PublisherRegisterForm } from '../PublisherRegisterForm';
import { PublisherPlatformUrlSection } from '../PublisherPlatformUrlSection';
import { DigitalHarmonyAgreement } from '../DigitalHarmonyAgreement';

vi.mock('../../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

const ALL_15_LANGS: Language[] = [
  'ar', 'en', 'fr', 'tr', 'es', 'de', 'pt', 'id', 'ru', 'ja', 'zh', 'hi', 'sw', 'fa', 'ur',
];

function makeSamplePublisher(overrides: Partial<Publisher> = {}): Publisher {
  return {
    id: 'pub-test-01',
    name: 'Noor Field Channel',
    platform: 'YouTube',
    externalUrl: 'https://www.youtube.com/@noorfield',
    avatar: '',
    category: 'FIELD_REPORTING',
    entityType: 'INDIVIDUAL_CREATOR',
    location: 'Gaza North',
    countryName: 'فلسطين',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'WAR_CONFLICT',
    description: 'Humanitarian documentation channel.',
    lifecycleStage: 'ACTIVE_SUPPORT',
    totalVisitsFromPlatform: 150,
    lastImpressionTime: '2026-08-15T10:00:00Z',
    reportsCount: 0,
    isGazaPilot: true,
    status: 'VERIFIED',
    fairScore: 84,
    trustScore: 91,
    joinedDate: '2026-08-15',
    verificationLevel: 'GOLD',
    evidenceNotes: 'Field coverage notes',
    monetizationNeedsNote: 'Needs watch hours',
    fieldProofType: 'GEO_VIDEO',
    evidenceLinks: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
    contactEmail: 'field@noor-amani.org',
    contactPhone: '+970591234567',
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
});

describe('Publisher Portal Wave 3 — 15-Language Localization & Protocol 16 Hardening', () => {
  it('1. ensures all 15 publisher locales share identical key sets with non-empty strings & geo labels', () => {
    const arKeys = Object.keys(PUBLISHER_TRANSLATIONS.ar).sort();
    expect(arKeys.length).toBeGreaterThanOrEqual(160);

    for (const lang of ALL_15_LANGS) {
      const dict = PUBLISHER_TRANSLATIONS[lang];
      expect(Object.keys(dict).sort()).toEqual(arKeys);
      for (const key of arKeys) {
        const val = dict[key as keyof typeof dict];
        expect(typeof val).toBe('string');
        expect(val.trim().length).toBeGreaterThan(0);
      }
    }

    for (const lang of ['fr', 'fa', 'ja', 'ur', 'sw'] as Language[]) {
      expect(getLocalizedContinentLabel('ASIA', lang).trim().length).toBeGreaterThan(0);
      expect(getLocalizedRegionLabel('MIDDLE_EAST_LEVANT', lang).trim().length).toBeGreaterThan(0);
      expect(getLocalizedCountryLabel('فلسطين', lang).trim().length).toBeGreaterThan(0);
    }
    expect(getLocalizedCountryLabel('فلسطين', 'fr')).toBe('Palestine');
    expect(getLocalizedCountryLabel('فلسطين', 'ja')).toBe('パレスチナ');
  });

  it('2. renders PublisherLoginForm with logical RTL/LTR classes and localized copy in fa, ur, and fr', () => {
    const { container, rerender } = render(
      <PublisherLoginForm
        isAr={false}
        lang="fa"
        loginIdentifier="test@noor.org"
        loginAccessCode="secret123"
        loginError="خطای آزمایشی"
        loginSuccessMsg={null}
        onLoginIdentifierChange={vi.fn()}
        onLoginAccessCodeChange={vi.fn()}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    expect(container.innerHTML).toContain('start-3.5');
    expect(container.innerHTML).toContain('ps-10');
    expect(container.innerHTML).not.toContain('right-3.5');
    expect(container.innerHTML).not.toContain('left-3.5');
    expect(screen.getByRole('alert')).toHaveTextContent('خطای آزمایشی');

    rerender(
      <PublisherLoginForm
        isAr={false}
        lang="fr"
        loginIdentifier="test@noor.org"
        loginAccessCode="secret123"
        loginError={null}
        loginSuccessMsg="Connexion réussie"
        onLoginIdentifierChange={vi.fn()}
        onLoginAccessCodeChange={vi.fn()}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );
    expect(screen.getByRole('status')).toHaveTextContent('Connexion réussie');
  });

  it('3. renders PublisherSessionBanner fallback badge when avatar is empty and uses -end-1 + localized copy', () => {
    const publisher = makeSamplePublisher({ avatar: '' });
    const { container } = render(
      <PublisherSessionBanner
        isAr={false}
        lang="fr"
        publisher={publisher}
        publisherChannels={[publisher]}
        onLogout={vi.fn()}
      />
    );

    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByLabelText(publisher.name)).toBeInTheDocument();
    expect(container.innerHTML).toContain('-end-1');
    expect(container.innerHTML).not.toContain('-right-1');
    expect(screen.getByText(getPublisherDictionary('fr', false).verifiedSessionBadge)).toBeInTheDocument();
  });

  it('4. disables actions while isSubmitting, handles Escape key guard, and localizes PublisherChannelEditModal', () => {
    const publisher = makeSamplePublisher();
    const draft = buildDraftFromPublisher(publisher);
    const onClose = vi.fn();

    const { rerender } = render(
      <PublisherChannelEditModal
        isOpen={true}
        isAr={false}
        lang="ja"
        isSubmitting={true}
        channel={publisher}
        draft={draft}
        fieldErrors={{}}
        formError={null}
        changedSensitiveFields={[]}
        pendingProposal={null}
        onUpdateField={vi.fn()}
        onWithdrawProposal={vi.fn()}
        onClose={onClose}
        onSubmit={vi.fn()}
      />
    );

    const jaDict = getPublisherDictionary('ja', false);
    const submitBtn = screen.getByRole('button', { name: jaDict.savingBtn });
    const cancelBtn = screen.getByRole('button', { name: jaDict.cancelBtnLabel });
    expect(submitBtn).toBeDisabled();
    expect(cancelBtn).toBeDisabled();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();

    rerender(
      <PublisherChannelEditModal
        isOpen={true}
        isAr={false}
        lang="ur"
        isSubmitting={false}
        channel={publisher}
        draft={draft}
        fieldErrors={{}}
        formError={null}
        changedSensitiveFields={[]}
        pendingProposal={null}
        onUpdateField={vi.fn()}
        onWithdrawProposal={vi.fn()}
        onClose={onClose}
        onSubmit={vi.fn()}
      />
    );

    const urDict = getPublisherDictionary('ur', false);
    expect(screen.getByText(urDict.safeSectionTitle)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('5. renders PublisherEntityTypeSelector, PublisherRegisterForm progressbar, and DigitalHarmonyAgreement in es/de/tr', () => {
    const onSelectEntityType = vi.fn();
    render(
      <PublisherEntityTypeSelector
        entityType="INDIVIDUAL_CREATOR"
        onSelectEntityType={onSelectEntityType}
        isAr={false}
        lang="es"
      />
    );
    const esDict = getPublisherDictionary('es', false);
    fireEvent.click(screen.getByText(esDict.entityInitiativeTitle));
    expect(onSelectEntityType).toHaveBeenCalledWith('COLLECTIVE_VOLUNTEER_INITIATIVE');
    cleanup();

    const { container } = render(
      <PublisherRegisterForm
        isAr={false}
        lang="de"
        formData={{
          ...INITIAL_PUBLISHER_FORM_DATA,
          name: 'Deutsches Hilfsteam',
          location: 'Berlin',
          externalUrl: 'https://t.me/hilfsteam',
          digitalHarmonyAccepted: false,
        }}
        submittedSuccess={false}
        formError={null}
        isSubmitting={false}
        registerPublisherTitle="Kanal registrieren"
        officialDataForVerification="Offizielle Daten"
        successSubmitMessage="Erfolg"
        publisherNameInput="Kanalname"
        locationInput="Standort"
        platformSelect="Plattform"
        categorySelect="Kategorie"
        externalUrlInput="Kanal-URL"
        phoneInput="Telefon"
        emailInput="E-Mail"
        descriptionInput="Beschreibung"
        submitApplication="Antrag absenden"
        onUpdateField={vi.fn()}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />
    );

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
    const fillBar = progressbar.firstElementChild as HTMLElement;
    expect(fillBar.getAttribute('style')).toBeNull();
    expect(fillBar.className).toContain('w-');
    expect(container.innerHTML).not.toContain('ltr:pl-8');
    cleanup();

    render(
      <DigitalHarmonyAgreement
        isAr={false}
        lang="tr"
        accepted={false}
        onToggleAccepted={vi.fn()}
        publisherName="Umut Kanalı"
        entityType="INDIVIDUAL_CREATOR"
      />
    );
    const trDict = getPublisherDictionary('tr', false);
    expect(screen.getByText(trDict.charterTitle)).toBeInTheDocument();
  });

  it('4. resolves PublisherPlatformUrlSection validation message from effectiveLang regardless of isAr fallback', () => {
    render(
      <PublisherPlatformUrlSection
        platform="YouTube"
        externalUrl="http://youtube.com/@noor"
        platformSelect="Platform"
        externalUrlInput="Channel URL"
        onUpdateField={vi.fn()}
        isAr={true}
        lang="fr"
      />
    );
    const frDict = getPublisherDictionary('fr');
    expect(screen.getByText(frDict.urlInvalidProtocolMsg)).toBeInTheDocument();
  });

  it('7. localizes all 31 platform descriptions and all representativeCountries tags across 15 languages with zero Arabic leakage', () => {
    const uniqueTags = Array.from(new Set(PLATFORMS_REGISTRY.flatMap((p) => p.representativeCountries)));
    expect(PLATFORMS_REGISTRY.length).toBe(31);
    expect(uniqueTags.length).toBeGreaterThanOrEqual(50);

    const nonArabicLangs = ALL_15_LANGS.filter((l) => l !== 'ar');
    for (const plt of PLATFORMS_REGISTRY) {
      expect(getLocalizedPlatformDescription(plt.type, 'ar')).toBe(plt.descriptionAr);
      expect(getLocalizedPlatformDescription(plt.type, 'en')).toBe(plt.descriptionEn);
      for (const lang of nonArabicLangs) {
        const desc = getLocalizedPlatformDescription(plt.type, lang);
        expect(desc.trim().length).toBeGreaterThan(0);
        if (lang !== 'fa' && lang !== 'ur') {
          expect(/[\u0600-\u06FF]/.test(desc)).toBe(false);
        } else {
          expect(desc).not.toBe(plt.descriptionAr);
        }
        if (lang !== 'en') {
          expect(desc).not.toBe(plt.descriptionEn);
        }
      }
    }

    for (const tag of uniqueTags) {
      expect(getLocalizedPlatformRegionTag(tag, 'ar')).toBe(tag);
      for (const lang of nonArabicLangs) {
        const localizedTag = getLocalizedPlatformRegionTag(tag, lang);
        expect(localizedTag.trim().length).toBeGreaterThan(0);
        if (lang !== 'fa' && lang !== 'ur') {
          expect(/[\u0600-\u06FF]/.test(localizedTag)).toBe(false);
        } else {
          expect(localizedTag).not.toBe('');
        }
      }
    }

    const { rerender, container } = render(
      <PublisherPlatformUrlSection
        platform="YouTube"
        externalUrl=""
        platformSelect="Plateforme"
        externalUrlInput="URL"
        onUpdateField={vi.fn()}
        isAr={false}
        lang="fr"
      />
    );
    const selectOptionsFr = Array.from(container.querySelectorAll('option')).map((o) => o.textContent || '');
    expect(selectOptionsFr.some((txt) => /[\u0600-\u06FF]/.test(txt))).toBe(false);
    expect(screen.getByText(getLocalizedPlatformDescription('YouTube', 'fr'))).toBeInTheDocument();

    rerender(
      <PublisherPlatformUrlSection
        platform="LINEVOOM"
        externalUrl=""
        platformSelect="プラットフォーム"
        externalUrlInput="URL"
        onUpdateField={vi.fn()}
        isAr={false}
        lang="ja"
      />
    );
    const selectOptionsJa = Array.from(container.querySelectorAll('option')).map((o) => o.textContent || '');
    expect(selectOptionsJa.some((txt) => /[\u0600-\u06FF]/.test(txt))).toBe(false);
    expect(screen.getByText(getLocalizedPlatformDescription('LINEVOOM', 'ja'))).toBeInTheDocument();
  });
});
