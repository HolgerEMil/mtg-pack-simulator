const CACHE = 'commander-studio-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon.svg'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(CACHE).then(cache => cache.addAll(SHELL.map(path =>
    new Request(path, {cache:'reload'})
  ))).then(() => self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('commander-studio-') && key !== CACHE)
    .map(key => caches.delete(key))
  )).then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const page = request.mode === 'navigate';
  event.respondWith((async () => {
    try {
      const response = await fetch(request, page ? {cache:'no-cache'} : {});
      if (page && response.ok && response.headers.get('content-type')?.includes('text/html')) {
        const copy = response.clone();
        await caches.open(CACHE).then(cache => cache.put('./index.html', copy)).catch(() => {});
      }
      return response;
    } catch {
      return await caches.match(page ? './index.html' : request) || Response.error();
    }
  })());
});
