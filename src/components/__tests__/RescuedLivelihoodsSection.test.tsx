// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { RescuedLivelihoodsSection } from '../RescuedLivelihoodsSection';
import { initialRescuedStories } from '../../data/seed/rescuedStoriesData';
import { rawTranslations } from '../../lib/i18n';
import { Language, RescuedStory } from '../../types';

afterEach(() => {
  cleanup();
});

describe('RescuedLivelihoodsSection 15-Locale & Alt Attribute Coverage', () => {
  it.each<Language>(['ar', 'en', 'fr', 'tr', 'fa'])(
    'renders native section header, story copy, and localized image alt attribute for locale "%s"',
    (lang) => {
      const dict = rawTranslations[lang];
      const onOpenStoryUrl = vi.fn();

      render(
        <RescuedLivelihoodsSection
          lang={lang}
          stories={initialRescuedStories}
          onOpenStoryUrl={onOpenStoryUrl}
        />
      );

      expect(screen.getByText(dict.rescuedSectionBadge)).toBeInTheDocument();
      expect(screen.getByText(dict.rescuedSectionTitle)).toBeInTheDocument();

      const toggleBtn = screen.getByRole('button', { name: dict.rescuedExpandBtn });
      expect(toggleBtn).toHaveAttribute('title', dict.rescuedExpandTooltip);
      fireEvent.click(toggleBtn);

      expect(screen.getByRole('button', { name: dict.rescuedCollapseBtn })).toHaveAttribute(
        'title',
        dict.rescuedCollapseTooltip
      );

      const story1Img = screen.getByAltText(dict.rescuedStory1PublisherName);
      const story2Img = screen.getByAltText(dict.rescuedStory2PublisherName);
      expect(story1Img).toBeInTheDocument();
      expect(story2Img).toBeInTheDocument();

      expect(screen.getByText(dict.rescuedStory1Title)).toBeInTheDocument();
      expect(screen.getByText(dict.rescuedStory1Location)).toBeInTheDocument();
      expect(screen.getByText(dict.rescuedStory1ImpactMetric)).toBeInTheDocument();
      expect(screen.getByText(dict.rescuedStory2Title)).toBeInTheDocument();

      const visitButtons = screen.getAllByTitle(dict.rescuedVisitChannelTooltip);
      expect(visitButtons).toHaveLength(2);
      fireEvent.click(visitButtons[0]);
      expect(onOpenStoryUrl).toHaveBeenCalledWith(initialRescuedStories[0].platformUrl);
    }
  );

  it('preserves *En fallback and localized alt attribute for dynamically appended non-seeded stories', () => {
    const customStories: RescuedStory[] = [
      {
        ...initialRescuedStories[0],
        id: 'story-dynamic-custom',
        publisherName: 'قصة ميدانية جديدة',
        publisherNameEn: 'New Dynamic Field Story',
        location: 'خان يونس',
        locationEn: 'Khan Younis',
        storyTitle: 'عنوان عربي مخصص',
        storyTitleEn: 'Custom English Story Title',
        storyContent: 'محتوى عربي مخصص',
        storyContentEn: 'Custom English story body content',
        impactMetric: '5,000+ مشاهدة',
        impactMetricEn: '5,000+ Views',
      },
    ];

    render(
      <RescuedLivelihoodsSection
        lang="fr"
        stories={customStories}
        defaultOpen
      />
    );

    expect(screen.getByAltText('New Dynamic Field Story')).toBeInTheDocument();
    expect(screen.getByText('Custom English Story Title')).toBeInTheDocument();
    expect(screen.getByText('Khan Younis')).toBeInTheDocument();
    expect(screen.getByText('5,000+ Views')).toBeInTheDocument();
  });
});
