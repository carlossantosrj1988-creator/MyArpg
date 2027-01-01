import { Icon, disc, seg, poly, box, ringOf, join, both, star, MAT } from './paint.js';

const P = Math.PI;
// Pedra: 21 níveis, sempre PEDRA. O que cresce é a força dentro dela: rachaduras acesas, depois um miolo aberto de luz,
// depois ela se parte e os pedaços flutuam em volta. A cor da força muda a cada nível; nas últimas são duas cores.
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const hsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
const toHex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
const HUES = [0, 0, 28, 95, 190, 45, 150, 215, 10, 65, 175, 330, 100, 200, 25, 140, 265, 190, 350, 48, 305]; // a 21ª só nasce do Vírus: magenta e ciano
const force = (hue) => [0.1, 0.25, 0.42, 0.58, 0.76, 0.95].map((l, k) => hsl(hue, 0.95, l));
function rock(tier) {
  const p = Math.min(1, (tier - 1) / 19), i = new Icon();
  let seed = tier * 7919 + 101; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 5; k++) rnd();
  const hue = HUES[tier - 1], light = force(hue), second = force(tier > 20 ? 185 : (hue + 150) % 360);
  const body = MAT.rock.map((c, k) => mix(c, hsl((hue + 210) % 360, 0.3, [0.05, 0.11, 0.2, 0.32, 0.5, 0.74][k]), tier < 3 ? 0 : 0.25 + p * 0.6));
  const sides = 8, size = 8.6 + p * 3.2, cx = 16, cy = 16.5;
  const rim = Array.from({ length: sides }, (_, k) => { const a = (k + rnd() * 0.45) / sides * P * 2 - P / 2, r = size * (0.82 + rnd() * 0.3); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.94]; });
  const whole = poly(...rim), top = [cx - 2 + rnd() * 2, cy - 2.5 + rnd() * 1.5];
  const face = (out, a, b) => { const nx = (a[0] + b[0]) / 2 - cx, ny = (a[1] + b[1]) / 2 - cy, n = Math.hypot(nx, ny) || 1; i.add(poly(...out), body, { flat: true, base: 2.35 + (-nx * 0.55 - ny * 0.83) / n * 1.45 + (rnd() - 0.5) * 0.5, dither: 0.9 - p * 0.4 }); };
  if (tier > 2) i.glow(whole, toHex(light[3]), 2 + p * 6.5, 0.25 + p * 0.75);
  if (tier < 11) { // inteira, com rachaduras
    rim.forEach((a, k) => face([top, a, rim[(k + 1) % sides]], a, rim[(k + 1) % sides]));
    const inner = rim.map(([x, y]) => [top[0] + (x - top[0]) * 0.5, top[1] + (y - top[1]) * 0.5]);
    i.add(poly(...inner), body, { base: 2.9, bevel: 1.8, lift: 1.3 });
    if (tier < 3) for (let k = 0; k < 6; k++) i.add(disc(11 + rnd() * 10, 12 + rnd() * 10, 0.7), body, { base: 1, flat: true });
    const cracks = tier < 3 ? 0 : Math.min(6, 1 + Math.floor(tier / 2));
    for (let k = 0; k < cracks; k++) {
      const end = rim[Math.floor(k * sides / cracks + rnd())% sides], m = [(end[0] + top[0]) / 2 + rnd() * 4 - 2, (end[1] + top[1]) / 2 + rnd() * 4 - 2];
      const line = (w) => join(seg(...top, ...m, w, w * 0.9), seg(...m, top[0] + (end[0] - top[0]) * 0.9, top[1] + (end[1] - top[1]) * 0.9, w * 0.9, 0.3));
      if (tier > 5) i.add(both(whole, line(1.15)), light, { base: 2.2, flat: true });
      i.add(both(whole, line(0.5)), light, { base: tier > 5 ? 4.6 : 3.2, flat: true });
    }
    if (tier > 7) i.add(disc(...top, 1.2 + (tier - 7) * 0.5), light, { base: 5, flat: true });
  } else { // partida: os pedaços se afastam do miolo
    const core = 3.2 + (tier - 11) * 0.32, apart = 0.6 + (tier - 11) * 0.2, twin = tier > 15;
    i.add(disc(cx, cy, size * 0.8), light, { flat: true, base: 2.1, shade: (x, y) => 3.4 - Math.hypot(x - cx, y - cy) * 0.42 });
    if (twin) i.add(both(disc(cx, cy, size * 0.8), (x, y) => -(x - cx) - (y - cy)), second, { flat: true, base: 2.1, shade: (x, y) => 3.4 - Math.hypot(x - cx, y - cy) * 0.42 });
    rim.forEach((a, k) => { const b = rim[(k + 1) % sides]; const mx = (a[0] + b[0]) / 2 - cx, my = (a[1] + b[1]) / 2 - cy, n = Math.hypot(mx, my), ox = mx / n * apart, oy = my / n * apart; const near = (q, f) => [cx + (q[0] - cx) * f + ox, cy + (q[1] - cy) * f + oy]; const f = core / size; const shrink = (q, w) => [q[0] + (w[0] - q[0]) * 0.1, q[1] + (w[1] - q[1]) * 0.1];
      const [A, B, C, D] = [near(a, 1), near(b, 1), near(b, f * 1.15), near(a, f * 1.15)]; face([shrink(A, B), shrink(B, A), shrink(C, D), shrink(D, C)], a, b);
      i.add(seg(...shrink(C, D), ...shrink(D, C), 0.5), twin && mx + my > 0 ? second : light, { base: 4, flat: true }); });
    i.add(disc(cx, cy, core * 0.72), light, { base: 5, flat: true });
    if (tier > 12) for (let k = 0; k < tier - 11; k++) { const a = k / (tier - 11) * P * 2 + tier, r = 13.8 + (k % 2) * 0.7; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.97; i.add(poly([x, y - 1.7], [x + 1.4, y + 0.3], [x - 0.2, y + 1.7], [x - 1.4, y - 0.2]), k % 2 && twin ? second : body, { base: 3.4, flat: true }); }
    if (tier > 16) i.add(star(cx, cy, 4 + (tier - 16) * 1.5, 1.1, 4), 'white', { base: 5, flat: true });
    if (tier > 18) i.add(star(cx, cy, 3 + (tier - 18) * 1.5, 1, 4, P / 4), 'white', { base: 5, flat: true });
  }
  return i;
}

