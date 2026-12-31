// node tools/arte/gravar.mjs — grava assets/ascendencia/errante-<tamanho>.png. Precisa do playwright e do Chrome.
import { chromium } from 'playwright';
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const server = http.createServer(async (request, response) => {
  try {
    const body = request.url === '/' ? '<body>' : await readFile(root + request.url);
    response.writeHead(200, { 'content-type': request.url.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(body);
  } catch { response.writeHead(404).end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (error) => console.log(error.message));
await page.goto(`http://localhost:${server.address().port}/`);
for (const size of [128, 192, 288, 432]) {
  const data = await page.evaluate(async (size) => {
    const three = await import('/src/vendor/three.js');
    const { PlaneRenderer } = await import('/src/title/PlaneRenderer.js');
    const { buildPortrait } = await import('/tools/arte/ascendencia-errante.js');
    const painter = new PlaneRenderer(three, { planes: [buildPortrait()], hero: null });
    painter.open = [1];
    painter.resize(size + 4, size + 4, 0); // a borda branca fica de fora
    painter.render(0);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    painter.copy(context, 0, -2, -2);
    const { data: bytes } = context.getImageData(0, 0, size, size);
    const image = context.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) > size / 2) continue; // redondo
      const at = (y * size + x) * 4;
      image.data.set(bytes.subarray(at, at + 4), at);
    }
    context.putImageData(image, 0, 0);
    painter.dispose();
    return canvas.toDataURL('image/png').split(',')[1];
  }, size);
  await writeFile(`${root}assets/ascendencia/errante-${size}.png`, Buffer.from(data, 'base64'));
}
await browser.close();
server.close();
