import { toRgb } from './Raster.js';

// O que sai das médias acesas do Titã: labareda, neve ou raio. A do peito solta os três, um de cada vez.
const WHITE = [255, 255, 255];
const [EMBER, FLAME, SMOKE, ICE, BOLT] = ['#ffe9a0', '#ff8a2c', '#c02c18', '#8fe4ff', '#fff07a'].map(toRgb);

function fire(raster, x, y, size, t, seed) {
  raster.glow(x, y, Math.round(size * 3), FLAME, 0.5 + 0.12 * Math.sin(t * 7 + seed));
  for (let i = 0; i < 26; i++) {
    const life = (t * (0.8 + i % 5 * 0.13) + i * 0.37 + seed) % 1;
    const px = Math.round(x + ((i * 7) % 11 / 10 - 0.5) * size * 2.2 * (1 - life * 0.7) + Math.sin(t * 5 + i) * size * 0.2);
    const py = Math.round(y - life * size * 3.6);
    const color = life < 0.35 ? EMBER : life < 0.7 ? FLAME : SMOKE;
    raster.add(px, py, color, 1.2 - life * 0.5);
    if (life < 0.6) { raster.add(px + 1, py, color, 0.8); raster.add(px, py + 1, color, 0.8); }
  }
}

function ice(raster, x, y, size, t, seed) {
  raster.glow(x, y, Math.round(size * 3), ICE, 0.42);
  for (let i = 0; i < 6; i++) { // cristal de seis pontas que gira devagar
    const angle = i * Math.PI / 3 + t * 0.25 + seed;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    raster.line(x, y, x + dx * size * 2.3, y + dy * size * 2.3, ICE, 0.8);
    for (const side of [-1, 1]) raster.line(x + dx * size * 1.5, y + dy * size * 1.5, x + Math.cos(angle + side * 0.3) * size * 2.1, y + Math.sin(angle + side * 0.3) * size * 2.1, WHITE, 0.6);
  }
  for (let i = 0; i < 12; i++) {
    const life = (t * (0.25 + i % 4 * 0.05) + i * 0.29) % 1;
    raster.add(Math.round(x + ((i * 5) % 12 / 11 - 0.5) * size * 5 + Math.sin(t * 2 + i) * 2), Math.round(y + (life - 0.4) * size * 5), WHITE, Math.sin(life * Math.PI));
  }
}

function lightning(raster, x, y, size, t, seed) {
  const flash = Math.sin(t * 11 + seed) > 0.3 ? 0.65 : 0.35;
  raster.glow(x, y, Math.round(size * 3), BOLT, flash);
  for (let i = 0; i < 4; i++) {
    const beat = Math.floor(t * 9 + i * 0.7 + seed);
    if ((beat * 7 + i) % 5 === 0) continue;
    const angle = beat * 2.4 + i * 1.7;
    let from = [x, y];
    for (let part = 1; part <= 4; part++) {
      const wobble = Math.sin(beat * 12.9 + part * 78.2 + i) * size * 0.6;
      const far = part * size * 0.85;
      const to = [x + Math.cos(angle) * far - Math.sin(angle) * wobble, y + Math.sin(angle) * far + Math.cos(angle) * wobble];
      raster.line(...from, ...to, part < 3 ? WHITE : BOLT, 1);
      from = to;
    }
  }
}

const DRAW = { fogo: fire, gelo: ice, raio: lightning };
export function drawElement(raster, element, [x, y], size, t, seed) {
  const kind = element === 'elemental' ? ['fogo', 'gelo', 'raio'][Math.floor(t / 1.6) % 3] : element;
  DRAW[kind](raster, x, y, Math.max(2, size), t, seed);
}
