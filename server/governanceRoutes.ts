import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { AuthenticatedRequest, requireGovernanceRoles } from './governanceAuth.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';

interface FairWeightsRecord {
  visitsWeight: number;
  verificationWeight: number;
  trustScoreWeight: number;
  reportPenaltyWeight: number;
  recencyWeight: number;
  lifecycleStageWeight: number;
}

interface StoredQueueState {
  revision: number;
  updatedAt: string;
  items: unknown[];
}

const FAIR_WEIGHTS_FILE = path.resolve(process.cwd(), '.sovereign_fair_weights.json');
const VERIFICATION_QUEUE_FILE = path.resolve(process.cwd(), '.sovereign_verification_queue.json');

const DEFAULT_WEIGHTS: FairWeightsRecord = {
  visitsWeight: 30,
  verificationWeight: 20,
  trustScoreWeight: 15,
  reportPenaltyWeight: 15,
  recencyWeight: 10,
  lifecycleStageWeight: 10,
};

const WEIGHT_KEYS: readonly (keyof FairWeightsRecord)[] = [
  'visitsWeight',
  'verificationWeight',
  'trustScoreWeight',
  'reportPenaltyWeight',
  'recencyWeight',
  'lifecycleStageWeight',
];

const VALID_REVIEW_STATUSES = new Set(['PENDING', 'APPROVED', 'REJECTED', 'NEEDS_INFO']);

let currentFairWeights: FairWeightsRecord = { ...DEFAULT_WEIGHTS };
try {
  if (fs.existsSync(FAIR_WEIGHTS_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(FAIR_WEIGHTS_FILE, 'utf-8'));
    if (parsed && typeof parsed === 'object') {
      currentFairWeights = { ...DEFAULT_WEIGHTS, ...parsed };
    }
  }
} catch (err) {
  console.warn('[FAIR ENGINE] Weights load fallback:', err);
}

let queueState: StoredQueueState = {
  revision: 1,
  updatedAt: new Date().toISOString(),
  items: [],
};
try {
  if (fs.existsSync(VERIFICATION_QUEUE_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(VERIFICATION_QUEUE_FILE, 'utf-8'));
    if (parsed && typeof parsed.revision === 'number' && Array.isArray(parsed.items)) {
      queueState = parsed;
    }
  }
} catch (err) {
  console.warn('[VERIFICATION QUEUE] Queue load fallback:', err);
}

function validateWeightsPayload(raw: unknown): FairWeightsRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Record<string, unknown>;
  const next: FairWeightsRecord = { ...currentFairWeights };
  for (const key of WEIGHT_KEYS) {
    if (candidate[key] !== undefined) {
      const val = Number(candidate[key]);
      if (!Number.isFinite(val) || val < 0 || val > 100) {
        return null;
      }
      next[key] = Math.round(val);
    }
  }
  return next;
}

function validateQueueItems(raw: unknown): unknown[] | null {
  const list = Array.isArray(raw) ? raw : (raw && typeof raw === 'object' && Array.isArray((raw as { items?: unknown }).items) ? (raw as { items: unknown[] }).items : null);
  if (!list) return null;
  for (const item of list) {
    if (!item || typeof item !== 'object') return null;
    const rec = item as Record<string, unknown>;
    if (typeof rec.id !== 'string' || !rec.id.trim()) return null;
    if (typeof rec.reviewStatus !== 'string' || !VALID_REVIEW_STATUSES.has(rec.reviewStatus)) return null;
  }
  return list;
}

export function registerGovernanceRoutes(app: Express): void {
  app.get('/api/governance/fair-weights', (_req, res) => {
    res.json({
      status: 'ok',
      weights: currentFairWeights,
      authoritySource: 'SOURCE_OF_TRUTH',
      timestamp: new Date().toISOString(),
    });
  });

  app.put(
    '/api/governance/fair-weights',
    requireGovernanceRoles(['ADMIN'], { allowCron: true, ssotReference: 'SOVP-INT-FAIRSCORE-001' }),
    (req: AuthenticatedRequest, res) => {
      const { newWeights, oldWeights, reason } = req.body || {};
      if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
        return res.status(400).json({
          error: 'JUSTIFICATION_REQUIRED',
          message: 'A detailed justification reason (minimum 5 characters) is mandatory to modify algorithmic fairness weights.',
        });
      }

      const validatedWeights = validateWeightsPayload(newWeights);
      if (!validatedWeights) {
        return res.status(400).json({
          error: 'INVALID_WEIGHTS_PAYLOAD',
          message: 'All FairEngine weights must be finite numbers between 0 and 100.',
        });
      }

      const actor = req.isCronAuth
        ? 'SYSTEM_SUPERVISOR'
        : `ADMIN_AUTHORITY:${req.authSession?.sub || 'ADMIN'}`;

      const logItem = appendSovereignAuditRecord(actor, 'FAIR_ENGINE_WEIGHTS_MODIFIED', {
        actionType: 'FAIR_ENGINE_WEIGHTS_MODIFIED',
        oldWeights: oldWeights || currentFairWeights,
        newWeights: validatedWeights,
        reason: reason.trim(),
        clientIp: req.ip || 'internal',
      });

      currentFairWeights = validatedWeights;
      try {
        fs.writeFileSync(FAIR_WEIGHTS_FILE, JSON.stringify(currentFairWeights, null, 2), 'utf-8');
      } catch (err) {
        console.error('[FAIR ENGINE] Failed to persist weights:', err);
      }

      return res.json({
        status: 'WEIGHTS_UPDATED_AND_AUDITED',
        weights: currentFairWeights,
        auditRecordId: logItem.id,
        sequenceNumber: logItem.sequenceNumber,
        recordHash: logItem.recordHash,
        serverTimestamp: logItem.serverTimestamp,
        authoritySource: 'SOURCE_OF_TRUTH',
        ssotReference: 'SOVP-INT-FAIRSCORE-001',
      });
    }
  );

  app.get(
    '/api/verification/queue',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (_req, res) => {
      res.json({
        status: 'ok',
        revision: queueState.revision,
        updatedAt: queueState.updatedAt,
        count: queueState.items.length,
        items: queueState.items,
        authoritySource: 'SOURCE_OF_TRUTH',
      });
    }
  );

  app.put(
    '/api/verification/queue',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { allowCron: true, ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const validatedItems = validateQueueItems(req.body);
      if (!validatedItems) {
        return res.status(400).json({
          error: 'INVALID_VERIFICATION_QUEUE',
          message: 'Verification queue payload must be an array of valid queue items.',
        });
      }

      queueState = {
        revision: queueState.revision + 1,
        updatedAt: new Date().toISOString(),
        items: validatedItems,
      };

      try {
        fs.writeFileSync(VERIFICATION_QUEUE_FILE, JSON.stringify(queueState, null, 2), 'utf-8');
      } catch (err) {
        console.error('[VERIFICATION QUEUE] Failed to persist queue:', err);
      }

      const actor = req.isCronAuth
        ? 'SYSTEM_SUPERVISOR'
        : `${req.authSession?.role || 'ADMIN'}_AUTHORITY:${req.authSession?.sub || 'UNKNOWN'}`;
      appendSovereignAuditRecord(actor, 'VERIFICATION_QUEUE_SYNCED', {
        revision: queueState.revision,
        count: queueState.items.length,
      });

      return res.json({
        status: 'synced',
        count: queueState.items.length,
        revision: queueState.revision,
        authoritySource: 'SOURCE_OF_TRUTH',
        timestamp: queueState.updatedAt,
      });
    }
  );
}
