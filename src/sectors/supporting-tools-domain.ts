/**
 * Noor Al-Amani Platform - Software Boundary Catalog
 * قطاع الأدوات التقنية المساندة (Supporting Technical Tools Boundary Delimitation)
 * [CMD-2026-CATALOG-TOOLS-DOMAIN-001]
 *
 * يحدد هذا الملف حدود الأدوات المساندة وحزم الخدمات المشتركة في الواجهة الأمامية والخلفية.
 */

export interface SupportingToolsBoundaryDefinition {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  mandate: string;
  frontendTrack: {
    interModuleCommunication: string[];
    errorHandlingAndResilience: string[];
    internationalizationAndLocalization: string[];
    taxonomyAndClassification: string[];
    sessionAndInteractionTools: string[];
  };
  backendTrack: {
    apiAdaptersAndBridges: string[];
    sectorInterconnection: string[];
    backgroundCronRunners: string[];
    exportAndVaultServices: string[];
    unIntelligenceAggregator: string[];
  };
  dependencies: string[];
}

export const SUPPORTING_TOOLS_DOMAIN_CATALOG: SupportingToolsBoundaryDefinition = {
  id: 'NA-DOM-TOOLS-001',
  nameArabic: 'قطاع الأدوات التقنية المساندة والخدمات المشتركة',
  nameEnglish: 'Supporting Technical Tools & Shared Services Domain',
  mandate: 'توفير البنية التحتية البرمجية المشتركة، جسور الاتصال، أدوات الترجمة والتصنيف، معالجة الأخطاء، وخدمات التعقيم والتصدير دون إجهاد النواة.',
  frontendTrack: {
    interModuleCommunication: [
      'src/services/eventBus.ts (Sovereign Decoupled In-Memory Event Bus)',
    ],
    errorHandlingAndResilience: [
      'src/components/common/SectorErrorBoundary.tsx (Isolate Sector Failures with Recovery Actions)',
      'src/components/ErrorDictionaryExplorer.tsx (Visual Audit & Debugging for Platform Error Codes)',
    ],
    internationalizationAndLocalization: [
      'src/lib/i18n.ts (Multi-Language Strings, Pluralization, Category Labels: Arabic / English)',
    ],
    taxonomyAndClassification: [
      'src/lib/contentCategorySearch.ts (Smart Fuzzy Category Matching & Keyword Classification)',
      'src/services/creatorTaxonomyService.ts (Content Creator Multi-Tier Taxonomy Matrix)',
      'src/services/humanitarianTaxonomyService.ts (UN Humanitarian Crisis & Sphere Standards Classifier)',
    ],
    sessionAndInteractionTools: [
      'src/hooks/useSupportStopwatch.ts (Zero-Drift Atomic Stopwatch Tracker)',
      'src/hooks/useFocusSession.ts (Autonomous Distraction-Free Focus Engine)',
      'src/services/focusModeService.ts (Focus Mode State Machine & Audio/Visual Synthesis Bridge)',
    ],
  },
  backendTrack: {
    apiAdaptersAndBridges: [
      'src/services/apiAdapter.ts (SSOT Resilience Bridge with Offline Queue & Protocol 88 sendBeacon)',
      'server/translateRoutes.ts (Server-Side Multi-Language Translation Proxy)',
      'server/mailerService.ts (Transactional Email & MFA Dispatch Service)',
      'server/etagConcurrency.ts (ETag Optimistic Concurrency Utility)',
      'shared/fairEngine.ts, shared/monetizationEngine.ts, shared/outboundSecurity.ts (Pure Isomorphic Domain Engines)',
      'shared/identityNormalization.ts, shared/channelFieldConstants.ts, shared/profileSchemas.ts, shared/unCrisisData.ts (Shared Pure Contracts)',
    ],
    sectorInterconnection: [
      'src/services/sectorInterconnector.ts (Inter-Sector Loose Coupling & Signal Routing Protocol 43)',
    ],
    backgroundCronRunners: [
      'src/services/cronSterilizationService.ts (Scheduled Sanitization & Dead Session Purging Protocol 20)',
    ],
    exportAndVaultServices: [
      'src/services/vaultExportService.ts (Cryptographic & Clean JSON/CSV Ledger Data Exporter)',
      'server/sovereignLedgerStore.ts (Server-Side Cryptographic Vault Persistence)',
      'server/sovereignLedgerCrypto.ts (SHA-256 Seal Signing & Verification)',
      'server/sovereignTrustRoutes.ts (Sovereign Trust & Vault Verification API)',
    ],
    unIntelligenceAggregator: [
      'src/services/unCrisisIntelligenceService.ts (UN Humanitarian Emergency Alerts Feed & Normalizer)',
      'server/unRadarRoutes.ts (SSRF-Safe ReliefWeb v2 Live Proxy & TTL Cache)',
    ],
  },
  dependencies: [
    'System Domains (All Feature Modules)',
    'Database Domain (Data Stores & Schemas)',
    'Technical Files Domain (Configuration & Type Definitions)',
  ],
};
