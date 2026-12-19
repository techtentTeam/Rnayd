import React from 'react';
import { UserRole } from '../types';
import { TranslationSchema } from './i18n/types';
import {
  MOBILE_EXTRA_PORTAL_TABS,
  NavTabConfig,
  PRIMARY_NAV_TABS,
  RESTRICTED_ADMIN_SECTOR_TABS,
  SECONDARY_SECTOR_META,
  SecondarySectorMeta,
} from '../config/headerNavConfig';
import { canAccessTab } from './roleGuard';

const HEADER_EXCLUDED_TABS: ReadonlySet<string> = new Set(['errors', 'admin']);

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
    if (HEADER_EXCLUDED_TABS.has(item.tab)) return false;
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

export interface PortalSheetItem {
  tab: string;
  labelKey?: keyof TranslationSchema;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  color: NavTabConfig['color'];
}

export const GENERAL_MOBILE_PRIMARY_TABS: readonly string[] = [
  'home',
  'core',
  'jasmine',
  'dalal',
] as const;

const MOBILE_SHEET_SECONDARY_ORDER: readonly string[] = [
  'jasmine',
  'dalal',
  'raeda',
  'analytics',
] as const;

/**
 * Consolidates primary tabs, secondary sectors, and mobile-only sub-portals
 * into a single role-filtered SSOT catalog for the mobile portals drawer.
 */
export function getVisiblePortalSheetItems(role: UserRole = 'SUPPORTER'): PortalSheetItem[] {
  const visiblePrimary = getVisiblePrimaryNavTabs(PRIMARY_NAV_TABS, role);
  const openPrimary = visiblePrimary.filter((item) => !item.requiredRoles || item.requiredRoles.length === 0);
  const restrictedPrimary = RESTRICTED_ADMIN_SECTOR_TABS.filter((item) => {
    if (!canAccessTab(item.tab, role)) return false;
    return !item.requiredRoles || item.requiredRoles.length === 0 || item.requiredRoles.includes(role);
  });

  const secondaryItems = MOBILE_SHEET_SECONDARY_ORDER
    .map((key) => SECONDARY_SECTOR_META[key])
    .filter((meta): meta is SecondarySectorMeta => Boolean(meta) && canAccessTab(meta.tab, role));

  const extraItems = MOBILE_EXTRA_PORTAL_TABS.filter((item) => canAccessTab(item.tab, role));

  const merged: PortalSheetItem[] = [
    ...openPrimary,
    ...secondaryItems,
    ...extraItems,
    ...restrictedPrimary,
  ];

  const seenTabs = new Set<string>();
  return merged.filter((item) => {
    if (seenTabs.has(item.tab)) return false;
    seenTabs.add(item.tab);
    return true;
  });
}

/**
 * Context-aware More sheet filter: excludes the currently active tab, tabs already
 * pinned on the active bottom mobile bar, and redundant register-gate duplicates
 * when the Supporter portal entry is present.
 */
export function getContextualMoreSheetItems(
  role: UserRole = 'SUPPORTER',
  currentTab: string = ''
): PortalSheetItem[] {
  const allItems = getVisiblePortalSheetItems(role);
  const excludedTabs = new Set<string>();

  if (currentTab) {
    excludedTabs.add(currentTab);
    if (currentTab === 'celebrity') {
      excludedTabs.add('celebrityCovenant');
    }
  }

  const isPublisherBar = currentTab === 'publisher';
  const isSupporterBar = currentTab === 'supporter';
  const isAdminBar = currentTab === 'admin' && canAccessTab('admin', role);

  if (isPublisherBar) {
    excludedTabs.add('home');
    excludedTabs.add('core');
  } else if (!isSupporterBar && !isAdminBar) {
    for (const primaryTab of GENERAL_MOBILE_PRIMARY_TABS) {
      excludedTabs.add(primaryTab);
    }
  }

  if (currentTab === 'contentSupporter' || currentTab === 'contentSupporterRegister') {
    excludedTabs.add('contentSupporterRegister');
  }

  const filtered = allItems.filter((item) => !excludedTabs.has(item.tab));
  const hasSupporterPortal = filtered.some((item) => item.tab === 'contentSupporter');

  return hasSupporterPortal
    ? filtered.filter((item) => item.tab !== 'contentSupporterRegister')
    : filtered;
}

/**
 * Pure active-state resolver for the GeneralMobileNav "More" button across all
 * valid non-primary routes (including contentSupporter, celebrityCovenant, impact).
 */
export function isGeneralMobileMoreTabActive(
  currentTab: string,
  role: UserRole = 'SUPPORTER'
): boolean {
  if (!currentTab || GENERAL_MOBILE_PRIMARY_TABS.includes(currentTab)) {
    return false;
  }
  return canAccessTab(currentTab, role);
}

/**
 * Role-guarded bottom navigation dispatcher ensuring URL query hygiene matches Header navigation.
 */
export function dispatchBottomNavTabChange(
  targetTab: string,
  role: UserRole,
  onNavigate: (tab: string, context?: Record<string, unknown>) => void,
  context?: Record<string, unknown>
): boolean {
  if (!canAccessTab(targetTab, role)) {
    return false;
  }
  onNavigate(targetTab, context);
  syncBrowserUrlForHeaderNavigation(targetTab);
  return true;
}

export type FooterSectorLinkItem = PortalSheetItem;

const FOOTER_SECTOR_TAB_ORDER: readonly string[] = [
  'core',
  'jasmine',
  'dalal',
  'raeda',
  'analytics',
  'errors',
  'admin',
] as const;

const FOOTER_LABEL_KEY_OVERRIDES: Readonly<Partial<Record<string, keyof TranslationSchema>>> = {
  core: 'corePlatform',
  admin: 'adminPortal',
};

/**
 * Single Source of Truth resolver for Footer quick-link buttons derived from headerNavConfig
 * and enforced by centralized roleGuard (CMD-2026-1121-FOOTER-SECTORS-CONSOLIDATION-216).
 */
export function getVisibleFooterSectorLinks(role: UserRole = 'SUPPORTER'): FooterSectorLinkItem[] {
  const links: FooterSectorLinkItem[] = [];
  for (const tabKey of FOOTER_SECTOR_TAB_ORDER) {
    if (!canAccessTab(tabKey, role)) continue;
    const secondaryMeta = SECONDARY_SECTOR_META[tabKey];
    const primaryMeta = PRIMARY_NAV_TABS.find((item) => item.tab === tabKey);
    const restrictedMeta = RESTRICTED_ADMIN_SECTOR_TABS.find((item) => item.tab === tabKey);
    const source = secondaryMeta ?? primaryMeta ?? restrictedMeta;
    if (!source) continue;
    links.push({
      tab: source.tab,
      labelKey: FOOTER_LABEL_KEY_OVERRIDES[tabKey] ?? source.labelKey,
      labelAr: source.labelAr,
      labelEn: source.labelEn,
      icon: source.icon,
      color: source.color,
    });
  }
  return links;
}

/**
 * Arterial Footer navigation dispatcher: enforces role guard, strips foreign query params,
 * and smoothly scrolls back to viewport top.
 */
export function dispatchFooterTabNavigation(
  targetTab: string,
  role: UserRole,
  onNavigate: (tab: string, context?: Record<string, unknown>) => void
): boolean {
  const navigated = dispatchBottomNavTabChange(targetTab, role, onNavigate);
  if (navigated && typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  return navigated;
}
