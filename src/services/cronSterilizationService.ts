/**
 * Noor Al-Amani Platform - Sovereign Cron Sterilization & Database Cleaning Engine
 * المكنسة البرمجية وتطهير البيانات والسجلات العالقة تلقائياً (CMD-2026-0730-CRON-JOB-STERILIZATION-108 v1.0)
 */

import { eventBus } from './eventBus';

export interface SterilizationReport {
  id: string;
  timestamp: number;
  clearedSessionsCount: number;
  purgedTempKeysCount: number;
  purgedStaleAuditLogs: number;
  totalCleanedCount: number;
  status: 'COMPLETED_CLEAN' | 'PARTIAL' | 'FAILED';
  durationMs: number;
}

const SESSION_STORAGE_KEYS = ['noor_governance_session_token', 'noor_scoped_session_token'] as const;
const MAX_LOCAL_AUDIT_CACHE = 200;

export class CronSterilizationService {
  private static instance: CronSterilizationService;
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private lastReport: SterilizationReport | null = null;
  private isRunning: boolean = false;

  private constructor() {}

  public static getInstance(): CronSterilizationService {
    if (!CronSterilizationService.instance) {
      CronSterilizationService.instance = new CronSterilizationService();
    }
    return CronSterilizationService.instance;
  }

  /**
   * Initializes the background Cron job for database and local state sterilization
   * @param intervalMs Cycle interval in milliseconds (default: 15 minutes)
   */
  public startBackgroundSterilization(intervalMs: number = 15 * 60 * 1000): void {
    if (this.intervalId) return;

    setTimeout(() => {
      this.executeSterilizationCycle().catch((err) => {
        console.error("Error in Noor Al-Amani Module:", err);
      });
    }, 5000);

    this.intervalId = setInterval(() => {
      this.executeSterilizationCycle().catch((err) => {
        console.error("Error in Noor Al-Amani Module:", err);
      });
    }, intervalMs);
  }

  /**
   * Stops the background cron schedule
   */
  public stopBackgroundSterilization(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Executes a real local browser storage & session sterilization pass
   */
  public async executeSterilizationCycle(): Promise<SterilizationReport> {
    if (this.isRunning) {
      return (
        this.lastReport || {
          id: 'STERILIZE-RUNNING',
          timestamp: Date.now(),
          clearedSessionsCount: 0,
          purgedTempKeysCount: 0,
          purgedStaleAuditLogs: 0,
          totalCleanedCount: 0,
          status: 'COMPLETED_CLEAN',
          durationMs: 0,
        }
      );
    }

    this.isRunning = true;
    const startTime = Date.now();
    const now = startTime;

    let clearedSessions = 0;
    let purgedTempKeys = 0;
    let purgedLogs = 0;

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        // 1. Remove explicit temp/expired cache keys + legacy activity storage migrated to sessionStorage
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('temp_') || key.startsWith('cache_expired_'))) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));
        for (const legacyKey of ['noor_amani_sovereign_notifications_v1', 'noor_stopwatch_stats']) {
          if (localStorage.getItem(legacyKey) !== null) {
            localStorage.removeItem(legacyKey);
            keysToRemove.push(legacyKey);
          }
        }
        purgedTempKeys = keysToRemove.length;

        // 2. Evict expired browser session records
        for (const sessKey of SESSION_STORAGE_KEYS) {
          const rawSess = localStorage.getItem(sessKey);
          if (!rawSess) continue;
          try {
            const parsed = JSON.parse(rawSess) as { timestamp?: number; expiresAt?: number };
            const ttlFallbackMs = 2 * 60 * 60 * 1000;
            const expired =
              (typeof parsed.expiresAt === 'number' && now > parsed.expiresAt) ||
              (typeof parsed.timestamp === 'number' && !parsed.expiresAt && now - parsed.timestamp > ttlFallbackMs);
            if (expired) {
              localStorage.removeItem(sessKey);
              clearedSessions++;
            }
          } catch {
            localStorage.removeItem(sessKey);
            clearedSessions++;
          }
        }
        if (clearedSessions > 0 && window.sessionStorage) {
          window.sessionStorage.removeItem('noor_amani_sovereign_notifications_v1');
          window.sessionStorage.removeItem('noor_stopwatch_stats');
        }

        // 3. Prune stale local audit cache entries beyond bounded cap
        const rawLogs = localStorage.getItem('noor_audit_logs');
        if (rawLogs) {
          try {
            const parsedLogs = JSON.parse(rawLogs);
            if (Array.isArray(parsedLogs) && parsedLogs.length > MAX_LOCAL_AUDIT_CACHE) {
              purgedLogs = parsedLogs.length - MAX_LOCAL_AUDIT_CACHE;
              localStorage.setItem('noor_audit_logs', JSON.stringify(parsedLogs.slice(0, MAX_LOCAL_AUDIT_CACHE)));
            }
          } catch {
            // Leave malformed manual test entries untouched unless explicitly reset
          }
        }
      }

      const durationMs = Date.now() - startTime;
      const totalCleanedCount = clearedSessions + purgedTempKeys + purgedLogs;

      const report: SterilizationReport = {
        id: `STERILIZE-${Date.now()}`,
        timestamp: Date.now(),
        clearedSessionsCount: clearedSessions,
        purgedTempKeysCount: purgedTempKeys,
        purgedStaleAuditLogs: purgedLogs,
        totalCleanedCount,
        status: 'COMPLETED_CLEAN',
        durationMs,
      };

      this.lastReport = report;

      eventBus.publish('AUDIT_LOG_ADDED', {
        id: report.id,
        timestamp: new Date(report.timestamp).toISOString(),
        action: 'DATABASE_STERILIZATION_CRON',
        actor: 'Sovereign_Cron_Sweeper',
        details: `Cleaned ${clearedSessions} expired sessions, ${purgedTempKeys} temp keys, pruned ${purgedLogs} stale audit entries in ${durationMs}ms`,
      });

      return report;
    } catch (error) {
      console.error('Sterilization Engine Error:', error);
      const errorReport: SterilizationReport = {
        id: `STERILIZE-ERR-${Date.now()}`,
        timestamp: Date.now(),
        clearedSessionsCount: 0,
        purgedTempKeysCount: 0,
        purgedStaleAuditLogs: 0,
        totalCleanedCount: 0,
        status: 'FAILED',
        durationMs: Date.now() - startTime,
      };
      this.lastReport = errorReport;
      return errorReport;
    } finally {
      this.isRunning = false;
    }
  }

  public getLastReport(): SterilizationReport | null {
    return this.lastReport;
  }
}

export const cronSterilizationService = CronSterilizationService.getInstance();
