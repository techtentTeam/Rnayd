import fs from 'fs';
import path from 'path';
import { getCanonicalChannelUrl, sanitizeAndVerifyOutboundUrl } from '../src/lib/outboundSecurity.ts';
import { sanitizeChannelText } from './v1ProposalSchemas.ts';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { persistKvState } from '../src/db/sovereignPersistence.ts';

export interface ServerPendingLink {
  id: string;
  supporterId: string;
  supporterName: string;
  targetUrl: string;
  createdAt: string;
  isDuplicate?: boolean;
  securityStatus: 'SAFE' | 'SUSPICIOUS';
  notes?: string;
}

interface StoredSupervisorLinksState {
  revision: number;
  updatedAt: string;
  pendingLinks: ServerPendingLink[];
  verifiedUrls: string[];
}

const DEFAULT_LINKS_FILE = path.resolve(process.cwd(), '.sovereign_supervisor_links.json');

export class SupervisorLinksStore {
  private readonly filePath: string;
  private state: StoredSupervisorLinksState;

  constructor(filePath: string = DEFAULT_LINKS_FILE) {
    this.filePath = filePath;
    this.state = this.loadFromDisk();
  }

  private loadFromDisk(): StoredSupervisorLinksState {
    try {
      if (fs.existsSync(this.filePath)) {
        const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as Partial<StoredSupervisorLinksState>;
        if (parsed && Array.isArray(parsed.pendingLinks)) {
          return {
            revision: typeof parsed.revision === 'number' ? parsed.revision : 1,
            updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
            pendingLinks: parsed.pendingLinks,
            verifiedUrls: Array.isArray(parsed.verifiedUrls) ? parsed.verifiedUrls : [],
          };
        }
      }
    } catch (err) {
      console.warn('[SUPERVISOR LINKS] Store load fallback:', err);
    }
    return {
      revision: 1,
      updatedAt: new Date().toISOString(),
      pendingLinks: [],
      verifiedUrls: [],
    };
  }

  private persist(): void {
    try {
      atomicWriteJsonSync(this.filePath, this.state);
      if (this.filePath === DEFAULT_LINKS_FILE) {
        void persistKvState('supervisor_links', 'GOVERNANCE', this.state);
      }
    } catch (err) {
      console.error('[SUPERVISOR LINKS] Failed to persist store:', err);
    }
  }

  public listPendingLinks(directoryUrls: string[] = []): ServerPendingLink[] {
    const verifiedSet = new Set<string>();
    for (const raw of [...this.state.verifiedUrls, ...directoryUrls]) {
      const canonical = getCanonicalChannelUrl(raw);
      if (canonical) verifiedSet.add(canonical);
    }

    return this.state.pendingLinks.map((item) => {
      const urlCheck = sanitizeAndVerifyOutboundUrl(item.targetUrl || '');
      const canonical = getCanonicalChannelUrl(urlCheck.safeUrl || item.targetUrl || '');
      return {
        ...item,
        isDuplicate: Boolean(canonical && verifiedSet.has(canonical)),
        securityStatus: urlCheck.isValid ? 'SAFE' : 'SUSPICIOUS',
      };
    });
  }

  public submitNomination(params: {
    supporterId: string;
    supporterName: string;
    nomineeName: string;
    targetUrl: string;
    notes?: string;
  }):
    | { ok: true; link: ServerPendingLink }
    | { ok: false; statusCode: 400; error: string; message: string } {
    const urlCheck = sanitizeAndVerifyOutboundUrl(params.targetUrl || '');
    if (!urlCheck.isValid || !urlCheck.safeUrl) {
      return {
        ok: false,
        statusCode: 400,
        error: 'INVALID_NOMINATION_URL',
        message: urlCheck.errorAr || 'Invalid or unsafe nomination URL.',
      };
    }

    const supporterName = sanitizeChannelText(params.supporterName, 100) || 'داعم';
    const nomineeName = sanitizeChannelText(params.nomineeName, 100) || 'قناة مرشحة';
    const newLink: ServerPendingLink = {
      id: `LNK-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      supporterId: sanitizeChannelText(params.supporterId, 80) || 'SUP-AUTH',
      supporterName: `${supporterName} (ترشيح: ${nomineeName})`,
      targetUrl: urlCheck.safeUrl,
      createdAt: new Date().toISOString(),
      securityStatus: 'SAFE',
      notes: sanitizeChannelText(params.notes, 400),
    };

    this.state = {
      ...this.state,
      revision: this.state.revision + 1,
      updatedAt: new Date().toISOString(),
      pendingLinks: [newLink, ...this.state.pendingLinks],
    };
    this.persist();
    return { ok: true, link: newLink };
  }

  public decideLink(
    linkId: string,
    decision: 'APPROVE' | 'REJECT'
  ): { ok: true; link: ServerPendingLink } | { ok: false; statusCode: 404; error: string } {
    const idx = this.state.pendingLinks.findIndex((item) => item.id === linkId);
    if (idx < 0) {
      return { ok: false, statusCode: 404, error: 'SUPERVISOR_LINK_NOT_FOUND' };
    }
    const target = this.state.pendingLinks[idx];
    const remaining = this.state.pendingLinks.filter((item) => item.id !== linkId);

    const nextVerified = [...this.state.verifiedUrls];
    if (decision === 'APPROVE') {
      const canonical = getCanonicalChannelUrl(target.targetUrl) || target.targetUrl.trim();
      if (canonical && !nextVerified.includes(canonical)) {
        nextVerified.push(canonical);
      }
    }

    this.state = {
      revision: this.state.revision + 1,
      updatedAt: new Date().toISOString(),
      pendingLinks: remaining,
      verifiedUrls: nextVerified,
    };
    this.persist();
    return { ok: true, link: target };
  }
}

export const supervisorLinksStore = new SupervisorLinksStore();
