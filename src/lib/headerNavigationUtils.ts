import { UserRole } from '../types';
import {
  NavTabConfig,
  SECONDARY_SECTOR_META,
  SecondarySectorMeta,
} from '../config/headerNavConfig';
import { canAccessTab } from './roleGuard';

/**
 * Sovereign Header Navigation & Arterial URL Hygiene Utilities
 * [CMD-2026-1118-HEADER-ARTERIAL-NAV-212]
 * Yellow-Zone helper module keeping Header & PrimaryNavTabsBar 100% Dumb UI (Protocol 18/19).
 */

export const CORE_SECTOR_QUERY_PARAMS: readonly string[] = [
  'q',
  'type',
  'vdom',
  'cdom',
  'cat',
  'plat',
  'cont',
  'reg',
  'c',
  'crisis',
  'ai',
] as const;

export const ERRORS_SECTOR_QUERY_PARAMS: readonly string[] = [
  'sov_sector',
  'sov_severity',
  'sov_q',
] as const;

/**
 * Removes sector-specific query parameters when switching to another tab so stale
 * filters do not leak across routes, while leaving same-sector navigation untouched.
 */
export function stripForeignSectorQueryParams(urlHref: string, targetTab: string): string | null {
  try {
    const parsed = new URL(urlHref);
    let modified = false;

    if (targetTab !== 'core') {
      for (const param of CORE_SECTOR_QUERY_PARAMS) {
        if (parsed.searchParams.has(param)) {
          parsed.searchParams.delete(param);
          modified = true;
        }
      }
    }

    if (targetTab !== 'errors') {
      for (const param of ERRORS_SECTOR_QUERY_PARAMS) {
        if (parsed.searchParams.has(param)) {
          parsed.searchParams.delete(param);
          modified = true;
        }
      }
    }

    return modified ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Executes replaceState ONLY on the newly active history entry after navigation pushState,
 * preserving the previous screen's query params in browser Back/Forward history.
 */
export function syncBrowserUrlForHeaderNavigation(targetTab: string): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanedUrl = stripForeignSectorQueryParams(window.location.href, targetTab);
    if (cleanedUrl) {
      const nextState =
        window.history.state && typeof window.history.state === 'object'
          ? { ...(window.history.state as Record<string, unknown>), tab: targetTab }
          : { tab: targetTab };
      window.history.replaceState(nextState, '', cleanedUrl);
    }
  } catch {
    // Restricted history environment safeguard
  }
}

/**
 * Single Source of Truth filter combining centralized roleGuard and config requiredRoles.
 */
export function getVisiblePrimaryNavTabs(
  tabs: readonly NavTabConfig[],
  role: UserRole = 'SUPPORTER'
): NavTabConfig[] {
  return tabs.filter((item) => {
    if (!canAccessTab(item.tab, role)) return false;
    if (!item.requiredRoles || item.requiredRoles.length === 0) return true;
    return item.requiredRoles.includes(role);
  });
}

/**
 * Deterministic active-tab matcher across primary and nested sub-routes.
 */
export function isPrimaryNavTabActive(item: NavTabConfig, currentTab: string): boolean {
  if (item.matchTabs && item.matchTabs.length > 0) {
    return item.matchTabs.includes(currentTab);
  }
  return currentTab === item.tab;
}

/**
 * Resolves contextual indicator metadata for live secondary sectors not listed as
 * top-level buttons (jasmine, dalal, raeda, impact, analytics), honoring role access.
 */
export function resolveSecondarySectorContext(
  currentTab: string,
  role: UserRole = 'SUPPORTER'
): SecondarySectorMeta | null {
  if (!currentTab || !canAccessTab(currentTab, role)) {
    return null;
  }
  return SECONDARY_SECTOR_META[currentTab] ?? null;
}
