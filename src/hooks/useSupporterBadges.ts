import { useMemo } from 'react';

export function useSupporterBadges(totalDonatedMinutes: number, completedSessions: number, supportedChannelsCount: number, isAr: boolean) {
  return useMemo(() => {
    const calculatedViews = totalDonatedMinutes * 12 + completedSessions * 30 + supportedChannelsCount * 15;
    
    let badgeTitle = isAr ? 'مستوى الإسهام: مستمر' : 'Time Impact: Active';
    let badgeIcon = '⏱️';
    
    if (calculatedViews >= 10000) {
      badgeTitle = isAr ? 'مستوى الإسهام: رائد تكافلي' : 'Time Impact: Pioneer';
      badgeIcon = '⏱️';
    } else if (calculatedViews >= 1000) {
      badgeTitle = isAr ? 'مستوى الإسهام: قيادي' : 'Time Impact: Sustained';
      badgeIcon = '⏱️';
    } else if (calculatedViews >= 100) {
      badgeTitle = isAr ? 'مستوى الإسهام: متقدم' : 'Time Impact: Advanced';
      badgeIcon = '⏱️';
    }
    
    const progressToNextBadge = Math.min(100, (calculatedViews / (calculatedViews >= 1000 ? 10000 : calculatedViews >= 100 ? 1000 : 100)) * 100);

    return {
      calculatedViews,
      badgeTitle,
      badgeIcon,
      progressToNextBadge,
    };
  }, [totalDonatedMinutes, completedSessions, supportedChannelsCount, isAr]);
}
