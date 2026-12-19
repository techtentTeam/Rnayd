import path from 'path';
import type { SovereignCertificate, SovereignVaultRecord } from '../shared/types.ts';
import { atomicWriteJsonSync, readJsonFileSync } from './atomicFileStore.ts';
import { persistKvState } from './db/sovereignPersistence.ts';
import {
  LedgerEntryKind,
  SealedCovenantRecord,
  SovereignSealIndexEntry,
  signLedgerPayload,
  verifyLedgerSealEntry,
} from './sovereignLedgerCrypto.ts';

export type { LedgerEntryKind, SealedCovenantRecord, SovereignSealIndexEntry };

interface PersistedLedgerState {
  certificatesByProfile: Record<string, SovereignCertificate[]>;
  recordsByProfile: Record<string, SovereignVaultRecord[]>;
  covenantsByProfile: Record<string, SealedCovenantRecord[]>;
  sealsIndex: Record<string, SovereignSealIndexEntry>;
}

const DEFAULT_LEDGER_FILE = path.resolve(process.cwd(), '.sovereign_trust_ledger.json');

function createEmptyState(): PersistedLedgerState {
  return {
    certificatesByProfile: {},
    recordsByProfile: {},
    covenantsByProfile: {},
    sealsIndex: {},
  };
}

export class SovereignLedgerStore {
  private filePath: string | null;
  private state: PersistedLedgerState;

  constructor(filePath: string | null = DEFAULT_LEDGER_FILE) {
    this.filePath = filePath;
    this.state = createEmptyState();
    this.loadFromDisk();
  }

  public configureFilePath(nextPath: string | null): void {
    this.filePath = nextPath;
    this.state = createEmptyState();
    this.loadFromDisk();
  }

  public resetForTests(): void {
    this.state = createEmptyState();
    this.persist();
  }

  private loadFromDisk(): void {
    if (!this.filePath) return;
    const loaded = readJsonFileSync<PersistedLedgerState>(this.filePath, createEmptyState());
    if (loaded && typeof loaded === 'object') {
      this.state = {
        certificatesByProfile: loaded.certificatesByProfile || {},
        recordsByProfile: loaded.recordsByProfile || {},
        covenantsByProfile: loaded.covenantsByProfile || {},
        sealsIndex: loaded.sealsIndex || {},
      };
    }
  }

  private persist(): void {
    if (!this.filePath) return;
    atomicWriteJsonSync(this.filePath, this.state, { mode: 0o600 });
    if (this.filePath === DEFAULT_LEDGER_FILE) {
      void persistKvState('sovereign_trust_ledger', 'LEDGER', this.state);
    }
  }

  private registerSeal(
    sealHash: string,
    kind: LedgerEntryKind,
    profileId: string,
    issuedAt: string,
    payloadDigest: string,
    hmacSignature: string,
    isGhostMode: boolean
  ): void {
    this.state.sealsIndex[sealHash] = {
      sealHash,
      kind,
      profileId,
      issuedAt,
      payloadDigest,
      hmacSignature,
      isGhostMode,
    };
  }

  public getVaultSnapshot(profileId: string): {
    certificates: SovereignCertificate[];
    vaultRecords: SovereignVaultRecord[];
  } {
    return {
      certificates: [...(this.state.certificatesByProfile[profileId] || [])],
      vaultRecords: [...(this.state.recordsByProfile[profileId] || [])],
    };
  }

  public issueCertificate(
    profileId: string,
    params: {
      title: string;
      category: string;
      issuer?: string;
      type?: string;
      endorsedChannelId?: string;
      isGhostMode?: boolean;
    }
  ): SovereignCertificate {
    const existingList = this.state.certificatesByProfile[profileId] || [];
    if (params.endorsedChannelId) {
      const duplicate = existingList.find(
        (c) => c.endorsedChannelId === params.endorsedChannelId && c.type === (params.type || 'HONORARY')
      );
      if (duplicate) return duplicate;
    }

    const issuedAt = new Date().toISOString();
    const issueDate = issuedAt.split('T')[0];
    const seq = existingList.length + 1;
    const { payloadDigest, hmacHex, hmacSignature } = signLedgerPayload('CERTIFICATE', profileId, issuedAt, {
      title: params.title,
      category: params.category,
      endorsedChannelId: params.endorsedChannelId || null,
      seq,
    });

    const sealCode = `NA-CERT-${hmacHex.slice(0, 12).toUpperCase()}`;
    const cert: SovereignCertificate = {
      id: `cert-${hmacHex.slice(0, 12)}`,
      certificateNo: `NA-CERT-${issueDate.slice(0, 4)}-${hmacHex.slice(0, 6).toUpperCase()}`,
      title: params.title,
      issueDate,
      issuer: params.issuer || 'Noor Al-Amani Sovereign Ledger',
      status: 'verified',
      category: params.category,
      hashSignature: hmacSignature,
      type: params.type || 'HONORARY',
      endorsedChannelId: params.endorsedChannelId,
      watermarkSeal: sealCode,
    };

    this.state.certificatesByProfile[profileId] = [cert, ...existingList].slice(0, 200);
    this.registerSeal(sealCode, 'CERTIFICATE', profileId, issuedAt, payloadDigest, hmacSignature, Boolean(params.isGhostMode));
    this.persist();
    return cert;
  }

