/**
 * Noor Al-Amani Platform - Software Boundary Catalog
 * قطاع الملفات التقنية (Technical Files Domain Boundary Delimitation)
 * [CMD-2026-CATALOG-TECH-FILES-001]
 *
 * يحدد هذا الملف حدود ومسؤوليات الملفات التقنية والتكوينية في الواجهة الأمامية والخلفية.
 */

export interface TechnicalFilesBoundaryDefinition {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  mandate: string;
  frontendTrack: {
    entryPoints: string[];
    stylingAndDesignSystem: string[];
    manifestAndPwa: string[];
    typeDeclarations: string[];
    buildAndAssets: string[];
  };
  backendTrack: {
    serverEntry: string[];
    securityAndHeaders: string[];
    governanceAndRateLimiting: string[];
    environmentDeclarations: string[];
  };
  dependencies: string[];
}

export const TECHNICAL_FILES_DOMAIN_CATALOG: TechnicalFilesBoundaryDefinition = {
  id: 'NA-DOM-TECH-001',
  nameArabic: 'قطاع الملفات التقنية والتكوينية',
  nameEnglish: 'Technical Files & Configuration Domain',
  mandate: 'ضبط معايير البناء، توجيه الحزم، تطبيق بروتوكولات الأمان، عزل أسرار البيئة، وضمان الجاهزية التشغيلية للواجهة والخادم.',
  frontendTrack: {
    entryPoints: [
      'index.html (HTML5 Sovereign Shell, Metadata, Viewport Fit Cover)',
      'src/main.tsx (React 18 Strict Mode Root Mount)',
      'src/App.tsx (Application Orchestrator & View Switcher)',
    ],
    stylingAndDesignSystem: [
      'src/index.css (Tailwind CSS Directives, RTL Typography, Zero-Wasted-Pixel Grid)',
      'src/lib/platformIcons.tsx (Sovereign Lucide Icon Mappings & Visual Tokens)',
      'src/design-system/tokens.ts (Palette, Spacing Scales, Typography System)',
    ],
    manifestAndPwa: [
      'public/manifest.json (PWA Standalone Viewport Lock, Display Standalone)',
      'src/components/PwaInstallBanner.tsx (PWA Install Lifecycle Interceptor)',
    ],
    typeDeclarations: [
      'shared/index.ts (Isomorphic Contract Barrel Export)',
      'shared/types.ts & shared/types/index.ts (Canonical Platform Domain Types & Interfaces)',
      'src/types.ts & src/types/index.ts (Backward-Compatible Re-Export Shims)',
      'tsconfig.json (TypeScript Compiler Strict Constraints & Paths)',
      'eslint.config.js (SBC Boundary Guards for src/, shared/, and src/components/)',
      'vitest.config.ts (Test Runner Configuration)',
    ],
    buildAndAssets: [
      'vite.config.ts (Vite Bundler Configuration, Port 3000 Ingress)',
      'package.json (Frontend & Full-Stack Script Pipelines & Dependencies)',
    ],
  },
  backendTrack: {
    serverEntry: [
      'server.ts (Node Express Full-Stack Server, Port 3000 Ingress)',
      'server/db/drizzle.config.ts (Drizzle Kit PostgreSQL Configuration)',
      'server/firebase-admin.ts (Firebase Admin SDK Server Bootstrap)',
      'server/middleware/auth.ts (Express Firebase Bearer Token Verification Middleware)',
      'server/firebaseSyncRoute.ts (Firebase Authenticated User Sync Routes)',
      'package.json ("scripts": dev, build, start for container production)',
    ],
    securityAndHeaders: [
      'server.ts (CSP Directives, HSTS, X-Frame-Options, X-Content-Type-Options)',
      'server.ts (CORS Whitelist & Safe Reverse Proxy Configuration)',
      'server/governanceAuth.ts (HMAC-SHA256 Session Tokens, RBAC Guards & Revocation)',
      'server/identityAuthEngine.ts (scrypt Identity Auth, Registration & Lockout Engine)',
      'server/mfaEngine.ts (MFA OTP Challenge Lifecycle & Lockout Shield)',
    ],
    governanceAndRateLimiting: [
      'server/rateLimiter.ts (Per-Endpoint Token Bucket & IP Rate Limiting)',
      'server/aiGovernance.ts (AI Studio Ethical & Humanitarian Content Filter)',
      'server/aiAssistantRoutes.ts (Validated Gemini API Assistant Proxy Routes)',
      'server/governanceRoutes.ts (Admin Governance, Weights & Queue Routes)',
      'server/auditRoutes.ts (Chained Cryptographic Audit Ledger Routes)',
      'server/reportsRoutes.ts (Compliance Reports Submission & Moderation Routes)',
      'server/notificationsRoutes.ts (Role-Scoped Server Notifications Routes)',
      'server/mailerService.ts (Transactional Email & MFA Dispatch Service)',
      'server/sectorLifecycleRoutes.ts (Dalal & Raeda Lifecycle API Routes)',
      'server/sovereignTrustRoutes.ts (Sovereign Trust & Vault Seal Routes)',
      'server/translateRoutes.ts (Server-Side Translation Proxy Routes)',
      'server/unRadarRoutes.ts (SSRF-Safe UN ReliefWeb v2 Intelligence Proxy)',
      'server/v1Routes.ts (Core v1 Publishers, Visits & Profiles API Routes)',
      'server/v1ProposalRoutes.ts (Channel Update Proposals Routes)',
      'server/v1ProposalOps.ts (Proposal Approval & Merge Operations)',
      'server/v1ProposalSchemas.ts (Zod Schemas & Channel Text Sanitizers)',
    ],
    environmentDeclarations: [
      '.env.example (GEMINI_API_KEY, APP_URL, SQL_*, GOVERNANCE_*, SMTP_*, RELIEFWEB_APPNAME)',
      'metadata.json (Application Metadata, Major Capabilities, Request Permissions)',
    ],
  },
  dependencies: [
    'System Domains (All Feature Views and Routing)',
    'Database Domain (Data Contract Schemas)',
    'Supporting Technical Tools (API Adapters and Event Interceptors)',
  ],
};
