import { toRgb } from './Raster.js';

// O universo atrás da árvore: nebulosa que se mexe, estrelas em três distâncias, galáxia no centro e estrela cadente.
const SIDE = 256; // o desenho se repete a cada 256 pontos, sem emenda
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const HUES = [ // do vazio à parte mais clara; escuras de propósito, a árvore é que tem de aparecer
  ['#04030d', '#070518', '#0c0826', '#150c3a', '#20124f', '#2f1a66', '#43247c', '#5a3192'],
  ['#04030d', '#060619', '#080c2a', '#0b1540', '#0f2257', '#15346d', '#1f4c84', '#2f6a9c'],
  ['#04030d', '#080416', '#120724', '#200a34', '#330e45', '#43144f', '#5a1c5a', '#742a66'],
  ['#04030d', '#050617', '#061024', '#081c34', '#0a2c44', '#0e3a4a', '#155055', '#216860']
].map((shades) => shades.map(toRgb).map(([r, g, b]) => (0xff000000 | b << 16 | g << 8 | r) >>> 0));
const STAR_COLORS = ['#ffffff', '#bcd4ff', '#ffe9c0', '#ffc4d8', '#bff5ff'].map(toRgb);
const LAYERS = [{ amount: 150, depth: 0.03, light: 0.35 }, { amount: 70, depth: 0.07, light: 0.6 }, { amount: 22, depth: 0.13, light: 1 }];
const ARMS = 3;

const seeded = (seed) => () => { seed = seed * 16807 % 2147483647; return seed / 2147483647; };
const wrapTo = (value, size) => ((value % size) + size) % size;

// Manchas que se emendam nas bordas
function makeClouds(seed, cells, octaves) {
  const random = seeded(seed);
  const sum = new Float32Array(SIDE * SIDE);
  let strength = 1;
  for (let octave = 0; octave < octaves; octave++, cells *= 2, strength *= 0.5) {
    const grid = Float32Array.from({ length: cells * cells }, random);
    const smooth = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < SIDE; y++) for (let x = 0; x < SIDE; x++) {
      const [gx, gy] = [x * cells / SIDE, y * cells / SIDE];
      const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
      const [fx, fy] = [smooth(gx - ix), smooth(gy - iy)];
      const at = (cx, cy) => grid[(cy % cells) * cells + cx % cells];
      sum[y * SIDE + x] += strength * ((at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx) * (1 - fy) + (at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx) * fy);
    }
  }
  const low = sum.reduce((a, b) => Math.min(a, b));
  const high = sum.reduce((a, b) => Math.max(a, b));
  return Uint8Array.from(sum, (value) => (value - low) / (high - low) * 255);
}

export class Sky {
  constructor() {
    this.near = makeClouds(11, 4, 5);
    this.far = makeClouds(77, 3, 4);
    this.hue = makeClouds(5, 2, 2);
    const random = seeded(2026);
    this.layers = LAYERS.map((layer) => ({ ...layer, stars: Array.from({ length: layer.amount }, () => ({
      x: random() * 512, y: random() * 320, color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)], speed: 0.6 + random() * 2.6, phase: random() * 7
    })) }));
    this.galaxy = Array.from({ length: 620 }, (_, index) => {
      const far = Math.pow(random(), 0.7);
      return {
        far: 40 + far * 360, turn: (index % ARMS) / ARMS * Math.PI * 2 + far * 4.4 + (random() - 0.5) * (0.35 + 0.7 * (1 - far)),
        light: (0.75 - far * 0.55) * (0.5 + random() * 0.5), color: toRgb(['#8fd8ff', '#b8a2ff', '#ff9fe0', '#ffffff'][Math.floor(random() * 4)])
      };
    });
  }

  // x e y: quanto o olhar andou, em pontos da árvore. O fundo anda menos: é isso que dá profundidade.
  drawSpace(raster, x, y, t) {
    const { words, width, height } = raster;
    const { near, far, hue } = this;
    const mask = SIDE - 1;
    const [ax, ay] = [Math.floor(x * 0.05 + t * 1.6), Math.floor(y * 0.05 + t * 0.5)];
    const [bx, by] = [Math.floor(x * 0.03 - t * 1.1) + 4096 * 8, Math.floor(y * 0.03 + t * 0.9)];
    const [hx, hy] = [Math.floor(x * 0.03 + t * 0.4), Math.floor(y * 0.03)];
    for (let row = 0, at = 0; row < height; row++) {
      const rowA = ((row + ay) & mask) * SIDE;
      const rowB = ((row + by) & mask) * SIDE;
      const rowH = ((row + hy) & mask) * SIDE;
      const dither = (row & 3) * 4;
      for (let column = 0; column < width; column++, at++) {
        const cloud = near[rowA + ((column + ax) & mask)] + far[rowB + ((column + bx) & mask)] - 190; // abaixo disso é vazio
        const shade = cloud <= 0 ? 0 : Math.min(7, (cloud + DITHER[dither + (column & 3)] * 2.4) / 38 | 0);
        words[at] = HUES[Math.min(3, (hue[rowH + ((column + hx) & mask)] + DITHER[dither + (column & 3)] * 2) >> 6)][shade];
      }
    }
    for (const { stars, depth, light } of this.layers) for (const star of stars) {
      const sx = Math.floor(wrapTo(star.x - x * depth, 512));
      const sy = Math.floor(wrapTo(star.y - y * depth, 320));
      if (sx > width || sy > height) continue;
      const shine = light * (0.55 + 0.45 * Math.sin(t * star.speed + star.phase));
      raster.add(sx, sy, star.color, shine);
      if (light < 1) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { raster.add(sx + dx, sy + dy, star.color, shine * 0.45); if (shine > 0.8) raster.add(sx + dx * 2, sy + dy * 2, star.color, shine * 0.2); }
    }
    this.drawFalling(raster, t);
  }

  drawFalling(raster, t) {
    const every = 5.5;
    const random = seeded(Math.floor(t / every) * 7919 + 13);
    random();
    const age = t % every;
    if (age > 0.9) return;
    const [x, y, side] = [random() * raster.width, random() * raster.height * 0.6, random() < 0.5 ? -1 : 1];
    const head = age * 190;
    for (let i = 0; i < 26; i++) raster.add(Math.round(x + side * (head - i)), Math.round(y + (head - i) * 0.45), STAR_COLORS[1], (1 - i / 26) * (1 - age / 0.9));
  }

  // place(x, y) leva um ponto da árvore para a tela; scale é quanto vale um ponto dela
  drawGalaxy(raster, center, place, scale, t) {
    const [cx, cy] = place(center, center);
    raster.glow(cx, cy, Math.min(90, Math.round(250 * scale)), [70, 60, 190], 0.5);
    for (const { far, turn, light, color } of this.galaxy) {
      const angle = turn + t * 14 / (far + 60);
      const [x, y] = place(center + Math.cos(angle) * far, center + Math.sin(angle) * far * 0.8);
      raster.add(x, y, color, light);
    }
  }
}
