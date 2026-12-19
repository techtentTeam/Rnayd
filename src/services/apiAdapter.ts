import {
  AuditLog,
  VerificationQueueItem,
  FairEngineWeights,
  Language,
  PlatformType,
  Publisher,
  RubricScores,
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  UserRole,
} from '../types';
import { cronSterilizationService } from './cronSterilizationService';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { governanceAuthService } from './governanceAuthService';
import {
  decideVerificationQueueItemOnServer,
  fetchVerificationQueueFromServer,
  syncVerificationQueueToServer,
  type DecideVerificationQueueParams,
  type DecideVerificationQueueResult,
  type FetchVerificationQueueResult,
} from './verificationQueueApi';

/**
 * Noor Al-Amani Platform - Decoupled Service Adapter Gateway (Protocol 16 & 88)
 * طبقة المحول البرمجي المحايد لإلغاء الاقتران القوي وتحقيق النزاهة الهندسية (NA-DECOUPLED-ADAPTER-001 v2.0)
 */

export interface RecordVisitPayload {
  publisherId: string;
  platform: string;
  targetUrl: string;
  supporterId?: string;
}

export interface RecordVisitResponse {
  success: boolean;
  status?: 'VERIFIED' | 'THROTTLED' | 'INVALID' | 'REJECTED' | 'QUEUED_OFFLINE';
  queuedOffline?: boolean;
  incrementCount?: boolean;
  totalVisitsFromPlatform?: number;
  message?: string;
  outboundUrl?: string;
  auditId?: string;
}

export interface SubmitReportPayload {
  publisherId: string;
  publisherName?: string;
  reporterType?: string;
  reporterName?: string;
  reason: string;
  details?: string;
  evidenceDetails?: string;
}

export interface SubmitReportResponse {
  success: boolean;
  reportId?: string;
  message?: string;
  error?: string;
}

export interface AiAssistantPayload {
  prompt: string;
  language?: Language;
  contextSector?: string;
}

export interface RuntimeSecurityPosture {
  httpsActive: boolean;
  protocol: string;
  sessionSigningConfigured: boolean;
  mfaRequiredForGovernance: boolean;
  xContentTypeOptions: string;
  referrerPolicy: string;
  sweeperScheduleMode: string;
  checkedAt: string;
  authoritySource: 'SOURCE_OF_TRUTH' | 'BROWSER_RUNTIME_FALLBACK';
  reachable: boolean;
}

export interface AiAssistantResponse {
  success: boolean;
  response?: string;
  text?: string;
  blockedByGovernance?: boolean;
  mode?: string;
  model?: string;
  language?: Language;
  error?: string;
}

export interface UnRadarServerFeed {
  success: boolean;
  sourceMode: 'LIVE_RELIEFWEB' | 'VERIFIED_SNAPSHOT';
  lastSyncedAt: string;
  upstreamStatus?: 'OK' | 'NOT_CONFIGURED' | 'UPSTREAM_ERROR';
  liveCount: number;
  alerts: UNAgencyAlert[];
  countryProfiles: Record<string, UNCountryEmergencyProfile>;
}

export interface StopwatchStatsRecord {
  completedSessions: number;
  totalDonatedMinutes: number;
  lastDonatedDate?: string;
  lastCompletedAt?: string;
  targetPublisherId?: string;
  targetPublisherName?: string;
  targetPublisherPlatform?: string;
}

// ---------------------------------------------------------------------------
// Protocol 16 SSOT Keys & Typed Contracts
// ---------------------------------------------------------------------------

const STORAGE_KEYS = {
  OFFLINE_QUEUE: 'noor_offline_queue',
  AUDIT_LOGS: 'noor_audit_logs',
  VERIFICATION_QUEUE: 'noor_verification_queue',
  SOVEREIGN_CERTS: 'noor_sovereign_certs',
} as const;

export interface OfflineQueueItem {
  url: string;
  method: string;
  headers?: Record<string, string>;
  body: unknown;
  idempotencyKey?: string;
  queuedAt: number;
  retryCount?: number;
}

export interface StoredSovereignCert {
  id: string;
  certificateNo: string;
  title: string;
  issueDate: string;
  issuer: string;
  status: 'verified';
  category: string;
  hashSignature: string;
  type: string;
  endorsedChannelId?: string;
  watermarkSeal: string;
}

