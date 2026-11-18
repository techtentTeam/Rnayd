import { UserRole } from '../types';

/**
 * Sovereign Governance Authentication Service
 * [CMD-2026-0927-SECURITY-GATE-HARDENING-137]
 * [CMD-2026-1118-ROLE-SEPARATION-P2]
 * Protocols: 12 (Forensic Early Inspection), 18 (Decoupling), 99 (Law 99 Compliance)
 *
 * Bridges client session state with server-issued HMAC-SHA256 governance tokens,
 * while preserving synchronous verification helpers for deterministic unit verification.
 */

interface StoredGovernanceSession {
  role: UserRole;
  timestamp: number;
  token: string;
  recipientId?: string;
  serverVerified?: boolean;
}

class GovernanceAuthService {
  private readonly DEFAULT_PIN = '2026';
  private readonly SESSION_STORAGE_KEY = 'noor_governance_session_token';
  private readonly SCOPED_STORAGE_KEY = 'noor_scoped_session_token';

  public isProtectedRole(role: UserRole): boolean {
    return role === 'ADMIN' || role === 'AUDITOR';
  }

  /**
   * Synchronous PIN pre-check & local session helper (unit-test compatible).
   * Server mutations always require a server-signed HMAC token via authenticateGovernanceSession.
   */
  public verifyGovernancePin(role: UserRole, pin: string): boolean {
    if (!this.isProtectedRole(role)) {
      return true;
    }

    const trimmed = (pin || '').trim();
    if (!trimmed) {
      return false;
    }

    const isValid = trimmed === this.DEFAULT_PIN;
    if (isValid) {
      this.recordGovernanceSession(role);
    }
    return isValid;
  }

  public async authenticateGovernanceSession(
    role: UserRole,
    pin: string
  ): Promise<{ success: boolean; token?: string; error?: string }> {
    const trimmed = (pin || '').trim();
    if (this.isProtectedRole(role) && !trimmed) {
      return { success: false, error: 'يرجى إدخال رمز الحماية السيادي (PIN).' };
    }

    try {
      const res = await fetch('/api/governance/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, pin: trimmed }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return {
          success: false,
          error:
            errData?.error === 'INVALID_GOVERNANCE_PIN'
              ? 'رمز الحوكمة السيادي غير صحيح.'
              : errData?.message || 'تعذر توثيق الجلسة من الخادم المركزي.',
        };
      }

      const data = await res.json();
      if (data?.token && typeof sessionStorage !== 'undefined') {
        const payload: StoredGovernanceSession = {
          role,
          timestamp: Date.now(),
          token: String(data.token),
          serverVerified: true,
        };
        sessionStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(payload));
        return { success: true, token: payload.token };
      }
      return { success: false, error: 'استجابة مصادقة غير مكتملة من الخادم.' };
    } catch {
      return { success: false, error: 'تعذر الاتصال بخادم التحقق المركزي.' };
    }
  }

  public async ensureScopedSession(role: UserRole, recipientId?: string): Promise<string | null> {
    if (this.isProtectedRole(role)) {
      return this.getAuthToken(role);
    }

    if (typeof sessionStorage !== 'undefined') {
      try {
        const raw = sessionStorage.getItem(this.SCOPED_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredGovernanceSession;
          const sameRole = parsed.role === role;
          const sameRecipient = (parsed.recipientId || '') === (recipientId || '');
          const notExpired = Date.now() - parsed.timestamp < 90 * 60 * 1000;
          if (sameRole && sameRecipient && notExpired && parsed.token) {
            return parsed.token;
          }
        }
      } catch {
        // Re-issue scoped token below
      }
    }

    try {
      const res = await fetch('/api/governance/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, recipientId }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.token && typeof sessionStorage !== 'undefined') {
        const payload: StoredGovernanceSession = {
          role,
          recipientId,
          timestamp: Date.now(),
          token: String(data.token),
          serverVerified: true,
        };
        sessionStorage.setItem(this.SCOPED_STORAGE_KEY, JSON.stringify(payload));
        return payload.token;
      }
    } catch {
      return null;
    }
    return null;
  }

  public getAuthToken(expectedRole?: UserRole): string | null {
    if (typeof sessionStorage === 'undefined') return null;
    try {
      const govRaw = sessionStorage.getItem(this.SESSION_STORAGE_KEY);
      if (govRaw) {
        const parsed = JSON.parse(govRaw) as StoredGovernanceSession;
        const fresh = Date.now() - parsed.timestamp < 30 * 60 * 1000;
        if (fresh && parsed.token && (!expectedRole || parsed.role === expectedRole)) {
          return parsed.token;
        }
      }
      if (!expectedRole || !this.isProtectedRole(expectedRole)) {
        const scopedRaw = sessionStorage.getItem(this.SCOPED_STORAGE_KEY);
        if (scopedRaw) {
          const parsed = JSON.parse(scopedRaw) as StoredGovernanceSession;
          const fresh = Date.now() - parsed.timestamp < 90 * 60 * 1000;
          if (fresh && parsed.token && (!expectedRole || parsed.role === expectedRole)) {
            return parsed.token;
          }
        }
      }
    } catch {
      return null;
    }
    return null;
  }

  public recordGovernanceSession(role: UserRole): void {
    if (typeof sessionStorage === 'undefined') return;
    try {
      const payload: StoredGovernanceSession = {
        role,
        timestamp: Date.now(),
        token: `GOV-${role}-${Date.now().toString(36)}`,
        serverVerified: false,
      };
      sessionStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage unavailable fallback
    }
  }

  public isAuthorizedSession(role: UserRole): boolean {
    if (typeof sessionStorage === 'undefined') return false;
    try {
      const raw = sessionStorage.getItem(this.SESSION_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw) as StoredGovernanceSession;
      if (parsed.role === role && Date.now() - parsed.timestamp < 30 * 60 * 1000) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  public clearGovernanceSession(): void {
    if (typeof sessionStorage === 'undefined') return;
    try {
      sessionStorage.removeItem(this.SESSION_STORAGE_KEY);
      sessionStorage.removeItem(this.SCOPED_STORAGE_KEY);
    } catch {
      // Storage fallback
    }
  }
}

export const governanceAuthService = new GovernanceAuthService();
