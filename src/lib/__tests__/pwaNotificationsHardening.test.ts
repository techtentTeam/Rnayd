import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import type { Server } from 'node:http';
import { SUPPORTED_LANGUAGES } from '../i18n/translator';
import { VALID_SOVEREIGN_TABS } from '../../hooks/useAppState';
import { getAppSettingsLabels } from '../appSettingsLabels';
import { SETTINGS_GENERAL_PWA_NOTIF_OVERRIDES } from '../appSettingsGeneralLocales';
import {
  formatNotificationEventTemplate,
  NOTIF_EVENT_LOCALES,
  resolveLocalizedNotificationDisplay,
  resolveNotificationActionByKey,
} from '../i18n/bundles/bundle3a/notifEventsResolver';
import type { ScopedNotification } from '../notificationRoleUtils';
import type { Language } from '../../types';
import { buildPublisherVisitedNotice, buildVerificationAddedNotice } from '../../services/notificationEventMapper';
import { BUNDLE_3C_CORE_LOCALES } from '../i18n/bundles/bundle3c';
import { registerNotificationsRoutes } from '../../../server/notificationsRoutes';
import { issueServerToken } from '../../../server/governanceAuth';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');

function readProjectFile(relPath: string): string {
  return fs.readFileSync(path.join(PROJECT_ROOT, relPath), 'utf8');
}

