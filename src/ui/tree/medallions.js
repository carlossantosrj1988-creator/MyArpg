import { toRgb } from './Raster.js';

// Os medalhões da ascendência: um desenho vivo por passiva, pintado ponto a ponto.
// Apagado é o mesmo desenho, parado e em cinza. Na conquista, a cor nasce do meio e toma o medalhão.
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = [255, 255, 255];
const ASH = ['#0b0b0e', '#1a1a1f', '#2c2c33', '#44444d', '#62626c', '#85858f', '#a8a8b0'].map(toRgb);
const SHADES = {
  arms: ['#140304', '#4a0a0c', '#8e1a10', '#d8401a', '#ff8a3c', '#ffd898', '#ffffff'],
  dash: ['#020614', '#06183c', '#0c3a80', '#1c70d0', '#4cb0ff', '#a8e4ff', '#ffffff'],
  shell: ['#100802', '#3c2006', '#7a460c', '#c07c18', '#f4b430', '#ffe69a', '#ffffff'],
  twins: ['#06020f', '#200c4a', '#42208a', '#6e40cc', '#a078ff', '#d8c0ff', '#ffffff']
};
for (const name of ['spread', 'phoenix', 'twofold', 'heart']) SHADES[name] = ['#100404', '#440c08', '#8e1e0c', '#dc4a14', '#ff962a', '#ffe08a', '#ffffff'];
for (const name of Object.keys(SHADES)) SHADES[name] = SHADES[name].map(toRgb);
const fract = (value) => value - Math.floor(value);

// Distância até um traço grosso: negativa por dentro
const shape = (bars) => bars.map(([ax, ay, bx, by, thick, end = thick]) => {
  const [dx, dy] = [bx - ax, by - ay];
  return { ax, ay, dx, dy, thick, slim: end - thick, per: 1 / (dx * dx + dy * dy || 1) };
});
function body(x, y, bars) {
  let best = 9;
  for (let i = 0; i < bars.length; i++) {
    const one = bars[i];
    const [px, py] = [x - one.ax, y - one.ay];
    let along = (px * one.dx + py * one.dy) * one.per;
    along = along < 0 ? 0 : along > 1 ? 1 : along;
    const [qx, qy] = [px - one.dx * along, py - one.dy * along];
    const far = Math.sqrt(qx * qx + qy * qy) - one.thick - one.slim * along;
    if (far < best) best = far;
  }
  return best;
}
const EDGE = 0.05; // contorno escuro em volta das figuras

// Soldado que investe, curvado para a frente, de espada na mão
const RUNNER = shape([
  [0.27, -0.43, 0.27, -0.43, 0.13], [0.16, -0.22, -0.1, 0.14, 0.19, 0.14], // cabeça e tronco
  [-0.08, 0.16, 0.24, 0.3, 0.12, 0.1], [0.24, 0.3, 0.16, 0.62, 0.1, 0.07], [0.16, 0.64, 0.3, 0.64, 0.06], // perna da frente
  [-0.12, 0.16, -0.36, 0.4, 0.12, 0.09], [-0.36, 0.4, -0.62, 0.4, 0.085, 0.06], // perna de trás
  [0.14, -0.46, 0.42, -0.42, 0.04], [0.18, -0.2, 0.42, -0.02, 0.08], [0.1, -0.2, -0.2, -0.16, 0.06] // braços
]);
const RUNNER_BLADE = shape([[0.42, -0.02, 0.84, -0.3, 0.045, 0.015]]);
// Soldado de lado, de costas para o meio. O irmão é o mesmo, espelhado
const GUARD = shape([
  [0.2, -0.43, 0.2, -0.43, 0.13], [0.08, -0.5, 0.36, -0.48, 0.035], // cabeça e capacete
  [0.17, -0.2, 0.15, 0.14, 0.15, 0.12], // tronco
  [0.2, 0.16, 0.36, 0.42, 0.09, 0.07], [0.36, 0.42, 0.38, 0.8, 0.065], [0.12, 0.16, 0.1, 0.8, 0.09, 0.065], // pernas
  [0.2, -0.2, 0.48, -0.12, 0.065] // braço
]);
const GUN = shape([[0.48, -0.15, 0.68, -0.17, 0.055], [0.5, -0.12, 0.49, 0, 0.04]]);
const SABER = shape([[0.46, -0.1, 0.56, -0.58, 0.05, 0.02], [0.39, -0.18, 0.56, -0.15, 0.03]]);

