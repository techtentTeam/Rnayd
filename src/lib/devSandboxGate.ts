/**
 * Strict Dual-Gate for the Temporary Owner Developer Portal
 * [CMD-2026-1129-DEV-PORTAL-SECURITY-BUILD-CLOSURE-226]
 *
 * Requires BOTH:
 * 1. Vite development mode (import.meta.env.DEV === true) — stripped completely from production builds.
 * 2. Explicit opt-in flag (VITE_ENABLE_OWNER_DEV_MODAL === 'true') — fail-closed for all anonymous visitors.
 */
export function isOwnerDevPortalEnabled(): boolean {
  const env = import.meta.env;
  return Boolean(env && env.DEV === true && env.VITE_ENABLE_OWNER_DEV_MODAL === 'true');
}
