// Refaz as folhas de public/assets/monsters/beach/. Uso: node tools/monstros/montar.mjs [nome...]
// Precisa do playwright e de um Chrome (CHROME=/caminho). Só rode quando mudar modelos.js.
import { chromium } from 'playwright';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../..');
const TYPES = { '.js': 'text/javascript', '.html': 'text/html' };
const server = http.createServer((request, response) => {
  if (request.url === '/') { response.writeHead(200, { 'content-type': 'text/html' }); return response.end('<script type="module" src="/tools/monstros/folha.js"></script>'); }
  fs.readFile(path.join(root, request.url), (error, data) => { response.writeHead(error ? 404 : 200, { 'content-type': TYPES[path.extname(request.url)] ?? 'text/plain' }); response.end(data); });
}).listen(8131);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.error(error.message));
await page.goto('http://localhost:8131/');
await page.waitForFunction(() => window.ready);
const { MONSTER_SKINS } = await import(path.join(root, 'src/config/monsterSkins.js'));
const names = process.argv.slice(2).length ? process.argv.slice(2) : [...Object.keys(MONSTER_SKINS), 'props'];
const folder = path.join(root, 'public/assets/monsters/beach');
fs.mkdirSync(folder, { recursive: true });
for (const skin of names) {
  const data = Buffer.from((await page.evaluate((name) => (name === 'props' ? window.drawProps() : window.drawSheet(name)), skin)).split(',')[1], 'base64');
  fs.writeFileSync(path.join(folder, `${skin}.png`), data);
  console.log(skin, data.length);
}
await browser.close(); server.close();
