import express from 'express';
import compression from 'compression';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cron from 'node-cron';
import { isAiGovernanceEnabled } from './server/aiGovernance.ts';
import { registerAiAssistantRoutes } from './server/aiAssistantRoutes.ts';
import { registerTranslateRoutes } from './server/translateRoutes.ts';
import { registerUnRadarRoutes } from './server/unRadarRoutes.ts';
import {
  createRateLimiter,
  extractTrustedClientIp,
  getRateLimitConfig,
  resolveTrustProxyConfig,
} from './server/rateLimiter.ts';
import { probeDatabaseHealth } from './server/dbConfig.ts';
import { resolveCanonicalRestrictionTargetRole } from './shared/adminRestrictionPolicy.ts';
import {
  extractBearerToken,
  hydrateClaimedAdminCredentialFromCloudSql,
  isSessionSecretConfigured,
  purgeExpiredGovernancePinFailures,
  purgeExpiredIdentityAuthState,
  purgeExpiredRevokedTokens,
  registerAuthRoutes,
  requireGovernanceRoles,
  verifyServerToken,
} from './server/governanceAuth.ts';
import { purgeExpiredMfaChallenges } from './server/mfaEngine.ts';
import { registerAuditRoutes, hydrateAuditRecordsFromCloudSql } from './server/auditRoutes.ts';
import { registerGovernanceRoutes, hydrateFairWeightsFromCloudSql } from './server/governanceRoutes.ts';
import { purgeExpiredNotifications, registerNotificationsRoutes, hydrateNotificationsFromCloudSql } from './server/notificationsRoutes.ts';
import { registerReportsRoutes, hydrateReportsFromCloudSql, listServerReports } from './server/reportsRoutes.ts';
import { registerV1Routes } from './server/v1Routes.ts';
import { registerSovereignTrustRoutes } from './server/sovereignTrustRoutes.ts';
import { registerSectorLifecycleRoutes } from './server/sectorLifecycleRoutes.ts';
import { registerFirebaseUserRoutes } from './server/firebaseSyncRoute.ts';
import { registerAdminConsoleRoutes } from './server/adminConsoleRoutes.ts';
import { adminConsoleStore } from './server/adminConsoleStore.ts';
import { ensureCloudSqlHydrated } from './server/cloudSqlBridge.ts';
import { sectorLifecycleStore } from './server/sectorLifecycleStore.ts';
import { verificationQueueStore } from './server/verificationQueueStore.ts';
import { v1Store } from './server/v1Store.ts';
import { initialPublishers } from './src/data/seed/publishersData.ts';
import { initialVerificationQueue } from './src/data/seed/governanceData.ts';
import { initialDalalChannels, initialRaedaArchive } from './src/data/seed/sectorsData.ts';
import type { Publisher } from './src/types';

dotenv.config();

const _distPath = path.resolve(process.cwd(), 'dist');
const visitAntiFraudCache = new Map<string, number>();

