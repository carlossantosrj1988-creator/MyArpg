// Sem isto, o celular segura os arquivos antigos por até 10 minutos depois de cada mudança.
// Aqui cada arquivo pergunta ao site se mudou; se não mudou, usa o guardado.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request, { cache: 'no-cache' }).catch(() => fetch(request, { cache: 'force-cache' })));
});