// Pistola: cano, caixa, coronha e cão. Espada: guarda, punho e pomo
const PISTOL = shape([[-0.2, 0, 0.66, 0, 0.1], [-0.36, 0.02, 0.14, 0.07, 0.15, 0.09], [-0.36, 0.08, -0.54, 0.44, 0.13, 0.15], [-0.34, -0.12, -0.46, -0.27, 0.05], [0.66, 0, 0.7, 0, 0.13], [0.58, -0.12, 0.58, -0.15, 0.03]]);
const HILT = shape([[-0.38, -0.27, -0.38, 0.27, 0.055], [-0.42, 0, -0.68, 0, 0.05], [-0.74, 0, -0.74, 0, 0.08]]);

// Uma labareda em pé: maior que zero por dentro, mais quente no meio
function flame(x, y, tall, wide, t, seed = 0) {
  const k = -y / tall; // 0 no pé, 1 na ponta
  if (k < -0.22 || k > 1) return 0;
  const sway = Math.sin(k * 5 - t * 6 + seed) * 0.12 * Math.max(0, k) * wide * 2;
  const half = wide * (k < 0 ? Math.sqrt(Math.max(0, 1 - (k / 0.22) ** 2)) : (1 - k) ** 0.75 * (1 + Math.sin(k * 9 - t * 8 + seed) * 0.13));
  return Math.max(0, 1 - Math.abs(x - sway) / (half + 1e-6));
}
const warm = (heat, back) => heat > 0 ? 2.5 + Math.min(3.5, heat * 4.6) : back;

