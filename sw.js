// Entrega a versão baixada inteira (src/update/Updater.js escreve qual é). Assim o jogo nunca fica metade velho, metade novo.
// Sem versão baixada, ou arquivo fora dela: pergunta ao site se mudou; se não mudou, usa o guardado.
const STATE = 'jogo-estado';
const FILES = 'jogo-arquivos';
let version = null; // lida de novo a cada abertura da página

const readVersion = async () => {
  const saved = await (await caches.open(STATE)).match('./@atual');
  return saved ? saved.json() : { arquivos: {} };
};
const fromSite = (request) => fetch(request, { cache: 'no-cache' }).catch(() => fetch(request, { cache: 'force-cache' }));

async function answer(request) {
  try {
    if (request.mode === 'navigate' || !version) version = readVersion();
    const { arquivos } = await version;
    const { origin, pathname } = new URL(request.url);
    const base = new URL('./', self.location.href);
    const inside = origin === base.origin && pathname.startsWith(base.pathname);
    const key = inside ? decodeURIComponent(pathname.slice(base.pathname.length)) || 'index.html' : request.url;
    const file = Object.hasOwn(arquivos, key) && await (await caches.open(FILES)).match(`./@/${arquivos[key].sha}`);
    if (file) return file;
  } catch { version = null; /* guardado com defeito: vai pelo site */ }
  return new URL(request.url).origin === self.location.origin ? fromSite(request) : fetch(request);
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (event) => {
  const { request } = event;
  // ?v= e versao.json são da própria atualização: sempre do site
  if (request.method !== 'GET' || /[?&]v=|versao\.json/.test(request.url) || !request.url.startsWith('http')) return;
  event.respondWith(answer(request));
});