async function startServer() {
  const app = express();
  const PORT = 3000;
  const trustProxyConfig = resolveTrustProxyConfig();

  app.disable('x-powered-by');
  app.set('trust proxy', trustProxyConfig.enabled ? trustProxyConfig.hops : false);
  app.use(compression());
  app.use(express.json());

  app.use((_req, res, next) => {
    const scriptSrc =
      process.env.NODE_ENV === 'production'
        ? "script-src 'self'"
        : "script-src 'self' 'unsafe-inline'";
    res.setHeader(
      'Content-Security-Policy',
      `default-src 'self'; ${scriptSrc}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https:; connect-src 'self'; object-src 'none'; base-uri 'self'`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use('/api/', createRateLimiter('generalApi'));

  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    try {
      ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
    } catch (err) {
      console.warn('Failed to initialize Gemini AI client:', err);
    }
  }

  app.get('/api/health', async (_req, res) => {
    const dbHealth = await probeDatabaseHealth();
    const rateLimitConfig = getRateLimitConfig('generalApi');
    res.json({
      status: 'ok',
      platform: 'Noor Al-Amani Platform (منصة نور الأماني)',
      architecture: 'Phase 2 Enterprise Production-Ready Architecture (NATVD v1.0)',
      database: {
        configured: dbHealth.isConfigured,
        connected: dbHealth.connected,
        driverAvailable: dbHealth.driverAvailable,
        storageMode: dbHealth.storageMode,
        status: dbHealth.status,
        hasDirectUrl: dbHealth.hasDirectUrl,
        provider: dbHealth.provider,
        maskedDatabaseUrl: dbHealth.maskedDatabaseUrl,
        maskedDirectUrl: dbHealth.maskedDirectUrl,
        latencyMs: dbHealth.latencyMs,
        diagnosticNote: dbHealth.diagnosticNote,
      },
      aiConfigured: !!ai,
      aiGovernanceEnabled: isAiGovernanceEnabled(),
      rateLimiting: {
        enabled: true,
        windowMs: rateLimitConfig.windowMs,
        maxRequestsPerWindow: rateLimitConfig.maxRequests,
      },
      securityPosture: {
        sessionSigningConfigured: isSessionSecretConfigured(),
        mfaRequiredForGovernance: true,
        xContentTypeOptions: 'nosniff',
        referrerPolicy: 'strict-origin-when-cross-origin',
        trustProxyEnabled: trustProxyConfig.enabled,
      },
      sweeper: {
        mode: process.env.NODE_ENV === 'production' ? 'in-process-interval+cloud-scheduler' : 'node-cron',
        intervalMinutes: 10,
      },
      timestamp: new Date().toISOString(),
    });
  });

  registerAiAssistantRoutes(app, { aiClient: ai });
  registerTranslateRoutes(app, { aiClient: ai });
  registerUnRadarRoutes(app);

  app.post('/api/visits/record', createRateLimiter('visitRecord'), (req, res) => {
    const rawPublisherId = req.body?.publisherId;
    const publisherId = typeof rawPublisherId === 'string' ? rawPublisherId.trim() : '';
    if (!publisherId || publisherId.length > 80) {
      return res.status(400).json({
        error: 'INVALID_PUBLISHER_ID',
        message: 'A valid publisherId string is required.',
      });
    }

    if (
      adminConsoleStore.hasActiveRestriction('PUBLISHER', publisherId, 'RESTRICT_REPORTS_VISITS') ||
      adminConsoleStore.hasActiveRestriction('PUBLISHER', publisherId, 'SUSPEND_ACCOUNT')
    ) {
      return res.status(403).json({
        error: 'VISITS_RESTRICTED_BY_GOVERNANCE',
        message: 'Visit tracking is restricted for this channel by an active governance policy.',
        incrementCount: false,
      });
    }

    const callerSession = verifyServerToken(extractBearerToken(req));
    if (callerSession && callerSession.role !== 'ADMIN') {
      const callerRole = resolveCanonicalRestrictionTargetRole(callerSession.role);
      const callerIds = [callerSession.sub, callerSession.recipientId].filter(
        (v): v is string => typeof v === 'string' && v.trim().length > 0
      );
      if (
        callerRole !== null &&
        callerIds.some(
          (id) =>
            adminConsoleStore.hasActiveRestriction(callerRole, id, 'SUSPEND_ACCOUNT') ||
            adminConsoleStore.hasActiveRestriction(callerRole, id, 'RESTRICT_REPORTS_VISITS')
        )
      ) {
        return res.status(403).json({
          error: 'ACCOUNT_RESTRICTED_REPORTS_VISITS',
          message: 'Your account is restricted from recording outbound visits.',
          incrementCount: false,
        });
      }
    }

    const ip = extractTrustedClientIp(req);
    const cacheKey = `${ip}_${publisherId}`;
    const now = Date.now();
    const lastVisitTime = visitAntiFraudCache.get(cacheKey) || 0;

    if (now - lastVisitTime < 180000) {
      return res.json({
        status: 'THROTTLED',
        message: 'Visit recorded locally, duplicate counter increment suppressed for anti-fraud accuracy.',
        incrementCount: false,
      });
    }

    visitAntiFraudCache.set(cacheKey, now);
    const persistedVisit = v1Store.recordVerifiedVisit(publisherId);
    sectorLifecycleStore.recordDalalVisit(publisherId);

    res.json({
      status: 'VERIFIED',
      incrementCount: true,
      publisherId,
      persistedInDirectory: persistedVisit.found,
      totalVisitsFromPlatform: persistedVisit.publisher?.totalVisitsFromPlatform,
      visitHash: `vhash-${now}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
    });
  });

  // Seed directory & verification queue once on startup when stores are empty (keeps test instances isolated)
  v1Store.seedPublishersIfEmpty(initialPublishers);
  verificationQueueStore.seedIfEmpty(initialVerificationQueue);
  verificationQueueStore.syncMissingPendingPublishers(v1Store.listAllPublishers());
  sectorLifecycleStore.seedIfEmpty(initialDalalChannels, initialRaedaArchive);

  // Lazy request-time Cloud SQL hydration (never touches pg.Pool during startup)
  app.use('/api/', async (req, _res, next) => {
    if (req.path === '/health') {
      next();
      return;
    }
    try {
      await ensureCloudSqlHydrated({
        hydrateV1: (data) => v1Store.hydrateFromSnapshot(data),
        hydrateAudit: (logs) => hydrateAuditRecordsFromCloudSql(logs as never),
        hydrateReports: (reps) => hydrateReportsFromCloudSql(reps as never),
        hydrateNotifications: (notifs) => hydrateNotificationsFromCloudSql(notifs as never),
        hydrateFairWeights: (weights) => hydrateFairWeightsFromCloudSql(weights as never),
        hydrateAdminClaim: (credential) => hydrateClaimedAdminCredentialFromCloudSql(credential),
      });
      await adminConsoleStore.hydrateFromCloudSql();
    } catch (err) {
      console.warn('[CloudSQL] Request hydration warning:', err);
    }
    next();
  });

  // Register Modular Role-Separated Governance & Domain Routes
  registerFirebaseUserRoutes(app);
  registerAuthRoutes(app);
  registerAuditRoutes(app);
  registerGovernanceRoutes(app);
  registerNotificationsRoutes(app);
  registerReportsRoutes(app);
  registerV1Routes(app);
  registerSovereignTrustRoutes(app);
  registerSectorLifecycleRoutes(app);
  registerAdminConsoleRoutes(app, {
    getReports: () => listServerReports() as never,
  });

  // Sovereign Cron Sweeper Engine (Protocol 20 — Real Expiration & Cache Cleanup)
  const schedulerMode =
    process.env.NODE_ENV === 'production' ? 'in-process-interval+cloud-scheduler' : 'node-cron';

  const runSovereignSweeperJob = () => {
    const startTime = Date.now();
    const now = Date.now();
    let purgedCacheEntries = 0;

    for (const [key, timestamp] of visitAntiFraudCache.entries()) {
      if (now - timestamp > 180000) {
        visitAntiFraudCache.delete(key);
        purgedCacheEntries++;
      }
    }

    const purgedNotifications = purgeExpiredNotifications(now);
    const purgedRevokedTokens = purgeExpiredRevokedTokens(now);
    const purgedPinLockouts = purgeExpiredGovernancePinFailures(now);
    const mfaCleanup = purgeExpiredMfaChallenges(now);
    const identityCleanup = purgeExpiredIdentityAuthState(now);
    const expiredRestrictions = adminConsoleStore.purgeExpiredRestrictions(now);
    sectorLifecycleStore.syncLifecycleFromPublishers(v1Store.listPublicPublishers() as Publisher[]);

    const cleanedRecordsCount =
      purgedCacheEntries +
      purgedNotifications +
      purgedRevokedTokens +
      purgedPinLockouts +
      mfaCleanup.purgedChallenges +
      mfaCleanup.clearedLockouts +
      identityCleanup.purgedChallenges +
      identityCleanup.clearedLockouts +
      expiredRestrictions;

    const executionTimeMs = Date.now() - startTime;

    return {
      status: 'SWEEPER_COMPLETED',
      schedulerMode,
      purgedCacheEntries,
      purgedNotifications,
      purgedRevokedTokens,
      purgedPinLockouts,
      purgedMfaChallenges: mfaCleanup.purgedChallenges,
      clearedMfaLockouts: mfaCleanup.clearedLockouts,
      purgedAuthChallenges: identityCleanup.purgedChallenges,
      clearedLoginLockouts: identityCleanup.clearedLockouts,
      cleanedRecordsCount,
      activeAntiFraudKeysRemaining: visitAntiFraudCache.size,
      executionTimeMs,
      timestamp: new Date().toISOString(),
      ssotReference: 'CMD-2026-0730-CRON-JOB-STERILIZATION-108',
      descriptionAr: 'تم تشغيل المكنسة البرمجية وتطهير كاش الزيارات والإشعارات والتوكنات والتحديات المنتهية فعلياً.',
    };
  };

  if (process.env.NODE_ENV !== 'production') {
    cron.schedule('0 3 * * *', () => {
      try { runSovereignSweeperJob(); } catch (e) { console.error(e); }
    });
    cron.schedule('*/10 * * * *', () => {
      try { runSovereignSweeperJob(); } catch (e) { console.error(e); }
    });
  } else {
    const prodSweeperTimer = setInterval(() => {
      try { runSovereignSweeperJob(); } catch (e) { console.error(e); }
    }, 10 * 60 * 1000);
    prodSweeperTimer.unref();
    console.log('[CRON] Production mode: in-process 10m sweeper active (.unref) alongside /api/cron/sweeper.');
  }

  // Strictly Fail-Closed Sweeper Endpoint (Requires ADMIN HMAC session token OR configured CRON_SECRET)
  app.post(
    '/api/cron/sweeper',
    requireGovernanceRoles(['ADMIN'], { allowCron: true, ssotReference: 'CMD-2026-0730-CRON-JOB-STERILIZATION-108' }),
    (_req, res) => {
      try {
        const report = runSovereignSweeperJob();
        res.json({
          status: 'success',
          schedulerMode: report.schedulerMode,
          cleanedRecordsCount: report.cleanedRecordsCount,
          purgedCacheEntries: report.purgedCacheEntries,
          activeAntiFraudKeysRemaining: report.activeAntiFraudKeysRemaining,
          executionTimeMs: report.executionTimeMs,
          timestamp: report.timestamp,
          ssotReference: report.ssotReference,
          descriptionAr: report.descriptionAr,
          details: report,
        });
      } catch (error: unknown) {
        console.error('[CRON ERROR] Sweeping failure:', error);
        res.status(500).json({ error: 'Internal server error during sweeping' });
      }
    }
  );

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(_distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(_distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Noor Al-Amani] Enterprise Phase 2 Production Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
