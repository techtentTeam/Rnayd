/**
 * Noor Al-Amani Platform - Software Boundary Catalog
 * قطاع قاعدة البيانات (Database Domain Boundary Delimitation)
 * [CMD-2026-CATALOG-DB-DOMAIN-001]
 *
 * يحدد هذا الملف حدود المسؤولية بين طبقة البيانات الأمامية والخدمات الخلفية لقواعد البيانات.
 */

export interface DatabaseBoundaryDefinition {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  mandate: string;
  frontendTrack: {
    stateHydration: string[];
    hooksAndStores: string[];
    offlineCaching: string[];
    optimisticUpdates: string[];
  };
  backendTrack: {
    dataSchemas: string[];
    storageEngines: string[];
    sanitizationAndSweeper: string[];
    securityAndRules: string[];
  };
  dependencies: string[];
}

export const DATABASE_DOMAIN_CATALOG: DatabaseBoundaryDefinition = {
  id: 'NA-DOM-DB-001',
  nameArabic: 'قطاع قاعدة البيانات وإدارة الحالة السيادية',
  nameEnglish: 'Database & State Storage Domain',
  mandate: 'إدارة الهياكل البيانية، استدامة السجلات، الفهرسة، المزامنة غير المتزامنة، وحماية البيانات الميدانية من التلف أو التسريب.',
  frontendTrack: {
    stateHydration: [
      'src/data/initialData.ts (Local Initial Seed State)',
      'src/hooks/useAppState.ts (Root Reactive Store)',
      'src/hooks/usePublisherPortalLogic.ts (Publisher Active Session)',
      'src/hooks/useSupporterPortal.tsx (Supporter Action Memory)',
    ],
    hooksAndStores: [
      'useAppState (Publishers, AuditLogs, VerificationQueue, JasmineCelebrities, DalalChannels, Reports)',
      'useHumanitarianTaxonomy (Taxonomy Matrix State)',
      'useFocusSession (Focus Session Ephemeral State)',
    ],
    offlineCaching: [
      'localStorage.getItem("noor_publishers")',
      'localStorage.getItem("noor_audit_logs")',
      'localStorage.getItem("noor_reports")',
      'localStorage.getItem("noor_taxonomy_custom")',
    ],
    optimisticUpdates: [
      'Immediate UI feedback on direct outbound clicks (FairScore re-index)',
      'Immediate UI transition for newly submitted reports',
      'Immediate status update for publisher registration drafts',
    ],
  },
  backendTrack: {
    dataSchemas: [
      'src/types.ts (Publisher, AuditLog, VerificationItem, JasmineCelebrity, DalalChannel, ReportItem, CrisisAlert)',
      'src/modules/humanitarian-taxonomy/types.ts (TaxonomyClassification, UnClusterCode, SphereStandardSector)',
    ],
    storageEngines: [
      'In-Memory Resilient Store (Server Session State)',
      'JSON Persistence Bridge (Offline Resilient Snapshots)',
      'Firestore Security Rules Schema Blueprint (Cloud Multi-Device Target)',
    ],
    sanitizationAndSweeper: [
      'src/services/cronSterilizationService.ts (Background Cron Sterilization Sweeper)',
      'src/lib/dormantSweeper.ts (Dormant Record Purge & Index Re-aligner)',
      'src/services/archiveSyncService.ts (Self-Sufficiency Archive Synchronization)',
    ],
    securityAndRules: [
      'Zero Direct Client-to-DB Writes (Strict API Mediation)',
      'Idempotency Key Verification (Anti-Duplicate Records)',
      'Integrity Hash & Signature Check for Audit Logs',
    ],
  },
  dependencies: [
    'System Domains (Supporter, Publisher, Analytics, Jasmine, Dalal)',
    'Supporting Technical Tools (API Adapter, Event Bus, Cron Service)',
  ],
};
