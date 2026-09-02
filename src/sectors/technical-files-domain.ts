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
      'src/types.ts (Platform Domain Types, Enums, Interfaces)',
      'src/types/index.ts (Type Barrel Export)',
      'tsconfig.json (TypeScript Compiler Strict Constraints & Paths)',
      'tsconfig.node.json (Node/Vite TS Config)',
    ],
    buildAndAssets: [
      'vite.config.ts (Vite Bundler Configuration, Port 3000 Ingress)',
      'package.json (Frontend Script Pipelines & Dependencies)',
    ],
  },
  backendTrack: {
    serverEntry: [
      'server.ts (Node Express Full-Stack Server, Port 3000 Ingress)',
      'package.json ("scripts": dev, build, start for container production)',
    ],
    securityAndHeaders: [
      'server.ts (CSP Directives, HSTS, X-Frame-Options, X-Content-Type-Options)',
      'server.ts (CORS Whitelist & Safe Reverse Proxy Configuration)',
    ],
    governanceAndRateLimiting: [
      'server/rateLimiter.ts (Per-Endpoint Token Bucket & IP Rate Limiting)',
      'server/aiGovernance.ts (AI Studio Ethical & Humanitarian Content Filter)',
    ],
    environmentDeclarations: [
      '.env.example (Environment Variables Declaration: GEMINI_API_KEY, NODE_ENV, PORT)',
      'metadata.json (Application Metadata, Major Capabilities, Request Permissions)',
    ],
  },
  dependencies: [
    'System Domains (All Feature Views and Routing)',
    'Database Domain (Data Contract Schemas)',
    'Supporting Technical Tools (API Adapters and Event Interceptors)',
  ],
};
