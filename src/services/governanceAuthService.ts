import { UserRole } from '../types';

/**
 * Sovereign Governance Authentication Service
 * [CMD-2026-0927-SECURITY-GATE-HARDENING-137]
 * Protocols: 12 (Forensic Early Inspection), 18 (Decoupling), 99 (Law 99 Compliance)
 * 
 * Provides centralized verification for sensitive administrative roles (ADMIN, AUDITOR)
 * strictly eliminating empty PIN bypass vulnerabilities.
 */

class GovernanceAuthService {
  private readonly DEFAULT_PIN = '2026';
  private readonly SESSION_STORAGE_KEY = 'noor_governance_session_token';

  /**
   * Checks whether the role requires sovereign PIN verification
   */
  public isProtectedRole(role: UserRole): boolean {
    return role === 'ADMIN' || role === 'AUDITOR';
  }

  /**
   * Verifies the entered PIN against the sovereign governance key.
   * Strict validation: empty strings or whitespace strictly rejected.
   */
  public verifyGovernancePin(role: UserRole, pin: string): boolean {
    if (!this.isProtectedRole(role)) {
      return true;
    }

    const trimmed = (pin || '').trim();
    if (!trimmed) {
      return false; // Strict fix: empty strings never authorized
    }

    const isValid = trimmed === this.DEFAULT_PIN;
    if (isValid) {
      this.recordGovernanceSession(role);
    }
    return isValid;
  }

  /**
   * Records active verified governance session in sessionStorage
   */
  public recordGovernanceSession(role: UserRole): void {
    if (typeof sessionStorage === 'undefined') return;
    try {
      const payload = {
        role,
        timestamp: Date.now(),
        token: `GOV-${role}-${Date.now().toString(36)}`,
      };
      sessionStorage.setItem(this.SESSION_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Storage unavailable fallback
    }
  }

  /**
   * Checks if an active authorized session exists for the given role (within 30 minutes)
   */
  public isAuthorizedSession(role: UserRole): boolean {
    if (typeof sessionStorage === 'undefined') return false;
    try {
      const raw = sessionStorage.getItem(this.SESSION_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed.role === role && Date.now() - parsed.timestamp < 30 * 60 * 1000) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  /**
   * Clears active governance session upon role switch or logout
   */
  public clearGovernanceSession(): void {
    if (typeof sessionStorage === 'undefined') return;
    try {
      sessionStorage.removeItem(this.SESSION_STORAGE_KEY);
    } catch {
      // Storage fallback
    }
  }
}

export const governanceAuthService = new GovernanceAuthService();
