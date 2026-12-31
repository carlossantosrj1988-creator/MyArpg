// Descobre se saiu versão nova, baixa só o que mudou, confere cada arquivo e só então troca, tudo de uma vez.
// versao.json é preenchido pelo GitHub Pages a cada publicação; a lista com a impressão digital (sha) vem do GitHub.
const REPO = 'carlossantosrj1988-creator/MyArpg';
const STATE = 'jogo-estado';
const FILES = 'jogo-arquivos';
const PARALLEL = 6;

// O que o jogo usa. Documentos, testes e ferramentas não contam como versão nova.
export const isGameFile = (path) => /^(index\.html|manifest\.webmanifest|(css|src|assets|public\/assets)\/.+)$/.test(path)
  && !/^assets\/passive-tree\/.+\.png$/.test(path);

export const getChanges = (before, after) => Object.keys(after).filter((path) => before[path]?.sha !== after[path].sha);

// O mesmo cálculo do git: garante que o arquivo é exatamente o publicado
export async function getSha(bytes) {
  const head = new TextEncoder().encode(`blob ${bytes.byteLength}\0`);
  const all = new Uint8Array(head.length + bytes.byteLength);
  all.set(head);
  all.set(new Uint8Array(bytes), head.length);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-1', all))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

// O número que a pessoa vê, de dentro de src/config/version.js
export const readNumber = (code) => code.match(/VERSION = '([^']+)'/)?.[1] ?? '';

const getJson = async (url) => {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
};

export class Updater {
  constructor(base = new URL('./', location.href)) { this.base = base; }

  async readCurrent() {
    const saved = await (await caches.open(STATE)).match('./@atual');
    return saved ? saved.json() : null;
  }

  // null: nada novo. Senão { versao, arquivos, changes, number, bytes, first }
  async check() {
    const site = await getJson(new URL('versao.json', this.base));
    const current = await this.readCurrent();
    if (!site.versao || current?.versao === site.versao) return null;
    const arquivos = await this.list(site);
    const library = await this.findLibrary(arquivos);
    if (library) arquivos[library] = { sha: encodeURIComponent(library), size: 0 };
    const changes = getChanges(current?.arquivos ?? {}, arquivos);
    const next = { versao: site.versao, arquivos };
    if (!changes.length) { await this.use(next); return null; } // só mudaram documentos
    return { ...next, changes, number: await this.readNumber(arquivos), bytes: changes.reduce((sum, path) => sum + (arquivos[path].size ?? 0), 0), first: !current };
  }

  async list(site) {
    try {
      const { tree, truncated } = await getJson(`https://api.github.com/repos/${REPO}/git/trees/${encodeURIComponent(site.versao)}?recursive=1`);
      if (!tree || truncated) throw new Error('lista incompleta');
      return Object.fromEntries(tree.filter(({ type, path }) => type === 'blob' && isGameFile(path)).map(({ path, sha, size }) => [path, { sha, size }]));
    } catch { // GitHub ocupado: sem impressão digital, baixa tudo
      return Object.fromEntries(site.arquivos.map((path) => path.replace(/^\//, '')).filter(isGameFile)
        .map((path) => [path, { sha: `${encodeURIComponent(site.versao)}/${path}`, unchecked: true }]));
    }
  }

  async readNumber(arquivos) {
    try { return readNumber(await (await fetch(this.address('src/config/version.js', arquivos['src/config/version.js']), { cache: 'no-store' })).text()); } catch { return ''; }
  }

  // O Phaser vem de outro site: o endereço está no index.html
  async findLibrary(arquivos) {
    const html = await (await fetch(this.address('index.html', arquivos['index.html']), { cache: 'no-store' })).text();
    return html.match(/<script src="(https:[^"]+)"/)?.[1] ?? null;
  }

  address(path, file) {
    if (path.startsWith('https:')) return path;
    const url = new URL(path.split('/').map(encodeURIComponent).join('/'), this.base);
    url.searchParams.set('v', file.sha); // foge das cópias velhas no caminho
    return url.href;
  }

  async download(next, onProgress = () => {}) {
    const cache = await caches.open(FILES);
    const queue = [...next.changes];
    let done = 0;
    const work = async () => {
      while (queue.length) {
        const path = queue.shift();
        const file = next.arquivos[path];
        if (!await cache.match(`./@/${file.sha}`)) await cache.put(`./@/${file.sha}`, await this.get(path, file)); // continua de onde parou
        onProgress(++done / next.changes.length);
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, work));
    await this.use(next);
  }

  async get(path, file) {
    const response = await fetch(this.address(path, file), { mode: 'cors' });
    if (!response.ok) throw new Error(`${response.status} ${path}`);
    const bytes = await response.arrayBuffer();
    if (!path.startsWith('https:') && !file.unchecked && await getSha(bytes) !== file.sha) throw new Error(`veio diferente: ${path}`);
    return new Response(bytes, { headers: { 'Content-Type': response.headers.get('Content-Type') ?? 'application/octet-stream' } });
  }

  async use({ versao, arquivos }) {
    await (await caches.open(STATE)).put('./@atual', new Response(JSON.stringify({ versao, arquivos })));
  }

  // Ao abrir: joga fora o que nenhuma versão usa mais
  async clean() {
    const current = await this.readCurrent();
    if (!current) return;
    const cache = await caches.open(FILES);
    const used = new Set(Object.values(current.arquivos).map(({ sha }) => new URL(`./@/${sha}`, this.base).href));
    for (const { url } of await cache.keys()) if (!used.has(url)) await cache.delete(url);
  }
}
