export interface OneWayGuidanceNote {
  id: string;
  celebrityId: string;
  celebrityName: string;
  targetChannelId: string;
  targetChannelName: string;
  category: 'TECHNICAL_FEEDBACK' | 'PROMOTION_SCHEDULE' | 'GENERAL_RECOMMENDATION' | 'EXTERNAL_LINK_REQUEST';
  content: string;
  externalContactRequested?: boolean;
  createdAt: string;
  status: 'SENT' | 'DELIVERED';
}

export const INITIAL_GUIDANCE_NOTES: OneWayGuidanceNote[] = [
  {
    id: 'note-01',
    celebrityId: 'jas-01',
    celebrityName: 'أ. أحمد الشقيري',
    targetChannelId: 'pub-gaza-01',
    targetChannelName: 'شبكة عفرة الميدانية — غزة',
    category: 'PROMOTION_SCHEDULE',
    content: 'سأقوم بنشر رابط قناتكم الميداني اليوم الساعة 8 مساءً عبر القناة الرسمية لتوجيه المتابعين.',
    externalContactRequested: false,
    createdAt: '2026-08-01 10:30',
    status: 'DELIVERED',
  },
  {
    id: 'note-02',
    celebrityId: 'jas-01',
    celebrityName: 'أ. أحمد الشقيري',
    targetChannelId: 'pub-gaza-02',
    targetChannelName: 'صوت الإغاثة والإنقاذ — الشجاعية',
    category: 'TECHNICAL_FEEDBACK',
    content: 'يرجى تحسين جودة تسجيل الصوت في المقطع الأخير لضمان وضوح المناشدة الإنسانية.',
    externalContactRequested: true,
    createdAt: '2026-08-01 12:15',
    status: 'SENT',
  },
];

export interface PublisherChannelOption {
  id: string;
  name: string;
  location: string;
  category: string;
  platform: string;
  subscribersCount: string;
  isDalalCandidate?: boolean;
}

export const AVAILABLE_PUBLISHER_CHANNELS: PublisherChannelOption[] = [
  {
    id: 'pub-gaza-01',
    name: 'شبكة عفرة الميدانية — غزة',
    location: 'غزة - فلسطين',
    category: 'تغطية ميدانية إنسانية',
    platform: 'YouTube',
    subscribersCount: '12.5K',
    isDalalCandidate: true,
  },
  {
    id: 'pub-gaza-02',
    name: 'صوت الإغاثة والإنقاذ — الشجاعية',
    location: 'الشجاعية - غزة',
    category: 'إغاثة وطبابة',
    platform: 'Telegram',
    subscribersCount: '8.2K',
  },
  {
    id: 'pub-gaza-03',
    name: 'عين على المخيم — رفح',
    location: 'رفح - فلسطين',
    category: 'إيواء وغذاء',
    platform: 'YouTube',
    subscribersCount: '15.1K',
    isDalalCandidate: true,
  },
  {
    id: 'pub-gaza-04',
    name: 'عدسة الميدان الإنساني — خانيونس',
    location: 'خانيونس - غزة',
    category: 'أخبار مجتمعية إنسانية',
    platform: 'Instagram',
    subscribersCount: '24.8K',
  },
  {
    id: 'pub-gaza-05',
    name: 'بوصلة الأمل — غزة الشمالية',
    location: 'شمال غزة',
    category: 'شباب وصمود',
    platform: 'TikTok',
    subscribersCount: '19.3K',
    isDalalCandidate: true,
  },
];
