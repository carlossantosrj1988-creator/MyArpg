// Os desenhos dos golpes, quadro a quadro, pintados uma vez numa folha só (assim o celular desenha tudo de uma vez).
// Cada um: { w, h, x, y (onde fica o ponto do golpe), frames, draw(pen, p de 0 a 1, sorte, jeito) }. kinds: as versões de cor.
const TAU = Math.PI * 2;
const out = (p) => 1 - (1 - p) ** 3;
const seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const WHITE = '#ffffff';
export const TONES = {
  gold: [WHITE, '#fff0a0', '#ffc62a', '#ff8a1e', '#a8481a'], cyan: [WHITE, '#c8ffff', '#4fe6ff', '#1f8cff', '#1c3a9a'], violet: [WHITE, '#ffd6ff', '#e07bff', '#9a3cff', '#4a1a8a'],
  lime: [WHITE, '#eaffb0', '#a8f04a', '#3cb84a', '#1a5a3a'], fire: [WHITE, '#fff0a0', '#ffb02a', '#ff5a1a', '#8a1e14'], cold: [WHITE, '#d8f8ff', '#7fdcff', '#3a8cff', '#1c3a8a'],
  lightning: [WHITE, '#fffbd0', '#ffe84a', '#7ab4ff', '#3a4aff'], chaos: [WHITE, '#ffd0ff', '#e05aff', '#7a2ad8', '#2a8a4a'], physical: [WHITE, '#fff2c8', '#ffd05a', '#ff8a3a', '#8a3a2a']
};
const SMOKE = ['#4a2a24', '#33201e', '#241a1c'];

class Pen {
  constructor(context) { this.c = context; }
  dot(x, y, color, size = 1) { this.c.fillStyle = color; this.c.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size); }
  disc(x, y, r, color, half = false) { // half: trama, um ponto sim e outro não
    if (r < 0.5) return;
    this.c.fillStyle = color;
    for (let dy = Math.ceil(-r); dy <= r; dy++) {
      const wide = Math.sqrt(r * r - dy * dy), left = Math.round(x - wide), row = Math.round(y + dy);
      if (!half) { this.c.fillRect(left, row, Math.max(1, Math.round(wide * 2)), 1); continue; }
      for (let i = 0; i < wide * 2; i++) if ((left + i + row) & 1) this.c.fillRect(left + i, row, 1, 1);
    }
  }
  ring(x, y, r, color, size = 1, gaps = 0) {
    const steps = Math.ceil(r * TAU / Math.max(1, size * 0.8));
    for (let i = 0; i < steps; i++) if (!gaps || i % (gaps + 3) > gaps) this.dot(x + Math.cos(i / steps * TAU) * r, y + Math.sin(i / steps * TAU) * r, color, size);
  }
  // Traço que afina do começo ao fim
  spike(x, y, angle, from, to, wide, color) {
    for (let d = from; d <= to; d += 0.8) this.dot(x + Math.cos(angle) * d, y + Math.sin(angle) * d, color, Math.max(1, Math.round(wide * (1 - (d - from) / (to - from + 0.01)))));
  }
  path(points, color, size) {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8) || 1;
      for (let k = 0; k <= steps; k++) this.dot(a[0] + (b[0] - a[0]) * k / steps, a[1] + (b[1] - a[1]) * k / steps, color, size);
    }
  }
}

const jag = (random, from, to, parts, sway) => Array.from({ length: parts + 1 }, (_, i) => {
  const p = i / parts, loose = i && i < parts ? sway : 0;
  return [from[0] + (to[0] - from[0]) * p + (random() - 0.5) * loose, from[1] + (to[1] - from[1]) * p + (random() - 0.5) * loose * 0.6];
});

