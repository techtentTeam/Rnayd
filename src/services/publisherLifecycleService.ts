import { Language, LifecycleStage, PublisherEntityType } from '../types';
import { translations } from '../lib/i18n';

/**
 * SOVEREIGN STAGE DEFINITION INTERFACE
 * Contract for publisher channel graduation pipeline
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export interface SovereignStageDefinition {
  stageCode: LifecycleStage;
  stepNumber: number;
  title?: string;
  desc?: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
}

/**
 * Sovereign 5-Stage Lifecycle Sequence for Humanitarian Content Creators (Default / Individual)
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
 * Sovereign 5-Stage Lifecycle Sequence for Collective Volunteer Initiatives (مبادرات العمل الإنساني الجماعي)
 * Adapts lifecycle text towards field sustainability, team documentation, and impact scale
 * [CMD-2026-0919-ADAPTIVE-LIFECYCLE-NOMENCLATURE-024]
 */
export const SOVEREIGN_INITIATIVE_STAGES: readonly SovereignStageDefinition[] = [
  {
    stageCode: 'VERIFICATION_PENDING',
    stepNumber: 1,
    titleAr: '1. اعتماد الفريق الميداني',
    titleEn: '1. Field Team Verification',
    descAr: 'تدقيق وثائق المبادرة التطوعية، نطاق التدخل الإغاثي، وتأكيد هوية أعضاء الفريق الميداني.',
    descEn: 'Verification of volunteer team credentials, relief intervention scope, and field crew audit.',
  },
  {
    stageCode: 'ACTIVE_SUPPORT',
    stepNumber: 2,
    titleAr: '2. الإسناد المجتمعي الميداني',
    titleEn: '2. Community Relief Support',
    descAr: 'توجيه الداعمين لمتابعة وتوثيق أنشطة المبادرة وتكثيف التفاعل الرقمي الداعم للحملات.',
    descEn: 'Routing supporters to witness field relief operations and amplify organic campaign engagement.',
  },
  {
    stageCode: 'DALAL_TRANSITION',
    stepNumber: 3,
    titleAr: '3. قطاع دلال (تسريع الاستدامة)',
    titleEn: '3. Dalal Sustainability Gap',
    descAr: 'سد فجوة الوصول الرقمي وعتبات التسييل لتمكين الفريق من تغطية تكاليف المعدات والمواد.',
    descEn: 'Bridging the digital reach and monetization gap to sustain logistics, relief gear, and resources.',
  },
  {
    stageCode: 'RAEDA_SUCCESS',
    stepNumber: 4,
    titleAr: '4. قطاع رائدة (التمكين والاستقرار)',
    titleEn: '4. Raeda Impact Stability',
    descAr: 'تحقيق دخل رقمي مستدام من تسييل القناة يسهم في دعم المطابخ وتدخلات المأوى والإغاثة.',
    descEn: 'Achieving continuous channel monetization proceeds to support field kitchens and relief shelters.',
  },
  {
    stageCode: 'GRADUATED',
    stepNumber: 5,
    titleAr: '5. الاستدامة المؤسسية المكتفية',
    titleEn: '5. Institutional Self-Reliance',
    descAr: 'التحول إلى مبادرة تطوعية مؤسسية مستدامة ذاتياً بالكامل ورافعة للعمل الإنساني الميداني.',
    descEn: 'Full transition into a self-sustaining institutional humanitarian initiative inspiring the field.',
  },
];

/**
 * Returns adaptive lifecycle stages based on publisher entity type and user language
 * [CMD-2026-0919-ADAPTIVE-LIFECYCLE-NOMENCLATURE-024]
 */
export function getLifecycleStagesForEntity(
  entityType?: PublisherEntityType,
  lang: Language = 'ar'
): readonly SovereignStageDefinition[] {
  const t = translations[lang] || translations.ar;
  const isInitiative = entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  if (isInitiative) {
    return [
      {
        ...SOVEREIGN_INITIATIVE_STAGES[0],
        title: t.lifecycleStage1InitiativeTitle || SOVEREIGN_INITIATIVE_STAGES[0].titleAr,
        desc: t.lifecycleStage1InitiativeDesc || SOVEREIGN_INITIATIVE_STAGES[0].descAr,
      },
      {
        ...SOVEREIGN_INITIATIVE_STAGES[1],
        title: t.lifecycleStage2InitiativeTitle || SOVEREIGN_INITIATIVE_STAGES[1].titleAr,
        desc: t.lifecycleStage2InitiativeDesc || SOVEREIGN_INITIATIVE_STAGES[1].descAr,
      },
      {
        ...SOVEREIGN_INITIATIVE_STAGES[2],
        title: t.lifecycleStage3InitiativeTitle || SOVEREIGN_INITIATIVE_STAGES[2].titleAr,
        desc: t.lifecycleStage3InitiativeDesc || SOVEREIGN_INITIATIVE_STAGES[2].descAr,
      },
      {
        ...SOVEREIGN_INITIATIVE_STAGES[3],
        title: t.lifecycleStage4InitiativeTitle || SOVEREIGN_INITIATIVE_STAGES[3].titleAr,
        desc: t.lifecycleStage4InitiativeDesc || SOVEREIGN_INITIATIVE_STAGES[3].descAr,
      },
      {
        ...SOVEREIGN_INITIATIVE_STAGES[4],
        title: t.lifecycleStage5InitiativeTitle || SOVEREIGN_INITIATIVE_STAGES[4].titleAr,
        desc: t.lifecycleStage5InitiativeDesc || SOVEREIGN_INITIATIVE_STAGES[4].descAr,
      },
    ];
  }

  return [
    {
      ...SOVEREIGN_STAGES[0],
      title: t.lifecycleStage1CreatorTitle || SOVEREIGN_STAGES[0].titleAr,
      desc: t.lifecycleStage1CreatorDesc || SOVEREIGN_STAGES[0].descAr,
    },
    {
      ...SOVEREIGN_STAGES[1],
      title: t.lifecycleStage2CreatorTitle || SOVEREIGN_STAGES[1].titleAr,
      desc: t.lifecycleStage2CreatorDesc || SOVEREIGN_STAGES[1].descAr,
    },
    {
      ...SOVEREIGN_STAGES[2],
      title: t.lifecycleStage3CreatorTitle || SOVEREIGN_STAGES[2].titleAr,
      desc: t.lifecycleStage3CreatorDesc || SOVEREIGN_STAGES[2].descAr,
    },
    {
      ...SOVEREIGN_STAGES[3],
      title: t.lifecycleStage4CreatorTitle || SOVEREIGN_STAGES[3].titleAr,
      desc: t.lifecycleStage4CreatorDesc || SOVEREIGN_STAGES[3].descAr,
    },
    {
      ...SOVEREIGN_STAGES[4],
      title: t.lifecycleStage5CreatorTitle || SOVEREIGN_STAGES[4].titleAr,
      desc: t.lifecycleStage5CreatorDesc || SOVEREIGN_STAGES[4].descAr,
    },
  ];
}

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
