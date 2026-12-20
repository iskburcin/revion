/*
 * ZARF Akustik service worker (hand-written, no build plugin).
 *
 * - Precache: every built HTML page + static assets (manifest generated at build
 *   into sw-manifest.js) → the whole site works offline after the first visit.
 * - Navigations: network-first (fresh content), fall back to cache, then to the
 *   localized offline page.
 * - Static assets (/_next/static, fonts, icons): cache-first (immutable, hashed).
 * - Other same-origin GETs (RSC payloads): stale-while-revalidate.
 * - NEVER cached: non-GET, cross-origin, /api, /admin, `no-store`, opaque or non-2xx.
 * - Updates wait for the user ("Yenile" → SKIP_WAITING) so open forms are not swapped.
 *
 * Kill switch: replace this file with docs/devops/sw-kill-switch.js and deploy.
 */
/* eslint-disable */
importScripts('./sw-manifest.js');

const { version, basePath, precache } = self.__ZARF_SW;
// Project-specific prefix: the github.io origin's Cache Storage is shared with other Pages projects.
const STATIC_CACHE = `zarf-akustik-static-${version}`;
const PAGES_CACHE = `zarf-akustik-pages-${version}`;
const RUNTIME_CACHE = `zarf-akustik-runtime-${version}`;
const CURRENT = [STATIC_CACHE, PAGES_CACHE, RUNTIME_CACHE];
const NEVER_CACHE = [/\/api\//, /\/admin(\/|$)/];
const NETWORK_TIMEOUT_MS = 4000;

const isHtml = (path) => path.endsWith('/') || path.endsWith('.html');

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES_CACHE);
      const assets = await caches.open(STATIC_CACHE);
      // Cache entries one by one so a single 404 does not abort installation.
      await Promise.all(
        precache.map((path) =>
          (isHtml(path) ? pages : assets).add(new Request(path, { cache: 'reload' })).catch(() => undefined),
        ),
      );
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => (k.startsWith('zarf-akustik-') || k.startsWith('revion-')) && !CURRENT.includes(k)).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function cacheable(response) {
  if (!response || response.status !== 200 || response.type !== 'basic') return false;
  const cacheControl = response.headers.get('cache-control') || '';
  return !/no-store|private/i.test(cacheControl);
}

async function putSafe(cacheName, request, response) {
  if (!cacheable(response)) return;
  const cache = await caches.open(cacheName);
  await cache.put(request, response.clone());
}

function timeout(ms) {
  return new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms));
}

function offlineUrl(pathname) {
  const locale = pathname.slice(basePath.length).split('/')[1] === 'en' ? 'en' : 'tr';
  return `${basePath}/${locale}/offline/`;
}

async function handleNavigation(request, url) {
  try {
    const response = await Promise.race([fetch(request), timeout(NETWORK_TIMEOUT_MS)]);
    await putSafe(PAGES_CACHE, request, response);
    return response;
  } catch {
    const cached = (await caches.match(request, { ignoreSearch: true })) || (await caches.match(`${url.pathname.replace(/\/?$/, '/')}`));
    return cached || (await caches.match(offlineUrl(url.pathname))) || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  await putSafe(STATIC_CACHE, request, response);
  return response;
}

async function staleWhileRevalidate(request) {
  const cached = await caches.match(request);
  const network = fetch(request)
    .then(async (response) => {
      await putSafe(RUNTIME_CACHE, request, response);
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Exact base-path match so sibling projects on the shared github.io origin are never touched.
  if (basePath && url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) return;
  // Media range requests bypass the cache.
  if (request.headers.has('range')) return;
  if (NEVER_CACHE.some((pattern) => pattern.test(url.pathname))) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request, url));
  } else if (url.pathname.startsWith(`${basePath}/_next/static/`) || /\.(svg|png|woff2?|ico|webmanifest)$/.test(url.pathname)) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
