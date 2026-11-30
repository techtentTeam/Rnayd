export interface ConcurrencyCheckResult {
  ok: boolean;
  statusCode?: 409 | 412;
  error?: 'VERSION_CONFLICT';
  currentVersion: number;
  currentETag: string;
}

export function formatETag(version: number): string {
  return `W/"v${version}"`;
}

export function parseIfMatchHeader(ifMatch: string | undefined): number | 'ANY' | null {
  if (!ifMatch || typeof ifMatch !== 'string') return null;
  const trimmed = ifMatch.trim();
  if (!trimmed) return null;
  if (trimmed === '*') return 'ANY';
  const match = trimmed.match(/^(?:W\/)?"?v?(\d+)"?$/i);
  if (!match) return null;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

export function checkVersionPrecondition(
  currentVersion: number,
  options: { ifMatchHeader?: string; expectedVersion?: unknown }
): ConcurrencyCheckResult {
  const currentETag = formatETag(currentVersion);
  const parsedHeader = parseIfMatchHeader(options.ifMatchHeader);

  if (options.ifMatchHeader !== undefined && options.ifMatchHeader.trim() !== '') {
    if (parsedHeader === 'ANY') {
      return { ok: true, currentVersion, currentETag };
    }
    if (parsedHeader === null || parsedHeader !== currentVersion) {
      return {
        ok: false,
        statusCode: 412,
        error: 'VERSION_CONFLICT',
        currentVersion,
        currentETag,
      };
    }
    return { ok: true, currentVersion, currentETag };
  }

  if (options.expectedVersion !== undefined && options.expectedVersion !== null) {
    const num =
      typeof options.expectedVersion === 'number'
        ? options.expectedVersion
        : Number.parseInt(String(options.expectedVersion), 10);
    if (!Number.isFinite(num) || num !== currentVersion) {
      return {
        ok: false,
        statusCode: 409,
        error: 'VERSION_CONFLICT',
        currentVersion,
        currentETag,
      };
    }
  }

  return { ok: true, currentVersion, currentETag };
}

export function isIfNoneMatchSatisfied(ifNoneMatch: string | undefined, currentVersion: number): boolean {
  if (!ifNoneMatch) return false;
  const currentETag = formatETag(currentVersion);
  const parts = ifNoneMatch.split(',').map((s) => s.trim());
  return parts.some((p) => p === currentETag || p === `"v${currentVersion}"` || p === '*');
}