// Cada um devolve a claridade, de 0 a 6. x e y vão de -1 a 1
const ARTS = {
  // Fogo Pega: uma chama grande que salta para duas menores
  spread(x, y, t) {
    const jump = fract(t * 0.5);
    const heat = Math.max(flame(x, y - 0.5, 1.15, 0.34, t), flame(x + 0.56, y - 0.62, 0.62, 0.2, t, 2), flame(x - 0.56, y - 0.62, 0.62, 0.2, t, 4));
    for (const side of [-1, 1]) if (Math.hypot(x - side * 0.56 * jump, y + 0.1 - 0.5 * (jump - 0.5) ** 2 * 4 + 0.35) < 0.07) return 6;
    return warm(heat, y > 0.62 ? 0.6 + Math.sin(x * 20) * 0.3 : 1.5 - Math.hypot(x, y) * 0.9);
  },
  // Das Cinzas: o pássaro de fogo de asas abertas
  phoenix(x, y, t) {
    const beat = Math.sin(t * 3) * 0.08, side = Math.abs(x);
    const wing = side > 0.1 && side < 0.86 ? y + 0.34 - side * 0.62 + (side * 1.3) ** 2 * 0.72 + beat * side * 2 : 9;
    const feather = 0.34 + Math.abs(Math.sin(side * 17)) * 0.2 - side * 0.12;
    if (Math.hypot(x, y + 0.42) < 0.12 || (y > -0.55 && y < -0.38 && x > 0.08 && x < 0.24)) return 6;
    if (side < 0.15 - Math.abs(y) * 0.05 && y > -0.36 && y < 0.3) return 5.2;
    if (wing > 0 && wing < feather) return 5 - wing * 6;
    const tail = flame(x, -y + 0.16, 0.78, 0.25, t);
    return y > 0.2 && tail > 0 ? 2.6 + tail * 2.4 : 1.7 - Math.hypot(x, y) + Math.max(0, Math.sin(Math.atan2(y, x) * 9)) * 0.6;
  },
  // Lenha na Fogueira: duas chamas cruzadas em cima da mesma lenha
  twofold(x, y, t) {
    const log = Math.min(Math.abs((x + y * 2.6) - 1.55) - 0.28, Math.abs((-x + y * 2.6) - 1.55) - 0.28);
    if (log < 0 && Math.abs(x) < 0.72 && y > 0.36) return log > -0.09 ? 0.2 : 2.1 + Math.sin(x * 26) * 0.5;
    return warm(Math.max(flame(x + 0.24, y - 0.44, 1.18, 0.3, t), flame(x - 0.24, y - 0.44, 1.02, 0.3, t * 1.2, 3)), 1.4 - Math.hypot(x, y) * 0.8);
  },
  // Filha do Fogo: um coração de brasa que bate
  heart(x, y, t) {
    const size = 1.28 - Math.max(0, Math.sin(t * 4)) * 0.1;
    const [hx, hy] = [x * size, -(y - 0.1) * size + 0.1];
    const inside = (hx * hx + hy * hy - 0.36) ** 3 - hx * hx * hy ** 3 * 1.5;
    if (inside < 0) return Math.abs(Math.sin(hx * 8 + Math.sin(hy * 9) * 1.4)) < 0.16 ? 6 : 3.1 + Math.max(0, 0.5 - Math.hypot(hx + 0.2, hy - 0.2)) * 3;
    if (inside < 0.006) return 0;
    return warm(Math.max(flame(x + 0.4, y - 0.1, 0.9, 0.26, t), flame(x - 0.4, y - 0.1, 0.9, 0.26, t, 2), flame(x, y + 0.05, 0.85, 0.3, t, 4)) * 0.5, 1.2);
  },
  // Ajuste de Armamento: espada e pistola cruzadas, com o clarão do tiro
  arms(x, y, t) {
    const beat = fract(t * 0.55);
    const flash = Math.max(0, 1 - beat / 0.22);
    // A pistola, deitada na outra diagonal, apontada para cima, à esquerda. u anda pelo cano, v é o lado do punho
    const u = (-x - y) * 0.7071 - flash * -0.05;
    const v = (x - y) * -0.7071;
    const gun = body(u, v, PISTOL);
    const guard = Math.abs(Math.hypot(u + 0.12, v - 0.26) - 0.12) - 0.03;
    // A espada, por cima
    const p = (x - y) * 0.7071;
    const q = (x + y) * 0.7071;
    const blade = p > -0.36 && p < 0.84 ? Math.abs(q) - 0.1 * Math.min(1, (0.84 - p) / 0.22) : 9;
    const hilt = body(p, q, HILT);
    if (hilt < 0) return 3.4 + (q < 0 ? 1 : 0);
    if (blade < 0) {
      const shine = Math.abs(p - fract(t * 0.4) * 2.4 + 0.8) < 0.09 ? 1.5 : 0;
      return Math.abs(q) < 0.018 ? 3 : (q < 0 ? 5.6 : 4.2) + shine;
    }
    if (Math.min(hilt, blade) < EDGE) return 0;
    if (gun < 0 && u > 0.7 && Math.abs(v) < 0.06) return 0; // boca do cano
    if (gun < 0 || guard < 0) return u < -0.3 && v > 0.1 ? 2.6 : v < -0.02 ? 5.2 : 3.7;
    if (Math.min(gun, guard) < EDGE) return 0;
    const far = Math.hypot(u - 0.84, v);
    const star = Math.max(0, 1 - far / (0.24 + 0.16 * Math.abs(Math.cos(Math.atan2(v, u - 0.84) * 3))));
    const smoke = Math.max(0, 0.22 - Math.hypot(x + 0.52 + Math.sin(y * 9 + t * 2) * 0.05, y + 0.66 + beat * 0.2)) * 7 * (1 - beat);
    return 1.5 + (1 - Math.hypot(x, y)) * 1.1 + star * 7 * flash + smoke;
  },
  // Combate Técnico: o soldado investe, deixa vultos para trás, e os tiros passam por ele
  dash(x, y, t) {
    x = x / 1.16 + 0.02; y = y / 1.16 + 0.04;
    const bob = Math.sin(t * 7) * 0.02;
    const blade = body(x, y - bob, RUNNER_BLADE);
    const man = body(x, y - bob, RUNNER);
    if (blade < 0) return 6;
    if (man < 0) return man > -0.045 && x + y * 0.3 > -0.05 ? 5.4 : 0.2;
    const ghosts = [0.26, 0.5].map((back) => body(x + back + Math.sin(t * 5 + back * 9) * 0.03, y - bob, RUNNER));
    const row = Math.floor((y + 1) * 9);
    const wind = fract(x * 0.55 + t * (1.1 + row % 3 * 0.35) + row * 0.37);
    const streak = row % 2 === 0 && wind > 0.72 ? (wind - 0.72) * 6 : 0;
    const ground = y > 0.7 ? -1.2 : 0;
    const base = 3.1 - Math.abs(y) * 1.1 + streak + ground;
    if (ghosts[0] < 0) return 1.5;
    if (ghosts[1] < 0) return 2.2;
    return man < EDGE ? base + 1 : base;
  },
  // Projéteis Colisores: a bala crava no chão, racha tudo e joga pedra para cima
  shell(x, y, t) {
    const beat = fract(t * 0.7);
    const hit = Math.max(0, 1 - beat / 0.45);
    const [hx, hy] = [0.14, 0.36]; // onde bate
    // A bala vem de cima, à esquerda. u: da ponta para trás
    const [dx, dy] = [0.6, 0.8];
    const u = (hx - x) * dx + (hy - y) * dy - 0.03 - hit * 0.02;
    const v = (x - hx) * dy - (y - hy) * dx;
    const wide = u < 0 || u > 0.84 ? -1 : 0.2 * Math.min(1, Math.sqrt(u / 0.34));
    const side = Math.abs(v) - wide;
    const soil = 0.42 + Math.sin(x * 11) * 0.025 + Math.max(0, 0.3 - Math.abs(x - hx)) * 0.35;
    if (wide > 0 && side < 0 && y < soil) {
      if (Math.abs(u - 0.4) < 0.025 || Math.abs(u - 0.74) < 0.025) return 1;
      return (u > 0.4 ? 3.3 : 4.3) + (v > 0.02 && v < 0.11 ? 1.9 : 0) - (v < -0.1 ? 1.5 : 0);
    }
    if (wide > 0 && side < EDGE && y < soil) return 0;
    const far = Math.hypot(x - hx, y - hy);
    const angle = Math.atan2(y - hy, x - hx);
    if (y > soil) { // chão, com rachaduras acesas
      const crack = Math.abs(Math.sin(angle * 4 + Math.sin(far * 15) * 0.5)) < 0.13;
      return crack ? 3.2 + hit * 2.6 - far * 1.6 : 0.5 + (y - soil < 0.05 ? 2.4 : 0);
    }
    for (let i = 0; i < 7; i++) { // pedras
      const toss = -0.35 - i * 0.37;
      const fly = 0.16 + Math.sqrt(beat) * (0.5 + i % 3 * 0.14);
      if (Math.abs(x - hx - Math.cos(toss) * fly) + Math.abs(y - hy - Math.sin(toss) * fly - beat * beat * 0.5) < 0.085 - beat * 0.03) return 0;
    }
    const rays = Math.abs(Math.sin(angle * 5 + 0.5)) ** 3;
    const burst = Math.max(0, 1 - far / (0.4 + rays * 0.34));
    const trail = u > 0.84 && Math.abs(v) < 0.17 ? 1.4 + Math.sin(v * 60 + t * 20) * 0.7 : 0;
    return 1.5 + burst * (2.6 + hit * 3.4) + trail + (1 - far) * 0.5;
  },
  // Irmãos de Combate: de costas um para o outro. O da esquerda é o duplo, feito de luz
  twins(x, y, t) {
    x /= 1.28; y = y / 1.28 + 0.02; // de perto: no tamanho da árvore as figuras precisam ser grandes
    const breath = Math.sin(t * 2.2) * 0.012;
    const mine = body(x, y - breath, GUARD);
    const [tx, ty] = [-x, y + breath];
    const twin = body(tx, ty, GUARD);
    const gun = body(x, y - breath, GUN);
    const saber = body(tx, ty, SABER);
    if (mine < 0 || gun < 0) return Math.min(mine, gun) > -0.04 && x > 0.14 ? 4.6 : 0;
    if (saber < 0) return 6;
    if (twin < 0) return twin > -0.045 ? 6 : 3.7 + Math.sin(y * 26 - t * 6) * 0.6;
    if (Math.min(twin, saber) < EDGE) return 0.4;
    const shot = Math.max(0, 1 - fract(t * 0.6 + 0.3) / 0.2) * Math.max(0, 1 - Math.hypot(x - 0.74, y + 0.17) / 0.2) * 7;
    if (y > 0.82) return 0.4;
    const ray = Math.sin(Math.atan2(y - 0.1, x) * 12 + t * 0.5) > 0 ? 0.6 : 0;
    const moon = Math.hypot(x, y + 0.18);
    return shot + (moon < 0.62 ? 3.1 - moon : 1.5 + ray);
  }
};

