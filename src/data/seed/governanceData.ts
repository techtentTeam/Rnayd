import {
  VerificationQueueItem,
  ReportItem,
  AuditLog,
} from '../../types';

/**
 * Noor Al-Amani Platform - Governance & Operations Seed Data
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Single Responsibility: Verification Queue, Reports, and Forensic Audit Logs.
 */

export const initialVerificationQueue: VerificationQueueItem[] = [
  {
    id: 'ver-101',
    publisherId: 'pub-new-01',
    publisherName: 'فريق سفراء الأمل الإغاثي - رفح',
    phoneVerified: true,
    emailVerified: true,
    channelUrlValid: true,
    dataCompletenessScore: 95,
    reviewStatus: 'PENDING',
    submittedAt: '2026-07-24T18:30:00Z',
  },
  {
    id: 'ver-102',
    publisherId: 'pub-new-02',
    publisherName: 'تجمع المعلمين والمتطوعين',
    phoneVerified: true,
    emailVerified: false,
    channelUrlValid: true,
    dataCompletenessScore: 75,
    reviewStatus: 'NEEDS_INFO',
    reviewerNotes: 'يرجى تأكيد بريد العمل الرسمي لتحديث درجة التحقق إلى الذهب.',
    submittedAt: '2026-07-23T11:15:00Z',
  },
];

export const initialReports: ReportItem[] = [
  {
    id: 'rep-201',
    publisherId: 'pub-005',
    publisherName: 'صوت الصحافة المستقلة - الضفة وغزة',
    reporterType: 'SUPPORTER',
    reason: 'استفسار حول صحة رابط القناة على منصة X',
    status: 'INVESTIGATING',
    createdAt: '2026-07-22T09:00:00Z',
    history: [
      {
        id: 'rh-101',
        reportId: 'rep-201',
        previousStatus: 'OPEN',
        newStatus: 'INVESTIGATING',
        adminDecision: 'بدء عملية التدقيق والتحقق من صحة الرابط مع هيئة الحوكمة',
        changedBy: 'لجنة التدقيق والحوكمة',
        createdAt: '2026-07-22T10:15:00Z',
      },
    ],
  },
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'aud-001',
    timestamp: '2026-07-28T08:15:00Z',
    actor: 'م. خالد العلي (مسؤول حماية النظام)',
    role: 'ADMIN',
    action: 'تفعيل مفاتيح التشفير السيادي والتحقق المزدوج',
    details: 'تم تجديد شهادات التشفير ثنائي الاتجاه والتأكد من مطابقة جميع عقد الحوكمة المعيارية.',
    category: 'SECURITY',
  },
  {
    id: 'aud-002',
    timestamp: '2026-07-27T16:40:00Z',
    actor: 'أحمد محمود (رئيس لجنة الحوكمة)',
    role: 'ADMIN',
    action: 'تعديل أوزان محرك العدالة الذكي',
    details: 'تم زيادة وزن تعويض الزيارات إلى 35% لتعزيز فرص الناشرين الأقل ظهوراً.',
    category: 'PROCEDURAL',
  },
  {
    id: 'aud-003',
    timestamp: '2026-07-26T21:10:00Z',
    actor: 'المُنظّف الخادم الآلي (Sweeper Engine)',
    role: 'SYSTEM',
    action: 'تفريغ الذاكرة المؤقتة وتطهير مفاتيح الاحتيال',
    details: 'تم إجراء عملية اكتساح شاملة وتفريغ 428 مدخل مؤقت مع استقرار المؤشرات بنسبة 100%.',
    category: 'TECHNICAL',
  },
  {
    id: 'aud-004',
    timestamp: '2026-07-25T19:00:00Z',
    actor: 'نظام التحقق الآلي',
    role: 'SYSTEM',
    action: 'اعتماد شارة PLATINUM للناشرين',
    details: 'تم ترقية درجة تحقق "تغطيات شمال غزة الإنسانية" بعد توثيق القناة والرقم المرجعي.',
    category: 'PROCEDURAL',
  },
  {
    id: 'aud-005',
    timestamp: '2026-07-24T12:05:00Z',
    actor: 'جدار الحماية السيادي (Sovereign Firewall)',
    role: 'AUDITOR',
    action: 'فحص ومراقبة محاولات الوصول غير المصرح بها',
    details: 'تم صد محاولة وصول مشبوهة من عنوان IP خارجي وتأمين خوادم قاعدة البيانات بنجاح.',
    category: 'SECURITY',
  },
  {
    id: 'aud-006',
    timestamp: '2026-07-23T14:20:00Z',
    actor: 'سارة خالد (مدققة حوكمة)',
    role: 'REVIEWER',
    action: 'نقل قناة إغاثية إلى قطاع دلال',
    details: 'تمت الموافقة على انتقال "مبادرة صمود الشباب" إلى قطاع دلال بعد تحقيق نسبة 70% من الأهداف.',
    category: 'PROCEDURAL',
  },
  {
    id: 'aud-007',
    timestamp: '2026-07-22T09:30:00Z',
    actor: 'خادم المزامنة التكافلية (Sync Node)',
    role: 'SYSTEM',
    action: 'تحديث قواعد الفهرسة المرجعية',
    details: 'مزامنة 1240 سجلاً حوكمياً بين عقد التوثيق المحلية والخادم المباشر بدون أي انحراف.',
    category: 'TECHNICAL',
  },
];
