/**
 * Noor Al-Amani Platform - Supervisor Links & Referrals Review Service Layer
 * Sovereign Directive: [NA-SOV-ARCH-2026-0808-032 / NA-DUMB-UI-CONSTRAINT-001 v1.0]
 * - Server-authoritative pending links store (/api/supervisor/links) for cross-device Admin review
 */
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { governanceAuthService } from './governanceAuthService';

export interface PendingLink {
  id: string;
  supporterId: string;
  supporterName: string;
  targetUrl: string;
  createdAt: string;
  isDuplicate?: boolean;
  securityStatus: 'SAFE' | 'SUSPICIOUS';
  notes?: string;
}

function getAdminAuthHeaders(): Record<string, string> {
  const token =
    governanceAuthService.getAuthToken('ADMIN') ||
    governanceAuthService.getAuthToken('AUDITOR') ||
    governanceAuthService.getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function getAnySessionHeaders(): Record<string, string> {
  const token =
    governanceAuthService.getAuthToken('PUBLISHER') ||
    governanceAuthService.getAuthToken('CONTENT_SUPPORTER') ||
    governanceAuthService.getAuthToken('SUPPORTER') ||
    governanceAuthService.getAuthToken('CELEBRITY') ||
    governanceAuthService.getAuthToken('ADMIN') ||
    governanceAuthService.getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export class SupervisorLinksService {
  private static instance: SupervisorLinksService;

  private constructor() {}

  public static getInstance(): SupervisorLinksService {
    if (!SupervisorLinksService.instance) {
      SupervisorLinksService.instance = new SupervisorLinksService();
    }
    return SupervisorLinksService.instance;
  }

  public async fetchPendingLinks(): Promise<PendingLink[]> {
    const authHeaders = getAdminAuthHeaders();
    if (!authHeaders.Authorization) {
      return [];
    }
    try {
      const res = await fetch('/api/supervisor/links', {
        method: 'GET',
        headers: authHeaders,
      });
      if (!res.ok) return [];
      const data = await res.json().catch(() => ({}));
      return Array.isArray(data.links) ? (data.links as PendingLink[]) : [];
    } catch {
      return [];
    }
  }

  public async approveLink(link: PendingLink): Promise<boolean> {
    const authHeaders = getAdminAuthHeaders();
    if (!authHeaders.Authorization) return false;
    try {
      const res = await fetch(`/api/supervisor/links/${encodeURIComponent(link.id)}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ decision: 'APPROVE' }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async submitNomination(nomination: {
    supporterId: string;
    supporterName: string;
    nomineeName: string;
    targetUrl: string;
    notes?: string;
  }): Promise<PendingLink> {
    const fallbackLink: PendingLink = {
      id: `LNK-${Date.now().toString().slice(-6)}`,
      supporterId: nomination.supporterId,
      supporterName: `${nomination.supporterName} (ترشيح: ${nomination.nomineeName})`,
      targetUrl: nomination.targetUrl,
      createdAt: new Date().toISOString(),
      securityStatus: sanitizeAndVerifyOutboundUrl(nomination.targetUrl).isValid ? 'SAFE' : 'SUSPICIOUS',
      notes: nomination.notes || '',
    };

    const authHeaders = getAnySessionHeaders();
    if (!authHeaders.Authorization) {
      return fallbackLink;
    }

    try {
      const res = await fetch('/api/supervisor/links', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify(nomination),
      });
      if (!res.ok) return fallbackLink;
      const data = await res.json().catch(() => ({}));
      return (data.link as PendingLink) || fallbackLink;
    } catch {
      return fallbackLink;
    }
  }

  public async rejectLink(linkId: string): Promise<boolean> {
    const authHeaders = getAdminAuthHeaders();
    if (!authHeaders.Authorization) return false;
    try {
      const res = await fetch(`/api/supervisor/links/${encodeURIComponent(linkId)}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
        },
        body: JSON.stringify({ decision: 'REJECT' }),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}

export const supervisorLinksService = SupervisorLinksService.getInstance();