// Estrela de impacto: clarão, raios que esticam e lascas que voam
function burst(pen, p, random, tones, x, y, size, rays) {
  const turn = random() * TAU, reach = size * out(Math.min(1, p * 1.8)), fade = 1 - p;
  if (p > 0.12) pen.ring(x, y, reach * 0.95, tones[p < 0.5 ? 2 : 3], p < 0.45 ? 2 : 1, p > 0.5 ? 2 : 0);
  for (let i = 0; i < rays; i++) {
    const angle = turn + i / rays * TAU + random() * 0.25, far = reach * (i % 2 ? 0.72 : 1.1);
    if (p > 0.72) continue;
    pen.spike(x, y, angle, reach * p * 0.9, far, 7 * fade, tones[3]);
    pen.spike(x, y, angle, reach * p * 0.9, far * 0.9, 4 * fade, tones[1]);
  }
  for (let i = 0; i < 12; i++) {
    const angle = random() * TAU, far = size * (0.5 + random() * 0.8) * out(p);
    pen.dot(x + Math.cos(angle) * far, y + Math.sin(angle) * far + p * p * 12, tones[1 + i % 3], p < 0.6 ? 3 : p < 0.85 ? 2 : 1);
  }
  if (p < 0.34) { pen.disc(x, y, size * (0.42 - p * 0.5), tones[2]); pen.disc(x, y, size * (0.3 - p * 0.5), WHITE); }
}

// Explosão de fogo: miolo branco, bolas que esfriam até virar fumaça, e línguas subindo
function blaze(pen, p, random, x, y, size) {
  const balls = Array.from({ length: 17 }, () => ({ angle: random() * TAU, far: Math.sqrt(random()) * 1.15, big: 0.6 + random() * 0.65, late: random() * 0.25 }));
  const at = ({ angle, far, late }) => { const q = Math.max(0, p - late * 0.5); return [x + Math.cos(angle) * size * far * out(q), y + Math.sin(angle) * size * 0.8 * far * out(q) - q * q * size * 0.9]; };
  const layers = [[SMOKE[1], 1.25, 1], [TONES.fire[4], 1.1, 0.86], [TONES.fire[3], 0.95, 0.72], [TONES.fire[2], 0.7, 0.56], [TONES.fire[1], 0.45, 0.4], [WHITE, 0.3, 0.24]];
  layers.forEach(([color, grow, until], depth) => balls.forEach((ball) => {
    const left = 1 - p / (until + ball.late * 0.3);
    if (left <= 0) return;
    const [bx, by] = at(ball);
    pen.disc(bx, by, size * 0.34 * ball.big * grow * Math.min(1, left * 1.6), color, !depth && p > 0.5);
  }));
  for (let i = 0; i < 7; i++) { // línguas
    const life = (p * 1.3 + random() * 0.3), side = (i - 3) / 3 * size * 0.8;
    if (life < 1) for (let k = 0; k < 9; k++) pen.dot(x + side + Math.sin(k + p * 14 + i) * 2, y - life * size * 0.9 - k * 2, TONES.fire[1 + Math.min(3, Math.floor(k / 3))], Math.max(1, Math.round((1 - life) * (5 - k / 2))));
  }
  for (let i = 0; i < 12; i++) { const angle = -random() * Math.PI, far = size * (0.8 + random() * 0.9) * out(p); pen.dot(x + Math.cos(angle) * far, y + Math.sin(angle) * far + p * p * 26, TONES.fire[1 + i % 3], p < 0.7 ? 2 : 1); }
}

// Cristal: losango comprido com um lado claro e outro escuro
function crystal(pen, x, y, angle, long, wide) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  for (let d = 0; d <= long; d += 0.7) {
    const half = wide * (d < long * 0.3 ? d / (long * 0.3) : 1 - (d - long * 0.3) / (long * 0.7));
    for (let s = -half; s <= half; s += 0.7) pen.dot(x + cos * d - sin * s, y + sin * d + cos * s, Math.abs(s) > half - 1 ? TONES.cold[4] : s < -half * 0.2 ? TONES.cold[0] : s < half * 0.4 ? TONES.cold[2] : TONES.cold[3], 1);
  }
}

