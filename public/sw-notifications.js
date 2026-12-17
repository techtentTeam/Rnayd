// Noor Al-Amani Unified Service Worker Notification Click Handler
// Imported by VitePWA Workbox sw.js (Single Scope '/' — Zero Fake Firebase Config)

const VALID_SW_TABS = [
  'home',
  'core',
  'jasmine',
  'dalal',
  'raeda',
  'publisher',
  'supporter',
  'celebrity',
  'celebrityCovenant',
  'impact',
  'analytics',
  'errors',
  'contentSupporterRegister',
  'contentSupporter',
  'admin',
];

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const rawTab = event.notification && event.notification.data ? event.notification.data.actionTab : undefined;
  const safeTab = typeof rawTab === 'string' && VALID_SW_TABS.includes(rawTab) ? rawTab : 'home';
  const targetUrl = safeTab === 'home' ? '/' : `/?tab=${encodeURIComponent(safeTab)}`;

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url && 'focus' in client) {
          if ('navigate' in client) {
            client.navigate(targetUrl).catch((err) => {
              console.debug('[Noor Al-Amani SW] navigate fallback:', err);
            });
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
