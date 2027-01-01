// Ícone em pixel de 32 x 32 feito por formas: cada camada tem forma (distância), material (rampa de cores) e volume.
export const N = 32;
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const len = Math.hypot;
// formas: negativo por dentro, em pixels
export const disc = (cx, cy, r) => (x, y) => len(x - cx, y - cy) - r;
export const oval = (cx, cy, rx, ry) => (x, y) => (len((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
export const seg = (ax, ay, bx, by, r, r2 = r) => (x, y) => { const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); return len(x - ax - dx * t, y - ay - dy * t) - r - (r2 - r) * t; };
export const poly = (...p) => (x, y) => { let d = Infinity, s = 1; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j]; const ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay; const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))); d = Math.min(d, len(wx - ex * t, wy - ey * t)); const a = y >= ay, b = y < by, c = ex * wy > ey * wx; if ((a && b && c) || (!a && !b && !c)) s = -s; } return s * d; };
export const box = (cx, cy, w, h, r = 0, turn = 0) => { const c = Math.cos(turn), s = Math.sin(turn); return (x, y) => { const px = (x - cx) * c + (y - cy) * s, py = -(x - cx) * s + (y - cy) * c; const qx = Math.abs(px) - w / 2 + r, qy = Math.abs(py) - h / 2 + r; return len(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }; };
export const ringOf = (f, t) => (x, y) => Math.abs(f(x, y)) - t;
export const join = (...f) => (x, y) => Math.min(...f.map((g) => g(x, y)));
export const cut = (f, ...g) => (x, y) => Math.max(f(x, y), ...g.map((h) => -h(x, y)));
export const both = (...f) => (x, y) => Math.max(...f.map((g) => g(x, y)));
export const arc = (cx, cy, r, t, from, to) => (x, y) => { let a = Math.atan2(y - cy, x - cx); while (a < from) a += Math.PI * 2; return a <= to ? Math.abs(len(x - cx, y - cy) - r) - t : Math.min(len(x - cx - Math.cos(from) * r, y - cy - Math.sin(from) * r), len(x - cx - Math.cos(to) * r, y - cy - Math.sin(to) * r)) - t; };

export const MAT = {
  steel: ['#171a24', '#343a4c', '#5b647a', '#8d97ac', '#c3cbd9', '#ffffff'], dark: ['#07070c', '#12131d', '#212332', '#363a4e', '#555b74', '#8a92ac'],
  gold: ['#2a1204', '#6b3508', '#b06a10', '#e6a420', '#ffd860', '#fffbd0'], red: ['#25040a', '#5e0a18', '#a31424', '#e02c34', '#ff6c5c', '#ffd0b8'],
  blue: ['#050a2a', '#0e1f5e', '#1b45a8', '#2f7ce6', '#6fbcff', '#dcf4ff'], green: ['#03180c', '#08401c', '#127a30', '#2cb848', '#7cec70', '#e4ffc8'],
  purple: ['#14042a', '#341060', '#6224a4', '#9a48e0', '#cc8cff', '#f6e4ff'], pink: ['#2c0618', '#701440', '#b82c6c', '#f05c98', '#ffa0c0', '#ffe8f0'],
  cream: ['#3a2a1c', '#7c6248', '#b89a74', '#e0c8a0', '#f8ecd0', '#ffffff'], leather: ['#180a06', '#3c1c10', '#6c3a1c', '#9c5c2c', '#cc8c4c', '#f4c888'],
  cyan: ['#021820', '#06424c', '#0c8088', '#20c8c8', '#7cf8ec', '#eaffff'], fire: ['#3a0804', '#8c1c04', '#dc4a08', '#ff8c18', '#ffd048', '#fffce0'],
  rock: ['#15131a', '#2c2a34', '#484650', '#686670', '#8c8a92', '#b8b6bc'], white: ['#3c4258', '#7c86a0', '#b0bad0', '#d8e0ee', '#f4f8ff', '#ffffff']
};
for (const k in MAT) MAT[k] = MAT[k].map(hex);

export class Icon {
  constructor() { this.px = new Map(); this.light = []; }
  // mat: rampa. base: claridade do meio (0 a 5). bevel: largura da quina. curve: 1 = bola. shade(x,y): soma à claridade
  add(shape, mat, { base = 2.6, bevel = 2, lift = 1.9, curve = 0, shade, flat = false, dither = 0.5 } = {}) {
    const ramp = typeof mat === 'string' ? MAT[mat] : mat;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const [u, v] = [x + 0.5, y + 0.5]; const d = shape(u, v);
      if (d > 0) continue;
      let level = base;
      if (!flat) {
        const e = 0.6; const gx = shape(u + e, v) - shape(u - e, v), gy = shape(u, v + e) - shape(u, v - e), g = len(gx, gy) || 1;
        const edge = curve ? Math.max(0, 1 + d / curve) : Math.max(0, 1 + d / bevel);
        level += lift * edge * (-gx * 0.55 - gy * 0.83) / g;
      }
      if (shade) level += shade(u, v, d);
      level += (BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * dither;
      this.px.set(y * N + x, ramp[Math.max(0, Math.min(ramp.length - 1, Math.round(level)))]);
    }
    return this;
  }
  // luz que não conta como corpo: brilho em volta
  glow(shape, color, reach, power = 1) { this.light.push({ shape, color: hex(color), reach, power }); return this; }
  dots(color, ...list) { const c = hex(color); for (const [x, y] of list) this.px.set(y * N + x, c); return this; }
  render(out, W, ox, oy, line = [8, 6, 14]) {
    const put = (x, y, c, a = 255) => { const at = ((oy + y) * W + ox + x) * 4; if (out[at + 3] > a) return; out[at] = c[0]; out[at + 1] = c[1]; out[at + 2] = c[2]; out[at + 3] = a; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const c = this.px.get(y * N + x);
      if (c) { put(x, y, c); continue; }
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => x + dx >= 0 && x + dx < N && this.px.has((y + dy) * N + x + dx))) { put(x, y, line); continue; }
      for (const { shape, color, reach, power } of this.light) { // brilho em degraus, com pontilhado
        const d = shape(x + 0.5, y + 0.5);
        if (d >= reach) continue;
        const a = Math.floor(Math.max(0, 1 - Math.max(0, d) / reach) ** 1.6 * power * 5 + BAYER[(y & 3) * 4 + (x & 3)] / 16) / 5;
        if (a > 0) put(x, y, color, Math.round(Math.min(1, a) * 190));
      }
    }
  }
}

