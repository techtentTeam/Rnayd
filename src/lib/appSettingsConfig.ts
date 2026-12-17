import { Publisher, FairEngineWeights, UserRole } from '../types';
import { governanceAuthService } from '../services/governanceAuthService';
import { calculatePublisherFairScore, defaultFairEngineWeights } from './fairEngine';

/**
 * Sovereign Settings Hybrid Configuration & Security Policy (Yellow Zone SSOT)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */

export type SettingsTab = 'GENERAL' | 'SUPPORTER' | 'PUBLISHER' | 'SPONSOR' | 'AUDITOR' | 'DEV';

export const DATA_SAVER_KEY = 'noor_data_saver';
export const SUPPORTER_NOTIFY_MIN_KEY = 'noor_notify_supporter_min';
export const SOUND_PREF_KEY = 'noor_amani_notification_sound_enabled';
export const PUB_LOGGED_IN_KEY = 'noor_publisher_logged_in';
export const PUB_ACTIVE_CHANNEL_KEY = 'noor_publisher_active_channel_id';

export interface PublisherLiveSummary {
  hasSession: boolean;
  channelName?: string;
  verificationLevel?: Publisher['verificationLevel'];
  status?: Publisher['status'];
  fairScore?: number;
}

export function readDataSaverStorage(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    return window.localStorage.getItem(DATA_SAVER_KEY) === 'true';
  } catch {
    return false;
  }
}

export function writeDataSaverStorage(enabled: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(DATA_SAVER_KEY, String(enabled));
  } catch (err) {
    console.error('[AppSettings] Failed to write data saver:', err);
  }
}

export function readSupporterNotifyMinStorage(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return true;
  try {
    return window.localStorage.getItem(SUPPORTER_NOTIFY_MIN_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function writeSupporterNotifyMinStorage(enabled: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SUPPORTER_NOTIFY_MIN_KEY, String(enabled));
  } catch (err) {
    console.error('[AppSettings] Failed to write supporter alert pref:', err);
  }
}

export function readNotificationSoundStorage(): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return true;
  try {
    const raw = window.localStorage.getItem(SOUND_PREF_KEY);
    return raw !== null ? JSON.parse(raw) !== false : true;
  } catch {
    return true;
  }
}

export function writeNotificationSoundStorage(enabled: boolean): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(SOUND_PREF_KEY, JSON.stringify(Boolean(enabled)));
  } catch (err) {
    console.error('[AppSettings] Failed to write sound pref:', err);
  }
}

/**
 * Security Gate: DEV Sandbox is strictly unlocked ONLY when the active role
 * is backed by a valid governance session token (blocks localStorage role forgery).
 */
export function canAccessDevSandbox(role: UserRole): boolean {
  if (role !== 'ADMIN' && role !== 'AUDITOR') return false;
  return governanceAuthService.isAuthorizedSession(role);
}

/**
 * Prevents privilege escalation: an AUDITOR session cannot simulate ADMIN.
 */
export function canSimulateTargetRole(actorRole: UserRole, targetRole: UserRole): boolean {
  if (!canAccessDevSandbox(actorRole)) return false;
  if (actorRole === 'AUDITOR' && targetRole === 'ADMIN') return false;
  return true;
}

export function getVisibleSettingsTabs(role: UserRole): SettingsTab[] {
  const tabs: SettingsTab[] = ['GENERAL'];
  if (role === 'SUPPORTER' || role === 'CONTENT_SUPPORTER') {
    tabs.push('SUPPORTER');
  }
  if (role === 'PUBLISHER') {
    tabs.push('PUBLISHER');
  }
  if (role === 'CELEBRITY') {
    tabs.push('SPONSOR');
  }
  if (role === 'AUDITOR' || role === 'ADMIN') {
    tabs.push('AUDITOR');
  }
  if (canAccessDevSandbox(role)) {
    tabs.push('DEV');
  }
  return tabs;
}

export function getDefaultSettingsTab(role: UserRole): SettingsTab {
  if (role === 'PUBLISHER') return 'PUBLISHER';
  if (role === 'CELEBRITY') return 'SPONSOR';
  if (role === 'AUDITOR') return 'AUDITOR';
  return 'GENERAL';
}

