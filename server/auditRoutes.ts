import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { AuthenticatedRequest, requireGovernanceRoles } from './governanceAuth.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistAuditRecordRow } from './db/sovereignPersistence.ts';

export interface SovereignAuditRecord {
  id: string;
  sequenceNumber: number;
  serverTimestamp: string;
  actor: string;
  action: string;
  details: unknown;
  previousHash: string;
  recordHash: string;
}

const GENESIS_ROOT_HASH = crypto
  .createHash('sha256')
  .update('NOOR_AL_AMANI_SOVEREIGN_GENESIS_ROOT')
  .digest('hex');

const AUDIT_LEDGER_FILE = path.resolve(process.cwd(), '.sovereign_audit_ledger.json');
const persistentAuditLogs: SovereignAuditRecord[] = [];
let highestKnownSequence = 0;

function trackSequence(seq: number): void {
  if (Number.isFinite(seq) && seq > highestKnownSequence) {
    highestKnownSequence = seq;
  }
}

try {
  if (fs.existsSync(AUDIT_LEDGER_FILE)) {
    const raw = fs.readFileSync(AUDIT_LEDGER_FILE, 'utf-8');
    const loaded = JSON.parse(raw);
    if (Array.isArray(loaded)) {
      persistentAuditLogs.push(...loaded);
      for (const entry of loaded) {
        if (entry && typeof entry.sequenceNumber === 'number') {
          trackSequence(entry.sequenceNumber);
        }
      }
    }
  }
} catch (err) {
  console.warn('[AUDIT LEDGER] Initial load warning, starting fresh chain:', err);
}

function computeAuditHash(
  seq: number,
  timestamp: string,
  actor: string,
  action: string,
  details: unknown,
  prevHash: string
): string {
  const payload = `${seq}|${timestamp}|${actor}|${action}|${JSON.stringify(details)}|${prevHash}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

function persistLedgerToDisk(): void {
  try {
    atomicWriteJsonSync(AUDIT_LEDGER_FILE, persistentAuditLogs);
  } catch (err) {
    console.error('[AUDIT LEDGER] Failed to persist ledger to disk:', err);
  }
}

function getNextSequenceNumber(): number {
  for (const entry of persistentAuditLogs) {
    trackSequence(entry.sequenceNumber);
  }
  highestKnownSequence += 1;
  return highestKnownSequence;
}

export function appendSovereignAuditRecord(
  actor: string,
  action: string,
  details: unknown
): SovereignAuditRecord {
  const serverTimestamp = new Date().toISOString();
  const sequenceNumber = getNextSequenceNumber();
  const previousHash =
    persistentAuditLogs.length > 0
      ? persistentAuditLogs[persistentAuditLogs.length - 1].recordHash
      : GENESIS_ROOT_HASH;

  const recordHash = computeAuditHash(
    sequenceNumber,
    serverTimestamp,
    actor,
    action,
    details,
    previousHash
  );

  const logItem: SovereignAuditRecord = {
    id: `audit-${sequenceNumber}-${Date.now()}`,
    sequenceNumber,
    serverTimestamp,
    actor,
    action,
    details,
    previousHash,
    recordHash,
  };

  persistentAuditLogs.push(logItem);
  persistLedgerToDisk();
  void persistAuditRecordRow(logItem, (dbMaxSeq) => {
    trackSequence(dbMaxSeq);
    const reseq = getNextSequenceNumber();
    const rehashed = computeAuditHash(
      reseq,
      logItem.serverTimestamp,
      logItem.actor,
      logItem.action,
      logItem.details,
      logItem.previousHash
    );
    logItem.sequenceNumber = reseq;
    logItem.id = `audit-${reseq}-${Date.now()}`;
    logItem.recordHash = rehashed;
    persistLedgerToDisk();
    return logItem;
  });
  return logItem;
}

export function hydrateAuditRecordsFromCloudSql(records: SovereignAuditRecord[]): void {
  if (!Array.isArray(records) || records.length === 0) return;
  for (const record of records) {
    if (record && typeof record.sequenceNumber === 'number') {
      trackSequence(record.sequenceNumber);
    }
  }
  if (persistentAuditLogs.length === 0) {
    persistentAuditLogs.push(...records);
  }
}

export function registerAuditRoutes(app: Express): void {
  app.post(
    '/api/audit-log',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'SOVP-INT-AUDIT-001' }),
    (req: AuthenticatedRequest, res) => {
      const { action, details } = req.body || {};
      const session = req.authSession!;
      const validatedActor = `${session.role}_AUTHORITY:${session.sub}`;
      const cleanAction = typeof action === 'string' && action.trim() ? action.trim() : 'UNKNOWN_ACTION';

      const logItem = appendSovereignAuditRecord(validatedActor, cleanAction, details || {});
      res.json({
        status: 'logged',
        id: logItem.id,
        sequenceNumber: logItem.sequenceNumber,
        recordHash: logItem.recordHash,
        previousHash: logItem.previousHash,
        serverTimestamp: logItem.serverTimestamp,
      });
    }
  );

  app.get(
    '/api/audit/logs',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-INT-AUDIT-001' }),
    (_req, res) => {
      res.json({
        status: 'ok',
        totalRecords: persistentAuditLogs.length,
        logs: [...persistentAuditLogs].reverse(),
      });
    }
  );

  app.get(
    '/api/audit/verify',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-INT-AUDIT-001' }),
    (_req, res) => {
      if (persistentAuditLogs.length === 0) {
        return res.json({
          verified: true,
          chainLength: 0,
          message: 'Audit ledger is empty, genesis state intact.',
          genesisRootHash: GENESIS_ROOT_HASH,
        });
      }

      let expectedPrevHash = GENESIS_ROOT_HASH;
      for (let i = 0; i < persistentAuditLogs.length; i++) {
        const record = persistentAuditLogs[i];
        const expectedSeq = i + 1;

        if (record.sequenceNumber !== expectedSeq) {
          return res.status(409).json({
            verified: false,
            violationType: 'SEQUENCE_DISRUPTION',
            failedAtIndex: i,
            expectedSequence: expectedSeq,
            foundSequence: record.sequenceNumber,
          });
        }

        if (record.previousHash !== expectedPrevHash) {
          return res.status(409).json({
            verified: false,
            violationType: 'HASH_CHAIN_BROKEN',
            failedAtIndex: i,
            expectedPreviousHash: expectedPrevHash,
            foundPreviousHash: record.previousHash,
          });
        }

        const recomputedHash = computeAuditHash(
          record.sequenceNumber,
          record.serverTimestamp,
          record.actor,
          record.action,
          record.details,
          record.previousHash
        );

        if (recomputedHash !== record.recordHash) {
          return res.status(409).json({
            verified: false,
            violationType: 'TAMPER_EVIDENCE_DETECTED',
            failedAtIndex: i,
            expectedHash: recomputedHash,
            tamperedHash: record.recordHash,
          });
        }

        expectedPrevHash = record.recordHash;
      }

      return res.json({
        verified: true,
        chainLength: persistentAuditLogs.length,
        genesisRootHash: GENESIS_ROOT_HASH,
        latestRecordHash: persistentAuditLogs[persistentAuditLogs.length - 1].recordHash,
        integrityAuditTimestamp: new Date().toISOString(),
        ssotReference: 'SOVP-INT-AUDIT-001',
      });
    }
  );
}