describe('PWA, Workbox, Notifications & 15-Locale Hardening (CMD-245)', () => {
  it('enforces NetworkOnly for /api/, navigateFallbackDenylist, and single manifest SSOT in vite.config.ts', () => {
    const viteConfig = readProjectFile('vite.config.ts');
    const indexHtml = readProjectFile('index.html');

    expect(viteConfig).toContain('manifest: false');
    expect(viteConfig).toContain("importScripts: ['/sw-notifications.js']");
    expect(viteConfig).toContain('cleanupOutdatedCaches: true');
    expect(viteConfig).toContain('navigateFallbackDenylist: [/^\\/api\\//]');
    expect(viteConfig).toMatch(/urlPattern:\s*\/\^\\\/api\\\/\.\*\/i[\s\S]*handler:\s*['"]NetworkOnly['"]/);
    expect(viteConfig).not.toMatch(/urlPattern:\s*\/\^\\\/api\\\/\.\*\/i[\s\S]*StaleWhileRevalidate/);
    expect(viteConfig).not.toContain('urlPattern: /\\.(?:css|js)$/i');

    const manifestJson = JSON.parse(readProjectFile('public/manifest.json')) as { theme_color?: string };
    expect(indexHtml).toContain('href="/manifest.json"');
    expect(manifestJson.theme_color).toBe('#059669');
  });

  it('replaces legacy fake firebase-messaging-sw.js with clean sw-notifications.js covering all sovereign tabs', () => {
    const legacySwPath = path.join(PROJECT_ROOT, 'public/firebase-messaging-sw.js');
    expect(fs.existsSync(legacySwPath)).toBe(false);

    const unifiedSw = readProjectFile('public/sw-notifications.js');
    expect(unifiedSw).not.toContain('gstatic.com');
    expect(unifiedSw).not.toContain('AIzaSy');
    expect(unifiedSw).not.toContain('importScripts');
    expect(unifiedSw).toContain("'celebrity'");
    expect(unifiedSw).toContain("'celebrityCovenant'");

    for (const tab of VALID_SOVEREIGN_TABS) {
      expect(unifiedSw).toContain(`'${tab}'`);
    }

    const mainTsx = readProjectFile('src/main.tsx');
    expect(mainTsx).toContain('firebase-messaging-sw.js');
    expect(mainTsx).toContain('.unregister()');
  });

  it('isolates beforeinstallprompt to usePwaInstall, bans mock notification tokens, and cleans freight jargon', () => {
    const appState = readProjectFile('src/hooks/useAppState.ts');
    const pwaInstall = readProjectFile('src/hooks/usePwaInstall.ts');
    const useNotifs = readProjectFile('src/hooks/useNotifications.ts');
    const roleUtils = readProjectFile('src/lib/notificationRoleUtils.ts');
    const eslintCfg = readProjectFile('eslint.config.js');
    const guidance = readProjectFile('src/lib/pwaGuidance.ts');

    expect(appState).not.toContain('beforeinstallprompt');
    expect(appState).not.toContain("addEventListener('appinstalled'");
    expect(appState).not.toContain('handleConfirmPwaInstall');
    expect(pwaInstall).toContain('beforeinstallprompt');
    expect(pwaInstall).toContain('appinstalled');

    expect(useNotifs).not.toContain('INITIAL_NOTIFICATIONS');
    expect(useNotifs).not.toContain('fcm_token_noor_');
    expect(useNotifs).not.toContain('firebase-messaging-sw.js');
    expect(useNotifs).toContain('notificationAudioService');
    expect(useNotifs).toContain('notificationEventMapper');
    expect(useNotifs).toContain('window.sessionStorage');
    expect(useNotifs).toContain('reg.showNotification');

    const stopwatch = readProjectFile('src/hooks/useSupportStopwatch.ts');
    expect(stopwatch).toContain('window.sessionStorage');

    expect(roleUtils).not.toContain('getNotificationCenterLabels');
    expect(roleUtils).not.toContain('playSovereignChime');
    expect(eslintCfg).toContain('"firebase/messaging"');
    expect(eslintCfg).toContain('src/**/*.ts');

    expect(guidance).not.toContain('طلبات الأحمال');
    expect(guidance).not.toContain('القمرة الشاحنة');
    expect(guidance).not.toContain('H3 المكانية');
    expect(guidance).not.toContain('مكتب العمل');
    expect(guidance).not.toContain('PROT-2026-NQL');
    expect(guidance).not.toContain('0KB WASM');
    expect(guidance).not.toContain('بالشاحن');
  });

  it('guarantees full 15-locale parity and zero AR/EN leakage for live notification templates & actions', () => {
    const arCopy = NOTIF_EVENT_LOCALES.ar;
    const enCopy = NOTIF_EVENT_LOCALES.en;
    const actionKeys = Object.keys(arCopy.actionLabels) as Array<keyof typeof arCopy.actionLabels>;
    const eventKeys = Object.keys(arCopy.events) as Array<keyof typeof arCopy.events>;

    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = NOTIF_EVENT_LOCALES[lang];
      expect(dict).toBeDefined();
      expect(dict.unsupportedBrowserError.trim().length).toBeGreaterThan(0);
      expect(dict.welcomePushTitle.trim().length).toBeGreaterThan(0);
      expect(dict.welcomePushBody.trim().length).toBeGreaterThan(0);
      expect(dict.verificationPushTitle.trim().length).toBeGreaterThan(0);
      expect(dict.verificationPushBody).toContain('{name}');
      expect(dict.defaultChannelName.trim().length).toBeGreaterThan(0);
      expect(dict.defaultReason.trim().length).toBeGreaterThan(0);
      expect(dict.defaultFieldChannel.trim().length).toBeGreaterThan(0);
      expect(dict.defaultGovernanceNote.trim().length).toBeGreaterThan(0);

      for (const aKey of actionKeys) {
        expect(dict.actionLabels[aKey].trim().length).toBeGreaterThan(0);
      }
      for (const eKey of eventKeys) {
        expect(dict.events[eKey].title.trim().length).toBeGreaterThan(0);
        expect(dict.events[eKey].body.trim().length).toBeGreaterThan(0);
      }

      if (lang !== 'ar' && lang !== 'en') {
        expect(dict.unsupportedBrowserError).not.toBe(arCopy.unsupportedBrowserError);
        expect(dict.unsupportedBrowserError).not.toBe(enCopy.unsupportedBrowserError);
        expect(dict.welcomePushBody).not.toBe(arCopy.welcomePushBody);
        expect(dict.welcomePushBody).not.toBe(enCopy.welcomePushBody);

        for (const aKey of actionKeys) {
          expect(dict.actionLabels[aKey]).not.toBe(arCopy.actionLabels[aKey]);
          expect(dict.actionLabels[aKey]).not.toBe(enCopy.actionLabels[aKey]);
        }
        for (const eKey of eventKeys) {
          expect(dict.events[eKey].title).not.toBe(arCopy.events[eKey].title);
          expect(dict.events[eKey].title).not.toBe(enCopy.events[eKey].title);
        }
      }
    }

    // Dynamic locale re-rendering for stored template notifications
    const storedNotice: ScopedNotification = {
      id: 'notif-test-1',
      templateKey: 'PUBLISHER_VISITED',
      templateParams: { name: 'Al-Amal Humanitarian' },
      actionLabelKey: 'mySupportLog',
      title: 'placeholder',
      body: 'placeholder',
      timestamp: new Date().toISOString(),
      isRead: false,
      targetRole: 'SUPPORTER',
    };

    const jaDisplay = resolveLocalizedNotificationDisplay(storedNotice, 'ja', 'Open');
    expect(jaDisplay.title).toBe(NOTIF_EVENT_LOCALES.ja.events.PUBLISHER_VISITED.title);
    expect(jaDisplay.body).toContain('Al-Amal Humanitarian');
    expect(jaDisplay.actionLabel).toBe(resolveNotificationActionByKey('mySupportLog', 'ja'));

    const swDisplay = resolveLocalizedNotificationDisplay(storedNotice, 'sw', 'Open');
    expect(swDisplay.title).toBe(NOTIF_EVENT_LOCALES.sw.events.PUBLISHER_VISITED.title);
    expect(swDisplay.actionLabel).toBe(resolveNotificationActionByKey('mySupportLog', 'sw'));

    // Event mapper respects active locale
    const mappedAdded = buildVerificationAddedNotice(
      { type: 'VERIFICATION_REQUEST_ADDED', payload: { publisherName: 'Hope Voices' }, timestamp: Date.now() },
      'fr'
    );
    expect(mappedAdded.notification.title).toBe(NOTIF_EVENT_LOCALES.fr.events.VERIFICATION_REQUEST_ADDED.title);
    expect(mappedAdded.pushAlert?.title).toBe(NOTIF_EVENT_LOCALES.fr.verificationPushTitle);
    expect(mappedAdded.pushAlert?.body).toContain('Hope Voices');

    const formatted = formatNotificationEventTemplate('de', 'REPORT_RESOLVED', { reportId: 'REP-99' });
    expect(formatted.body).toContain('REP-99');

    const visitedNotice = buildPublisherVisitedNotice(
      { type: 'PUBLISHER_VISITED', payload: { channelName: 'Field Relief' }, timestamp: Date.now() },
      'en',
      'CONTENT_SUPPORTER',
      'cs-123'
    );
    expect(visitedNotice?.targetRole).toBe('CONTENT_SUPPORTER');
    expect(visitedNotice?.actionTab).toBe('contentSupporter');
  });

  it('verifies all General, PWA, Sweeper, Sound & Supporter Notify settings keys across 15 locales', () => {
    const arLabels = getAppSettingsLabels('ar');
    const enLabels = getAppSettingsLabels('en');
    const nonCoreLangs = SUPPORTED_LANGUAGES.filter((l): l is Exclude<Language, 'ar' | 'en'> => l !== 'ar' && l !== 'en');
    const frOverrides = SETTINGS_GENERAL_PWA_NOTIF_OVERRIDES.fr ?? {};
    const overrideKeys = Object.keys(frOverrides) as Array<keyof typeof frOverrides>;

    expect(overrideKeys.length).toBeGreaterThanOrEqual(20);

    for (const lang of nonCoreLangs) {
      const labels = getAppSettingsLabels(lang);
      for (const key of overrideKeys) {
        const val = String(labels[key] ?? '').trim();
        expect(val.length, `${lang}.${String(key)} empty`).toBeGreaterThan(0);
        expect(val, `${lang}.${String(key)} leaked Arabic`).not.toBe(String(arLabels[key]));
        expect(val, `${lang}.${String(key)} leaked English`).not.toBe(String(enLabels[key]));
      }
    }
  });

  it('verifies all 15 bundle3c/core locales removed PROT-2026-NQL and cockpit/charger/WASM jargon across all PWA keys', () => {
    const bannedTerms = [
      'PROT-2026-NQL',
      'مكتب العمل',
      'Work Cockpit',
      'Docked Cockpit',
      'قمرة القيادة',
      'كوكبت',
      '驾驶舱',
      'コックピット',
      'пульта',
      'Kokpit',
      'Cabina Autónoma',
      'Chumba Huru',
      'کاک پٹ',
      'کابین عملیات',
      'कॉكपिट',
      '0KB WASM',
      'بالشاحن',
    ];
    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = BUNDLE_3C_CORE_LOCALES[lang];
      const pwaValues = Object.entries(dict)
        .filter(([k]) => k.startsWith('pwa'))
        .map(([, v]) => String(v))
        .join(' ');
      for (const term of bannedTerms) {
        expect(pwaValues, `bundle3c/core/${lang}.ts leaked ${term}`).not.toContain(term);
      }
    }
  });

  it('enforces per-user readByKeys isolation and blocks non-ADMIN deletion on server notification routes', async () => {
    const ledgerPath = path.join(PROJECT_ROOT, '.sovereign_notifications.json');
    const hadExistingLedger = fs.existsSync(ledgerPath);
    const originalLedger = hadExistingLedger ? fs.readFileSync(ledgerPath, 'utf8') : null;

    const app = express();
    app.use(express.json());
    registerNotificationsRoutes(app);
    const server: Server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });

    try {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      const baseUrl = `http://127.0.0.1:${port}`;
      const adminToken = issueServerToken({ role: 'ADMIN', sub: 'admin-test', mfaVerified: true }).token;
      const supAToken = issueServerToken({ role: 'SUPPORTER', sub: 'sup-a', recipientId: 'rec-a' }).token;
      const supBToken = issueServerToken({ role: 'SUPPORTER', sub: 'sup-b', recipientId: 'rec-b' }).token;

      const createBroadcast = await fetch(`${baseUrl}/api/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          title: 'Broadcast Fair Update',
          body: 'Weights updated cleanly',
          targetRole: 'ALL',
          templateKey: 'FAIR_WEIGHTS_UPDATED',
        }),
      });
      expect(createBroadcast.status).toBe(200);
      const broadcastJson = await createBroadcast.json();
      expect(broadcastJson.notification.templateKey).toBe('FAIR_WEIGHTS_UPDATED');

      // Supporter A marks ALL read -> must NOT flip isRead for Supporter B
      const readRes = await fetch(`${baseUrl}/api/notifications/read`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${supAToken}` },
        body: JSON.stringify({ id: broadcastJson.notification.id }),
      });
      expect(readRes.status).toBe(200);

      const listB = await fetch(`${baseUrl}/api/notifications`, {
        headers: { Authorization: `Bearer ${supBToken}` },
      });
      const listBJson = await listB.json();
      const targetForB = listBJson.notifications.find((n: { id: string }) => n.id === broadcastJson.notification.id);
      expect(targetForB?.isRead).toBe(false);

      // Supporter B also cannot delete shared role-wide SUPPORTER notice without own recipientId
      await fetch(`${baseUrl}/api/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          title: 'Role Wide Notice',
          body: 'Shared across supporters',
          targetRole: 'SUPPORTER',
        }),
      });
      const delRes = await fetch(`${baseUrl}/api/notifications?role=SUPPORTER`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${supBToken}` },
      });
      expect(delRes.status).toBe(200);
      const delJson = await delRes.json();
      expect(delJson.deleted).toBe(0);

      // Admin sends a VISITOR-only announcement -> unauthenticated Visitor bell receives VISITOR + ALL (never SUPPORTER)
      const visitorCreate = await fetch(`${baseUrl}/api/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({
          title: 'Visitor Welcome Notice',
          body: 'Direct message from Admin to all visitors',
          targetRole: 'VISITOR',
        }),
      });
      expect(visitorCreate.status).toBe(200);

      const nonAdminVisitorPost = await fetch(`${baseUrl}/api/notifications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${supAToken}` },
        body: JSON.stringify({
          title: 'Spoofed Visitor Notice',
          body: 'Blocked non-admin push',
          targetRole: 'VISITOR',
        }),
      });
      expect(nonAdminVisitorPost.status).toBe(403);

      const visitorList = await fetch(`${baseUrl}/api/notifications?role=VISITOR`);
      expect(visitorList.status).toBe(200);
      const visitorListJson = await visitorList.json();
      const visitorTargets = visitorListJson.notifications.map((n: { targetRole?: string }) => n.targetRole);
      expect(visitorTargets).toContain('VISITOR');
      expect(visitorTargets).toContain('ALL');
      expect(visitorTargets).not.toContain('SUPPORTER');

      // Unauthenticated request for scoped SUPPORTER notifications remains blocked with 401
      const unauthSupporter = await fetch(`${baseUrl}/api/notifications?role=SUPPORTER`);
      expect(unauthSupporter.status).toBe(401);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      if (hadExistingLedger && originalLedger !== null) {
        fs.writeFileSync(ledgerPath, originalLedger, 'utf8');
      } else if (!hadExistingLedger && fs.existsSync(ledgerPath)) {
        fs.unlinkSync(ledgerPath);
      }
    }
  });

  it('enforces <= 400 line ceiling across all PWA, notification & bundle3a hardened modules', () => {
    const guardedFiles = [
      'vite.config.ts',
      'src/main.tsx',
      'src/hooks/usePwaInstall.ts',
      'src/hooks/useWakeLock.ts',
      'src/hooks/useSupportStopwatch.ts',
      'src/lib/pwaGuidance.ts',
      'src/hooks/useNotifications.ts',
      'src/lib/notificationRoleUtils.ts',
      'src/components/NotificationManager.tsx',
      'src/components/header/NotificationPopoverList.tsx',
      'src/lib/appSettingsLabels.ts',
      'src/lib/appSettingsGeneralLocales.ts',
      'src/lib/appSettingsConfig.ts',
      'src/hooks/useAppSettings.ts',
      'src/services/notificationAudioService.ts',
      'src/services/notificationEventMapper.ts',
      'src/services/cronSterilizationService.ts',
      'server/notificationsRoutes.ts',
      'src/lib/i18n/bundles/bundle3a/notifEventsCore.ts',
      'src/lib/i18n/bundles/bundle3a/notifEventsEurope.ts',
      'src/lib/i18n/bundles/bundle3a/notifEventsIntl.ts',
      'src/lib/i18n/bundles/bundle3a/notifEventsResolver.ts',
      'src/lib/i18n/bundles/bundle3a/headerNavLabels.ts',
      'public/sw-notifications.js',
      'public/manifest.json',
      'eslint.config.js',
    ];

    const oversized: string[] = [];
    for (const relPath of guardedFiles) {
      const lineCount = readProjectFile(relPath).split('\n').length;
      if (lineCount > 400) {
        oversized.push(`${relPath}: ${lineCount} lines`);
      }
    }
    expect(oversized).toEqual([]);
  });
});