export function resolveLivePublisherSummary(
  publishers?: Publisher[],
  weights?: FairEngineWeights
): PublisherLiveSummary {
  if (typeof window === 'undefined') {
    return { hasSession: false };
  }
  try {
    const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
    const isLoggedIn = hasToken && window.sessionStorage?.getItem(PUB_LOGGED_IN_KEY) === 'true';
    if (!isLoggedIn) {
      return { hasSession: false };
    }
    const rawChannelId = window.sessionStorage?.getItem(PUB_ACTIVE_CHANNEL_KEY);
    const activeId = rawChannelId ? (JSON.parse(rawChannelId) as string) : undefined;
    let pool = Array.isArray(publishers) ? publishers : [];
    if (pool.length === 0 && window.localStorage) {
      const saved = window.localStorage.getItem('noor_publishers');
      pool = saved ? (JSON.parse(saved) as Publisher[]) : [];
    }
    const matched = activeId ? pool.find((p) => p.id === activeId) : undefined;
    if (!matched) {
      return { hasSession: false };
    }
    const score =
      typeof matched.fairScore === 'number'
        ? Math.round(matched.fairScore * 10) / 10
        : Math.round(
            calculatePublisherFairScore(matched, weights || defaultFairEngineWeights) * 10
          ) / 10;
    return {
      hasSession: true,
      channelName: matched.name,
      verificationLevel: matched.verificationLevel,
      status: matched.status,
      fairScore: score,
    };
  } catch {
    return { hasSession: false };
  }
}

export interface ProfileEditTarget {
  supported: boolean;
  targetTab: string;
  navigationContext?: Record<string, unknown>;
}

export function getProfileEditTargetForRole(role: UserRole): ProfileEditTarget {
  switch (role) {
    case 'SUPPORTER':
    case 'CELEBRITY':
      return {
        supported: true,
        targetTab: 'supporter',
        navigationContext: {
          targetSubTab: 'my_media',
          source: 'settings_edit_profile',
        },
      };
    case 'CONTENT_SUPPORTER':
      return {
        supported: true,
        targetTab: 'contentSupporter',
        navigationContext: {
          openQuickEdit: true,
          source: 'settings_edit_profile',
        },
      };
    case 'PUBLISHER':
      return {
        supported: true,
        targetTab: 'publisher',
        navigationContext: {
          source: 'settings_edit_profile',
        },
      };
    case 'ADMIN':
      return {
        supported: false,
        targetTab: 'admin',
      };
    case 'AUDITOR':
    default:
      return {
        supported: false,
        targetTab: 'errors',
      };
  }
}

export function clearLegacyGoogTransCookie(): void {
  if (typeof document === 'undefined' || !document.cookie.includes('googtrans=')) return;
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/;';
  if (host) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${host};`;
    const dotHost = host.startsWith('.') ? host : `.${host}`;
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${dotHost};`;
  }
}

export async function executeAuditorMfaStep(params: {
  step: 'PIN' | 'MFA';
  pin: string;
  challengeId: string | null;
  mfaCode: string;
}): Promise<{
  outcome: 'MFA_CHALLENGE' | 'AUTHENTICATED' | 'ERROR';
  challengeId?: string;
  devOtpPreview?: string | null;
  error?: string;
}> {
  if (params.step === 'PIN') {
    const challenge = await governanceAuthService.requestMfaChallenge('AUDITOR', params.pin);
    if (challenge.mfaRequired && challenge.challengeId) {
      return {
        outcome: 'MFA_CHALLENGE',
        challengeId: challenge.challengeId,
        devOtpPreview: challenge.devOtpPreview || null,
      };
    }
    return { outcome: 'ERROR', error: challenge.error || 'تعذر بدء تحدي المصادقة الثنائية.' };
  }
  const verified = await governanceAuthService.authenticateGovernanceSession('AUDITOR', params.pin, {
    challengeId: params.challengeId || undefined,
    mfaCode: params.mfaCode,
  });
  if (verified.success) {
    return { outcome: 'AUTHENTICATED' };
  }
  return { outcome: 'ERROR', error: verified.error || 'فشل التحقق الثنائي.' };
}

export function resolveSettingsProfileTarget(
  role: UserRole,
  hasSupporterAccount: boolean
): ProfileEditTarget {
  if (role === 'CONTENT_SUPPORTER' && !hasSupporterAccount) {
    return {
      supported: true,
      targetTab: 'contentSupporterRegister',
      navigationContext: { source: 'settings_edit_profile' },
    };
  }
  return getProfileEditTargetForRole(role);
}

