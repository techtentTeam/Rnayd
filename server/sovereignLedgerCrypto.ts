import crypto from 'crypto';
import { getSigningSecret } from './governanceAuth.ts';

export type LedgerEntryKind =
  | 'CERTIFICATE'
  | 'IMPACT_REPORT'
  | 'VAULT_ARCHIVE'
  | 'JASMINE_ENDORSEMENT'
  | 'CELEBRITY_COVENANT';

export interface SealedCovenantRecord {
  id: string;
  profileId: string;
  sponsorName: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  pseudonym?: string;
  organization?: string;
  specialties: string[];
  articlesAccepted: Record<string, boolean>;
  timestamp: string;
  signatureHash: string;
  hmacSignature: string;
  payloadDigest: string;
}

export interface SovereignSealIndexEntry {
  sealHash: string;
  kind: LedgerEntryKind;
  profileId: string;
  issuedAt: string;
  payloadDigest: string;
  hmacSignature: string;
  isGhostMode: boolean;
}

export function canonicalizeLedgerPayload(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeLedgerPayload(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalizeLedgerPayload(obj[k])}`).join(',')}}`;
}

export function signLedgerPayload(
  kind: LedgerEntryKind,
  profileId: string,
  issuedAt: string,
  payload: unknown
): { payloadDigest: string; hmacHex: string; hmacSignature: string } {
  const canonical = canonicalizeLedgerPayload(payload);
  const payloadDigest = crypto.createHash('sha256').update(canonical).digest('hex');
  const signingInput = `${kind}|${profileId}|${issuedAt}|${payloadDigest}`;
  const hmacHex = crypto.createHmac('sha256', getSigningSecret()).update(signingInput).digest('hex');
  return {
    payloadDigest,
    hmacHex,
    hmacSignature: `HMAC-SHA256:${hmacHex.toUpperCase()}`,
  };
}

export function verifyLedgerSealEntry(
  sealHash: string,
  entry?: SovereignSealIndexEntry
): {
  valid: boolean;
  sealHash: string;
  kind?: LedgerEntryKind;
  issuedAt?: string;
  hmacSignature?: string;
  payloadDigest?: string;
  isGhostMode?: boolean;
} {
  if (!entry) {
    return { valid: false, sealHash };
  }
  const signingInput = `${entry.kind}|${entry.profileId}|${entry.issuedAt}|${entry.payloadDigest}`;
  const expected = `HMAC-SHA256:${crypto
    .createHmac('sha256', getSigningSecret())
    .update(signingInput)
    .digest('hex')
    .toUpperCase()}`;
  const bufA = Buffer.from(entry.hmacSignature);
  const bufB = Buffer.from(expected);
  const valid = bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  return {
    valid,
    sealHash: entry.sealHash,
    kind: entry.kind,
    issuedAt: entry.issuedAt,
    hmacSignature: entry.hmacSignature,
    payloadDigest: entry.payloadDigest,
    isGhostMode: entry.isGhostMode,
  };
}
