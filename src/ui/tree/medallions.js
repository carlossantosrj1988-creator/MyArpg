import { toRgb } from './Raster.js';

// Os medalhões da ascendência: um desenho vivo por passiva, pintado ponto a ponto.
// Apagado é o mesmo desenho, parado e em cinza. Na conquista, a cor nasce do meio e toma o medalhão.
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = [255, 255, 255];
const ASH = ['#0b0b0e', '#1a1a1f', '#2c2c33', '#44444d', '#62626c', '#85858f', '#a8a8b0'].map(toRgb);
const SHADES = {
  whirl: ['#1a0406', '#4a0a0c', '#8e1a10', '#d8401a', '#ff8a3c', '#ffd080', '#ffffff'],
  flame: ['#020818', '#06183c', '#0c3a80', '#1c70d0', '#4cb0ff', '#a8e4ff', '#ffffff'],
  eye: ['#140a02', '#3c2006', '#7a460c', '#c07c18', '#f4b430', '#ffe28a', '#ffffff'],
  quake: ['#0a0420', '#200c4a', '#42208a', '#6e40cc', '#a078ff', '#d8c0ff', '#ffffff']
};
for (const name of Object.keys(SHADES)) SHADES[name] = SHADES[name].map(toRgb);
const fract = (value) => value - Math.floor(value);

// Cada um devolve a claridade, de 0 a 6. x e y vão de -1 a 1
const ARTS = {
  // Redemoinho de lâminas: três cortes que giram atrás um do outro
  whirl(x, y, t) {
    const far = Math.hypot(x, y);
    const turn = fract((Math.atan2(y, x) + far * 2.6 - t * 3.4) / (Math.PI * 2) * 3);
    const blade = turn < 0.5 ? (turn / 0.5) ** 2.2 : Math.max(0, 1 - (turn - 0.5) / 0.05);
    const core = Math.max(0, 1 - far / 0.26);
    return 0.9 + blade * 5 * Math.min(1, far * 2.2) * (1.15 - far * 0.45) + core * 6;
  },
  // Chama azul que respira, com o miolo branco
  flame(x, y, t) {
    const up = (0.74 - y) / 1.5; // 0 embaixo, 1 na ponta
    if (up < 0 || up > 1) return 0.5 + Math.max(0, 0.5 - Math.abs(x)) * 0.8;
    const lean = Math.sin(up * 5 - t * 4.2) * 0.16 * up + Math.sin(up * 11 - t * 7) * 0.05 * up;
    const wide = 0.56 * Math.sin(Math.min(1, up * 1.5 + 0.16) * Math.PI * 0.5) * (1 - up) ** 0.62 * (1 + Math.sin(t * 2.2) * 0.06);
    const deep = 1 - Math.abs(x - lean) / Math.max(0.01, wide);
    if (deep < 0) return 0.6 + Math.max(0, 0.45 + deep * 0.35) * 2;
    return 2.6 + Math.min(1, deep * 1.25) * 3.6 * (1 - up * 0.35);
  },
  // Olho que procura o alvo, com a pupila em fenda; pisca de vez em quando
  eye(x, y, t) {
    const blink = fract(t * 0.19) < 0.035 ? 0.12 : 1;
    const lid = 0.6 * (1 - (x / 0.94) ** 2) * blink;
    if (Math.abs(x) > 0.94 || Math.abs(y) > lid) return 1.1 + Math.max(0, 0.35 - Math.abs(Math.abs(y) - lid)) * 3.4;
    const look = Math.sin(t * 0.7) * 0.16;
    const far = Math.hypot(x - look, y * 1.02);
    if (far > 0.5) return 4.5 - Math.abs(x) * 2.2 + (lid - Math.abs(y)) * 1.6;
    if (Math.abs(x - look) < 0.1 * (1 - Math.abs(y) / 0.56)) return 0;
    if (Math.hypot(x - look + 0.16, y + 0.18) < 0.085) return 6;
    return (far > 0.44 ? 0.8 : 2.6) + Math.sin(Math.atan2(y, x - look) * 15) * 0.8 + (1 - far / 0.5) * 2.4;
  },
  // Chão rachado, com a onda que sai do meio e acende as rachaduras
  quake(x, y, t) {
    const far = Math.hypot(x, y);
    const angle = Math.atan2(y, x);
    const wave = fract(far * 0.9 - t * 0.62);
    const ring = wave > 0.78 ? (wave - 0.78) / 0.22 : 0;
    const crack = Math.abs(Math.sin(angle * 3.5 + Math.sin(far * 13) * 0.5)) < 0.07 + 0.03 / (far + 0.12);
    const core = Math.max(0, 1 - far / 0.24);
    return 1.1 + (1 - far) * 0.7 + ring * 3.8 * (1.1 - far * 0.5) + (crack ? 1.9 + ring * 2 : 0) + core * 5.5;
  }
};

// part: 0 a 1 da conquista (1 = já conquistado). open: dá para pegar agora
export function drawMedallion(raster, [cx, cy], radius, { art, color }, { live, open, part = 1, t }) {
  const frame = Math.max(2, Math.round(radius * 0.17));
  const inner = radius - frame;
  const size = inner + 0.5;
  const draw = ARTS[art];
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
      let level = draw(nx, ny, lit ? t : 1.3) * (lit ? 1 : 0.72) + breath - dome + noise * 0.9;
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