// O cinza não se mexe: a claridade de cada ponto é calculada uma vez por tamanho
const still = new Map();
function getStill(art, inner) {
  const key = `${art}:${inner}`;
  if (!still.has(key)) {
    if (still.size > 24) still.clear();
    const wide = inner * 2 + 1;
    still.set(key, Float32Array.from({ length: wide * wide }, (_, at) => ARTS[art]((at % wide - inner) / (inner + 0.5), (Math.floor(at / wide) - inner) / (inner + 0.5), 1.3) * 0.95));
  }
  return still.get(key);
}

// part: 0 a 1 da conquista (1 = já conquistado). open: dá para pegar agora
export function drawMedallion(raster, [cx, cy], radius, { art, color }, { live, open, part = 1, t }) {
  const frame = Math.max(2, Math.round(radius * 0.17));
  const inner = radius - frame;
  const size = inner + 0.5;
  const draw = ARTS[art];
  const gray = live && part >= 1 ? null : getStill(art, inner);
  const filled = live ? part * 1.25 : 0; // até onde a cor já chegou
  const breath = open && !live ? 0.35 + 0.35 * Math.sin(t * 3) : 0;
  raster.disc(cx, cy, radius + 2, [6, 4, 10]);
  for (let y = Math.max(-inner, -cy); y <= Math.min(inner, raster.height - 1 - cy); y++) {
    for (let x = Math.max(-inner, -cx); x <= Math.min(inner, raster.width - 1 - cx); x++) {
      const [nx, ny] = [x / size, y / size];
      const far = Math.hypot(nx, ny);
      if (far >= 1) continue;
      const lit = far < filled;
      const noise = DITHER[((cy + y) & 3) * 4 + ((cx + x) & 3)] / 16 - 0.5;
      const dome = far > 0.8 ? (far - 0.8) * 6 : 0; // a beirada afunda, como vidro
      let level = (lit ? draw(nx, ny, t) : gray[(y + inner) * (inner * 2 + 1) + x + inner]) + breath - dome + noise * 0.9;
      if (lit && part < 1 && filled - far < 0.16) level = 6; // a frente da cor é uma linha de luz
      const glass = nx + ny < -0.95 && far < 0.9 && far > 0.78 ? 1.4 : 0;
      raster.set(cx + x, cy + y, (lit ? SHADES[art] : ASH)[Math.max(0, Math.min(6, Math.round(level + glass)))]);
    }
  }
  drawFrame(raster, cx, cy, radius, inner, getTone(color), live && part > 0.55, t);
}