// ---------------------------------------------------------------------------
// Protocol 16 Helpers: Safe Storage & Resilient HTTP Dispatchers
// ---------------------------------------------------------------------------

function getStoredJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStoredJson<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Guard against QuotaExceededError or disabled local storage
  }
}

async function postJson<T>(
  url: string,
  body: unknown,
  fallback: T,
  extraHeaders?: Record<string, string>
): Promise<T> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(extraHeaders || {}) },
      body: JSON.stringify(body),
    });
    return res.ok ? await res.json() : fallback;
  } catch {
    return fallback;
  }
}

function getGovernanceAuthHeader(): Record<string, string> {
  const token = governanceAuthService.getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Sovereign Api Adapter - Encapsulates all Network Protocols & Endpoint Locations
 * يغلف تفاصيل البروتوكولات والنهايات الطرفية لمنع الاقتران القوي
 */
export class SovereignServiceAdapter {
  private static instance: SovereignServiceAdapter;
  private isFlushingQueue: boolean = false;

  private constructor() {
    // Protocol 88 Connection Immunity: Auto-flush offline queue silently upon network recovery
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        void this.processOfflineQueue();
      });
    }
  }

  public static getInstance(): SovereignServiceAdapter {
    if (!SovereignServiceAdapter.instance) {
      SovereignServiceAdapter.instance = new SovereignServiceAdapter();
    }
    return SovereignServiceAdapter.instance;
  }

  // ---------------------------------------------------------------------------
  // Offline Sync Queue Management (Idempotency & Conflict Resolution)
  // ---------------------------------------------------------------------------

  private static readonly MAX_OFFLINE_QUEUE_SIZE = 50;
  private static readonly OFFLINE_QUEUE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
  private static readonly MAX_RETRIES = 3;

  private getOfflineQueue(): OfflineQueueItem[] {
    const rawQueue = getStoredJson<OfflineQueueItem[]>(STORAGE_KEYS.OFFLINE_QUEUE, []);
    const now = Date.now();
    // Drop expired requests older than 24 hours (Prevent stale replay hazard)
    return rawQueue.filter((req) => now - req.queuedAt < SovereignServiceAdapter.OFFLINE_QUEUE_TTL_MS);
  }

  public getOfflineQueueCount(): number {
    return this.getOfflineQueue().length;
  }

  private saveToOfflineQueue(request: Omit<OfflineQueueItem, 'queuedAt'>): void {
    if (typeof window === 'undefined') return;
    const queue = this.getOfflineQueue();
    if (request.idempotencyKey && queue.some((req) => req.idempotencyKey === request.idempotencyKey)) {
      return;
    }

    // Bounded queue: evict oldest if capacity exceeded (FIFO)
    let boundedQueue = queue;
    if (boundedQueue.length >= SovereignServiceAdapter.MAX_OFFLINE_QUEUE_SIZE) {
      boundedQueue = boundedQueue.slice(boundedQueue.length - SovereignServiceAdapter.MAX_OFFLINE_QUEUE_SIZE + 1);
    }

    setStoredJson(STORAGE_KEYS.OFFLINE_QUEUE, [
      ...boundedQueue,
      { ...request, queuedAt: Date.now(), retryCount: 0 },
    ]);

    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void this.processOfflineQueue();
    }
  }

  public async processOfflineQueue(): Promise<void> {
    if (this.isFlushingQueue || typeof window === 'undefined' || !navigator.onLine) return;
    this.isFlushingQueue = true;

    try {
      const queue = this.getOfflineQueue();
      if (queue.length === 0) return;

      // Drain queue to avoid race conditions during batch execution
      setStoredJson(STORAGE_KEYS.OFFLINE_QUEUE, []);
      const retryableRequests: OfflineQueueItem[] = [];

      for (const req of queue) {
        try {
          const res = await fetch(req.url, {
            method: req.method,
            headers: req.headers,
            body: JSON.stringify(req.body),
          });

          // Permanent 4xx client errors (excluding 429) should not be retried to prevent infinite loops
          if (!res.ok && res.status >= 400 && res.status < 500 && res.status !== 429) {
            console.warn(`[SOVP-4 Recovery] Dropping non-retryable client request (${res.status}):`, req.url);
            continue;
          }

          if (!res.ok) {
            throw new Error(`Server returned ${res.status}`);
          }
        } catch {
          const retries = (req.retryCount || 0) + 1;
          if (retries < SovereignServiceAdapter.MAX_RETRIES) {
            retryableRequests.push({ ...req, retryCount: retries });
          } else {
            console.warn('[SOVP-4 Recovery] Dead-Letter: Max retries exceeded for request:', req.url);
          }
        }
      }

      if (retryableRequests.length > 0) {
        const current = this.getOfflineQueue();
        const merged = [...current, ...retryableRequests].slice(0, SovereignServiceAdapter.MAX_OFFLINE_QUEUE_SIZE);
        setStoredJson(STORAGE_KEYS.OFFLINE_QUEUE, merged);
      }
    } finally {
      this.isFlushingQueue = false;
    }
  }

  // ---------------------------------------------------------------------------
  // Core Sovereign Operations
  // ---------------------------------------------------------------------------

  /**
   * Record Outbound Visit (Supporter Sector)
   */
  public async recordOutboundVisit(payload: RecordVisitPayload): Promise<RecordVisitResponse> {
    // Protocol Integrity & Sovereign 6-Invariant Link Verification
    const verification = sanitizeAndVerifyOutboundUrl(payload.targetUrl, payload.platform as PlatformType);
    if (!verification.isValid || !verification.safeUrl) {
      console.warn(`[SOVP-SEC-OUTBOUND] Blocked malicious/invalid outbound record:`, payload.targetUrl, verification.violationType);
      return { success: false, message: verification.errorAr || 'Invalid outbound link' };
    }

    const safeTargetUrl = verification.safeUrl;
    const sanitizedPayload = { ...payload, targetUrl: safeTargetUrl };
    // Hourly time-windowed idempotency key to prevent offline replay attacks:
    // format: visit-${publisherId}-${supporterId}-${YYYY-MM-DD-HH}
    const d = new Date();
    const year = d.getUTCFullYear();
    const month = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    const hour = String(d.getUTCHours()).padStart(2, '0');
    const supporterTag = payload.supporterId || 'anon';
    const idempotencyKey = `visit-${payload.publisherId}-${supporterTag}-${year}-${month}-${day}-${hour}`;
    const requestConfig = {
      url: '/api/visits/record',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Idempotency-Key': idempotencyKey },
      body: { ...sanitizedPayload, idempotencyKey },
      idempotencyKey,
    };

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      this.saveToOfflineQueue(requestConfig);
      return {
        success: false,
        queuedOffline: true,
        outboundUrl: safeTargetUrl,
        status: 'QUEUED_OFFLINE',
        incrementCount: false,
        message: 'Offline: visit queued for server verification.',
      };
    }

    try {
      const res = await fetch(requestConfig.url, {
        method: requestConfig.method,
        headers: requestConfig.headers,
        body: JSON.stringify(requestConfig.body),
      });
      void this.processOfflineQueue();
      if (res.ok) {
        const data = await res.json();
        return {
          success: true,
          outboundUrl: safeTargetUrl,
          status: data.status,
          incrementCount: data.incrementCount ?? true,
          totalVisitsFromPlatform:
            typeof data.totalVisitsFromPlatform === 'number' ? data.totalVisitsFromPlatform : undefined,
          message: data.message,
        };
      }
      const errData = await res.json().catch(() => ({}));
      return {
        success: false,
        outboundUrl: safeTargetUrl,
        status: res.status === 429 ? 'THROTTLED' : 'REJECTED',
        incrementCount: false,
        message:
          typeof errData?.message === 'string'
            ? errData.message
            : `Visit verification rejected by server (${res.status})`,
      };
    } catch {
      this.saveToOfflineQueue(requestConfig);
      return {
        success: false,
        queuedOffline: true,
        outboundUrl: safeTargetUrl,
        status: 'QUEUED_OFFLINE',
        incrementCount: false,
        message: 'Network unavailable: visit queued for server verification.',
      };
    }
  }

  /**
   * Submit Humanitarian Governance Report (Publisher/Auditor Sector)
   */
  public async submitReport(payload: SubmitReportPayload): Promise<SubmitReportResponse> {
    const unifiedPayload = {
      ...payload,
      evidenceDetails: payload.evidenceDetails ?? payload.details ?? '',
      details: payload.details ?? payload.evidenceDetails ?? '',
    };
    try {
      const res = await fetch('/api/reports/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(unifiedPayload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          error: typeof data?.error === 'string' ? data.error : `HTTP_${res.status}`,
          message:
            typeof data?.message === 'string'
              ? data.message
              : `Server rejected report submission (${res.status}).`,
        };
      }
      return {
        success: Boolean(data?.success ?? true),
        reportId: typeof data?.reportId === 'string' ? data.reportId : undefined,
        message: typeof data?.message === 'string' ? data.message : undefined,
      };
    } catch {
      return {
        success: false,
        error: 'NETWORK_ERROR',
        message: 'Report submission failed: unable to reach governance server.',
      };
    }
  }

  /**
   * Resolve Governance Report (Admin / Auditor Only)
   */
  public async resolveReport(reportId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(reportId)}/resolve`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getGovernanceAuthHeader() },
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return { success: false, error: err.error || `HTTP_${res.status}` };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }

  /**
   * Query AI Humanitarian Assistant (AI Governance Sector)
   * Preserves all 15 UI languages and reconciles { response, text } server responses.
   */
  public async queryAiAssistant(payload: AiAssistantPayload): Promise<AiAssistantResponse> {
    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: payload.prompt,
          language: payload.language || 'ar',
          lang: payload.language || 'ar',
          ...(payload.contextSector ? { contextSector: payload.contextSector, context: payload.contextSector } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          error: typeof data?.error === 'string' ? data.error : `HTTP_${res.status}`,
        };
      }
      const replyText =
        typeof data?.response === 'string'
          ? data.response
          : typeof data?.text === 'string'
          ? data.text
          : '';
      return {
        success: data?.success !== false,
        response: replyText,
        text: replyText,
        blockedByGovernance: Boolean(data?.blockedByGovernance),
        mode: typeof data?.mode === 'string' ? data.mode : undefined,
        model: typeof data?.model === 'string' ? data.model : undefined,
        language: data?.language,
        error: typeof data?.error === 'string' ? data.error : undefined,
      };
    } catch {
      return { success: false, error: 'AI_ASSISTANT_UNAVAILABLE' };
    }
  }

  /**
   * Sync Sovereign Audit Log (SSOT Governance Ledger)
   */
  public async syncAuditLog(log: AuditLog): Promise<{ success: boolean; logId: string }> {
    const existing = getStoredJson<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    const rotated = [log, ...existing.filter((item) => item.id !== log.id)].slice(0, 200);
    setStoredJson(STORAGE_KEYS.AUDIT_LOGS, rotated);

    const privilegedToken =
      governanceAuthService.getAuthToken('ADMIN') || governanceAuthService.getAuthToken('AUDITOR');
    if (privilegedToken) {
      postJson('/api/audit-log', log, null, {
        Authorization: `Bearer ${privilegedToken}`,
      }).catch((err) => {
        console.error('Error in Noor Al-Amani Module: Audit Log Background Sync Failed', err);
      });
    }
    return { success: true, logId: log.id };
  }

  /**
   * Fetch Sovereign Audit Logs from Ledger
   */
  public async fetchAuditLogs(limit?: number): Promise<{
    status: string;
    totalRecords: number;
    logs: AuditLog[];
  }> {
    const localFallback = getStoredJson<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    try {
      const res = await fetch('/api/audit/logs', {
        headers: getGovernanceAuthHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        const logs = Array.isArray(data.logs) ? (limit ? data.logs.slice(0, limit) : data.logs) : localFallback;
        return {
          status: 'ok',
          totalRecords: data.totalRecords ?? logs.length,
          logs,
        };
      }
      return { status: res.status === 401 || res.status === 403 ? 'unauthorized' : 'fallback', totalRecords: localFallback.length, logs: limit ? localFallback.slice(0, limit) : localFallback };
    } catch {
      return { status: 'offline', totalRecords: localFallback.length, logs: limit ? localFallback.slice(0, limit) : localFallback };
    }
  }

  /**
   * Independently Verify Sovereign Cryptographic Audit Ledger
   */
  public async verifyAuditLedger(): Promise<{
    verified: boolean;
    chainLength: number;
    message: string;
    genesisRootHash?: string;
    error?: string;
  }> {
    try {
      const res = await fetch('/api/audit/verify', {
        headers: getGovernanceAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
      const err = await res.json().catch(() => ({}));
      return {
        verified: false,
        chainLength: 0,
        message: err.message || 'Verification rejected by server ledger',
        error: err.error,
      };
    } catch {
      return {
        verified: false,
        chainLength: 0,
        error: 'NETWORK_ERROR',
        message: 'Audit ledger server unreachable; cryptographic chain could not be verified.',
      };
    }
  }

  /**
   * Fetch Public Publishers Directory from Server SSOT
   */
  public async fetchPublicPublishers(): Promise<{
    status: string;
    publishers?: Publisher[];
    fairWeights?: FairEngineWeights;
    rankingAuthority?: string;
    authoritySource?: string;
    timestamp?: string;
  }> {
    try {
      const res = await fetch('/api/v1/publishers');
      if (res.ok) {
        const data = await res.json();
        return {
          status: data.status || 'ok',
          publishers: Array.isArray(data.publishers) ? data.publishers : [],
          fairWeights: data.fairWeights,
          rankingAuthority: data.rankingAuthority,
          authoritySource: data.authoritySource,
          timestamp: data.timestamp,
        };
      }
      return { status: 'error', authoritySource: 'LOCAL_FALLBACK' };
    } catch {
      return { status: 'offline', authoritySource: 'LOCAL_OFFLINE_CACHE' };
    }
  }

  /**
   * Sync Admin Governance Status (Verification Approval / Dormant Reactivation) to Server SSOT
   */
  public async syncPublisherGovernanceStatus(
    publisherId: string,
    payload: {
      status: Publisher['status'];
      verificationLevel?: Publisher['verificationLevel'];
      lifecycleStage?: Publisher['lifecycleStage'];
      trustScore?: number;
      rubricScores?: RubricScores;
      dormantReason?: string | null;
      lastPublishDate?: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...getGovernanceAuthHeader(),
      };
      const res = await fetch(`/api/v1/publishers/${encodeURIComponent(publisherId)}/governance-status`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return { success: false, error: errData.error || `HTTP_${res.status}` };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }

  /**
   * Fetch Current FairEngine Weights from Authority
   */
  public async fetchFairEngineWeights(): Promise<{
    status: string;
    weights?: FairEngineWeights;
    authoritySource?: string;
    timestamp?: string;
  }> {
    try {
      const res = await fetch('/api/governance/fair-weights', {
        headers: getGovernanceAuthHeader(),
      });
      if (res.ok) {
        return await res.json();
      }
      return { status: 'error', authoritySource: 'LOCAL_FALLBACK' };
    } catch {
      return { status: 'offline', authoritySource: 'LOCAL_OFFLINE_CACHE' };
    }
  }

  /**
   * Fetch Authoritative Verification Queue from Server SSOT
   */
  public async fetchVerificationQueue(): Promise<FetchVerificationQueueResult> {
    return fetchVerificationQueueFromServer();
  }

  /**
   * Atomic Verification Queue Decision (Updates Queue + Publisher on Server)
   */
  public async decideVerificationQueueItem(
    params: DecideVerificationQueueParams
  ): Promise<DecideVerificationQueueResult> {
    return decideVerificationQueueItemOnServer(params);
  }

  /**
   * Sync Verification Queue State (Revision-Guarded)
   */
  public async syncVerificationQueue(
    queue: VerificationQueueItem[],
    options: { expectedRevision?: number } = {}
  ): Promise<{
    success: boolean;
    conflict?: boolean;
    revision?: number;
    items?: VerificationQueueItem[];
    error?: string;
  }> {
    return syncVerificationQueueToServer(queue, options);
  }

  /**
   * Update FairEngine Weights with Sovereign Audit Chaining (SOVP-INT-FAIRSCORE-001)
   */
  public async updateFairEngineWeights(
    newWeights: FairEngineWeights,
    oldWeights: FairEngineWeights,
    reason: string
  ): Promise<{ success: boolean; auditRecordId?: string; error?: string }> {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...getGovernanceAuthHeader(),
      };

      const res = await fetch('/api/governance/fair-weights', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ newWeights, oldWeights, reason }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        return { success: false, error: errorData.error || 'Failed to update weights on server' };
      }

      const data = await res.json();
      return { success: true, auditRecordId: data.auditRecordId };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown network error';
      return { success: false, error: msg };
    }
  }

  /**
   * Fetch Real Runtime Transport & Governance Security Posture from /api/health
   */
  public async fetchSecurityPosture(): Promise<RuntimeSecurityPosture> {
    const browserProtocol =
      typeof window !== 'undefined' && window.location?.protocol
        ? window.location.protocol.replace(':', '').toUpperCase()
        : 'HTTPS';
    const isBrowserHttps = browserProtocol === 'HTTPS';

    try {
      const res = await fetch('/api/health');
      if (res.ok) {
        const data = await res.json();
        const srvPosture = data?.securityPosture || {};
        return {
          httpsActive: isBrowserHttps,
          protocol: isBrowserHttps ? 'HTTPS / TLS (Edge-Terminated)' : `${browserProtocol} (Local/Unencrypted Transport)`,
          sessionSigningConfigured: Boolean(srvPosture.sessionSigningConfigured),
          mfaRequiredForGovernance: srvPosture.mfaRequiredForGovernance !== false,
          xContentTypeOptions: String(srvPosture.xContentTypeOptions || 'nosniff'),
          referrerPolicy: String(srvPosture.referrerPolicy || 'strict-origin-when-cross-origin'),
          sweeperScheduleMode: String(data?.sweeper?.mode || 'in-process-interval'),
          checkedAt: String(data?.timestamp || new Date().toISOString()),
          authoritySource: 'SOURCE_OF_TRUTH',
          reachable: true,
        };
      }
    } catch {
      // Fallback below with reachable: false
    }

    return {
      httpsActive: isBrowserHttps,
      protocol: isBrowserHttps ? 'HTTPS / TLS (Browser Transport)' : `${browserProtocol} (Local/Unencrypted Transport)`,
      sessionSigningConfigured: false,
      mfaRequiredForGovernance: true,
      xContentTypeOptions: 'unknown',
      referrerPolicy: 'unknown',
      sweeperScheduleMode: 'unknown',
      checkedAt: new Date().toISOString(),
      authoritySource: 'BROWSER_RUNTIME_FALLBACK',
      reachable: false,
    };
  }

  /**
   * Sovereign Cron Sweeper Trigger (المكنسة البرمجية لتطهير السجلات العالقة)
   */
  public async triggerCronSweeper(): Promise<{
    status: string;
    serverSynced: boolean;
    cleanedRecordsCount: number;
    purgedCacheEntries: number;
    localCleanedCount: number;
    activeAntiFraudKeysRemaining: number;
    executionTimeMs: number;
    timestamp: string;
    ssotReference: string;
    descriptionAr: string;
    schedulerMode?: string;
    details?: Record<string, unknown>;
    error?: string;
  }> {
    const localReport = await cronSterilizationService.executeSterilizationCycle();
    const localCleaned = localReport.totalCleanedCount;

    const buildLocalResult = (status: string, descriptionAr: string, error?: string) => ({
      status,
      serverSynced: false,
      cleanedRecordsCount: localCleaned,
      purgedCacheEntries: 0,
      localCleanedCount: localCleaned,
      activeAntiFraudKeysRemaining: 0,
      executionTimeMs: localReport.durationMs,
      timestamp: new Date(localReport.timestamp).toISOString(),
      ssotReference: 'CMD-2026-0730-CRON-JOB-STERILIZATION-108',
      descriptionAr,
      details: {
        browserLocal: localReport,
      },
      ...(error ? { error } : {}),
    });

    try {
      const token = governanceAuthService.getAuthToken('ADMIN');
      if (!token) {
        return buildLocalResult(
          'LOCAL_ONLY',
          'تم تنظيف مفاتيح المتصفح المحلية فقط؛ تعذّر تشغيل مكنسة الخادم لعدم توفر جلسة مشرف موثقة.',
          'ADMIN_SESSION_REQUIRED'
        );
      }

      const res = await fetch('/api/cron/sweeper', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });

      if (res.ok) {
        const cloudData = await res.json();
        const serverCleaned = Number(cloudData.cleanedRecordsCount ?? cloudData.purgedCacheEntries ?? 0);
        return {
          status: cloudData.status || 'success',
          serverSynced: true,
          cleanedRecordsCount: serverCleaned + localCleaned,
          purgedCacheEntries: Number(cloudData.purgedCacheEntries ?? 0),
          localCleanedCount: localCleaned,
          activeAntiFraudKeysRemaining: Number(cloudData.activeAntiFraudKeysRemaining ?? 0),
          executionTimeMs: Number(cloudData.executionTimeMs || 0) + localReport.durationMs,
          timestamp: cloudData.timestamp || new Date().toISOString(),
          ssotReference: cloudData.ssotReference || 'CMD-2026-0730-CRON-JOB-STERILIZATION-108',
          descriptionAr:
            cloudData.descriptionAr ||
            'تم تشغيل المكنسة البرمجية على الخادم والمتصفح وتطهير السجلات المنتهية بنجاح.',
          schedulerMode: cloudData.schedulerMode,
          details: {
            ...(cloudData.details || {}),
            browserLocal: localReport,
          },
        };
      }

      const errData = await res.json().catch(() => ({}));
      return buildLocalResult(
        'SERVER_REJECTED',
        `تم تنظيف المتصفح محلياً فقط؛ رفض الخادم تشغيل المكنسة (${errData.error || `HTTP_${res.status}`}).`,
        errData.error || `HTTP_${res.status}`
      );
    } catch {
      return buildLocalResult(
        'SERVER_UNREACHABLE',
        'تم تنظيف المتصفح محلياً فقط؛ تعذّر الوصول إلى خادم المكنسة البرمجية.',
        'NETWORK_ERROR'
      );
    }
  }

  /**
   * Sync Jasmine Endorsement / Traffic Boost directly to Server Sovereign Trust Ledger
   */
  public async syncJasmineToVault(payload: {
    celebrityId: string;
    celebrityName: string;
    endorsedCampaign?: string;
    isGhostMode?: boolean;
  }): Promise<{
    success: boolean;
    certificateId?: string;
    recordNo?: string;
    sealHash?: string;
    hmacSignature?: string;
    error?: string;
  }> {
    const { vaultV1Api } = await import('./vaultV1Api');
    return vaultV1Api.syncJasmineToVault('CELEBRITY', payload, payload.celebrityId);
  }

  private async resolveNotificationAuthHeader(role?: string, recipientId?: string): Promise<string | null> {
    if (!role || role === 'VISITOR') {
      return null;
    }
    if (role === 'ALL') {
      return governanceAuthService.getAuthToken();
    }
    const typedRole = role as UserRole;
    if (governanceAuthService.isProtectedRole(typedRole)) {
      return governanceAuthService.getAuthToken(typedRole);
    }
    return governanceAuthService.ensureScopedSession(typedRole, recipientId);
  }

  public async fetchNotifications(
    role?: string,
    recipientId?: string,
    options?: { isGuestMode?: boolean }
  ): Promise<{ success: boolean; notifications: unknown[] }> {
    try {
      const effectiveRole = options?.isGuestMode || role === 'VISITOR' ? 'VISITOR' : role;
      if (effectiveRole === 'VISITOR') {
        const res = await fetch('/api/notifications?role=VISITOR');
        if (res.ok) {
          const data = await res.json();
          return { success: true, notifications: Array.isArray(data.notifications) ? data.notifications : [] };
        }
        return { success: false, notifications: [] };
      }

      const token = await this.resolveNotificationAuthHeader(effectiveRole, recipientId);
      const params = new URLSearchParams();
      if (token && effectiveRole) params.set('role', effectiveRole);
      if (token && recipientId) params.set('recipientId', recipientId);
      const headers: Record<string, string> = {};
      if (token) headers.Authorization = `Bearer ${token}`;

      const qs = params.toString();
      const res = await fetch(qs ? `/api/notifications?${qs}` : '/api/notifications', { headers });
      if (res.ok) {
        const data = await res.json();
        return { success: true, notifications: Array.isArray(data.notifications) ? data.notifications : [] };
      }
      return { success: false, notifications: [] };
    } catch {
      return { success: false, notifications: [] };
    }
  }

  public async pushNotification(notif: Record<string, unknown>): Promise<void> {
    const targetRole = typeof notif.targetRole === 'string' ? notif.targetRole : undefined;
    const recipientId = typeof notif.recipientId === 'string' ? notif.recipientId : undefined;
    const token =
      governanceAuthService.getAuthToken('ADMIN') ||
      (await this.resolveNotificationAuthHeader(targetRole, recipientId));
    if (!token) return;
    await postJson('/api/notifications', notif, null, { Authorization: `Bearer ${token}` });
  }

  public async dispatchAdminNotification(notif: {
    title: string;
    body: string;
    targetRole: 'VISITOR' | 'ALL' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'SPONSOR' | 'AUDITOR' | 'SUPPORTER';
    type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';
    actionTab?: string;
    actionLabelAr?: string;
    actionLabelEn?: string;
  }): Promise<{ success: boolean; notification?: unknown; error?: string }> {
    const token = governanceAuthService.getAuthToken('ADMIN');
    if (!token) {
      return { success: false, error: 'ADMIN_SESSION_REQUIRED' };
    }
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(notif),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          success: false,
          error: typeof data?.message === 'string' ? data.message : `HTTP_${res.status}`,
        };
      }
      return { success: true, notification: data?.notification };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  }

  public async markNotificationsRead(payload: { id?: string; role?: string; recipientId?: string }): Promise<void> {
    try {
      const token = await this.resolveNotificationAuthHeader(payload.role, payload.recipientId);
      if (!token) return;
      await fetch('/api/notifications/read', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Resilient offline fallback handled in local state
    }
  }

  public async clearServerNotifications(role?: string, recipientId?: string): Promise<void> {
    try {
      const token = await this.resolveNotificationAuthHeader(role, recipientId);
      if (!token) return;
      const params = new URLSearchParams();
      if (role) params.set('role', role);
      if (recipientId) params.set('recipientId', recipientId);
      await fetch(`/api/notifications?${params.toString()}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // Resilient offline fallback handled in local state
    }
  }

  /**
   * Fetch UN Radar Crisis Intelligence from server proxy (/api/v1/un-radar)
   */
  public async fetchUnRadarIntelligence(forceRefresh = false): Promise<UnRadarServerFeed | null> {
    try {
      const endpoint = forceRefresh ? '/api/v1/un-radar?refresh=1' : '/api/v1/un-radar';
      const res = await fetch(endpoint);
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data?.alerts)) return null;
      return {
        success: true,
        sourceMode: data.sourceMode === 'LIVE_RELIEFWEB' ? 'LIVE_RELIEFWEB' : 'VERIFIED_SNAPSHOT',
        lastSyncedAt: typeof data.lastSyncedAt === 'string' ? data.lastSyncedAt : new Date().toISOString(),
        upstreamStatus: data.upstreamStatus,
        liveCount: typeof data.liveCount === 'number' ? data.liveCount : 0,
        alerts: data.alerts,
        countryProfiles:
          data.countryProfiles && typeof data.countryProfiles === 'object' ? data.countryProfiles : {},
      };
    } catch {
      return null;
    }
  }

  private getAuthenticatedSupporterToken(): string | null {
    return (
      governanceAuthService.getAuthToken('CONTENT_SUPPORTER') ||
      governanceAuthService.getAuthToken('SUPPORTER') ||
      governanceAuthService.getAuthToken('CELEBRITY')
    );
  }

  public async fetchStopwatchStats(): Promise<{ success: boolean; stats?: StopwatchStatsRecord }> {
    const token = this.getAuthenticatedSupporterToken();
    if (!token) return { success: false };
    try {
      const res = await fetch('/api/v1/profile/stopwatch', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return { success: false };
      const data = await res.json();
      if (!data?.stats || typeof data.stats !== 'object') return { success: false };
      return { success: true, stats: data.stats as StopwatchStatsRecord };
    } catch {
      return { success: false };
    }
  }

  public async recordStopwatchSession(payload: {
    sessionMinutes: number;
    targetPublisherId?: string;
    targetPublisherName?: string;
    targetPublisherPlatform?: string;
  }): Promise<{ success: boolean; stats?: StopwatchStatsRecord }> {
    const token = this.getAuthenticatedSupporterToken();
    if (!token) return { success: false };
    try {
      const res = await fetch('/api/v1/profile/stopwatch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return { success: false };
      const data = await res.json();
      if (!data?.stats || typeof data.stats !== 'object') return { success: false };
      return { success: true, stats: data.stats as StopwatchStatsRecord };
    } catch {
      return { success: false };
    }
  }
}

export const apiAdapter = SovereignServiceAdapter.getInstance();
