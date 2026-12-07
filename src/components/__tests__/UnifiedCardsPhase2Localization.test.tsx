// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { SupporterAccountChannelCard } from '../common/SupporterAccountChannelCard';
import { SupporterExploreChannelCard } from '../SupporterPortal/SupporterExploreChannelCard';
import { RaedaGraduationCard } from '../raeda/RaedaGraduationCard';
import { translations, getCategoryLabel } from '../../lib/i18n';
import * as translationService from '../../services/translationService';
import { Publisher, RaedaSuccessArchive } from '../../types';

vi.mock('../common/HelpTooltip', () => ({
  HelpTooltip: () => null,
}));

const samplePublisher: Publisher = {
  id: 'pub-wave2-01',
  name: 'صوت الأمل الميداني',
  avatar: 'https://example.com/avatar.jpg',
  location: 'غزة',
  description: 'توثيق ميداني إنساني',
  category: 'FIELD_REPORTING',
  platform: 'YouTube',
  externalUrl: 'https://youtube.com/@hopevoice',
  verificationLevel: 'PLATINUM',
  status: 'VERIFIED',
  lifecycleStage: 'ACTIVE_SUPPORT',
  totalVisitsFromPlatform: 420,
  lastImpressionTime: '2026-12-01T10:00:00Z',
  reportsCount: 0,
  joinedDate: '2026-01-01',
  contactPhone: '+970599000011',
  contactEmail: 'hope@noor-alamani.org',
  isGazaPilot: true,
  fairScore: 92,
  adoptionGoalText: 'تغطية احتياجات البث الميداني',
  monetizationNeedsNote: 'متبقي 150 ساعة مشاهدة',
};

const sampleArchiveItem: RaedaSuccessArchive = {
  id: 'rae-wave2-01',
  publisherId: 'pub-wave2-01',
  publisherName: 'مستشفى الأمل الميداني',
  avatar: 'https://example.com/raeda.jpg',
  graduationDate: '2026-05-10',
  totalOutboundVisitsAchieved: 24500,
  successStorySummary: 'وصلت القناة إلى الاستقرار المستدام.',
  sustainabilitySource: 'شراكات دولية مستقلة',
  externalUrl: 'https://youtube.com/@alamal',
  platform: 'YouTube',
};

describe('UnifiedPublisherCard Variants Wave 2 Globalization', () => {
  beforeEach(() => {
    vi.spyOn(translationService, 'translateDynamicText').mockImplementation(
      async (text, lang) => `[${lang}] ${text}`
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it('renders SupporterAccountChannelCard purely in French without English/Arabic UI leaks and auto-translates dynamic fields', async () => {
    render(
      <SupporterAccountChannelCard
        publisher={samplePublisher}
        lang="fr"
        isAr={false}
        onSendGuidance={vi.fn()}
        onCancelSponsorship={vi.fn()}
      />
    );

    const fr = translations.fr;
    expect(screen.getByText(fr.cardJasmineAdoptedBadge)).toBeInTheDocument();
    expect(screen.getByText(fr.cardSponsorshipGodfatherShort)).toBeInTheDocument();
    expect(screen.getByText(fr.cardSupportActiveBadge)).toBeInTheDocument();
    expect(screen.getByText(getCategoryLabel('FIELD_REPORTING', 'fr'))).toBeInTheDocument();
    expect(screen.getByText(fr.cardIntegrityClean)).toBeInTheDocument();
    expect(screen.getByText(fr.cardDignityProgressTitle)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: fr.cardSendGuidanceBtn })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: fr.cancel })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('[fr] صوت الأمل الميداني')).toBeInTheDocument();
      expect(screen.getByText('[fr] غزة')).toBeInTheDocument();
      expect(screen.getByText('[fr] متبقي 150 ساعة مشاهدة')).toBeInTheDocument();
      expect(screen.getByText('[fr] تغطية احتياجات البث الميداني')).toBeInTheDocument();
    });
  });

  it('renders SupporterExploreChannelCard cleanly in Turkish with translated badges, buttons, and dynamic publisher fields', async () => {
    render(
      <SupporterExploreChannelCard
        publisher={samplePublisher}
        lang="tr"
        isAr={false}
        isAdopted={false}
        onToggleSponsorship={vi.fn()}
        onSelectOutboundPublisher={vi.fn()}
        onReportPublisher={vi.fn()}
      />
    );

    const tr = translations.tr;
    expect(screen.getByText(tr.cardVerifiedChannelBadge)).toBeInTheDocument();
    expect(screen.getByText(`92 ${tr.cardFairScoreSuffix}`)).toBeInTheDocument();
    expect(screen.getByText(tr.cardSponsorshipTypeLabel)).toBeInTheDocument();
    expect(screen.getByText(tr.cardSponsorshipGodfatherFull)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: tr.cardAdoptChannelBtn })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: tr.cardReportChannelTooltip })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: tr.cardVisitLinkTooltip })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('[tr] صوت الأمل الميداني')).toBeInTheDocument();
      expect(screen.getByText('[tr] غزة')).toBeInTheDocument();
      expect(screen.getByText('[tr] توثيق ميداني إنساني')).toBeInTheDocument();
      expect(screen.getByText('[tr] تغطية احتياجات البث الميداني')).toBeInTheDocument();
    });
  });

  it('renders RaedaGraduationCard cleanly in Indonesian and translates archive summary and sustainability source', async () => {
    render(
      <RaedaGraduationCard
        publisher={samplePublisher}
        raedaArchiveItem={sampleArchiveItem}
        lang="id"
        isAr={false}
        isSupported={false}
        onOpenPublisher={vi.fn()}
        onSupportChannel={vi.fn()}
        onInspectCrossSector={vi.fn()}
      />
    );

    const id = translations.id;
    expect(screen.getByText(id.cardRaedaGraduatedBadge)).toBeInTheDocument();
    expect(screen.getByText(id.cardRaedaTotalVisitsLabel)).toBeInTheDocument();
    expect(screen.getByText(id.cardRaedaSustainabilitySourceLabel)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: id.cardRaedaVisitGraduatedBtn })).toBeInTheDocument();
    expect(screen.getByText(id.cardRaedaSupportBtn)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: id.cardRaedaInspectCoreTooltip })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('[id] مستشفى الأمل الميداني')).toBeInTheDocument();
      expect(screen.getByText('[id] وصلت القناة إلى الاستقرار المستدام.')).toBeInTheDocument();
      expect(screen.getByText('[id] شراكات دولية مستقلة')).toBeInTheDocument();
    });
  });
});
