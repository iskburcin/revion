/*
 * Emergency service-worker kill switch.
 * If a broken service worker ever ships, copy this file over apps/web/public/sw.js
 * and deploy. Browsers re-check sw.js on navigation; this version deletes all
 * ZARF Akustik (and legacy Revion) caches, unregisters itself and reloads open tabs from the network.
 */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith('zarf-akustik-') || k.startsWith('revion-')).map((k) => caches.delete(k)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: 'window' });
      clients.forEach((client) => client.navigate(client.url));
    })(),
  );
});
