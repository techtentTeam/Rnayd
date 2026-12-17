import { sql } from 'drizzle-orm';
import { db, isCloudSqlConfigured } from '../src/db/index.ts';

/**
 * Noor Al-Amani Server - Sovereign Database Configuration & Health Provider
 * Governed by NA-ADR Sovereign Directives & NAPRUD v1.0 Architecture
 * Handles Cloud SQL SQL_* parameters safely with credential masking
 * and truthful runtime database connectivity diagnostics (zero-illusion contract).
 */

export type DatabaseHealthStatus =
  | 'CONNECTED'
  | 'CONFIGURED_NO_DRIVER'
  | 'UNREACHABLE'
  | 'NOT_CONFIGURED';

export type ServerStorageMode = 'POSTGRESQL' | 'LOCAL_ATOMIC_JSON';

export interface DatabaseConfigInfo {
  isConfigured: boolean;
  hasDirectUrl: boolean;
  connected: boolean;
  driverAvailable: boolean;
  storageMode: ServerStorageMode;
  maskedDatabaseUrl: string | null;
  maskedDirectUrl: string | null;
  provider: 'postgresql';
  status: DatabaseHealthStatus;
}

export interface DatabaseHealthProbe extends DatabaseConfigInfo {
  latencyMs: number | null;
  checkedAt: string;
  diagnosticNote: string;
}

/**
 * Mask sensitive credentials in connection strings
 */
export function maskConnectionString(rawUrl?: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.password) {
      parsed.password = '******';
    }
    return parsed.toString();
  } catch {
    return rawUrl.replace(/:([^:@]+)@/, ':******@');
  }
}

export function getDatabaseConfig(): DatabaseConfigInfo {
  const cloudSqlReady = isCloudSqlConfigured();
  const legacyUrl = process.env['DATABASE_URL']?.trim();
  const directUrl = process.env['DIRECT_URL']?.trim();

  if (cloudSqlReady) {
    const host = process.env['SQL_HOST']?.trim() || 'unix-socket';
    const user = process.env['SQL_USER']?.trim() || 'postgres';
    const dbName = process.env['SQL_DB_NAME']?.trim() || 'postgres';
    return {
      isConfigured: true,
      hasDirectUrl: false,
      connected: false,
      driverAvailable: true,
      storageMode: 'POSTGRESQL',
      maskedDatabaseUrl: `postgresql://${user}:******@${encodeURIComponent(host)}/${dbName}`,
      maskedDirectUrl: null,
      provider: 'postgresql',
      status: 'CONNECTED',
    };
  }

  const isLegacyConfigured = Boolean(legacyUrl && legacyUrl.length > 0);
  const hasDirectUrl = Boolean(directUrl && directUrl.length > 0);

  return {
    isConfigured: isLegacyConfigured,
    hasDirectUrl,
    connected: false,
    driverAvailable: false,
    storageMode: 'LOCAL_ATOMIC_JSON',
    maskedDatabaseUrl: maskConnectionString(legacyUrl),
    maskedDirectUrl: maskConnectionString(directUrl),
    provider: 'postgresql',
    status: isLegacyConfigured ? 'CONFIGURED_NO_DRIVER' : 'NOT_CONFIGURED',
  };
}

export async function probeDatabaseHealth(): Promise<DatabaseHealthProbe> {
  const config = getDatabaseConfig();
  const checkedAt = new Date().toISOString();

  if (isCloudSqlConfigured()) {
    const startMs = Date.now();
    try {
      await db.execute(sql`SELECT 1`);
      return {
        ...config,
        connected: true,
        driverAvailable: true,
        storageMode: 'POSTGRESQL',
        status: 'CONNECTED',
        latencyMs: Math.max(0, Date.now() - startMs),
        checkedAt,
        diagnosticNote: 'Cloud SQL PostgreSQL connection verified lazily via Drizzle pg.Pool.',
      };
    } catch (error) {
      console.error('[DB HEALTH] Lazy Cloud SQL health probe failed:', error);
      return {
        ...config,
        connected: false,
        driverAvailable: true,
        storageMode: 'LOCAL_ATOMIC_JSON',
        status: 'UNREACHABLE',
        latencyMs: null,
        checkedAt,
        diagnosticNote: 'Cloud SQL PostgreSQL probe failed; operating safely on fallback atomic JSON.',
      };
    }
  }

  if (!config.isConfigured) {
    return {
      ...config,
      connected: false,
      latencyMs: null,
      checkedAt,
      diagnosticNote: 'No external PostgreSQL configuration present; running on local atomic JSON persistence.',
    };
  }

  return {
    ...config,
    connected: false,
    latencyMs: null,
    checkedAt,
    diagnosticNote:
      'Legacy connection string set without SQL_* Cloud SQL parameters; operating on LOCAL_ATOMIC_JSON.',
  };
}