  public recordImpactReport(
    profileId: string,
    params: {
      exporterIdentity: string;
      sponsoredCount: number;
      engagementHours: number;
      outboundVisits: number;
      autonomyGrowthPercent: number;
      purityPercent: number;
      isGhostMode: boolean;
    }
  ) {
    const issuedAt = new Date().toISOString();
    const safeExporter = params.isGhostMode ? 'Sovereign Ghost Sponsor (Masked)' : params.exporterIdentity;
    const existingRecords = this.state.recordsByProfile[profileId] || [];
    const { payloadDigest, hmacHex, hmacSignature } = signLedgerPayload('IMPACT_REPORT', profileId, issuedAt, {
      sponsoredCount: params.sponsoredCount,
      engagementHours: params.engagementHours,
      outboundVisits: params.outboundVisits,
      autonomyGrowthPercent: params.autonomyGrowthPercent,
      purityPercent: params.purityPercent,
      isGhostMode: params.isGhostMode,
      seq: existingRecords.length + 1,
    });

    const sealHash = `NA-SEAL-${hmacHex.slice(0, 12).toUpperCase()}`;
    const record: SovereignVaultRecord = {
      id: `vrec-${hmacHex.slice(0, 12)}`,
      recordNo: `NA-IMP-${hmacHex.slice(0, 6).toUpperCase()}`,
      type: 'IMPACT_REPORT_EXPORT',
      targetChannel: safeExporter,
      impactMetrics: `${params.sponsoredCount} channels | ${params.outboundVisits} visits | ${params.engagementHours}h`,
      timestamp: issuedAt,
      ghostShielded: params.isGhostMode,
      watermarkSeal: sealHash,
    };

    this.state.recordsByProfile[profileId] = [record, ...existingRecords].slice(0, 300);
    this.registerSeal(sealHash, 'IMPACT_REPORT', profileId, issuedAt, payloadDigest, hmacSignature, params.isGhostMode);
    this.persist();
    return { sealHash, hmacSignature, timestamp: issuedAt, exporterIdentity: safeExporter, record };
  }

  public recordArchiveExport(profileId: string, isGhostMode: boolean) {
    const issuedAt = new Date().toISOString();
    const certs = this.state.certificatesByProfile[profileId] || [];
    const records = this.state.recordsByProfile[profileId] || [];
    const { payloadDigest, hmacHex, hmacSignature } = signLedgerPayload('VAULT_ARCHIVE', profileId, issuedAt, {
      certificateIds: certs.map((c) => c.id),
      recordCount: records.length,
      isGhostMode,
    });

    const archiveHash = `NA-ARCHIVE-${hmacHex.slice(0, 12).toUpperCase()}`;
    const record: SovereignVaultRecord = {
      id: `vrec-${hmacHex.slice(0, 12)}`,
      recordNo: `NA-ARC-${hmacHex.slice(0, 6).toUpperCase()}`,
      type: 'VAULT_ARCHIVE_EXPORT',
      targetChannel: isGhostMode ? 'Masked Sovereign Archive' : profileId,
      impactMetrics: `${certs.length} certs | ${records.length} ledger records`,
      timestamp: issuedAt,
      ghostShielded: isGhostMode,
      watermarkSeal: archiveHash,
    };

    this.state.recordsByProfile[profileId] = [record, ...records].slice(0, 300);
    this.registerSeal(archiveHash, 'VAULT_ARCHIVE', profileId, issuedAt, payloadDigest, hmacSignature, isGhostMode);
    this.persist();
    return {
      archiveHash,
      hmacSignature,
      timestamp: issuedAt,
      certificateCount: certs.length,
      recordCount: this.state.recordsByProfile[profileId].length,
      record,
    };
  }

