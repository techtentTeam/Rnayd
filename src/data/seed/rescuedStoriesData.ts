import { RescuedStory } from '../../types';

/**
 * Noor Al-Amani Platform - Rescued Livelihoods Stories Seed Data
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Single Responsibility: Seed records for Section 7 "أنقذت رزقي".
 */
export const initialRescuedStories: RescuedStory[] = [
  {
    id: 'story-001',
    publisherName: 'الصحفي محمد نصر - شمال غزة',
    publisherNameEn: 'Journalist Mohammed Nasr - North Gaza',
    publisherAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200',
    location: 'جباليا - شمال غزة',
    locationEn: 'Jabalia - North Gaza',
    storyTitle: 'كيف فتحت لي مشاهدات المتابعين باب رزق كفاني عن السؤال',
    storyTitleEn: 'How organic supporters transformed simple views into a self-sustaining livelihood',
    storyContent: 'كنت قد فقدت كاميرتي ومعداتي الصحفية ولم يكن لدي أي دخل لتأمين طعام أطفالي. بفضل توجيه زوار منصة نور الأماني نحو قناتي على يوتيوب، ارتفع عدد المشتركين والساعات المؤهلة للأرباح خلال 3 أسابيع، وأصبحت أستلم عوادي الشهرية المستحقة من الشركات مباشرة دون أي تبرع من جيوب الناس.',
    storyContentEn: 'I lost my cameras and equipment and had zero income to feed my family. Thanks to Noor Al-Amani directing genuine visitors to my YouTube channel, subscribers and monetization watch hours surged within three weeks. Today, I receive monthly partner revenue directly from tech platforms with complete dignity.',
    date: '2026-06-15',
    impactMetric: '12,400+ مشاهدة صادقة | تأهيل أرباح يوتيوب',
    impactMetricEn: '12,400+ Verified Views | YouTube Partner Monetization',
    platformUrl: 'https://youtube.com/@gaza_press_official',
    platform: 'YouTube',
  },
  {
    id: 'story-002',
    publisherName: 'أم إبراهيم - مطبخ الصمود التكافلي',
    publisherNameEn: 'Um Ibrahim - Resilient Solidarity Kitchen',
    publisherAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    location: 'دير البلح - غزة',
    locationEn: 'Deir al-Balah - Gaza',
    storyTitle: 'تحولت فيديوهاتي البسيطة عن إعداد الوجبات إلى مصدر دخل لـ 4 أسر',
    storyTitleEn: 'Simple culinary videos evolved into a steady livelihood feeding four families',
    storyContent: 'أقوم بإعداد الطعام للنازحين وتوثيق الوصفات التراثية على تيك توك ورامبل. عندما وجهت منصة نور الأماني المتابعين للاشتراك والمشاهدة، ارتفعت المشاهدات وفتحت لي شركات الإعلانات باب رزق مستدام مكنني من الاستمرار وتوظيف 3 جارات معي.',
    storyContentEn: 'I prepare meals for displaced families and share traditional recipes on TikTok and Rumble. When Noor Al-Amani guided viewers to subscribe and engage organically, ad monetization unlocked a sustainable livelihood, allowing me to sustain our efforts and employ three fellow women.',
    date: '2026-07-02',
    impactMetric: '8,500+ ساعة مشاهدة | دخل شهري ثابت من المنصة',
    impactMetricEn: '8,500+ Watch Hours | Stable Creator Income',
    platformUrl: 'https://tiktok.com/@kitchen_gaza_hope',
    platform: 'TikTok',
  },
];
