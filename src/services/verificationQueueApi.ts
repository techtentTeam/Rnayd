import type { Publisher, RubricScores, VerificationQueueItem, VerificationTier } from '../types';
import { governanceAuthService } from './governanceAuthService';

const VERIFICATION_QUEUE_STORAGE_KEY = 'noor_verification_queue';

let cachedQueueRevision: number | null = null;

export function resetVerificationQueueRevisionCache(): void {
  cachedQueueRevision = null;
}

function getAuthHeader(): Record<string, string> {
  const token =
    governanceAuthService.getAuthToken('ADMIN') ||
    governanceAuthService.getAuthToken('AUDITOR') ||
    governanceAuthService.getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function cacheQueueLocally(items: VerificationQueueItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(VERIFICATION_QUEUE_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export interface FetchVerificationQueueResult {
  success: boolean;
  items?: VerificationQueueItem[];
  revision?: number;
  error?: string;
}

export async function fetchVerificationQueueFromServer(): Promise<FetchVerificationQueueResult> {
  try {
    const res = await fetch('/api/verification/queue', {
      method: 'GET',
      headers: getAuthHeader(),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { success: false, error: data.error || `HTTP_${res.status}` };
    }
    const items = Array.isArray(data.items) ? (data.items as VerificationQueueItem[]) : [];
    if (typeof data.revision === 'number') {
      cachedQueueRevision = data.revision;
    }
    cacheQueueLocally(items);
    return {
      success: true,
      items,
      revision: typeof data.revision === 'number' ? data.revision : undefined,
    };
  } catch {
    return { success: false, error: 'NETWORK_ERROR' };
  }
}

export async function syncVerificationQueueToServer(
  queue: VerificationQueueItem[],
  options: { expectedRevision?: number } = {}
): Promise<{
  success: boolean;
  conflict?: boolean;
  revision?: number;
  items?: VerificationQueueItem[];
  error?: string;
}> {
  cacheQueueLocally(queue);
  try {
    const expectedRev = options.expectedRevision ?? cachedQueueRevision;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    };
    if (typeof expectedRev === 'number') {
      headers['If-Match'] = `W/"v${expectedRev}"`;
    }

    const res = await fetch('/api/verification/queue', {
      method: 'PUT',
      headers,
      body: JSON.stringify(
        typeof expectedRev === 'number' ? { items: queue, expectedRevision: expectedRev } : queue
      ),
    });

    const data = await res.json().catch(() => ({}));
    if (res.status === 412 || res.status === 409) {
      if (typeof data.currentRevision === 'number') {
        cachedQueueRevision = data.currentRevision;
      }
      const serverItems = Array.isArray(data.items) ? (data.items as VerificationQueueItem[]) : undefined;
      if (serverItems) cacheQueueLocally(serverItems);
      return {
        success: false,
        conflict: true,
        revision: data.currentRevision,
        items: serverItems,
        error: data.error || 'VERSION_CONFLICT',
      };
    }

    if (!res.ok) {
      return { success: false, error: data.error || `HTTP_${res.status}` };
    }

    if (typeof data.revision === 'number') {
      cachedQueueRevision = data.revision;
    }
    const serverItems = Array.isArray(data.items) ? (data.items as VerificationQueueItem[]) : queue;
    cacheQueueLocally(serverItems);
    return {
      success: true,
      revision: typeof data.revision === 'number' ? data.revision : undefined,
      items: serverItems,
    };
  } catch {
    return { success: false, error: 'NETWORK_ERROR' };
  }
}

export interface DecideVerificationQueueParams {
  itemId: string;
  decision: 'APPROVED' | 'REJECTED' | 'NEEDS_INFO';
  reviewerNotes?: string;
  approvedTier?: VerificationTier;
  totalRubricScore?: number;
  rubricScores?: RubricScores;
  expectedRevision?: number;
}

export interface DecideVerificationQueueResult {
  success: boolean;
  conflict?: boolean;
  item?: VerificationQueueItem;
  publisher?: Publisher;
  items?: VerificationQueueItem[];
  revision?: number;
  error?: string;
}

export async function decideVerificationQueueItemOnServer(
  params: DecideVerificationQueueParams
): Promise<DecideVerificationQueueResult> {
  try {
    const expectedRev = params.expectedRevision ?? cachedQueueRevision;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeader(),
    };
    if (typeof expectedRev === 'number') {
      headers['If-Match'] = `W/"v${expectedRev}"`;
    }

    const res = await fetch(
      `/api/verification/queue/${encodeURIComponent(params.itemId)}/decision`,
      {
        method: 'PATCH',
        headers,
        body: JSON.stringify({
          decision: params.decision,
          ...(params.reviewerNotes ? { reviewerNotes: params.reviewerNotes } : {}),
          ...(params.approvedTier ? { approvedTier: params.approvedTier } : {}),
          ...(typeof params.totalRubricScore === 'number'
            ? { totalRubricScore: params.totalRubricScore }
            : {}),
          ...(params.rubricScores ? { rubricScores: params.rubricScores } : {}),
          ...(typeof expectedRev === 'number' ? { expectedRevision: expectedRev } : {}),
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    if (res.status === 412 || res.status === 409) {
      if (typeof data.currentRevision === 'number') {
        cachedQueueRevision = data.currentRevision;
      }
      const serverItems = Array.isArray(data.items) ? (data.items as VerificationQueueItem[]) : undefined;
      if (serverItems) cacheQueueLocally(serverItems);
      return {
        success: false,
        conflict: true,
        revision: data.currentRevision,
        items: serverItems,
        error: data.error || 'VERSION_CONFLICT',
      };
    }

    if (!res.ok) {
      return { success: false, error: data.error || `HTTP_${res.status}` };
    }

    if (typeof data.revision === 'number') {
      cachedQueueRevision = data.revision;
    }
    const serverItems = Array.isArray(data.items) ? (data.items as VerificationQueueItem[]) : undefined;
    if (serverItems) cacheQueueLocally(serverItems);

    return {
      success: true,
      item: data.item as VerificationQueueItem | undefined,
      publisher: data.publisher as Publisher | undefined,
      items: serverItems,
      revision: typeof data.revision === 'number' ? data.revision : undefined,
    };
  } catch {
    return { success: false, error: 'NETWORK_ERROR' };
  }
}
