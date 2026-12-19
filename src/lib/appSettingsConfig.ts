import { Publisher, FairEngineWeights, UserRole } from '../types';
import { governanceAuthService } from '../services/governanceAuthService';
import { calculatePublisherFairScore, defaultFairEngineWeights } from './fairEngine';
import {
  isContentSupporterAccountOpened,
  readContentSupporterProfileFromDisk,
  readSupporterProfileFromDisk,
  hasActiveSponsorSession,
} from './supporterStorageSync';
export {
  SETTINGS_SCOPED_PREFIX,
  readScopedSettings,
  writeScopedSettingsPatch,
  readDataSaverStorage,
  writeDataSaverStorage,
  readSupporterNotifyMinStorage,
  writeSupporterNotifyMinStorage,
  readNotificationSoundStorage,
  writeNotificationSoundStorage,
  clearLegacyGoogTransCookie,
} from './appSettingsScopedStorage';
export type { ScopedSettingsPreferences } from './appSettingsScopedStorage';

/**
 * Sovereign Settings Isolated Persona Configuration & Security Policy (Yellow Zone SSOT)
 * [CMD-2026-1121-HEADER-SETTINGS-HYBRID-217]
 */

export type SettingsTab =
  | 'GENERAL'
  | 'CONTENT_SUPPORTER'
  | 'PUBLISHER'
  | 'SPONSOR'
  | 'AUDITOR'
  | 'ADMIN'
  | 'DEV';

export type SettingsPersona =
  | 'VISITOR'
  | 'CONTENT_SUPPORTER'
  | 'PUBLISHER'
  | 'SPONSOR'
  | 'AUDITOR'
  | 'ADMIN';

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

export interface SettingsSessionFlags {
  hasSponsorSession: boolean;
  hasContentSupporterAccount: boolean;
  hasPublisherSession: boolean;
  hasPublisherChannel: boolean;
  hasAuditorSession: boolean;
  hasAdminSession: boolean;
  sponsorAccountId?: string;
  contentSupporterAccountId?: string;
  publisherAccountId?: string;
}

