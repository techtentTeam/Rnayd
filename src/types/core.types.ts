/**
 * Noor Al-Amani Platform - Core System & Foundation Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Core System, Identity, Language, and Lifecycle Stages
 */

export interface SovereignNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  isRead: boolean;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';
  linkUrl?: string;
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