// Gelo: cristais rasgam de dentro do corpo e estouram em cacos
function shatter(pen, p, random, x, y, size) {
  const spikes = Array.from({ length: 11 }, (_, i) => ({ angle: i / 11 * TAU + random() * 0.4, far: 0.65 + random() * 0.5, wide: 3 + random() * 2.5 }));
  if (p < 0.5) {
    const grow = out(Math.min(1, p / 0.26));
    pen.disc(x, y, size * 0.75 * grow, TONES.cold[3], true);
    for (const { angle, far, wide } of spikes) crystal(pen, x, y, angle, size * far * grow, wide * (0.4 + grow * 0.6));
    pen.disc(x, y, size * 0.3 * (1 - p * 1.4), WHITE);
    return;
  }
  const q = (p - 0.5) * 2;
  for (const [i, { angle, far }] of spikes.entries()) for (let k = 0; k < 3; k++) {
    const d = size * far * (0.35 + k * 0.32) * (1 + out(q) * 0.75), turn = angle + q * (i % 2 ? 4 : -4) + k;
    const [cx, cy] = [x + Math.cos(angle + k * 0.13) * d, y + Math.sin(angle + k * 0.13) * d + q * q * 20];
    if (q < 0.85) crystal(pen, cx - Math.cos(turn) * 4, cy - Math.sin(turn) * 4, turn, (11 - k * 2) * (1 - q * 0.6), 2.6 * (1 - q * 0.5)); else pen.dot(cx, cy, TONES.cold[1], 1);
  }
  pen.ring(x, y, size * (0.8 + q * 0.5), TONES.cold[q < 0.5 ? 1 : 2], 1, 2);
}

// Raio: cai do céu, muda de caminho a cada quadro, e deixa faísca no chão
function strike(pen, p, random, x, y) {
  const on = p < 0.6, steps = Math.floor(p * 12);
  if (on && steps !== 4) { // um quadro apagado no meio: ele pisca
    const path = jag(random, [x + (random() - 0.5) * 26, 0], [x, y], 9, 20);
    const arms = [2, 4, 6].map((from) => jag(random, path[from], [path[from][0] + (random() < 0.5 ? -1 : 1) * (12 + random() * 14), path[from][1] + 16 + random() * 14], 3, 9));
    pen.path(path, TONES.lightning[4], p < 0.3 ? 9 : 6); arms.forEach((arm) => pen.path(arm, TONES.lightning[3], 3));
    pen.path(path, TONES.lightning[2], p < 0.3 ? 5 : 4); arms.forEach((arm) => pen.path(arm, TONES.lightning[1], 1));
    pen.path(path, WHITE, p < 0.3 ? 3 : 1);
  }
  const size = 27;
  if (on) for (let i = 0; i < 9; i++) { const angle = random() * TAU, end = size * (0.6 + random() * 0.8); pen.path(jag(random, [x, y], [x + Math.cos(angle) * end, y + Math.sin(angle) * end * 0.7], 3, 9), TONES.lightning[i % 3], i % 3 ? 1 : 2); }
  if (p < 0.35) { pen.disc(x, y, 15 - p * 24, TONES.lightning[2]); pen.disc(x, y, 10 - p * 18, WHITE); }
  pen.ring(x, y, size * (0.3 + out(p)), TONES.lightning[p < 0.5 ? 1 : 3], p < 0.4 ? 2 : 1, p > 0.4 ? 2 : 0);
  for (let i = 0; i < 12; i++) { const angle = -random() * Math.PI, far = 34 * (0.4 + random()) * out(p); pen.dot(x + Math.cos(angle) * far, y + Math.sin(angle) * far + p * p * 22, TONES.lightning[i % 4], p < 0.6 ? 2 : 1); }
}

