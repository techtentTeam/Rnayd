import { useMemo } from 'react';

export function useSupporterBadges(totalDonatedMinutes: number, completedSessions: number, supportedChannelsCount: number, isAr: boolean) {
  return useMemo(() => {
    const calculatedViews = totalDonatedMinutes * 12 + completedSessions * 30 + supportedChannelsCount * 15;
    
    let badgeTitle = isAr ? 'داعم مبتدئ' : 'Novice Supporter';
    let badgeIcon = '🌱';
    
    if (calculatedViews >= 10000) {
      badgeTitle = isAr ? 'نور الأمل العالمي 🌟' : 'Global Light of Hope 🌟';
      badgeIcon = '✨';
    } else if (calculatedViews >= 1000) {
      badgeTitle = isAr ? 'سفير الإنسانية 🏅' : 'Ambassador of Humanity 🏅';
      badgeIcon = '🎗️';
    } else if (calculatedViews >= 100) {
      badgeTitle = isAr ? 'وسام إنسان 🎖️' : 'Humanity Badge 🎖️';
      badgeIcon = '🎖️';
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
