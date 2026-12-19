import type { Language } from '../types';

/**
 * Sovereign Per-Account & Per-Persona Scoped Settings Storage
 * [CMD-2026-1218-SETTINGS-FORENSIC-ISOLATION-257]
 */

export const SETTINGS_SCOPED_PREFIX = 'noor_settings_scoped::';

export interface ScopedSettingsPreferences {
  lang?: Language;
  isDarkMode?: boolean;
  isReadingMode?: boolean;
  dataSaver?: boolean;
  soundEnabled?: boolean;
  supporterNotifyMin?: boolean;
}

export function readScopedSettings(scope: string): ScopedSettingsPreferences {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(`${SETTINGS_SCOPED_PREFIX}${scope}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as ScopedSettingsPreferences) : {};
  } catch {
    return {};
  }
}

export function writeScopedSettingsPatch(
  scope: string,
  patch: Partial<ScopedSettingsPreferences>
): ScopedSettingsPreferences {
  const current = readScopedSettings(scope);
  const next: ScopedSettingsPreferences = { ...current, ...patch };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(`${SETTINGS_SCOPED_PREFIX}${scope}`, JSON.stringify(next));
    } catch (err) {
      console.error('[AppSettings] Failed to write scoped settings:', err);
    }
  }
  return next;
}

export function readDataSaverStorage(scope: string = 'visitor'): boolean {
  const scoped = readScopedSettings(scope);
  return scoped.dataSaver === true;
}

export function writeDataSaverStorage(enabled: boolean, scope: string = 'visitor'): void {
  writeScopedSettingsPatch(scope, { dataSaver: Boolean(enabled) });
}

export function readSupporterNotifyMinStorage(scope: string = 'cs'): boolean {
  const scoped = readScopedSettings(scope);
  return scoped.supporterNotifyMin !== false;
}

export function writeSupporterNotifyMinStorage(enabled: boolean, scope: string = 'cs'): void {
  writeScopedSettingsPatch(scope, { supporterNotifyMin: Boolean(enabled) });
}

export function readNotificationSoundStorage(scope: string = 'visitor'): boolean {
  const scoped = readScopedSettings(scope);
  return scoped.soundEnabled !== false;
}

export function writeNotificationSoundStorage(enabled: boolean, scope: string = 'visitor'): void {
  writeScopedSettingsPatch(scope, { soundEnabled: Boolean(enabled) });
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