// A área do Ataque Elemental no chão. O raio do desenho é 40
function field(pen, p, random, kind, x, y) {
  const tones = TONES[kind], r = 40 * out(Math.min(1, p * 2.4));
  pen.disc(x, y, r, tones[3], true);
  if (p < 0.3) pen.disc(x, y, r * 0.8, tones[2], true);
  pen.ring(x, y, r, tones[p < 0.5 ? 1 : 3], p < 0.5 ? 2 : 1);
  if (kind === 'fire') for (let i = 0; i < 26; i++) {
    const angle = i / 26 * TAU, tall = (15 + random() * 15) * Math.max(0, 1 - p);
    for (let k = 0; k < tall; k += 1.5) pen.dot(x + Math.cos(angle) * r + Math.sin(k + i + p * 12), y + Math.sin(angle) * r - k, tones[k < tall * 0.3 ? 1 : k < tall * 0.65 ? 2 : 3], Math.max(1, Math.round(6 * (1 - k / tall))));
  }
  if (kind === 'cold') for (let i = 0; i < 16; i++) { const angle = i / 16 * TAU + random() * 0.2, tall = (8 + random() * 9) * (p < 0.6 ? out(Math.min(1, p * 3)) : 1 - (p - 0.6) * 2.5); if (tall > 1) crystal(pen, x + Math.cos(angle) * r * 0.92, y + Math.sin(angle) * r * 0.92 + 3, -Math.PI / 2 + Math.cos(angle) * 0.6, tall, 2.6); }
  if (kind === 'lightning' && p < 0.8) for (let i = 0; i < 9; i++) { const angle = random() * TAU, next = angle + 0.5 + random() * 0.6; pen.path(jag(random, [x + Math.cos(angle) * r, y + Math.sin(angle) * r], i % 2 ? [x, y] : [x + Math.cos(next) * r, y + Math.sin(next) * r], 5, 11), tones[i % 3], i % 3 ? 1 : 2); }
}

// Corte: a lua crescente corre o arco e some pela cauda. Aponta para a direita; o raio do desenho é 38
function slash(pen, p, random, tones, x, y) {
  const head = -1.15 + 2.3 * out(Math.min(1, p * 2.1)), tail = -1.15 + 2.3 * out(Math.max(0, p * 1.15 - 0.4));
  for (let a = tail; a <= head; a += 0.018) {
    const near = (a - tail) / (head - tail + 0.01), thick = 19 * Math.sin(Math.min(1, near * 1.05) * Math.PI * 0.62) * (1 - p * 0.65);
    for (let d = 0; d < thick; d += 0.8) pen.dot(x + Math.cos(a) * (38 - d), y + Math.sin(a) * (38 - d), tones[d < 1.6 ? 1 : d < thick * 0.34 ? 0 : d < thick * 0.68 ? 2 : 3], 1);
  }
  for (let i = 0; i < 9; i++) { const a = -1 + random() * 2; if (a < head) { const far = 38 + random() * 12 * out(p); pen.dot(x + Math.cos(a) * far, y + Math.sin(a) * far, tones[i % 3], p < 0.6 ? 2 : 1); } }
}

// A pancada do Inchado no chão: rachaduras, areia e pedra. O raio do desenho é 40
function slam(pen, p, random, x, y) {
  for (let i = 0; i < 11; i++) { const angle = i / 11 * TAU + random() * 0.4; pen.path(jag(random, [x, y], [x + Math.cos(angle) * 40 * out(Math.min(1, p * 3)), y + Math.sin(angle) * 40 * out(Math.min(1, p * 3))], 5, 9), p < 0.25 ? '#ffe0a0' : '#3c342a', p < 0.7 ? 2 : 1); }
  pen.ring(x, y, 40 * out(Math.min(1, p * 1.9)), p < 0.4 ? WHITE : '#d8c8a0', p < 0.4 ? 3 : 1, p > 0.5 ? 2 : 0);
  for (let i = 0; i < 24; i++) { const angle = i / 24 * TAU, far = 18 + 26 * out(p), rise = Math.sin(Math.min(1, p * 1.2) * Math.PI) * (10 + random() * 14); pen.disc(x + Math.cos(angle) * far, y + Math.sin(angle) * far - rise * 0.5, (5 + random() * 4) * (1 - p * 0.8), ['#a89878', '#8a7c60', '#c8b890'][i % 3], p > 0.45); }
  for (let i = 0; i < 16; i++) { const angle = random() * TAU, far = (14 + random() * 34) * out(p), rise = Math.sin(p * Math.PI) * (22 + random() * 22); pen.dot(x + Math.cos(angle) * far, y + Math.sin(angle) * far - rise, ['#5a5248', '#7d7464', '#38322c'][i % 3], p < 0.8 ? 4 : 2); }
  if (p < 0.2) pen.disc(x, y, 18 - p * 60, '#fff0c8');
}

