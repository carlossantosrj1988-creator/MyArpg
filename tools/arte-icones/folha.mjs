// Folha com todos os ícones, para conferir. Na raiz: node --experimental-default-type=module tools/arte-icones/folha.mjs saida.raw
import fs from 'node:fs';
import { N } from '../../src/ui/icons/paint.js'; import { COINS } from '../../src/ui/icons/coins.js'; import { BOOKS } from '../../src/ui/icons/books.js'; import { stone } from '../../src/ui/icons/stones.js';
const list = [...Object.values(COINS), ...Object.values(BOOKS), ...['phase', 'survival', 'infinite', 'boss'].flatMap((id) => [1, 5, 10, 14, 20].map((t) => () => stone(id, t)))];
const S = 38, C = 10, W = S * C, H = S * Math.ceil(list.length / C), out = new Uint8ClampedArray(W * H * 4);
list.forEach((make, k) => make().render(out, W, (k % C) * S + 3, Math.floor(k / C) * S + 3));
fs.writeFileSync(process.argv[2], out); console.log(W, H);
