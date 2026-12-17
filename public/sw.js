// Retire the previous homepage's cache-first worker at its original URL.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(retire()));

async function retire() {
  await Promise.all([caches.delete('precache-v1'), caches.delete('runtime')]);
  await self.registration.unregister();

  // Reload any tabs still displaying the cached portfolio.
  const tabs = await self.clients.matchAll({ type: 'window' });
  await Promise.allSettled(tabs.map(tab => tab.navigate(tab.url)));
}