// Tiro: cabeça na ponta direita e um rabo comprido que treme
function shot(pen, p, random, kind, x, y) {
  const tones = TONES[kind] ?? TONES.gold;
  if (kind === 'cold') {
    for (let d = 8; d < 42; d += 2) pen.dot(x - d, y + Math.sin(d * 0.5 + p * TAU) * 4 * (d / 42), tones[1 + Math.floor(random() * 3)], d < 24 ? 2 : 1);
    for (const side of [-1, 1]) crystal(pen, x - 6, y, Math.PI + side * 0.5, 13, 2);
    crystal(pen, x - 16, y, 0, 22, 4.6); return;
  }
  if (kind === 'lightning') {
    for (let i = 0; i < 3; i++) pen.path(jag(random, [x - 44 + i * 8, y + (random() - 0.5) * 12], [x, y], 6, 12), tones[[3, 2, 0][i]], [3, 2, 1][i]);
    pen.disc(x - 3, y, 6, tones[2]); pen.disc(x - 3, y, 4, WHITE);
    for (let i = 0; i < 5; i++) { const a = random() * TAU; pen.path(jag(random, [x - 3, y], [x - 3 + Math.cos(a) * 11, y + Math.sin(a) * 11], 2, 5), tones[1], 1); }
    return;
  }
  const fat = kind === 'fire' ? 1.5 : 1;
  for (let d = 46; d > 0; d -= 1.5) { // rabo: cada camada mais quente e mais curta
    const k = 1 - d / 46, wave = Math.sin(d * 0.35 - p * TAU) * (1 - k) * 3 * fat;
    pen.disc(x - d, y + wave, 5.4 * k * fat, tones[3]);
    if (d < 34) pen.disc(x - d, y + wave * 0.7, 4 * (1 - d / 34) * fat, tones[2]);
    if (d < 22) pen.disc(x - d, y + wave * 0.4, 3.2 * (1 - d / 22) * fat, tones[1]);
  }
  for (let i = 0; i < 6; i++) pen.dot(x - 8 - random() * 36, y + (random() - 0.5) * 14 * fat, tones[1 + i % 3], random() < 0.4 ? 2 : 1);
  pen.disc(x - 4, y, 5 * fat, tones[2]); pen.disc(x - 3, y, 3.6 * fat, WHITE);
}

// Clarão do cano, apontado para a direita
function muzzle(pen, p, random, tones, x, y) {
  const size = 22 * (1 - p * 0.5);
  for (const [spread, long, wide] of [[0, 1.3, 9], [-0.5, 0.8, 5], [0.5, 0.8, 5], [-1.1, 0.5, 4], [1.1, 0.5, 4]]) { pen.spike(x, y, spread, size * p * 0.7, size * long, wide * (1 - p), tones[3]); pen.spike(x, y, spread, size * p * 0.7, size * long * 0.8, wide * 0.6 * (1 - p), tones[1]); }
  if (p < 0.5) pen.disc(x + 3, y, 6 * (1 - p), WHITE);
}