const tones = new Map();
const getTone = (color) => tones.get(color) ?? tones.set(color, toRgb(color)).get(color);

// Moldura de metal: ferro apagado, ouro com quatro pedras e uma luz que dá a volta
function drawFrame(raster, cx, cy, radius, inner, color, live, t) {
  for (let y = -radius; y <= radius; y++) for (let x = -radius; x <= radius; x++) {
    const far = Math.hypot(x, y);
    if (far < inner + 0.5 || far > radius + 0.5) continue;
    const side = (-x - y) / (far * 1.42); // luz vem de cima, à esquerda
    const edge = far > radius - 0.8 || far < inner + 1.4;
    const lap = fract((Math.atan2(y, x) - t * 1.1) / (Math.PI * 2));
    const shine = live && lap > 0.9 ? (lap - 0.9) * 10 : 0;
    const level = (edge ? 0.3 : 0.62) + side * 0.34 + shine * 0.7;
    const base = live ? [255, 196, 84] : [126, 124, 134];
    raster.set(cx + x, cy + y, base.map((value) => Math.max(0, Math.min(255, Math.round(value * level + shine * 90)))));
  }
  const gem = Math.max(1, Math.round((radius - inner) * 0.62));
  const middle = (radius + inner) / 2 + 0.5;
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + i * Math.PI / 2;
    const [gx, gy] = [Math.round(cx + Math.cos(angle) * middle), Math.round(cy + Math.sin(angle) * middle)];
    if (live) raster.glow(gx, gy, gem * 3, color, 0.55 + 0.35 * Math.sin(t * 3 + i * 1.6));
    for (let y = -gem; y <= gem; y++) for (let x = -gem; x <= gem; x++) {
      const far = Math.abs(x) + Math.abs(y);
      if (far <= gem) raster.set(gx + x, gy + y, far === gem ? [16, 10, 18] : live ? (x + y < 0 ? WHITE : color) : [64, 62, 70]);
    }
  }
}

