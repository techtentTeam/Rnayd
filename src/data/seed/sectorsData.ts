import {
  JasmineCelebrity,
  DalalTransitionChannel,
  RaedaSuccessArchive,
} from '../../types';

/**
 * Noor Al-Amani Platform - Specialized Sectors Seed Data
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Single Responsibility: Seed records for Jasmine, Dalal, and Raeda sectors.
 */

export const initialJasmineCelebrities: JasmineCelebrity[] = [
  {
    id: 'jas-001',
    celebrityName: 'د. مريم العتيبي',
    titleRole: 'سفيرة النوايا الحسنة للأمم المتحدة',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    videoThumbnail: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://youtube.com/watch?v=example1',
    humanitarianStatement: 'منصة نور الأماني تجسد العدالة الشفافة الرقمية. ندعو كافة المتابعين والداعمين لمساندة قنوات الناشرين الميدانيين والوصول إليهم مباشرة.',
    verifiedBadge: true,
    sharedReferenceBioLink: 'https://noor-al-amani.org/ref/jas-001',
    endorsedCampaign: 'مبادرة دعم التغطيات الإغاثية لشمال غزة',
    date: '2026-03-10',
  },
  {
    id: 'jas-002',
    celebrityName: 'الإعلامي أحمد المنصوري',
    titleRole: 'صحفي ومؤثر إنساني دولي',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200',
    videoThumbnail: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&q=80&w=600',
    videoUrl: 'https://youtube.com/watch?v=example2',
    humanitarianStatement: 'أضفت رابط مرجع نور الأماني إلى حسابي الرسمي على X وInstagram. قوة المنصة في احترامها للمحتوى الأصلي وتكافؤ فرص الناشرين.',
    verifiedBadge: true,
    sharedReferenceBioLink: 'https://noor-al-amani.org/ref/jas-002',
    endorsedCampaign: 'حملة توثيق قصص التكافل والتعليم الإنساني',
    date: '2026-04-02',
  },
];

export const initialDalalChannels: DalalTransitionChannel[] = [
  {
    id: 'dal-001',
    publisherId: 'pub-003',
    publisherName: 'مبادرة صمود الشباب - دير البلح',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    category: 'SHELTER_AND_FOOD',
    transitionDate: '2026-03-01',
    growthTargetVisits: 5000,
    currentVisitsAchieved: 3420,
    supportNeedsDescription: 'وصلت القناة لنسبة استقرار جيدة وتعمل حالياً على بناء شراكات إغاثية مستدامة مع جمعيات محلية.',
    externalUrl: 'https://instagram.com/somood_youth_gaza',
    platform: 'Instagram',
  },
];

export const initialRaedaArchive: RaedaSuccessArchive[] = [
  {
    id: 'rae-001',
    publisherId: 'pub-099',
    publisherName: 'مستشفى الشفاء الميداني - وحدة التوثيق',
    avatar: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&q=80&w=200',
    graduationDate: '2026-02-15',
    totalOutboundVisitsAchieved: 18450,
    successStorySummary: 'حققت القناة انتشاراً واسعاً ومصدراً مستقلاً للمساعدات الطبية المباشرة عبر المؤسسات الدولية الرسمية، وتم إفساح مجالس الدعم لقنوات إغاثية جديدة.',
    sustainabilitySource: 'شراكات دولية معتمدة وعقود دعم طبي مستقلة',
    externalUrl: 'https://t.me/alshifa_medical_docs',
    platform: 'Telegram',
  },
];
