/**
 * Noor Al-Amani Platform - Core System & Foundation Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Core System, Identity, Language, and Lifecycle Stages
 */

export type NotificationTemplateKey =
  | 'PUBLISHER_VISITED'
  | 'FAIR_WEIGHTS_UPDATED'
  | 'REPORT_SUBMITTED'
  | 'VERIFICATION_REQUEST_ADDED'
  | 'VERIFICATION_DECISION_APPROVED'
  | 'VERIFICATION_DECISION_REJECTED'
  | 'VERIFICATION_DECISION_NEEDS_INFO'
  | 'VERIFICATION_DECISION_DEFAULT'
  | 'REPORT_RESOLVED';

export type NotificationActionLabelKey =
  | 'mySupportLog'
  | 'publisherPortal'
  | 'auditLog'
  | 'verificationQueue'
  | 'integrityAnalytics';

export interface SovereignNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';
  linkUrl?: string;
  targetRole?: 'ALL' | 'VISITOR' | 'SUPPORTER' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'SPONSOR' | 'SYSTEM' | 'ADMIN' | 'AUDITOR';
  recipientId?: string;
  actionTab?: string;
  actionLabelAr?: string;
  actionLabelEn?: string;
  templateKey?: NotificationTemplateKey;
  templateParams?: Record<string, string>;
  actionLabelKey?: NotificationActionLabelKey;
}

export type Language =
  | 'ar' | 'en' | 'fa' | 'ur' | 'fr' | 'es' | 'de' | 'tr'
  | 'id' | 'ru' | 'ja' | 'zh' | 'pt' | 'hi' | 'sw';

export type UserRole =
  | 'SUPPORTER'
  | 'CONTENT_SUPPORTER'
  | 'PUBLISHER'
  | 'CELEBRITY'
  | 'ADMIN'
  | 'AUDITOR';

export type LifecycleStage =
  | 'REGISTRATION'         // 1. التسجيل
  | 'VERIFICATION_PENDING' // 2. التحقق
  | 'ACTIVE_SUPPORT'       // 3. الإدراج في قوائم الدعم
  | 'GROWTH'               // 4. النمو
  | 'DALAL_TRANSITION'     // 5. الانتقال إلى قطاع دلال
  | 'STABILIZATION'        // 6. تحقيق الاستقرار
  | 'RAEDA_SUCCESS'        // 7. الانتقال إلى قطاع رائدة
  | 'GRADUATED';           // 8. الخروج المكتمل من قوائم الدعم

/**
 * معرفات أقسام مسرح قطاع المتبني والكفالة
 * [PROP-2026-NQL-ADOPTER-THEATRE-V1]
 */
export type AdopterStageId =
  | 'overview'       // 1. شاشة القيادة وأثر الكفالات
  | 'guidance'       // 2. إرسال التوجيهات والدفعة المرورية
  | 'my_media'       // 3. بيانات الإشهار والفيديوهات المرفوعة
  | 'explore'        // 4. دليل القنوات الميدانية المتاحة
  | 'vault'          // 5. الخزانة السيادية والشهادات
  | 'calculator'     // 6. حاسبة الأثر والتبني الفوري
  | 'radar';         // 7. رادار النقاء وفحص القنوات المتبناة

/**
 * نموذج سلطة البيانات السيادية الخماسي (SOVP-SEC-DATA-002)
 * The 5-Tier State Authority Architecture
 */
export type StateAuthorityTier =
  | 'SOURCE_OF_TRUTH'        // 1. الخادم المركزي الحصري (Server Memory / Persistent DB)
  | 'CACHED_REPRESENTATION'  // 2. كاش القراءة المؤقت في الذاكرة (Read-Only UI State)
  | 'OFFLINE_INTENT'         // 3. طابور النوايا المعلقة في LocalStorage (Pending Mutation Intents)
  | 'DERIVED_STATE'          // 4. الحالة المشتقة رياضياً (Pure Calculation e.g., FairScore)
  | 'AUDIT_REPRESENTATION';  // 5. سجل التدقيق السحابي غير القابل للتراجع (Immutable Append-Only Log)

/**
 * الغلاف الحوكمي لسلطة البيانات ومطابقة النسخ (Optimistic Concurrency Envelope)
 */
export interface StateAuthorityEnvelope<T> {
  data: T;
  revision: number;
  authoritySource: StateAuthorityTier;
  updatedAt: string;
  isStale?: boolean;
}

