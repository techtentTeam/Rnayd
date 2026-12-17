/// <reference types="vite-plugin-pwa/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .getRegistrations()
    .then((registrations) => {
      registrations.forEach((reg) => {
        const scriptUrl =
          reg.active?.scriptURL || reg.waiting?.scriptURL || reg.installing?.scriptURL || '';
        if (scriptUrl.includes('firebase-messaging-sw.js')) {
          void reg.unregister();
        }
      });
    })
    .catch((err) => {
      console.debug('[Sovereign PWA] Legacy SW cleanup skipped:', err);
    });
}

// Register unified Service Worker with silent auto update
const updateSW = registerSW({
  onNeedRefresh() {
    // Silent auto-update handled by VitePWA registerType: 'autoUpdate'
  },
  onOfflineReady() {
    console.log('[Sovereign PWA] App is ready for offline use (Zero-Loading Time).');
  },
});
void updateSW;

import { SectorErrorBoundary } from './components/common/SectorErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SectorErrorBoundary fallbackTitleAr="حدث استثناء خارج نطاق القطاعات">
      <App />
    </SectorErrorBoundary>
  </StrictMode>,
);