// O que se mexe em volta do medalhão conquistado
export function drawAura(raster, [x, y], radius, { effect, color: hex }, t) {
  const color = getTone(hex);
  raster.glow(x, y, Math.round(radius * 1.75), color, 0.5 + 0.14 * Math.sin(t * 2.4));
  if (effect === 'blades') for (let i = 0; i < 3; i++) for (let tail = 0; tail < 26; tail++) { // três cortes correndo em volta
    const angle = t * 3.6 + i * Math.PI * 2 / 3 - tail * 0.045;
    const thick = Math.round((1 - tail / 26) * radius * 0.11);
    for (let band = 0; band <= thick; band++) {
      const far = radius + 4 + band;
      raster.add(Math.round(x + Math.cos(angle) * far), Math.round(y + Math.sin(angle) * far), tail < 5 ? WHITE : color, 1.1 * (1 - tail / 26));
    }
  }
  if (effect === 'fire') for (let i = 0; i < 52; i++) { // labaredas que sobem da moldura
    const life = (t * (0.6 + i % 5 * 0.11) + i * 0.37) % 1;
    const angle = Math.PI + (i * 7 % 52) / 51 * Math.PI;
    const px = Math.round(x + Math.cos(angle) * (radius + 1) * (1 - life * 0.25) + Math.sin(t * 4 + i) * 1.5);
    const py = Math.round(y + Math.sin(angle) * (radius + 1) - life * radius * 0.85);
    raster.add(px, py, life < 0.3 ? WHITE : color, 1.2 * (1 - life));
    if (life < 0.6) { raster.add(px + 1, py, color, 0.9); raster.add(px, py + 1, color, 0.9); }
  }
  if (effect === 'reticle') { // mira que gira e aperta
    const far = radius + 5 + Math.round(Math.abs(Math.sin(t * 1.6)) * radius * 0.16);
    for (let i = 0; i < 4; i++) {
      const angle = t * 0.6 + i * Math.PI / 2;
      for (let step = -14; step <= 14; step++) raster.add(Math.round(x + Math.cos(angle + step * 0.026) * far), Math.round(y + Math.sin(angle + step * 0.026) * far), color, 1.1);
      raster.line(x + Math.cos(angle) * (far - 2), y + Math.sin(angle) * (far - 2), x + Math.cos(angle) * (far + radius * 0.24), y + Math.sin(angle) * (far + radius * 0.24), WHITE, 1);
    }
  }
  if (effect === 'pulse') for (const delay of [0, 0.34, 0.67]) { // ondas que saem dele
    const wave = (t * 0.55 + delay) % 1;
    const far = radius + 2 + Math.round(wave * radius * 0.75);
    raster.ring(x, y, far, color, 1.3 * (1 - wave));
    raster.ring(x, y, far + 1, WHITE, 0.5 * (1 - wave));
  }
}

