/**
 * Noor Al-Amani Platform - Software Boundary Catalog
 * قطاعات النظام (System Domains Boundary Delimitation)
 * [CMD-2026-CATALOG-SYSTEM-DOMAINS-001]
 *
 * يحدد هذا الملف الحدود البرمجية المستقلة لجميع قطاعات النظام مع الفصل التام بين مساري Frontend و Backend.
 */

export interface SystemDomainTrackBoundary {
  id: string;
  key: string;
  nameArabic: string;
  nameEnglish: string;
  mandate: string;
  frontendTrack: {
    viewsAndContainers: string[];
    dumbComponents: string[];
    customHooks: string[];
    eventDelegations: string[];
  };
  backendTrack: {
    endpoints: string[];
    servicesAndEngines: string[];
    rateLimitingRules: string[];
    dataStoresAndSchemas: string[];
  };
  dependencies: string[];
}

export const SYSTEM_DOMAINS_CATALOG: Record<string, SystemDomainTrackBoundary> = {
  supporter: {
    id: 'NA-SYS-SEC-001',
    key: 'supporter',
    nameArabic: 'قطاع الداعمين الإنسانيين',
    nameEnglish: 'Supporter Sector',
    mandate: 'توجيه الدعم الشعبي المباشر نحو منصات وقنوات الناشرين المعتمدين وفق آلية التوزيع العادل وبكلفة صفرية.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/SupporterPortalView.tsx (Primary Supporter Hub)',
        'src/components/ContentSupporterPortalView.tsx (Secondary Dedicated Supporter Workspace)',
      ],
      dumbComponents: [
        'src/components/SupporterPortal/SponsoredChannelsGrid.tsx',
        'src/components/SupporterPortal/SupporterHeader.tsx',
        'src/components/SupporterPortal/SupporterOverviewTab.tsx',
        'src/components/SupporterPortal/SupporterMediaTab.tsx',
        'src/components/SupporterPortal/SupporterGuidanceTab.tsx',
        'src/components/SupporterTimeline.tsx',
      ],
      customHooks: [
        'src/hooks/useSupporterPortal.tsx (Dumb UI Decoupled State & Dispatcher)',
        'src/hooks/useSupporterActions.ts (Outbound Dispatch Orchestration)',
        'src/hooks/useSupportStopwatch.ts (Atomic Non-Drifting Support Timer)',
      ],
      eventDelegations: [
        'onSelectPublisher (External Link Outbound Delegation)',
        'onReportPublisher (Flag Misleading Content to Governance)',
        'onFilterChange (Domain, Search, and Category Filtering)',
      ],
    },
    backendTrack: {
      endpoints: [
        'POST /api/visits/record (Record supporter outbound click securely)',
      ],
      servicesAndEngines: [
        'src/services/apiAdapter.ts (Outbound click aggregator with sendBeacon fallback)',
        'shared/fairEngine.ts (FairScore recalculation; src/lib/fairEngine.ts is compatibility shim)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> category: "visitRecord" (Anti-Spam Click Throttling: 15 req/min/IP)',
      ],
      dataStoresAndSchemas: [
        'Publisher.visitsCount incrementer',
        'AuditLog record generation with type "OUTBOUND_REDIRECT"',
      ],
    },
    dependencies: ['Database Domain', 'Technical Files Domain', 'Supporting Tools (API Adapter, Event Bus)'],
  },

  platform: {
    id: 'NA-SYS-SEC-002',
    key: 'platform',
    nameArabic: 'قطاع المنصة الرئيسية والتوجيه والعدالة',
    nameEnglish: 'Core Platform & Fair Engine Sector',
    mandate: 'إدارة الواجهة العامة، محرك التناوب العادل (Fair Engine)، الفلاتر الجغرافية، والجاهزية التامة للعمل كـ PWA على كل الأجهزة.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/HomeScreenView.tsx (Home Portal with UN Crisis & Live Rankings)',
        'src/components/CorePlatformView.tsx (Platform Directory & Multi-Dimension Filter Matrix)',
        'src/components/FocusedModeView.tsx (Distraction-Free Immersion Container)',
      ],
      dumbComponents: [
        'src/components/Header.tsx',
        'src/components/Footer.tsx',
        'src/components/PwaInstallBanner.tsx',
        'src/components/GlobalGeographicFilterBar.tsx',
        'src/components/filters/PillarSegmentedSelector.tsx',
        'src/components/filters/GeographicDropdownsGrid.tsx',
      ],
      customHooks: [
        'src/hooks/useAppState.ts (Root Platform State & Local Persistence)',
        'src/hooks/useFocusSession.ts (Focus Mode State Machine)',
      ],
      eventDelegations: [
        'onViewChange (Seamless Single-Page Navigation)',
        'onLanguageToggle (Instant RTL/LTR Localization)',
        'onApplyFilters (Real-Time Category & Country Filtering)',
      ],
    },
    backendTrack: {
      endpoints: [
        'GET /api/health (Server Liveness & Cloud SQL Health Diagnostic -> server/dbConfig.ts)',
        'GET/POST /api/auth/firebase-me | /api/auth/firebase-session (server/firebaseSyncRoute.ts)',
      ],
      servicesAndEngines: [
        'shared/fairEngine.ts (Mathematical Multi-Criteria Fair Ranking Algorithm; src/lib/fairEngine.ts is shim)',
        'server/dbConfig.ts (Truthful DB Connectivity Diagnostics)',
        'server/cloudSqlBridge.ts (Lazy Cloud SQL Hydration & Dual-Write Bridge)',
        'server/firebase-admin.ts & server/middleware/auth.ts (Firebase Admin Bearer Token Verification)',
        'server/v1Routes.ts (Core v1 Directory & Outbound Visit API)',
        'src/lib/geoData.ts (ISO Standard Country & Region Geo-Tree Engine)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> category: "generalApi" (60 req/min/IP)',
      ],
      dataStoresAndSchemas: [
        'AppConfiguration state schema',
        'GlobalFilterState schema',
      ],
    },
    dependencies: ['Database Domain', 'Technical Files Domain', 'Supporting Tools'],
  },

  jasmine: {
    id: 'NA-SYS-SEC-003',
    key: 'jasmine',
    nameArabic: 'قطاع الياسمين لتوثيق دعم المشاهير',
    nameEnglish: 'Jasmine Celebrity Sector',
    mandate: 'توثيق مشاركات وإشادات الشخصيات العامة والمؤثرين بالصوت والصورة لدعم القضايا الإنسانية دون أي استغلال تجاري.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/JasmineSectorView.tsx (Celebrity Endorsements Showcase)',
      ],
      dumbComponents: [
        'src/components/JasmineMediaCard.tsx',
        'src/components/JasmineOnboardingWizard.tsx',
        'src/components/JasmineOneWayGuidanceModal.tsx',
        'src/components/JasminePortal/JasmineStep1Identity.tsx',
        'src/components/JasminePortal/JasmineStep2Pledge.tsx',
        'src/components/JasminePortal/JasmineStep3Guidance.tsx',
      ],
      customHooks: [
        'src/hooks/useJasmineWizard.ts (Multi-Step Onboarding State Controller)',
      ],
      eventDelegations: [
        'onPlayVideo (Open Verified Video Modal)',
        'onSubmitEndorsement (Propose New Humanitarian Celebrity Pledge)',
      ],
    },
    backendTrack: {
      endpoints: [
        'Internal Sovereign Readonly Bridge for Jasmine Endorsements',
      ],
      servicesAndEngines: [
        'src/services/jasmineService.ts (Jasmine Profile Verification & Compliance Filter)',
      ],
      rateLimitingRules: [
        'Strict Readonly Caching & Rate Isolation',
      ],
      dataStoresAndSchemas: [
        'shared/types.ts -> JasmineCelebrity interface schema',
        'src/data/initialData.ts -> initialJasmineCelebrities collection',
      ],
    },
    dependencies: ['Database Domain', 'Supporting Tools (Event Bus, i18n)'],
  },

  dalal: {
    id: 'NA-SYS-SEC-004',
    key: 'dalal',
    nameArabic: 'قطاع دلال للتمكين والنمو المتسارع',
    nameEnglish: 'Dalal Transition Sector',
    mandate: 'متابعة القنوات الناشئة بعد تجاوز مرحلة التأسيس وتأهيلها للتخرج بنجاح نحو مرحلة الاكتفاء الذاتي.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/DalalSectorView.tsx (Growth Progression Dashboard)',
      ],
      dumbComponents: [
        'src/components/RescuedLivelihoodsSection.tsx',
        'src/components/features/PredictiveGrowthChart.tsx',
      ],
      customHooks: [
        'src/hooks/useImpactAnalytics.ts (Transition Metric Calculator)',
      ],
      eventDelegations: [
        'onTransitionNominate (Nominate Channel for Graduation into Self-Sufficiency)',
      ],
    },
    backendTrack: {
      endpoints: [
        'GET/POST /api/v1/sectors/dalal (server/sectorLifecycleRoutes.ts)',
      ],
      servicesAndEngines: [
        'shared/fairEngine.ts (computeDalalProgress & Graduation Feasibility Score)',
        'server/sectorLifecycleStore.ts (Atomic Persistent Sector Lifecycle Store)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> ADMIN/AUDITOR RBAC Protected Sector Mutations',
      ],
      dataStoresAndSchemas: [
        'shared/types.ts -> DalalTransitionChannel interface schema',
        'src/data/initialData.ts -> initialDalalChannels collection',
      ],
    },
    dependencies: ['Database Domain', 'Analytics Sector', 'Supporting Tools'],
  },

  raeda: {
    id: 'NA-SYS-SEC-005',
    key: 'raeda',
    nameArabic: 'قطاع رائدة للاكتفاء الذاتي والريادة المستدامة',
    nameEnglish: 'Raeda Self-Sufficiency Sector',
    mandate: 'الاحتفاء بالقنوات التي تخرجت واكتفت ذاتياً وتأهيلها لتصبح قنوات داعمة وموجهة للقنوات الناشئة.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/RaedaSectorView.tsx (Graduated Channels & Mentorship Showcase)',
      ],
      dumbComponents: [
        'src/components/features/SovereignVault.tsx (Archive & Credentials Ledger)',
      ],
      customHooks: [
        'src/hooks/useImpactAnalytics.ts',
      ],
      eventDelegations: [
        'onExportVaultCredentials (Download Cryptographically Signed Archive of Success)',
      ],
    },
    backendTrack: {
      endpoints: [
        'GET /api/v1/sectors/raeda & POST /api/v1/sectors/raeda/sync (server/sectorLifecycleRoutes.ts)',
      ],
      servicesAndEngines: [
        'server/sectorLifecycleStore.ts (Atomic Persistent Archive Store)',
        'src/services/archiveSyncService.ts (Archive & Graduation Lifecycle Synchronizer)',
        'src/services/vaultExportService.ts (Encrypted Vault Export)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> ADMIN/AUDITOR RBAC Protected Archive Sync',
      ],
      dataStoresAndSchemas: [
        'shared/types.ts -> RaedaSuccessArchive schema',
      ],
    },
    dependencies: ['Database Domain', 'Supporting Tools (Vault Export Service)'],
  },

  publisher: {
    id: 'NA-SYS-SEC-006',
    key: 'publisher',
    nameArabic: 'قطاع الناشرين وصناع المحتوى الإنساني',
    nameEnglish: 'Publisher Portal Sector',
    mandate: 'بوابة صناع المحتوى الميداني لإدارة الملفات، تتبع مرحلة النمو، وتقديم البيانات الجغرافية والتقارير الموثقة.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/PublisherPortalView.tsx (Publisher Operations Hub)',
      ],
      dumbComponents: [
        'src/components/PublisherPortal/PublisherHeaderEntryCard.tsx',
        'src/components/PublisherPortal/PublisherLifecyclePipeline.tsx',
        'src/components/PublisherPortal/PublisherLoginForm.tsx',
        'src/components/PublisherPortal/PublisherRegisterForm.tsx',
        'src/components/PublisherPortal/PublisherOwnerDevModal.tsx',
        'src/components/PublisherWeeklyGrowthChart.tsx',
        'src/components/SmartLinkChipsInput.tsx',
        'src/components/ReportModal.tsx',
      ],
      customHooks: [
        'src/hooks/usePublisherPortalLogic.ts (Registration & Profile State Machine)',
      ],
      eventDelegations: [
        'onSubmitRegistration (Submit Field Content Creator Application)',
        'onUpdateProfile (Update Platform Links & Geographical Coordinates)',
      ],
    },
    backendTrack: {
      endpoints: [
        'POST /api/reports/submit (server/reportsRoutes.ts)',
        'POST/PATCH /api/v1/publishers & /api/v1/proposals (server/v1Routes.ts, server/v1ProposalRoutes.ts)',
      ],
      servicesAndEngines: [
        'server/v1ProposalOps.ts & server/v1ProposalSchemas.ts (Proposal Validation & Merge Ops)',
        'server/verificationQueueStore.ts (Verification Queue Persistent Store)',
        'src/services/apiAdapter.ts (Submit Report Bridge)',
        'src/services/creatorTaxonomyService.ts (Multi-Tier Creator Verification Matrix)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> category: "reportSubmit" (5 reports/hour/IP)',
      ],
      dataStoresAndSchemas: [
        'VerificationQueue items schema',
        'Reports collection schema',
      ],
    },
    dependencies: ['Database Domain', 'Technical Files Domain', 'Supporting Tools'],
  },

  analytics: {
    id: 'NA-SYS-SEC-007',
    key: 'analytics',
    nameArabic: 'قطاع مؤشرات الأداء والعدالة والرقابة السيادية',
    nameEnglish: 'Analytics & Sovereign Governance Sector',
    mandate: 'عرض تحليلات توزيع الزيارات، مؤشر العدالة الشفاف، وسجلات الرقابة والنزاهة الإنسانية (Audit Trail).',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/AnalyticsView.tsx (Public Transparency & Equality Dashboard)',
        'src/components/AdminPortalView.tsx (Sovereign Governance & Audit Control Center)',
        'src/components/HybridImpactView.tsx (Combined Field Impact & Visit Analysis)',
      ],
      dumbComponents: [
        'src/components/admin/AdminConsoleSidebar.tsx',
        'src/components/admin/AdminGatekeeper.tsx',
        'src/components/admin/AuditLogsTab.tsx',
        'src/components/admin/FairEngineWeightsTab.tsx',
        'src/components/admin/VerificationQueueTab.tsx',
        'src/components/admin/ReportsTab.tsx',
        'src/components/admin/SystemSweeperTab.tsx',
        'src/components/admin/FutureExtensionsTab.tsx',
        'src/components/features/ImpactCalculator.tsx',
        'src/components/features/IntegrityHealthRadar.tsx',
        'src/components/features/GeographicalHeatmap.tsx',
      ],
      customHooks: [
        'src/hooks/useAdminOperations.ts (Admin Governance State, Auth & Audit Filter)',
        'src/hooks/useAdminConsole.ts (Unified Desks, Restrictions & UN Radar Console)',
        'src/hooks/useImpactAnalytics.ts (Real-Time Aggregations)',
      ],
      eventDelegations: [
        'onApproveVerification (Validate and Enlist New Humanitarian Channel)',
        'onRejectVerification (Reject Incompliant Channel with Justification)',
        'onUpdateFairWeights (Adjust FairEngine Algorithmic Weights)',
      ],
    },
    backendTrack: {
      endpoints: [
        'GET /api/audit/logs (server/auditRoutes.ts)',
        'POST /api/cron/sweeper (Trigger Manual Sterilization Sweep)',
        '/api/governance/* (server/governanceRoutes.ts)',
        '/api/notifications/* (server/notificationsRoutes.ts)',
        '/api/v1/trust/* (server/sovereignTrustRoutes.ts)',
      ],
      servicesAndEngines: [
        'server/governanceAuth.ts, server/identityAuthEngine.ts, server/mfaEngine.ts (RBAC, scrypt Auth & MFA)',
        'server/supervisorLinksStore.ts (Supervisor Pending Links Persistence)',
        'server/sovereignLedgerStore.ts & server/sovereignLedgerCrypto.ts (Signed Audit Vault)',
        'server/ghostModeRedactor.ts (PII Redaction Guard)',
        'src/services/impactAggregatorService.ts (Multi-Dimensional Impact Aggregations)',
        'src/services/cronSterilizationService.ts (Automated System Cleaner)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> category: "adminApi" (Protected Admin Token Verification)',
      ],
      dataStoresAndSchemas: [
        'AuditLog records schema with cryptographic event stamps',
        'FairEngineWeights config schema',
      ],
    },
    dependencies: ['Database Domain', 'Technical Files Domain', 'Supporting Tools'],
  },

  aiAssistant: {
    id: 'NA-SYS-SEC-008',
    key: 'aiAssistant',
    nameArabic: 'قطاع المساعد الذكي والحوكمة الإنسانية',
    nameEnglish: 'AI Assistant & Governance Sector',
    mandate: 'تقديم استشارات فورية ومساعدة ذكية خاضعة لفلتر الحوكمة الأخلاقية والإنسانية السيادية.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/AIAssistantDrawer.tsx (Interactive Assistant Drawer & Chat Workspace)',
      ],
      dumbComponents: [
        'src/components/header/HeaderControlsToolbar.tsx',
      ],
      customHooks: [
        'src/hooks/useAppState.ts (AI Drawer Open State & Initial Prompt State)',
      ],
      eventDelegations: [
        'onSendQuery (Send Prompt to Sovereign AI Governance Pipeline)',
        'onSelectPromptTemplate (Quick Query Injection)',
      ],
    },
    backendTrack: {
      endpoints: [
        'POST /api/ai-assistant (Proxy to Google Gemini API gemini-4-hydrogen with Ethical Guardrails)',
      ],
      servicesAndEngines: [
        'server/aiAssistantRoutes.ts (Validated Gemini API Route & 15-Language Normalization)',
        'server/aiGovernance.ts (Pre-Prompt & Post-Response Ethical Sanitizer)',
        'src/services/apiAdapter.ts (AI Assistant Client-Side Invoker Bridge)',
        'src/data/assistantKnowledge.ts (Curated Sovereign Grounding Knowledge Base)',
      ],
      rateLimitingRules: [
        'server/rateLimiter.ts -> category: "aiAssistant" (10 queries/min/IP)',
      ],
      dataStoresAndSchemas: [
        'ChatMessage schema (id, role, text, timestamp, confidenceScore)',
      ],
    },
    dependencies: ['Technical Files Domain (server.ts, .env.example)', 'Supporting Tools (API Adapter)'],
  },

  unRadar: {
    id: 'NA-SYS-SEC-009',
    key: 'unRadar',
    nameArabic: 'قطاع رادار الطوارئ والأزمات الإنسانية الدولية',
    nameEnglish: 'UN Radar Crisis Intelligence Sector',
    mandate: 'رصد مؤشرات الأزمات الساخنة من وكالات الأمم المتحدة (OCHA, WHO, UNHCR, FAO) وربطها بالقنوات الميدانية المعتمدة.',
    frontendTrack: {
      viewsAndContainers: [
        'src/components/UnIntelligenceBriefModal.tsx (UN Emergency Intelligence Briefing Window)',
      ],
      dumbComponents: [
        'src/components/unRadar/AlertCard.tsx',
        'src/components/unRadar/AgencyFilterBar.tsx',
        'src/components/unRadar/ClusterFilterBar.tsx',
        'src/components/unRadar/CountryProfileCard.tsx',
        'src/components/filters/AiUnPrioritizationBanner.tsx',
        'src/components/filters/ProminentHotspotsBar.tsx',
        'src/components/filters/QuickResponseUnRecommendationsCard.tsx',
      ],
      customHooks: [
        'src/hooks/useUnRadarLogic.ts (UN Crisis Filters & Real-Time Alert State)',
      ],
      eventDelegations: [
        'onSelectCrisisHotspot (Focus Directory on Specific Emergency Zone)',
        'onFilterAgency (Filter by WHO, OCHA, UNHCR, WFP)',
      ],
    },
    backendTrack: {
      endpoints: [
        'GET /api/v1/un-radar (ReliefWeb v2 Live Intelligence Proxy with Verified Snapshot Fallback)',
      ],
      servicesAndEngines: [
        'server/unRadarRoutes.ts (SSRF-Safe ReliefWeb Feed Fetcher & TTL Cache)',
        'src/services/unCrisisIntelligenceService.ts (Crisis Severity Matrix & IPC Level Indexer)',
      ],
      rateLimitingRules: [
        'Cached Intelligence Ingestion Shield',
      ],
      dataStoresAndSchemas: [
        'CrisisAlert records schema',
        'UN Agency Emergency Indicators schema',
      ],
    },
    dependencies: ['Database Domain', 'Supporting Tools (UN Crisis Intelligence Service)'],
  },

  marketplace: {
    id: 'NA-SYS-SEC-010',
    key: 'marketplace',
    nameArabic: 'قطاع سوق التنسيق والفرص الميدانية',
    nameEnglish: 'Marketplace & Coordination Sector',
    mandate: 'تسهيل اكتشاف القنوات ذات الاحتياج العالي لتمكين الداعمين والشركاء من توجيه الدعم التفاعلي بدقة وعدالة.',
    frontendTrack: {
      viewsAndContainers: [
        'Marketplace Grid Container (Embedded within CorePlatform & Supporter views)',
      ],
      dumbComponents: [
        'src/components/marketplace/MarketplaceSearchBar.tsx',
        'src/components/marketplace/PublisherOpportunityCard.tsx',
        'src/components/marketplace/MarketplaceEmptyState.tsx',
      ],
      customHooks: [
        'src/hooks/useSupporterPortal.tsx',
      ],
      eventDelegations: [
        'onSelectOpportunity (Initiate Direct Outbound Support)',
      ],
    },
    backendTrack: {
      endpoints: [
        'Internal Real-Time Needs & Opportunity Calculation',
      ],
      servicesAndEngines: [
        'shared/fairEngine.ts & shared/monetizationEngine.ts (Urgency Multipliers & Fair Distribution Balancer)',
        'server/v1Store.ts & server/ghostModeRedactor.ts (Public Directory Store & PII Redaction)',
      ],
      rateLimitingRules: [
        'Standard Read Caching',
      ],
      dataStoresAndSchemas: [
        'Opportunity Card Computed Model',
      ],
    },
    dependencies: ['Database Domain', 'Supporter Sector', 'Publisher Sector'],
  },
};