// O que fica no chão por um tempo: queimado, geada e chamusco
function mark(pen, p, random, kind, x, y) {
  const left = 1 - p;
  if (kind === 'cold') { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + random() * 0.4, far = 12 + random() * 9; pen.path([[x, y], [x + Math.cos(a) * far * left, y + Math.sin(a) * far * 0.7 * left]], i % 2 ? '#bfefff' : '#8fd0ee', 1); } pen.disc(x, y, 13 * left, '#a8e0f4', true); return; }
  pen.disc(x, y, 15 * Math.min(1, left * 1.5), '#2a2220', p > 0.35); pen.disc(x, y, 9 * left, '#17130f');
  for (let i = 0; i < 9; i++) pen.dot(x + (random() - 0.5) * 24 * left, y + (random() - 0.5) * 16 * left, kind === 'fire' ? TONES.fire[2 + i % 2] : TONES.lightning[2 + i % 2], random() < left ? 2 : 1);
}

// Pira: o chão abre em brasa e uma coluna de chamas sobe em volta de quem está em cima
function pyre(pen, p, random, x, y) {
  const open = out(Math.min(1, p * 3.2)), left = Math.min(1, (1 - p) * 2.2);
  for (const [r, color] of [[25, '#5a140c'], [20, TONES.fire[3]], [13, TONES.fire[2]], [6, TONES.fire[1]]]) for (let dy = -r * 0.42; dy <= r * 0.42; dy++) { const half = r * open * left * Math.sqrt(Math.max(0, 1 - (dy / (r * 0.42)) ** 2)); if (half > 0.5) pen.c.fillStyle = color, pen.c.fillRect(Math.round(x - half), Math.round(y + dy), Math.round(half * 2), 1); }
  const tongues = Array.from({ length: 15 }, (_, i) => ({ way: i / 15 * TAU + random() * 0.4, tall: 26 + random() * 34, late: random() * 0.22, wide: 4 + random() * 3.5, sway: random() * 6 }));
  for (const [grow, from] of [[1.1, 4], [0.9, 3], [0.62, 2], [0.36, 1], [0.18, 0]]) for (const { way, tall, late, wide, sway } of tongues) {
    const life = (p - late) / (1 - late);
    if (life < 0) continue;
    const high = tall * Math.sin(Math.min(1, life * 1.25) * Math.PI * 0.8) * (0.5 + grow * 0.5), [fx, fy] = [x + Math.cos(way) * 19 * open, y + Math.sin(way) * 8 * open];
    for (let h = 0; h < high; h += 1.4) { const k = h / high; pen.disc(fx - Math.cos(way) * 9 * k + Math.sin(h * 0.2 - p * 16 + sway) * 2.6 * k, fy - h, wide * grow * (1 - k) * left, TONES.fire[from]); }
  }
  for (let i = 0; i < 14; i++) { const way = random() * TAU, rise = (20 + random() * 60) * out(p); pen.dot(x + Math.cos(way) * (10 + random() * 18), y - rise, TONES.fire[1 + i % 3], p < 0.6 ? 2 : 1); }
}

// Labareda no corpo de quem está queimando
function burn(pen, p, random, x, y) {
  for (const [grow, tone] of [[1, 3], [0.68, 2], [0.38, 1]]) for (let i = 0; i < 4; i++) {
    const side = (i - 1.5) * 5 + random() * 3, tall = (15 + random() * 14) * Math.sin(Math.min(1, p * 1.1) * Math.PI) * (0.4 + grow * 0.6);
    for (let h = 0; h < tall; h += 1.2) pen.disc(x + side * (1 - h / tall * 0.5) + Math.sin(h * 0.3 - p * 12 + i) * 1.8, y - h - p * 8, 3.8 * grow * (1 - h / tall), TONES.fire[tone]);
  }
  for (let i = 0; i < 3; i++) pen.dot(x + (random() - 0.5) * 22, y - 12 - p * 26 * random() - 6, TONES.fire[1 + i % 2], 1);
}