  public syncJasmineEndorsement(
    profileId: string,
    params: {
      celebrityId: string;
      celebrityName: string;
      endorsedCampaign?: string;
      isGhostMode?: boolean;
    }
  ): { certificate: SovereignCertificate; record: SovereignVaultRecord; hmacSignature: string } {
    const certs = this.state.certificatesByProfile[profileId] || [];
    const existing = certs.find(
      (c) => c.endorsedChannelId === params.celebrityId && c.type === 'JASMINE_ENDORSEMENT'
    );
    if (existing) {
      const existingRec = (this.state.recordsByProfile[profileId] || []).find(
        (r) => r.watermarkSeal === existing.watermarkSeal
      );
      return {
        certificate: existing,
        record: existingRec || {
          id: `vrec-${existing.id}`,
          recordNo: existing.certificateNo,
          type: 'JASMINE_ENDORSEMENT',
          targetChannel: params.isGhostMode ? 'Protected Jasmine Ambassador' : params.celebrityName,
          impactMetrics: params.endorsedCampaign || 'Jasmine Humanitarian Endorsement',
          timestamp: existing.issueDate,
          ghostShielded: Boolean(params.isGhostMode),
          watermarkSeal: existing.watermarkSeal || existing.certificateNo,
        },
        hmacSignature: existing.hashSignature,
      };
    }

    const issuedAt = new Date().toISOString();
    const issueDate = issuedAt.split('T')[0];
    const displaySubject = params.isGhostMode ? 'Protected Jasmine Ambassador' : params.celebrityName;
    const { payloadDigest, hmacHex, hmacSignature } = signLedgerPayload('JASMINE_ENDORSEMENT', profileId, issuedAt, {
      celebrityId: params.celebrityId,
      endorsedCampaign: params.endorsedCampaign || '',
      isGhostMode: Boolean(params.isGhostMode),
    });

    const sealCode = `SEAL-JAS-${hmacHex.slice(0, 12).toUpperCase()}`;
    const recordNo = `NA-JAS-${hmacHex.slice(0, 8).toUpperCase()}`;
    const cert: SovereignCertificate = {
      id: `cert-jas-${hmacHex.slice(0, 12)}`,
      certificateNo: recordNo,
      title: `Jasmine Sovereign Endorsement - ${displaySubject}`,
      issueDate,
      issuer: 'Noor Al-Amani Jasmine Ledger',
      status: 'verified',
      category: 'JASMINE_ENDORSEMENT',
      hashSignature: hmacSignature,
      type: 'JASMINE_ENDORSEMENT',
      endorsedChannelId: params.celebrityId,
      watermarkSeal: sealCode,
    };

    const record: SovereignVaultRecord = {
      id: `vrec-jas-${hmacHex.slice(0, 12)}`,
      recordNo,
      type: 'JASMINE_ENDORSEMENT',
      targetChannel: displaySubject,
      impactMetrics: params.endorsedCampaign || 'Humanitarian Endorsement',
      timestamp: issuedAt,
      ghostShielded: Boolean(params.isGhostMode),
      watermarkSeal: sealCode,
    };

    this.state.certificatesByProfile[profileId] = [cert, ...certs].slice(0, 200);
    this.state.recordsByProfile[profileId] = [record, ...(this.state.recordsByProfile[profileId] || [])].slice(0, 300);
    this.registerSeal(sealCode, 'JASMINE_ENDORSEMENT', profileId, issuedAt, payloadDigest, hmacSignature, Boolean(params.isGhostMode));
    this.persist();
    return { certificate: cert, record, hmacSignature };
  }

  public sealCelebrityCovenant(
    profileId: string,
    params: {
      sponsorName: string;
      sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
      pseudonym?: string;
      organization?: string;
      specialties: string[];
      articlesAccepted: Record<string, boolean>;
    }
  ): SealedCovenantRecord {
    const issuedAt = new Date().toISOString();
    const isGhostMode = params.sponsorType === 'PHANTOM_SOVEREIGN';
    const { payloadDigest, hmacHex, hmacSignature } = signLedgerPayload('CELEBRITY_COVENANT', profileId, issuedAt, {
      sponsorName: isGhostMode ? params.pseudonym || params.sponsorName : params.sponsorName,
      sponsorType: params.sponsorType,
      organization: params.organization || '',
      specialties: [...params.specialties].sort(),
      articlesAccepted: params.articlesAccepted,
    });

    const signatureHash = `SOV-COV-${hmacHex.slice(0, 14).toUpperCase()}`;
    const record: SealedCovenantRecord = {
      id: `cov-${hmacHex.slice(0, 12)}`,
      profileId,
      sponsorName: params.sponsorName,
      sponsorType: params.sponsorType,
      pseudonym: params.pseudonym,
      organization: params.organization,
      specialties: [...params.specialties],
      articlesAccepted: { ...params.articlesAccepted },
      timestamp: issuedAt,
      signatureHash,
      hmacSignature,
      payloadDigest,
    };

    const existing = this.state.covenantsByProfile[profileId] || [];
    this.state.covenantsByProfile[profileId] = [record, ...existing].slice(0, 50);
    this.registerSeal(signatureHash, 'CELEBRITY_COVENANT', profileId, issuedAt, payloadDigest, hmacSignature, isGhostMode);
    this.persist();
    return record;
  }

  public getLatestCovenant(profileId: string): SealedCovenantRecord | null {
    const list = this.state.covenantsByProfile[profileId];
    return list && list.length > 0 ? list[0] : null;
  }

  public verifySeal(sealHash: string) {
    return verifyLedgerSealEntry(sealHash, this.state.sealsIndex[sealHash]);
  }
}

export const sovereignLedgerStore = new SovereignLedgerStore();
