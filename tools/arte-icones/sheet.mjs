import fs from 'fs'; import { execSync } from 'child_process';
import { N } from './paint.mjs'; import { COINS, BOOKS, stone } from './coins.mjs';
const rows = [Object.values(COINS).slice(0, 8), Object.values(COINS).slice(8), Array.from({ length: 10 }, (_, k) => () => stone(k + 1)), Array.from({ length: 10 }, (_, k) => () => stone(k + 11)), Object.values(BOOKS)];
const S = 38, W = S * 10 + 6, H = S * rows.length + 6, out = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) out.set([20, 19, 34, 255], (y * W + x) * 4);
rows.forEach((row, r) => row.forEach((make, c) => { const ox = 3 + c * S + 3, oy = 3 + r * S + 3; for (let y = -2; y < N + 2; y++) for (let x = -2; x < N + 2; x++) out.set([32, 30, 52, 255], ((oy + y) * W + ox + x) * 4); make().render(out, W, ox, oy); }));
fs.writeFileSync('s.raw', out); execSync(`python3 -c "from PIL import Image; Image.frombytes('RGBA',(${W},${H}),open('s.raw','rb').read()).convert('RGB').resize((${W * 4},${H * 4}),0).save('s.png')"`);