export const star = (cx, cy, r, inner, n, turn = 0) => poly(...Array.from({ length: n * 2 }, (_, i) => { const a = turn + i * Math.PI / n - Math.PI / 2, f = i % 2 ? inner : r; return [cx + Math.cos(a) * f, cy + Math.sin(a) * f]; }));
export const bolt = (x, y, s = 1) => poly([x + 3 * s, y - 9 * s], [x - 5 * s, y + 1.5 * s], [x - 0.5 * s, y + 1.5 * s], [x - 3 * s, y + 9 * s], [x + 5.5 * s, y - 2.5 * s], [x + 0.8 * s, y - 2.5 * s]);

// Cor qualquer em seis passos: matiz, saturação e quanto clareia (-0.2 a 0.2)
export const tint = (h, s, shift = 0) => [0.07, 0.18, 0.33, 0.5, 0.7, 0.92].map((l) => {
  const light = Math.max(0.03, Math.min(0.96, l + shift * (1 - Math.abs(l - 0.5))));
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (light - s * Math.min(light, 1 - light) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
});
Object.assign(MAT, {
  wood: tint(26, 0.5), rust: tint(18, 0.55, -0.06), bronze: tint(30, 0.62), olive: tint(78, 0.3, -0.05), khaki: tint(44, 0.32, 0.04), sand: tint(36, 0.4, 0.08),
  orange: tint(26, 0.92), yellow: tint(48, 0.92, 0.04), teal: tint(172, 0.6, -0.04), navy: tint(222, 0.5, -0.12), ghost: tint(150, 0.7, 0.12), moss: tint(105, 0.35, -0.08),
  brown: tint(24, 0.38, -0.1), plum: tint(285, 0.45, -0.1), bone: tint(44, 0.3, 0.14), black: tint(235, 0.16, -0.24), silver: tint(215, 0.1, 0.1), lime: tint(110, 0.95)
});

// Desenha deitado e gira: u anda ao longo da arma (o cabo fica no negativo), v atravessa
export const turn = (angle, cx = 16, cy = 16) => {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  return (shape) => (x, y) => shape((x - cx) * c + (y - cy) * s, -(x - cx) * s + (y - cy) * c);
};
