import fs from 'fs';
import path from 'path';
import type { Express } from 'express';
import { createRateLimiter } from './rateLimiter.ts';
import {
  AuthenticatedRequest,
  extractBearerToken,
  requireGovernanceRoles,
  verifyServerToken,
} from './governanceAuth.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';
import { recordServerNotification } from './notificationsRoutes.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistReportRow } from './db/sovereignPersistence.ts';
import { adminConsoleStore } from './adminConsoleStore.ts';
import { resolveCanonicalRestrictionTargetRole } from '../shared/adminRestrictionPolicy.ts';

export interface ServerReportRecord {
  id: string;
  publisherId: string;
  publisherName: string;
  reporterType: string;
  reason: string;
  evidenceDetails: string;
  status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED';
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

const REPORTS_LEDGER_FILE = path.resolve(process.cwd(), '.sovereign_reports.json');
const persistentReports: ServerReportRecord[] = [];

try {
  if (fs.existsSync(REPORTS_LEDGER_FILE)) {
    const parsed = JSON.parse(fs.readFileSync(REPORTS_LEDGER_FILE, 'utf-8'));
    if (Array.isArray(parsed)) {
      persistentReports.push(...parsed);
    }
  }
} catch (err) {
  console.warn('[REPORTS LEDGER] Initial load warning:', err);
}

function persistReportsToDisk(): void {
  try {
    atomicWriteJsonSync(REPORTS_LEDGER_FILE, persistentReports);
  } catch (err) {
    console.error('[REPORTS LEDGER] Failed to persist reports to disk:', err);
  }
}

export function hydrateReportsFromCloudSql(records: ServerReportRecord[]): void {
  if (!Array.isArray(records) || records.length === 0) return;
  if (persistentReports.length === 0) {
    persistentReports.push(...records);
  }
}

export function listServerReports(): ServerReportRecord[] {
  return [...persistentReports];
}

export function registerReportsRoutes(app: Express): void {
  app.post('/api/reports/submit', createRateLimiter('reportSubmit'), (req, res) => {
    const {
      publisherId,
      publisherName,
      reporterType,
      reason,
      evidenceDetails,
      details,
    } = req.body || {};

    if (!publisherId || typeof publisherId !== 'string' || !reason || typeof reason !== 'string') {
      return res.status(400).json({ error: 'Publisher ID and reason are required' });
    }

    const trimmedPublisherId = publisherId.trim();
    if (
      adminConsoleStore.hasActiveRestriction('PUBLISHER', trimmedPublisherId, 'RESTRICT_REPORTS_VISITS') ||
      adminConsoleStore.hasActiveRestriction('PUBLISHER', trimmedPublisherId, 'SUSPEND_ACCOUNT')
    ) {
      return res.status(403).json({
        error: 'REPORTS_RESTRICTED_FOR_TARGET',
        message: 'Report submission for this target is restricted by governance policy.',
        ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001',
      });
    }

    const callerSession = verifyServerToken(extractBearerToken(req));
    if (callerSession && callerSession.role !== 'ADMIN') {
      const callerRole = resolveCanonicalRestrictionTargetRole(callerSession.role);
      const callerIds = [callerSession.sub, callerSession.recipientId].filter(
        (v): v is string => typeof v === 'string' && v.trim().length > 0
      );
      const isCallerBlocked =
        callerRole !== null &&
        callerIds.some(
          (id) =>
            adminConsoleStore.hasActiveRestriction(callerRole, id, 'SUSPEND_ACCOUNT') ||
            adminConsoleStore.hasActiveRestriction(callerRole, id, 'RESTRICT_REPORTS_VISITS')
        );
      if (isCallerBlocked) {
        return res.status(403).json({
          error: 'ACCOUNT_RESTRICTED_REPORTS_VISITS',
          message: 'Your account is restricted from submitting reports.',
          ssotReference: 'CMD-2026-ADMIN-RESTRICTIONS-001',
        });
      }
    }

    const normalizedDetails = String(evidenceDetails ?? details ?? '').trim();
    const normalizedPublisherName =
      typeof publisherName === 'string' && publisherName.trim() ? publisherName.trim() : 'Unknown Channel';
    const normalizedReporterType =
      typeof reporterType === 'string' && reporterType.trim() ? reporterType.trim() : 'SUPPORTER';

    const newReport: ServerReportRecord = {
      id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      publisherId: publisherId.trim(),
      publisherName: normalizedPublisherName,
      reporterType: normalizedReporterType,
      reason: reason.trim(),
      evidenceDetails: normalizedDetails,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    persistentReports.unshift(newReport);
    persistReportsToDisk();
    void persistReportRow(newReport as unknown as { id: string; publisherId: string; status: string });

    appendSovereignAuditRecord(`REPORTER:${normalizedReporterType}`, 'RED_X_REPORT_SUBMITTED', {
      reportId: newReport.id,
      publisherId: newReport.publisherId,
      publisherName: newReport.publisherName,
      reason: newReport.reason,
    });

    recordServerNotification({
      title: 'استلام بلاغ تدقيق حوكمي',
      body: `تم تسجيل بلاغ تدقيق للقناة «${newReport.publisherName}» (${newReport.reason}).`,
      type: 'WARNING',
      targetRole: 'ADMIN',
      actionTab: 'admin',
      actionLabelAr: 'سجل الحوكمة',
      actionLabelEn: 'Audit Log',
    });

    return res.json({
      success: true,
      status: 'SUBMITTED',
      reportId: newReport.id,
      report: newReport,
    });
  });

  app.get(
    '/api/reports',
    requireGovernanceRoles(['ADMIN', 'AUDITOR'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (_req, res) => {
      res.json({
        status: 'ok',
        total: persistentReports.length,
        reports: persistentReports,
      });
    }
  );

  app.patch(
    '/api/reports/:id/resolve',
    requireGovernanceRoles(['ADMIN'], { ssotReference: 'SOVP-SEC-AUTH-001' }),
    (req: AuthenticatedRequest, res) => {
      const { id } = req.params;
      const target = persistentReports.find((r) => r.id === id);
      if (!target) {
        return res.status(404).json({ error: 'REPORT_NOT_FOUND', message: 'Report ID not found in server ledger.' });
      }

      const actor = `${req.authSession?.role || 'ADMIN'}_AUTHORITY:${req.authSession?.sub || 'ADMIN'}`;
      target.status = 'RESOLVED';
      target.resolvedAt = new Date().toISOString();
      target.resolvedBy = actor;
      persistReportsToDisk();
      void persistReportRow(target as unknown as { id: string; publisherId: string; status: string });

      appendSovereignAuditRecord(actor, 'REPORT_RESOLVED', { reportId: id, publisherId: target.publisherId });
      recordServerNotification({
        title: 'إغلاق ومعالجة بلاغ حوكمي',
        body: `تم البت في البلاغ رقم (${id}) وتحديث سجل النزاهة والحوكمة.`,
        type: 'SUCCESS',
        targetRole: 'AUDITOR',
        actionTab: 'analytics',
        actionLabelAr: 'مؤشرات النزاهة',
        actionLabelEn: 'Integrity Analytics',
      });

      return res.json({
        success: true,
        status: 'RESOLVED',
        report: target,
      });
    }
  );
}
