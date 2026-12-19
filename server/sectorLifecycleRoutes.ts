import type { Express } from 'express';
import { z } from 'zod';
import type { Publisher, UserRole } from '../shared/types.ts';
import {
  AuthenticatedRequest,
  requireGovernanceRoles,
} from './governanceAuth.ts';
import { appendSovereignAuditRecord } from './auditRoutes.ts';
import {
  sectorLifecycleStore,
  SectorLifecycleStore,
} from './sectorLifecycleStore.ts';
import { V1SovereignStore, v1Store } from './v1Store.ts';

const LIFECYCLE_ADMIN_ROLES: readonly UserRole[] = ['ADMIN', 'AUDITOR'];

const dalalUpsertSchema = z.object({
  id: z.string().trim().min(1).max(80).optional(),
  publisherId: z.string().trim().min(1).max(80),
  publisherName: z.string().trim().min(2).max(160),
  avatar: z.string().trim().max(500).default(''),
  category: z.enum([
    'FIELD_REPORTING',
    'RELIEF_AND_MEDICAL',
    'SHELTER_AND_FOOD',
    'CIVIL_DEFENSE_RESCUE',
    'YOUTH_AND_RESILIENCE',
    'COMMUNITY_NEWS',
    'CRISIS_ZONE',
    'HUMANITARIAN_AID',
    'ECO_INITIATIVE',
    'INNOVATION_HUB',
  ]),
  transitionDate: z.string().trim().max(32).optional(),
  growthTargetVisits: z.coerce.number().int().min(1).max(10_000_000),
  currentVisitsAchieved: z.coerce.number().int().min(0).max(10_000_000).default(0),
  supportNeedsDescription: z.string().trim().min(3).max(600),
  externalUrl: z.string().trim().min(8).max(500),
  platform: z.enum([
    'YouTube',
    'TikTok',
    'Facebook',
    'Instagram',
    'X',
    'Twitch',
    'Kick',
    'Rumble',
    'Telegram',
    'WhatsApp',
  ]),
  location: z.string().trim().max(120).optional(),
});

const raedaSyncBodySchema = z.object({
  publishers: z.array(z.record(z.string(), z.unknown())).max(500).optional(),
});

export function registerSectorLifecycleRoutes(
  app: Express,
  store: SectorLifecycleStore = sectorLifecycleStore,
  directoryStore: V1SovereignStore = v1Store
): void {
  app.get('/api/v1/sectors/dalal', (_req, res) => {
    const channels = store.listDalalChannels();
    res.setHeader('Cache-Control', 'public, no-cache');
    return res.json({
      status: 'ok',
      total: channels.length,
      channels,
      authoritySource: 'SERVER_SECTOR_LIFECYCLE_STORE',
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/v1/sectors/raeda', (_req, res) => {
    const archive = store.listRaedaArchive();
    res.setHeader('Cache-Control', 'public, no-cache');
    return res.json({
      status: 'ok',
      total: archive.length,
      archive,
      authoritySource: 'SERVER_SECTOR_LIFECYCLE_STORE',
      timestamp: new Date().toISOString(),
    });
  });

  app.post(
    '/api/v1/sectors/dalal',
    requireGovernanceRoles(LIFECYCLE_ADMIN_ROLES, {
      ssotReference: 'CMD-2026-1208-DALAL-RAEDA-LIFECYCLE-HARDENING-240',
    }),
    (req: AuthenticatedRequest, res) => {
      const parsed = dalalUpsertSchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_DALAL_CHANNEL_PAYLOAD',
          message: parsed.error.issues[0]?.message || 'Invalid Dalal transition channel payload.',
        });
      }

      const result = store.upsertDalalChannel({
        ...parsed.data,
        transitionDate: parsed.data.transitionDate || new Date().toISOString().split('T')[0],
      });

      if (!result.ok) {
        return res.status(result.statusCode).json({
          error: result.error,
          message: result.message,
        });
      }

      const session = req.authSession!;
      appendSovereignAuditRecord(`${session.role}:${session.sub}`, 'DALAL_CHANNEL_UPSERTED', {
        channelId: result.channel.id,
        publisherId: result.channel.publisherId,
        platform: result.channel.platform,
      });

      return res.status(200).json({
        status: 'ok',
        channel: result.channel,
        channels: result.channels,
        authoritySource: 'SERVER_SECTOR_LIFECYCLE_STORE',
      });
    }
  );

  app.post(
    '/api/v1/sectors/raeda/sync',
    requireGovernanceRoles(LIFECYCLE_ADMIN_ROLES, {
      ssotReference: 'CMD-2026-1208-DALAL-RAEDA-LIFECYCLE-HARDENING-240',
    }),
    (req: AuthenticatedRequest, res) => {
      const parsed = raedaSyncBodySchema.safeParse(req.body || {});
      if (!parsed.success) {
        return res.status(400).json({
          error: 'INVALID_RAEDA_SYNC_PAYLOAD',
          message: parsed.error.issues[0]?.message || 'Invalid Raeda sync payload.',
        });
      }

      const serverPublishers = directoryStore.listPublicPublishers() as Publisher[];
      const incomingPublishers = Array.isArray(parsed.data.publishers)
        ? (parsed.data.publishers as unknown as Publisher[])
        : [];

      // Merge incoming candidate lifecycle transitions with authoritative directory records
      const byId = new Map<string, Publisher>();
      for (const sp of serverPublishers) {
        if (sp?.id) byId.set(sp.id, sp);
      }
      for (const ip of incomingPublishers) {
        if (ip && typeof ip.id === 'string' && ip.id.trim()) {
          const existing = byId.get(ip.id);
          byId.set(ip.id, existing ? { ...existing, lifecycleStage: ip.lifecycleStage } : ip);
        }
      }

      const syncResult = store.syncLifecycleFromPublishers(Array.from(byId.values()));
      const session = req.authSession!;

      appendSovereignAuditRecord(`${session.role}:${session.sub}`, 'RAEDA_ARCHIVE_SYNCED', {
        migratedCount: syncResult.migratedCount,
        dalalAddedCount: syncResult.dalalAddedCount,
        skippedDuplicates: syncResult.skippedDuplicates,
        graduatedPublisherIds: syncResult.graduatedPublisherIds,
      });

      return res.json({
        status: 'ok',
        migratedCount: syncResult.migratedCount,
        dalalAddedCount: syncResult.dalalAddedCount,
        skippedDuplicates: syncResult.skippedDuplicates,
        graduatedPublisherIds: syncResult.graduatedPublisherIds,
        archive: syncResult.raedaArchive,
        dalalChannels: syncResult.dalalChannels,
        authoritySource: 'SERVER_SECTOR_LIFECYCLE_STORE',
        timestamp: syncResult.timestamp,
      });
    }
  );
}