function readActivePublisherChannelId(): string | undefined {
  if (typeof window === 'undefined' || !window.sessionStorage) return undefined;
  try {
    const raw = window.sessionStorage.getItem(PUB_ACTIVE_CHANNEL_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    return typeof parsed === 'string' && parsed.trim() ? parsed.trim() : undefined;
  } catch {
    return undefined;
  }
}

export function resolveSettingsSessionFlags(): SettingsSessionFlags {
  if (typeof window === 'undefined') {
    return {
      hasSponsorSession: false,
      hasContentSupporterAccount: false,
      hasPublisherSession: false,
      hasPublisherChannel: false,
      hasAuditorSession: false,
      hasAdminSession: false,
    };
  }
  let hasPub = false;
  let pubChannelId: string | undefined;
  try {
    const hasToken = Boolean(governanceAuthService.getAuthToken('PUBLISHER'));
    hasPub = hasToken && window.sessionStorage?.getItem(PUB_LOGGED_IN_KEY) === 'true';
    if (hasPub) {
      pubChannelId = readActivePublisherChannelId();
    }
  } catch {
    hasPub = false;
  }

  const csProfile = readContentSupporterProfileFromDisk();
  const hasCsAccount = isContentSupporterAccountOpened(csProfile);
  const csAccountId =
    hasCsAccount && typeof csProfile.id === 'string' && csProfile.id.trim()
      ? csProfile.id.trim()
      : undefined;

  const hasSponsor = hasActiveSponsorSession();
  const sponsorProfile = hasSponsor ? readSupporterProfileFromDisk() : {};
  const sponsorAccountId =
    hasSponsor && typeof sponsorProfile.id === 'string' && sponsorProfile.id.trim()
      ? sponsorProfile.id.trim()
      : undefined;

  return {
    hasSponsorSession: hasSponsor,
    hasContentSupporterAccount: hasCsAccount,
    hasPublisherSession: hasPub,
    hasPublisherChannel: hasPub && Boolean(pubChannelId),
    hasAuditorSession: governanceAuthService.isAuthorizedSession('AUDITOR'),
    hasAdminSession: governanceAuthService.isAuthorizedSession('ADMIN'),
    sponsorAccountId,
    contentSupporterAccountId: csAccountId,
    publisherAccountId: pubChannelId,
  };
}

/**
 * Strict Fail-Closed Persona Resolver:
 * Any role lacking an active verified session/account is strictly isolated as VISITOR.
 */
export function resolveSettingsPersona(
  role: UserRole,
  flags: Partial<SettingsSessionFlags> = {}
): SettingsPersona {
  if (role === 'ADMIN') {
    const hasAdm =
      flags.hasAdminSession !== undefined
        ? flags.hasAdminSession
        : governanceAuthService.isAuthorizedSession('ADMIN');
    return hasAdm ? 'ADMIN' : 'VISITOR';
  }
  if (role === 'AUDITOR') {
    const hasAud =
      flags.hasAuditorSession !== undefined
        ? flags.hasAuditorSession
        : governanceAuthService.isAuthorizedSession('AUDITOR');
    return hasAud ? 'AUDITOR' : 'VISITOR';
  }
  if (role === 'PUBLISHER') return flags.hasPublisherSession ? 'PUBLISHER' : 'VISITOR';
  if (role === 'CONTENT_SUPPORTER') return flags.hasContentSupporterAccount ? 'CONTENT_SUPPORTER' : 'VISITOR';
  if (role === 'CELEBRITY' || role === 'SUPPORTER') {
    return flags.hasSponsorSession ? 'SPONSOR' : 'VISITOR';
  }
  return 'VISITOR';
}

export function resolveSettingsStorageScope(
  persona: SettingsPersona,
  flags: Partial<SettingsSessionFlags> = {}
): string {
  switch (persona) {
    case 'SPONSOR':
      return flags.sponsorAccountId ? `sponsor:${flags.sponsorAccountId}` : 'sponsor';
    case 'CONTENT_SUPPORTER':
      return flags.contentSupporterAccountId ? `cs:${flags.contentSupporterAccountId}` : 'cs';
    case 'PUBLISHER':
      return flags.publisherAccountId ? `pub:${flags.publisherAccountId}` : 'pub';
    case 'AUDITOR':
      return 'auditor';
    case 'ADMIN':
      return 'admin';
    case 'VISITOR':
    default:
      return 'visitor';
  }
}

export function resolveActiveSettingsScope(role: UserRole): {
  persona: SettingsPersona;
  scope: string;
  flags: SettingsSessionFlags;
} {
  const flags = resolveSettingsSessionFlags();
  const persona = resolveSettingsPersona(role, flags);
  const scope = resolveSettingsStorageScope(persona, flags);
  return { persona, scope, flags };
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

export function getVisibleSettingsTabs(
  role: UserRole,
  flags: Partial<SettingsSessionFlags> = {}
): SettingsTab[] {
  const persona = resolveSettingsPersona(role, flags);
  const tabs: SettingsTab[] = ['GENERAL'];

  if (persona === 'CONTENT_SUPPORTER') {
    tabs.push('CONTENT_SUPPORTER');
  } else if (persona === 'PUBLISHER') {
    tabs.push('PUBLISHER');
  } else if (persona === 'SPONSOR') {
    tabs.push('SPONSOR');
  } else if (persona === 'AUDITOR') {
    tabs.push('AUDITOR');
  } else if (persona === 'ADMIN') {
    tabs.push('ADMIN');
  }

  if ((persona === 'ADMIN' || persona === 'AUDITOR') && canAccessDevSandbox(role)) {
    tabs.push('DEV');
  }
  return tabs;
}

export function getDefaultSettingsTab(
  role: UserRole,
  flags: Partial<SettingsSessionFlags> = {}
): SettingsTab {
  const persona = resolveSettingsPersona(role, flags);
  if (persona === 'PUBLISHER') return 'PUBLISHER';
  if (persona === 'SPONSOR') return 'SPONSOR';
  if (persona === 'CONTENT_SUPPORTER') return 'CONTENT_SUPPORTER';
  if (persona === 'AUDITOR') return 'AUDITOR';
  if (persona === 'ADMIN') return 'ADMIN';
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
    const activeId = readActivePublisherChannelId();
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

export function getProfileEditTargetForRole(
  role: UserRole,
  flags: Partial<SettingsSessionFlags> = {}
): ProfileEditTarget {
  const persona = resolveSettingsPersona(role, flags);
  switch (persona) {
    case 'SPONSOR':
      if (!flags.hasSponsorSession) {
        return { supported: false, targetTab: 'celebrityCovenant' };
      }
      return {
        supported: true,
        targetTab: 'supporter',
        navigationContext: {
          targetSubTab: 'my_media',
          source: 'settings_edit_profile',
        },
      };
    case 'CONTENT_SUPPORTER':
      if (!flags.hasContentSupporterAccount) {
        return { supported: false, targetTab: 'contentSupporterRegister' };
      }
      return {
        supported: true,
        targetTab: 'contentSupporter',
        navigationContext: {
          openQuickEdit: true,
          source: 'settings_edit_profile',
        },
      };
    case 'PUBLISHER':
      if (!flags.hasPublisherSession || flags.hasPublisherChannel === false) {
        return { supported: false, targetTab: 'publisher' };
      }
      return {
        supported: true,
        targetTab: 'publisher',
        navigationContext: {
          source: 'settings_edit_profile',
        },
      };
    case 'VISITOR':
    case 'ADMIN':
    case 'AUDITOR':
    default:
      return {
        supported: false,
        targetTab: persona === 'ADMIN' ? 'admin' : persona === 'AUDITOR' ? 'errors' : 'home',
      };
  }
}

export function resolveSettingsProfileTarget(
  role: UserRole,
  hasSupporterAccount: boolean,
  flags: Partial<SettingsSessionFlags> = {}
): ProfileEditTarget {
  return getProfileEditTargetForRole(role, {
    ...flags,
    hasContentSupporterAccount: hasSupporterAccount,
  });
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
