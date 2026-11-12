/**
 * Noor Al-Amani Server - Sovereign Database Configuration & Health Provider
 * Governed by NA-ADR Sovereign Directives & NAPRUD v1.0 Architecture
 * Handles DATABASE_URL & DIRECT_URL environment variables safely with credential masking.
 */

export interface DatabaseConfigInfo {
  isConfigured: boolean;
  hasDirectUrl: boolean;
  maskedDatabaseUrl: string | null;
  maskedDirectUrl: string | null;
  provider: 'postgresql';
  status: 'CONNECTED_OR_CONFIGURED' | 'NOT_CONFIGURED';
}

/**
 * Mask sensitive credentials in connection strings (e.g. postgresql://user:pass@host:5432/db)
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
    // If not a standard URL, mask password-like fragments
    return rawUrl.replace(/:([^:@]+)@/, ':******@');
  }
}

export function getDatabaseConfig(): DatabaseConfigInfo {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const directUrl = process.env.DIRECT_URL?.trim();

  const isConfigured = Boolean(databaseUrl && databaseUrl.length > 0);
  const hasDirectUrl = Boolean(directUrl && directUrl.length > 0);

  return {
    isConfigured,
    hasDirectUrl,
    maskedDatabaseUrl: maskConnectionString(databaseUrl),
    maskedDirectUrl: maskConnectionString(directUrl),
    provider: 'postgresql',
    status: isConfigured ? 'CONNECTED_OR_CONFIGURED' : 'NOT_CONFIGURED',
  };
}
