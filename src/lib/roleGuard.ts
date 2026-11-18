import { UserRole } from '../types';

/**
 * Sovereign Role & Tab Access Policy (SSOT)
 * [CMD-2026-1118-ROLE-SEPARATION-P2]
 * Centralizes role authorization for restricted sectors while preserving
 * open visitor/onboarding portals (supporter, contentSupporter, publisher) per Law 99 & AI_COPILOT_SSOT.
 */

export const VALID_USER_ROLES: readonly UserRole[] = [
  'SUPPORTER',
  'CONTENT_SUPPORTER',
  'PUBLISHER',
  'CELEBRITY',
  'ADMIN',
  'AUDITOR',
] as const;

export const RESTRICTED_TAB_ROLES: Readonly<Record<string, readonly UserRole[]>> = {
  admin: ['ADMIN'],
  errors: ['ADMIN', 'AUDITOR'],
};

export function isValidUserRole(candidate: unknown): candidate is UserRole {
  return typeof candidate === 'string' && (VALID_USER_ROLES as readonly string[]).includes(candidate);
}

export function canAccessTab(tab: string, role: UserRole): boolean {
  const allowedRoles = RESTRICTED_TAB_ROLES[tab];
  if (!allowedRoles || allowedRoles.length === 0) {
    return true;
  }
  return allowedRoles.includes(role);
}

export function enforceTabRole(
  tabCandidate: string | null | undefined,
  role: UserRole,
  validTabs: readonly string[]
): string {
  if (!tabCandidate || typeof tabCandidate !== 'string') {
    return 'home';
  }
  const clean = tabCandidate.trim();
  if (!validTabs.includes(clean)) {
    return 'home';
  }
  return canAccessTab(clean, role) ? clean : 'home';
}
