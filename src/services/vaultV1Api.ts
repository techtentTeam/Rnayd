import type {
  SovereignCertificate,
  SovereignVaultRecord,
  UserRole,
} from '../types';
import { governanceAuthService } from './governanceAuthService';

async function resolveVaultToken(role: UserRole, subjectId?: string): Promise<string | null> {
  const existing = governanceAuthService.getAuthToken(role);
  if (existing) return existing;
  if (governanceAuthService.isProtectedRole(role) || role === 'PUBLISHER') {
    return null;
  }
  return governanceAuthService.ensureScopedSession(role, subjectId);
}

export interface VaultSnapshotResult {
  success: boolean;
  certificates: SovereignCertificate[];
  vaultRecords: SovereignVaultRecord[];
  error?: string;
}

export interface SealedCovenantResponse {
  success: boolean;
  covenant?: {
    id: string;
    sponsorName: string;
    sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
    pseudonym?: string;
    organization?: string;
    specialties: string[];
    articlesAccepted: Record<string, boolean>;
    timestamp: string;
    signatureHash: string;
    hmacSignature: string;
  };
  error?: string;
}

export const vaultV1Api = {
  async fetchVaultSnapshot(role: UserRole, subjectId?: string): Promise<VaultSnapshotResult> {
    try {
      const token = await resolveVaultToken(role, subjectId);
      if (!token) {
        return { success: false, certificates: [], vaultRecords: [], error: 'NO_SESSION_TOKEN' };
      }
      const res = await fetch('/api/v1/vault', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        return { success: false, certificates: [], vaultRecords: [], error: `HTTP_${res.status}` };
      }
      const data = await res.json();
      return {
        success: true,
        certificates: Array.isArray(data.certificates) ? data.certificates : [],
        vaultRecords: Array.isArray(data.vaultRecords) ? data.vaultRecords : [],
      };
    } catch {
      return { success: false, certificates: [], vaultRecords: [], error: 'NETWORK_ERROR' };
    }
  },

  async issueCertificate(
    role: UserRole,
    payload: {
      title: string;
      category: string;
      issuer?: string;
      type?: string;
      endorsedChannelId?: string;
      isGhostMode?: boolean;
    },
    subjectId?: string
  ): Promise<{ success: boolean; certificate?: SovereignCertificate; error?: string }> {
    try {
      const token = await resolveVaultToken(role, subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };
      const res = await fetch('/api/v1/vault/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.certificate) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return { success: true, certificate: data.certificate };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async recordImpactReport(
    role: UserRole,
    payload: {
      exporterName: string;
      sponsoredCount: number;
      engagementHours: number;
      outboundVisits: number;
      autonomyGrowthPercent: number;
      purityPercent: number;
      isGhostMode: boolean;
    },
    subjectId?: string
  ): Promise<{
    success: boolean;
    sealHash?: string;
    hmacSignature?: string;
    timestamp?: string;
    exporterIdentity?: string;
    record?: SovereignVaultRecord;
    error?: string;
  }> {
    try {
      const token = await resolveVaultToken(role, subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };
      const res = await fetch('/api/v1/vault/impact-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.sealHash) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        sealHash: data.sealHash,
        hmacSignature: data.hmacSignature,
        timestamp: data.timestamp,
        exporterIdentity: data.exporterIdentity,
        record: data.record,
      };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async recordVaultArchive(
    role: UserRole,
    isGhostMode: boolean,
    subjectId?: string
  ): Promise<{
    success: boolean;
    archiveHash?: string;
    hmacSignature?: string;
    timestamp?: string;
    record?: SovereignVaultRecord;
    error?: string;
  }> {
    try {
      const token = await resolveVaultToken(role, subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };
      const res = await fetch('/api/v1/vault/archive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isGhostMode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.archiveHash) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        archiveHash: data.archiveHash,
        hmacSignature: data.hmacSignature,
        timestamp: data.timestamp,
        record: data.record,
      };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async syncJasmineToVault(
    role: UserRole,
    payload: {
      celebrityId: string;
      celebrityName: string;
      endorsedCampaign?: string;
      isGhostMode?: boolean;
    },
    subjectId?: string
  ): Promise<{
    success: boolean;
    certificateId?: string;
    recordNo?: string;
    sealHash?: string;
    hmacSignature?: string;
    error?: string;
  }> {
    try {
      const token = await resolveVaultToken(role, subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };
      const res = await fetch('/api/v1/vault/jasmine-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return {
        success: true,
        certificateId: data.certificateId,
        recordNo: data.recordNo,
        sealHash: data.sealHash,
        hmacSignature: data.hmacSignature,
      };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async sealCelebrityCovenant(
    payload: {
      sponsorName: string;
      sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
      pseudonym?: string;
      organization?: string;
      specialties: string[];
      articlesAccepted: Record<string, boolean>;
    },
    subjectId?: string
  ): Promise<SealedCovenantResponse> {
    try {
      const token = await resolveVaultToken('CELEBRITY', subjectId);
      if (!token) return { success: false, error: 'NO_SESSION_TOKEN' };
      const res = await fetch('/api/v1/covenant/seal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.covenant) {
        return { success: false, error: data.error || `HTTP_${res.status}` };
      }
      return { success: true, covenant: data.covenant };
    } catch {
      return { success: false, error: 'NETWORK_ERROR' };
    }
  },

  async verifySeal(sealHash: string): Promise<{ valid: boolean; hmacSignature?: string }> {
    try {
      const res = await fetch(`/api/v1/vault/verify/${encodeURIComponent(sealHash)}`);
      if (!res.ok) return { valid: false };
      return await res.json();
    } catch {
      return { valid: false };
    }
  },
};