const BULLETS = ['gold', 'cyan', 'violet', 'lime', 'fire', 'cold', 'lightning', 'chaos'];
export const SHEETS = {
  hit: { w: 76, h: 76, x: 38, y: 38, frames: 10, kinds: ['physical', 'gold', 'cyan', 'violet', 'lime', 'chaos'], draw: (pen, p, random, kind, x, y) => burst(pen, p, random, TONES[kind], x, y, 25, 8) },
  fire: { w: 92, h: 96, x: 46, y: 58, frames: 12, kinds: ['a', 'b'], draw: (pen, p, random, kind, x, y) => blaze(pen, p, random, x, y, 29) },
  cold: { w: 104, h: 104, x: 52, y: 50, frames: 12, kinds: ['a', 'b'], draw: (pen, p, random, kind, x, y) => shatter(pen, p, random, x, y, 30) },
  lightning: { w: 84, h: 184, x: 42, y: 148, frames: 12, kinds: ['a', 'b'], alive: true, draw: (pen, p, random, kind, x, y) => strike(pen, p, random, x, y) },
  field: { w: 104, h: 104, x: 52, y: 54, frames: 10, kinds: ['fire', 'cold', 'lightning'], alive: (kind) => kind === 'lightning', draw: (pen, p, random, kind, x, y) => field(pen, p, random, kind, x, y) },
  slash: { w: 92, h: 104, x: 38, y: 52, frames: 8, kinds: ['physical', 'fire', 'cold', 'lightning', 'chaos'], draw: (pen, p, random, kind, x, y) => slash(pen, p, random, TONES[kind], x, y) },
  shot: { w: 60, h: 28, x: 52, y: 14, frames: 4, kinds: BULLETS, alive: true, draw: shot },
  muzzle: { w: 44, h: 44, x: 12, y: 22, frames: 5, kinds: BULLETS, draw: (pen, p, random, kind, x, y) => muzzle(pen, p, random, TONES[kind], x, y) },
  pyre: { w: 84, h: 104, x: 42, y: 86, frames: 14, kinds: ['a'], draw: (pen, p, random, kind, x, y) => pyre(pen, p, random, x, y) },
  burn: { w: 44, h: 56, x: 22, y: 46, frames: 8, kinds: ['a', 'b'], draw: (pen, p, random, kind, x, y) => burn(pen, p, random, x, y) },
  mark: { w: 52, h: 40, x: 26, y: 20, frames: 8, kinds: ['fire', 'cold', 'lightning'], draw: mark },
  slam: { w: 120, h: 132, x: 60, y: 76, frames: 12, kinds: ['a'], draw: (pen, p, random, kind, x, y) => slam(pen, p, random, x, y) }
};

const WIDE = 2048;
// Pinta a folha aos poucos: devolve um gerador, um desenho por passo. add(nome, x, y, w, h) registra o quadro
export function* paintSheets(context, add) {
  let [left, top, tall] = [0, 0, 0];
  for (const [name, { w, h, x, y, frames, kinds, alive, draw }] of Object.entries(SHEETS)) for (const [k, kind] of kinds.entries()) {
    for (let i = 0; i < frames; i++) {
      if (left + w > WIDE) { left = 0; top += tall; tall = 0; }
      context.save();
      context.beginPath(); context.rect(left, top, w, h); context.clip(); context.translate(left, top);
      // alive: cada quadro com outra sorte, e o desenho se contorce
      draw(new Pen(context), (i + 0.5) / frames, seeded((typeof alive === 'function' ? alive(kind) : alive) ? 91 + k * 977 + i * 131 : 91 + k * 977), kind, x, y);
      context.restore();
      add(`${name}-${kind}-${i}`, left, top, w, h);
      left += w; tall = Math.max(tall, h);
    }
    yield name;
  }
}
export const SHEET_SIZE = { width: WIDE, height: 1792 };
