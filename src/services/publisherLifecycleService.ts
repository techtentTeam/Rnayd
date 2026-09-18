import { LifecycleStage } from '../types';

/**
 * SOVEREIGN STAGE DEFINITION INTERFACE
 * Contract for publisher channel graduation pipeline
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export interface SovereignStageDefinition {
  stageCode: LifecycleStage;
  stepNumber: number;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

/**
 * Sovereign 5-Stage Lifecycle Sequence for Humanitarian Content Creators
 */
export const SOVEREIGN_STAGES: readonly SovereignStageDefinition[] = [
  {
    stageCode: 'VERIFICATION_PENDING',
    stepNumber: 1,
    titleAr: '1. التحقق والاعتماد الميداني',
    titleEn: '1. Field Verification',
    descAr: 'تدقيق الرابط الأصلي، فحص الأمان ومنع انتحال النطاقات وحساب نقاط الثقة الأولية.',
    descEn: 'Original URL audit, security SSL verification, domain anti-spoofing, and TrustScore calculation.',
  },
  {
    stageCode: 'ACTIVE_SUPPORT',
    stepNumber: 2,
    titleAr: '2. الدعم المجتمعي النشط',
    titleEn: '2. Active Support',
    descAr: 'إدراج القناة في محرك العدالة FairScore وتوجيه الداعمين للمنصة الأصلية للمشاهدة والاشتراك.',
    descEn: 'Channel indexed in FairScore engine, routing supporters to original platform for genuine engagement.',
  },
  {
    stageCode: 'DALAL_TRANSITION',
    stepNumber: 3,
    titleAr: '3. قطاع دلال (التمكين والتسريع)',
    titleEn: '3. Dalal Transition',
    descAr: 'الاقتراب من شروط التسييل الرسمية (ساعات المشاهدة والمشتركين) للعبور نحو الاستقلال.',
    descEn: 'Closing the gap on monetization thresholds (watch hours & subscribers) to accelerate transition.',
  },
  {
    stageCode: 'RAEDA_SUCCESS',
    stepNumber: 4,
    titleAr: '4. قطاع رائدة (النجاح والتسييل)',
    titleEn: '4. Raeda Success',
    descAr: 'تفعيل ميزات تحقيق الدخل التلقائي من المنصات العالمية (AdSense، Creator Rewards).',
    descEn: 'Official monetization activated on host platform with native sustainable ad payouts.',
  },
  {
    stageCode: 'GRADUATED',
    stepNumber: 5,
    titleAr: '5. التخرج والاكتفاء المستدام',
    titleEn: '5. Graduated & Self-Reliant',
    descAr: 'تحقيق الاستقلال والكرامة المالية التامة والتحول لمبادرة مانحة وملهمة للميدان.',
    descEn: 'Complete financial self-reliance achieved, transitioning into an inspirational giving initiative.',
  },
];

/**
 * Calculates current step number (1 to 5) from active lifecycle stage
 * Single Source of Truth (SSOT) for lifecycle progression
 */
export function getCurrentStepNumber(stage?: LifecycleStage): number {
  switch (stage) {
    case 'REGISTRATION':
    case 'VERIFICATION_PENDING':
      return 1;
    case 'ACTIVE_SUPPORT':
    case 'GROWTH':
      return 2;
    case 'DALAL_TRANSITION':
      return 3;
    case 'STABILIZATION':
    case 'RAEDA_SUCCESS':
      return 4;
    case 'GRADUATED':
      return 5;
    default:
      return 0;
  }
}