// A conquista: a luz é puxada para dentro, estoura, e sobe uma chuva de brasa. p: 0 a 1
export function drawConquest(raster, [x, y], radius, color, p) {
  const tone = getTone(color);
  if (p < 0.22) { // puxa
    const pull = 1 - p / 0.22;
    for (let i = 0; i < 40; i++) {
      const angle = i * 2.4;
      const far = radius + radius * (1.2 + (i % 5) * 0.3) * pull;
      const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
      raster.line(x + dx * far, y + dy * far, x + dx * (far + 5), y + dy * (far + 5), i % 3 ? tone : WHITE, 1.2 * (1 - pull * 0.6));
    }
    return;
  }
  const burst = (p - 0.22) / 0.78;
  const fade = 1 - burst;
  raster.glow(x, y, Math.round(radius * (1.2 + burst * 2.4)), WHITE, 1.5 * fade * fade);
  for (let i = 0; i < 16; i++) { // raios
    const angle = i * Math.PI / 8 + burst * 0.5;
    const [near, far] = [radius * (1 + burst * 1.1), radius * (1.3 + (i % 2 ? 1.5 : 2.4) * Math.min(1, burst * 2))];
    if (far > near) raster.line(x + Math.cos(angle) * near, y + Math.sin(angle) * near, x + Math.cos(angle) * far, y + Math.sin(angle) * far, i % 2 ? tone : WHITE, 1.2 * fade);
  }
  for (let i = 0; i < 3; i++) {
    const far = Math.round(radius * (1 + (2.6 - i * 0.55) * Math.sqrt(burst)));
    for (let thick = 0; thick < 3 - i; thick++) raster.ring(x, y, far + thick, i ? tone : WHITE, 1.4 * fade);
  }
  for (let i = 0; i < 60; i++) { // brasas
    const angle = i * 2.399;
    const speed = radius * (0.9 + (i * 7 % 11) / 6);
    const px = Math.round(x + Math.cos(angle) * (radius + speed * burst));
    const py = Math.round(y + Math.sin(angle) * (radius + speed * burst) - burst * radius * 0.8 + burst * burst * radius * 1.5);
    const light = 1.4 * fade * (0.7 + 0.3 * Math.sin(i + burst * 30));
    raster.add(px, py, i % 4 ? tone : WHITE, light);
    if (i % 3 === 0) { raster.add(px + 1, py, tone, light); raster.add(px, py + 1, tone, light); }
  }
}
