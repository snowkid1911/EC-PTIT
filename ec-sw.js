// Static asset cache (fonts, images, vendor libs, stylesheets) + offline navigation message.
// Account/API/Supabase data is NEVER cached.
const EC_CACHE = 'ec-static-v11';
const CACHE_PATHS = ['/assets/fonts/', '/assets/q9/', '/js/vendor/', '/css/'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== EC_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (!u.href.startsWith(self.registration.scope) || u.searchParams.has('code')) return;

  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Ôn thi EC</title><style>body{font:16px/1.6 system-ui;margin:15vh auto;padding:24px;max-width:420px;background:#f5f7fc;color:#152443}button{border:0;border-radius:14px;color:white;background:#1555d9;font:inherit;padding:12px 24px}</style><b>ÔN THI EC PTIT</b><h1>Chưa có kết nối</h1><p>Hãy kết nối lại mạng để mở bài và đồng bộ tiến độ.</p><button onclick="location.reload()">Thử lại</button></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
    return;
  }

  const isStatic = CACHE_PATHS.some(p => u.pathname.includes(p)) || u.pathname.endsWith('/assets/image-238.png');
  if (!isStatic) return;

  event.respondWith(
    caches.open(EC_CACHE).then(cache => cache.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      });
    }))
  );
});
