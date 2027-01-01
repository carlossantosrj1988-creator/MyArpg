// Folha com os ícones, para conferir. Na raiz: node --experimental-default-type=module tools/arte-icones/folha.mjs saida.raw arquivo:LISTA [arquivo:LISTA...]
import fs from 'node:fs';
import { N } from '../../src/ui/icons/paint.js';
const list = [];
for (const arg of process.argv.slice(3)) { const [file, name] = arg.split(':'); list.push(...Object.values((await import(`../../src/ui/icons/${file}.js`))[name])); }
const S = 38, C = 10, W = S * C, H = S * Math.ceil(list.length / C), out = new Uint8ClampedArray(W * H * 4);
list.forEach((make, k) => make().render(out, W, (k % C) * S + 3, Math.floor(k / C) * S + 3));
fs.writeFileSync(process.argv[2], out); console.log(W, H);
