import { toRgb } from './Raster.js';

// Os planetas das Keystones. Apagado: um mundo morto, na sombra. Aceso: em brasa, iluminando o céu em volta.
const DEAD = ['#0a0810', '#15101c', '#231a2a', '#352736', '#4a3642', '#5e464e'].map(toRgb);
const MAGMA = ['#1a0508', '#3c0a10', '#7a1614', '#c4321a', '#ff7a2c', '#ffd060', '#fff6d0'].map(toRgb);
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = [255, 255, 255];
const STEEL = toRgb('#c8d4ec');
const GOLD = toRgb('#ffc860');
const RADIUS = 70; // na medida da árvore

// Espada de pé, com a ponta para baixo e o meio no planeta: x e y em pontos da árvore
const SWORD = {
  blade: [[-13, -120], [13, -120], [13, 150], [0, 190], [-13, 150]],
  groove: [[0, -116], [0, 150]],
  guard: [[-52, -132], [52, -132], [46, -118], [-46, -118]],
  grip: [[-7, -190], [7, -190], [7, -132], [-7, -132]],
  pommel: [[0, -212], [12, -200], [0, -188], [-12, -200]]
};

function drawSword(raster, [cx, cy], scale, tilt, lit, t) {
  const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
  const turn = (points) => points.map(([x, y]) => [cx + (x * cos - y * sin) * scale, cy + (x * sin + y * cos) * scale]);
  const part = (points, color, fill, edge) => {
    const path = turn(points);
    if (fill) { raster.fill(path, color, fill); if (lit) raster.fill(path.map(([x, y]) => [x + 1, y]), color, fill); }
    let step = 0;
    path.forEach((point, index) => { step = raster.line(...point, ...path[(index + 1) % path.length], color, edge, step); });
  };
  // Um brilho desce pela lâmina
  const shine = (at) => (lit ? 0.75 : 0.26) + (((at - t * 40) % 130 + 130) % 130 < 9 ? (lit ? 0.9 : 0.2) : 0);
  part(SWORD.blade, STEEL, lit ? 0.42 : 0.07, shine);
  const [from, to] = turn(SWORD.groove);
  raster.line(...from, ...to, lit ? toRgb('#ff7a4a') : STEEL, lit ? 0.9 : 0.12);
  for (const name of ['guard', 'grip', 'pommel']) part(SWORD[name], GOLD, lit ? 0.4 : 0.06, lit ? 0.9 : 0.25);
}

// clouds: manchas de 256×256 do céu, para a superfície
function drawSphere(raster, [cx, cy], radius, clouds, t, lit) {
  const shades = lit ? MAGMA : DEAD;
  const size = radius + 0.5;
  for (let y = Math.max(-radius, -cy); y <= Math.min(radius, raster.height - 1 - cy); y++) {
    const ny = y / size;
    const row = (Math.asin(ny) / Math.PI * 160 + 80) & 255;
    const wide = Math.sqrt(1 - ny * ny);
    for (let x = Math.max(-radius, -cx); x <= Math.min(radius, raster.width - 1 - cx); x++) {
      const nx = x / size;
      if (Math.abs(nx) >= wide) continue;
      const nz = Math.sqrt(wide * wide - nx * nx);
      const column = (Math.atan2(nx, nz) / Math.PI * 128 + t * 5) & 255;
      const ground = clouds[row * 256 + column];
      const light = Math.max(0, -nx * 0.62 - ny * 0.5 + nz * 0.6);
      const noise = DITHER[((cy + y) & 3) * 4 + ((cx + x) & 3)] / 16 - 0.5;
      let level = light * 2.6 + (ground - 128) / 90;
      if (lit) {
        const crack = Math.abs(ground - 118); // rios de lava onde a mancha passa por este valor
        level = crack < 9 ? 5.4 + 0.6 * Math.sin(t * 2 + ground) : crack < 18 ? 3.9 : level + 0.7;
      }
      raster.set(cx + x, cy + y, shades[Math.min(shades.length - 1, Math.max(0, Math.round(level + noise)))]);
    }
  }
  // Atmosfera
  for (let i = 0; i < 3; i++) raster.ring(cx, cy, radius + 1 + i, lit ? toRgb('#ff8a4a') : toRgb('#6a5a78'), (lit ? 0.75 : 0.22) / (i + 1));
}

// Pedaços em órbita: metade passa por trás, metade pela frente
function drawBelt(raster, [cx, cy], radius, t, lit, front) {
  const amount = lit ? 46 : 26;
  for (let i = 0; i < amount; i++) {
    const angle = i * 2.399 + t * (0.35 + i % 3 * 0.06);
    const depth = Math.sin(angle);
    if ((depth > 0) !== front) continue;
    const far = radius * (1.42 + i % 5 * 0.07);
    const [ox, oy] = [Math.cos(angle) * far, depth * far * 0.3];
    const [x, y] = [Math.round(cx + ox * 0.97 - oy * 0.24), Math.round(cy + ox * 0.24 + oy * 0.97)];
    raster.add(x, y, lit ? (i % 4 ? toRgb('#ffb070') : WHITE) : toRgb('#a898b0'), (lit ? 0.95 : 0.4) * (front ? 1 : 0.55));
    if (lit && i % 5 === 0) raster.add(x + 1, y, toRgb('#ff7a3c'), 0.7);
  }
}

export function drawPlanet(raster, spot, scale, clouds, t, lit) {
  const radius = Math.max(2, Math.round(RADIUS * scale));
  const far = 330 * scale;
  if (spot[0] < -far || spot[1] < -far || spot[0] > raster.width + far || spot[1] > raster.height + far) return;
  const beat = 0.5 + 0.5 * Math.sin(t * 1.4);
  if (lit) {
    raster.glow(...spot, Math.min(150, Math.round(310 * scale)), toRgb('#ff3c1e'), 0.5 + beat * 0.12);
    // Raios que giram devagar
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + t * 0.08;
      const long = radius * (2.7 + 0.5 * Math.sin(t * 1.1 + i * 1.9));
      raster.line(spot[0] + Math.cos(angle) * radius * 1.2, spot[1] + Math.sin(angle) * radius * 1.2, spot[0] + Math.cos(angle) * long, spot[1] + Math.sin(angle) * long, toRgb('#ff9a4a'), (at) => 0.34 * Math.max(0, 1 - at / (long - radius)));
    }
  }
  if (scale > 0.06) for (const tilt of [0.72, -0.72]) drawSword(raster, spot, scale, tilt, lit, t + (tilt > 0 ? 1.4 : 0));
  if (radius > 5) drawBelt(raster, spot, radius, t, lit, false);
  drawSphere(raster, spot, radius, clouds, t, lit);
  if (radius > 5) drawBelt(raster, spot, radius, t, lit, true);
  if (lit && radius > 5) for (let i = 0; i < 14; i++) { // brasas subindo
    const life = (t * 0.35 + i * 0.173) % 1;
    raster.add(Math.round(spot[0] + ((i * 37) % 100 / 50 - 1) * radius * 1.5 + Math.sin(t * 2 + i) * 2), Math.round(spot[1] + radius * (1 - life * 3.4)), toRgb(i % 3 ? '#ff9a4a' : '#ffe09a'), Math.sin(life * Math.PI));
  }
}
