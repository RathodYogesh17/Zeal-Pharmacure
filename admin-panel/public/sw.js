const CACHE_NAME = 'zp-admin-pwa-v2';
const CORE_SHELL_URLS = [
  '/',
  '/manifest.webmanifest',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/images/zeal-logo.png',
];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#6828DC" />
  <title>Offline — Zeal Admin</title>
  <style>
    body{margin:0;min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;box-sizing:border-box}
    .card{max-width:360px;width:100%;background:#fff;border:1px solid #E2E8F0;border-radius:22px;padding:28px 22px;text-align:center;box-shadow:0 12px 30px rgba(15,23,42,.08)}
    .badge{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;background:#F5F3FF;color:#6828DC;font-size:11px;font-weight:800;letter-spacing:.4px;margin-bottom:14px}
    h1{margin:0 0 8px;font-size:20px;font-weight:800}
    p{margin:0 0 20px;font-size:13.5px;line-height:1.5;color:#64748B}
    button{width:100%;border:none;border-radius:12px;padding:12px 16px;background:linear-gradient(135deg,#7C3AED,#6828DC);color:#fff;font-size:14px;font-weight:700;cursor:pointer}
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">ZEAL ADMIN CONSOLE</div>
    <h1>Connection Lost</h1>
    <p>Admin telemetry and live leads require an active internet connection. Reconnect and tap Retry.</p>
    <button onclick="window.location.reload()">Retry Connection</button>
  </div>
</body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_SHELL_URLS))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) return;

  // Always network-first (no HTTP cache) for HTML navigations so latest admin builds deploy immediately
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => {
          const cachedShell = await caches.match('/');
          return (
            cachedShell ||
            new Response(OFFLINE_FALLBACK_HTML, {
              status: 200,
              headers: { 'Content-Type': 'text/html; charset=utf-8' },
            })
          );
        })
    );
    return;
  }

  // Immutable Vite-hashed build assets -> cache-first
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response && response.ok) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => undefined);
            }
            return response;
          })
      )
    );
  }
});
