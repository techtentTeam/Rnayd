import { isCloudSqlConfigured } from './db/index.ts';
import {
  loadCloudSqlSnapshot,
  persistPublishersBatch,
  persistProposalRow,
  persistProfileRow,
  persistKvState,
} from './db/sovereignPersistence.ts';
import type { V1DatabaseSnapshot } from './v1Store.ts';

let hydrationPromise: Promise<void> | null = null;
let hydratedOnce = false;

export async function persistV1SnapshotToCloudSql(state: V1DatabaseSnapshot): Promise<void> {
  if (!isCloudSqlConfigured()) return;
  try {
    await persistPublishersBatch(Object.values(state.publishers || {}));
    for (const prop of state.proposals || []) {
      await persistProposalRow(prop);
    }
    for (const prof of Object.values(state.profiles || {})) {
      await persistProfileRow(prof as unknown as { id: string; role: string; version: number });
    }
    if (state.visitTimeline) {
      await persistKvState('v1_visit_timeline', 'METRICS', state.visitTimeline);
    }
  } catch (error) {
    console.error('[CloudSQL Bridge] persistV1SnapshotToCloudSql failed:', error);
  }
}

export async function ensureCloudSqlHydrated(onHydrate: {
  hydrateV1: (data: {
    publishers?: V1DatabaseSnapshot['publishers'];
    proposals?: V1DatabaseSnapshot['proposals'];
    profiles?: V1DatabaseSnapshot['profiles'];
    visitTimeline?: Record<string, number>;
  }) => void;
  hydrateAudit?: (logs: Array<Record<string, unknown>>) => void;
  hydrateReports?: (reports: Array<Record<string, unknown>>) => void;
  hydrateNotifications?: (notifs: Array<Record<string, unknown>>) => void;
  hydrateFairWeights?: (weights: Record<string, unknown>) => void;
  hydrateAdminClaim?: (credential: Record<string, unknown>) => void;
}): Promise<void> {
  if (hydratedOnce || !isCloudSqlConfigured()) return;
  if (!hydrationPromise) {
    hydrationPromise = (async () => {
      try {
        const snapshot = await loadCloudSqlSnapshot();
        if (!snapshot) return;

        const pubMap: V1DatabaseSnapshot['publishers'] = {};
        for (const pub of snapshot.publishers) {
          if (pub?.id) pubMap[pub.id] = pub;
        }
        const timeline = snapshot.kvEntries['v1_visit_timeline'];
        onHydrate.hydrateV1({
          ...(Object.keys(pubMap).length > 0 ? { publishers: pubMap } : {}),
          ...(snapshot.proposals.length > 0 ? { proposals: snapshot.proposals } : {}),
          ...(Object.keys(snapshot.profiles).length > 0
            ? { profiles: snapshot.profiles as unknown as V1DatabaseSnapshot['profiles'] }
            : {}),
          ...(timeline && typeof timeline === 'object'
            ? { visitTimeline: timeline as Record<string, number> }
            : {}),
        });

        if (snapshot.auditLogs.length > 0 && onHydrate.hydrateAudit) {
          onHydrate.hydrateAudit(snapshot.auditLogs as unknown as Array<Record<string, unknown>>);
        }
        if (snapshot.reports.length > 0 && onHydrate.hydrateReports) {
          onHydrate.hydrateReports(snapshot.reports);
        }
        if (snapshot.notifications.length > 0 && onHydrate.hydrateNotifications) {
          onHydrate.hydrateNotifications(snapshot.notifications);
        }
        const fw = snapshot.kvEntries['fair_weights'];
        if (fw && typeof fw === 'object' && onHydrate.hydrateFairWeights) {
          onHydrate.hydrateFairWeights(fw as Record<string, unknown>);
        }
        const adminClaim = snapshot.kvEntries['admin_bootstrap_credential'];
        if (adminClaim && typeof adminClaim === 'object' && onHydrate.hydrateAdminClaim) {
          onHydrate.hydrateAdminClaim(adminClaim as Record<string, unknown>);
        }
        hydratedOnce = true;
      } catch (err) {
        console.warn('[CloudSQL Bridge] Lazy hydration skipped on transient error:', err);
      } finally {
        hydrationPromise = null;
      }
    })();
  }
  await hydrationPromise;
}
