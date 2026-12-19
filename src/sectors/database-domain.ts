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
      'server/db/schema.ts (Canonical Drizzle ORM PostgreSQL Schema — 9 Tables)',
      'server/db/erd.ts (Relational Entity Relationship Specification)',
      'server/db/drizzle.config.ts (Drizzle Kit Configuration -> ./server/db/schema.ts)',
      'shared/types.ts & shared/types/*.types.ts (Canonical Isomorphic Domain Contracts; src/types.ts is compatibility shim)',
      'src/db/schema.ts & src/db/drizzle.config.ts (Backward-Compatible Tooling Re-Export Shims)',
      'docs/archive/schema.prisma.legacy (Archived Unused Prisma Schema — Superseded by Drizzle ORM)',
      'src/modules/humanitarian-taxonomy/types.ts (TaxonomyClassification, UnClusterCode, SphereStandardSector)',
    ],
    storageEngines: [
      'server/db/index.ts (PostgreSQL Pool & Drizzle Client)',
      'server/db/users.ts (Cloud SQL User Repository)',
      'server/db/sovereignPersistence.ts (Cloud SQL Dual-Write & Snapshot Loader)',
      'server/cloudSqlBridge.ts (Lazy Hydration & Dual-Write Bridge)',
      'server/dbConfig.ts (Database Health & Masked Connection Diagnostics)',
      'server/atomicFileStore.ts (Atomic JSON Resilience Persistence Utility)',
      'server/v1Store.ts (Publishers, Proposals & Profiles Persistent Store)',
      'server/sectorLifecycleStore.ts (Dalal & Raeda Lifecycle Persistent Store)',
      'server/sovereignLedgerStore.ts (Cryptographic Vault & Certificates Store)',
      'server/supervisorLinksStore.ts (Pending Supervisor Links Store)',
      'server/verificationQueueStore.ts (Verification Queue Persistent Store)',
    ],
    sanitizationAndSweeper: [
      'src/services/cronSterilizationService.ts (Background Cron Sterilization Sweeper)',
      'src/lib/dormantSweeper.ts (Dormant Record Purge & Index Re-aligner)',
      'src/services/archiveSyncService.ts (Self-Sufficiency Archive Synchronization)',
    ],
    securityAndRules: [
      'Zero Direct Client-to-DB Writes (Strict API Mediation)',
      'server/etagConcurrency.ts (ETag Optimistic Concurrency & If-Match Guard)',
      'server/sovereignLedgerCrypto.ts (SHA-256 Ledger Seal Signing & Verification)',
      'server/ghostModeRedactor.ts (PII Redaction Layer for Public Directory Views)',
      'Idempotency Key Verification (Anti-Duplicate Records)',
      'Integrity Hash & Signature Check for Audit Logs',
    ],
  },
  dependencies: [
    'System Domains (Supporter, Publisher, Analytics, Jasmine, Dalal)',
    'Supporting Technical Tools (API Adapter, Event Bus, Cron Service)',
  ],
};
