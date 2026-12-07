import { useMemo } from 'react';
import { Language } from '../types';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';

export function useSupporterBadges(
  totalDonatedMinutes: number,
  completedSessions: number,
  supportedChannelsCount: number,
  langOrIsAr: Language | boolean = true
) {
  return useMemo(() => {
    const resolvedLang: Language =
      typeof langOrIsAr === 'boolean' ? (langOrIsAr ? 'ar' : 'en') : langOrIsAr;
    const c = getBundle3cCore(resolvedLang);

    const calculatedViews =
      totalDonatedMinutes * 12 + completedSessions * 30 + supportedChannelsCount * 15;

    let badgeTitle = c.swBadgeActive;
    const badgeIcon = '⏱️';

    if (calculatedViews >= 10000) {
      badgeTitle = c.swBadgePioneer;
    } else if (calculatedViews >= 1000) {
      badgeTitle = c.swBadgeSustained;
    } else if (calculatedViews >= 100) {
      badgeTitle = c.swBadgeAdvanced;
    }

    const progressToNextBadge = Math.min(
      100,
      (calculatedViews / (calculatedViews >= 1000 ? 10000 : calculatedViews >= 100 ? 1000 : 100)) *
        100
    );

    return {
      calculatedViews,
      badgeTitle,
      badgeIcon,
      progressToNextBadge,
    };
  }, [totalDonatedMinutes, completedSessions, supportedChannelsCount, langOrIsAr]);
}
