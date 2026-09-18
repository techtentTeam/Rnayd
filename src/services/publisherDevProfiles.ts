import { Publisher } from '../types';

/**
 * Creates standardized mock publisher profiles for owner dev bypass
 * Dedicated to Protocol 18 (Decoupled Testing & Dev Profiles)
 */
export function createOwnerDevMockProfile(
  role: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT' = 'OWNER',
  isAr: boolean,
  defaultLocationGaza: string
): Publisher {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0];

  if (role === 'OWNER') {
    return {
      id: `pub-owner-dev-${Date.now()}`,
      name: isAr ? 'مالك المنظومة (المشرف العام السيادي)' : 'Project Owner (Sovereign Lead Admin)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
      location: isAr ? 'المقر الرئيسي السيادي - غزة / القدس' : 'Sovereign HQ - Gaza/Jerusalem',
      description: isAr
        ? 'حساب مالك المنظومة للوصول الشامل المباشر واختبار إدارة القنوات الميدانية لغايات التطوير.'
        : 'System Owner account for direct development access and channel management testing.',
      category: 'FIELD_REPORTING',
      platform: 'Telegram',
      externalUrl: 'https://t.me/noor_al_amani_official',
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'ACTIVE_SUPPORT',
      totalVisitsFromPlatform: 1250,
      lastImpressionTime: now.toISOString(),
      reportsCount: 0,
      joinedDate: dateStr,
      contactPhone: '+970599888777',
      contactEmail: 'owner@noor-amani.org',
      isGazaPilot: true,
      subscribersCount: '150k+',
      trustScore: 100,
      fairScore: 99,
    };
  }

  if (role === 'VERIFIED_LEAD') {
    return {
      id: `pub-lead-dev-${Date.now()}`,
      name: isAr ? 'شبكة مراسلي غزة الميدانية' : 'Gaza Field Reporters Network',
      avatar: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&q=80&w=200',
      location: defaultLocationGaza,
      description: isAr
        ? 'قناة إعلامية ميدانية رئيسية موثقة برتبة ذهبية.'
        : 'Verified lead field news channel with golden tier certification.',
      category: 'FIELD_REPORTING',
      platform: 'Telegram',
      externalUrl: 'https://t.me/gaza_reporters_lead',
      verificationLevel: 'GOLD',
      status: 'VERIFIED',
      lifecycleStage: 'ACTIVE_SUPPORT',
      totalVisitsFromPlatform: 450,
      lastImpressionTime: now.toISOString(),
      reportsCount: 0,
      joinedDate: dateStr,
      contactPhone: '+970599111222',
      contactEmail: 'gaza.reporters@noor-amani.org',
      isGazaPilot: true,
      subscribersCount: '45k',
      trustScore: 96,
      fairScore: 92,
    };
  }

  return {
    id: `pub-pilot-dev-${Date.now()}`,
    name: isAr ? 'صُنّاع الأمل - مبادرة خان يونس' : 'Hope Makers - Khan Younis Pilot',
    avatar: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=200',
    location: isAr ? 'خان يونس - القطاع الجنوبي' : 'Khan Younis - South Sector',
    description: isAr
      ? 'مبادرة مستجدة قيد التوثيق والتطوير الميداني.'
      : 'New pilot channel undergoing field verification.',
    category: 'HUMANITARIAN_AID',
    platform: 'WhatsApp',
    externalUrl: 'https://whatsapp.com/channel/hope_makers_ky',
    verificationLevel: 'BASIC',
    status: 'PENDING',
    lifecycleStage: 'VERIFICATION_PENDING',
    totalVisitsFromPlatform: 25,
    lastImpressionTime: now.toISOString(),
    reportsCount: 0,
    joinedDate: dateStr,
    contactPhone: '+970599333444',
    contactEmail: 'pilot.ky@noor-amani.org',
    isGazaPilot: true,
    subscribersCount: '1.5k',
    trustScore: 78,
    fairScore: 85,
  };
}
