/*
 * Service worker: makes the app installable and usable offline.
 *  - Page and weather data: network first, so you always get fresh data when
 *    online; falls back to the last saved copy when offline.
 *  - Scripts, styles, icons and fonts: served from cache, refreshed in the
 *    background (built asset names are hashed, so new deploys never collide).
 * Bump VERSION to clear old caches.
 */
const VERSION = 'v1';
const SHELL_CACHE = `shell-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;
const SCOPE = self.registration.scope;

const PRECACHE = [
  './',
  'manifest.webmanifest',
  'pwa/icon-192.png',
  'pwa/icon-512.png',
  'icons/sun.svg',
  'icons/moon.svg',
  'icons/cloud.svg',
  'icons/rain.svg',
  'icons/snowflake.svg',
  'icons/lightning.png',
  'icons/haze.png',
].map((path) => new URL(path, SCOPE).href);

// The built JS/CSS have hashed names this file can't know ahead of time, and on
// a first visit they download before the worker takes control. So read the page
// we just cached and save every /assets/ file it references.
async function precacheShell() {
  const cache = await caches.open(SHELL_CACHE);
  await cache.addAll(PRECACHE);
  const page = await cache.match(SCOPE);
  const html = page ? await page.text() : '';
  const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)]
    .map((match) => new URL(match[1], SCOPE).href);
  await cache.addAll(assets);
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== SHELL_CACHE && key !== RUNTIME_CACHE).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(fallbackUrl || request, response.clone());
    return response;
  } catch (err) {
    const cached = await cache.match(fallbackUrl || request);
    if (cached) return cached;
    throw err;
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  // Search every cache: the app's JS/CSS were saved to the shell cache at install
  const cached = await caches.match(request, { ignoreVary: true });
  const refresh = fetch(request)
    .then((response) => {
      if (response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => cached || Response.error());
  return cached || refresh;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    // Single-page app: every navigation inside the scope is the same page
    event.respondWith(networkFirst(request, SHELL_CACHE, SCOPE));
  } else if (url.origin === 'https://api.weather.gov') {
    event.respondWith(networkFirst(request, RUNTIME_CACHE));
  } else if (
    url.origin === self.location.origin ||
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