// O tipo da pedra vem gravado numa plaquinha: bandeira, coração, infinito e caveira
const PLATE = box(25, 26, 13, 11, 2);
const SIGNS = {
  phase: [join(box(21.9, 26, 1.2, 8), poly([22.4, 22], [29.5, 24.4], [22.4, 26.8])), 'green'],
  survival: [join(disc(23.2, 24.8, 2.2), disc(26.8, 24.8, 2.2), poly([21.2, 25.6], [28.8, 25.6], [25, 30.2])), 'red'],
  infinite: [join(ringOf(disc(22.6, 26, 1.8), 0.6), ringOf(disc(27.4, 26, 1.8), 0.6)), 'cyan'],
  boss: [join(disc(25, 25, 3.5), box(25, 28.6, 3.6, 2.4)), 'white']
};
export function stone(type, tier) {
  const [sign, tone] = SIGNS[type];
  const icon = rock(tier).add(PLATE, 'dark', { base: 1.3, bevel: 1.2 }).add(sign, tone, { base: 3.7, flat: true, dither: 0 });
  if (type === 'survival') return icon.dots('#ff6c5c', [21, 23], [22, 22], [23, 22], [26, 22], [27, 22], [28, 23]).dots('#12131d', [24, 22], [25, 22], [24, 21], [25, 21]);
  return type === 'boss' ? icon.dots('#12131d', [23, 25], [26, 25], [23, 24], [26, 24], [24, 29]) : icon;
}
