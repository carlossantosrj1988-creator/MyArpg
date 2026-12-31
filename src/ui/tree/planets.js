import { toRgb } from './Raster.js';

// Os planetas das Keystones. Apagado: um mundo morto, na sombra. Aceso: cada um do seu jeito (art), iluminando o céu em volta.
const DEAD = ['#0a0810', '#15101c', '#231a2a', '#352736', '#4a3642', '#5e464e'].map(toRgb);
const MAGMA = ['#1a0508', '#3c0a10', '#7a1614', '#c4321a', '#ff7a2c', '#ffd060', '#fff6d0'].map(toRgb);
const DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const WHITE = [255, 255, 255];
const STEEL = toRgb('#c8d4ec');
const GOLD = toRgb('#ffc860');
const OCEAN = ['#04101e', '#08264a', '#0e4a86', '#1c7cc0', '#4cb8e8', '#b0ecff', '#ffffff'].map(toRgb);
const LAND = ['#0a1a10', '#163a24', '#2a6a3a', '#5a9a4a', '#a8c868', '#e8f0b0', '#ffffff'].map(toRgb);
const MANA = ['#0c0628', '#1c1058', '#2c2496', '#3c4ad2', '#5a8cf4', '#9cd4ff', '#ffffff'].map(toRgb);
const DREAM = ['#1a0630', '#3a1064', '#662096', '#9a3cc4', '#cc6ce4', '#f0b0ff', '#ffffff'].map(toRgb);
const STORM = ['#04081a', '#0a1636', '#123060', '#1c5490', '#3a8cc8', '#9ae8ff', '#ffffff'].map(toRgb);
const HOLY = ['#241004', '#54300a', '#986018', '#dc9c30', '#ffd468', '#fff2bc', '#ffffff'].map(toRgb);
const GHOST = ['#02100e', '#062822', '#0e4a40', '#1c7a68', '#48b89a', '#a4ffdc', '#ffffff'].map(toRgb);
const IRON = ['#0a0c12', '#1a2030', '#323c52', '#56647e', '#8a9ab4', '#c8d4e8', '#ffffff'].map(toRgb);
const WIND = ['#04140c', '#0a3020', '#125a38', '#249458', '#58d088', '#b8ffd0', '#ffffff'].map(toRgb);
const LOOKS = {
  wind: { aura: '#20d070', ray: '#a8ffc8', air: '#c0ffd8', belt: '#e0ffec', dust: '#60ffa0' },
  iron: { aura: '#6a86b8', ray: '#dce8ff', air: '#c8d8f4', belt: '#e8f0ff', dust: '#ff9a4a' },
  ghost: { aura: '#18c89a', ray: '#9affe0', air: '#b0ffe8', belt: '#d0fff0', dust: '#48d8b0' },
  faith: { aura: '#ffa820', ray: '#ffe6a0', air: '#fff0c0', belt: '#fff4d0', dust: '#ffc040' },
  battery: { aura: '#1890ff', ray: '#8fe8ff', air: '#9af0ff', belt: '#c8f8ff', dust: '#3ab0ff' },
  swords: { aura: '#ff3c1e', ray: '#ff9a4a', air: '#ff8a4a', belt: '#ffb070', dust: '#ff7a3c' },
  mind: { aura: '#6a3cff', ray: '#b8a0ff', air: '#c8b4ff', belt: '#8fd8ff', dust: '#6a8cff' },
  shield: { aura: '#2a8cff', ray: '#8fdcff', air: '#8fe0ff', belt: '#ffe0a0', dust: '#ffc860' }
};
// Cabeça de perfil, com o planeta no lugar do cérebro. Mesmo quadro do escudo
const HEAD = [[-0.42, 1.16], [-0.46, 0.78], [-0.76, 0.42], [-0.9, -0.04], [-0.82, -0.5], [-0.5, -0.86], [-0.02, -0.98], [0.46, -0.86], [0.76, -0.52], [0.82, -0.16], [0.78, 0.04], [1, 0.4], [0.84, 0.47], [0.87, 0.6], [0.8, 0.67], [0.8, 0.84], [0.62, 0.96], [0.3, 0.9], [0.22, 1.16]];
// Escudo atrás do planeta, que fica no lugar do brasão. Quadro de -1 a 1
const SHIELD = [[-0.86, -0.86], [0, -1.02], [0.86, -0.86], [0.84, 0.1], [0.56, 0.66], [0, 1.08], [-0.56, 0.66], [-0.84, 0.1]];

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
function drawSphere(raster, [cx, cy], radius, clouds, t, lit, art) {
  let shades = lit ? MAGMA : DEAD;
  const { air } = LOOKS[art];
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
      if (lit && art === 'wind') { // furacão visto de cima: braços que se enrolam até o olho
        shades = WIND;
        const far = Math.hypot(nx, ny);
        const arm = Math.sin(Math.atan2(ny, nx) * 3 + far * 9 - t * 2.4 + ground / 60);
        level = far < 0.17 ? 0.3 : far < 0.24 ? 5.4 : 0.8 + light * 2.4 + Math.max(0, arm) * 2.8;
      } else if (lit && art === 'iron') { // chapas soldadas: a emenda brilha de quente e tem um rebite em cada canto
        shades = IRON;
        const [u, v] = [column % 32, row % 26];
        level = 0.8 + light * 4 + ((column >> 5) + Math.floor(row / 26)) % 2 * 0.7 - (ground - 128) / 260;
        if (u < 1.6 || v < 1.6) { raster.set(cx + x, cy + y, nz * light > 0.12 ? [255, 150 + 50 * Math.sin(t * 2 + row), 70] : [96, 40, 24]); continue; }
        if (u > 4 && u < 7 && v > 4 && v < 7) level += 1.6;
      } else if (lit && art === 'ghost') { // névoa que escorre; a beirada é meio transparente
        if (nz < 0.5 && ((cx + x + cy + y) & 1)) continue;
        shades = GHOST;
        const mist = Math.sin(nx * 5 + ground / 20 - t * 1.1 + ny * 3);
        level = 0.7 + light * 3.2 + mist * 1.1;
      } else if (lit && art === 'faith') { // ouro com faixas claras, como mármore
        shades = HOLY;
        const vein = Math.abs(((ground + ny * 40 + t * 3) % 48 + 48) % 48 - 24);
        level = 0.9 + light * 4 + (vein < 5 ? 1.2 : 0);
      } else if (lit && art === 'battery') { // tempestade: nuvens escuras rasgadas por relâmpagos
        shades = STORM;
        const flash = Math.sin(t * 9 + ground / 9) > 0.55;
        const bolt = Math.abs(ground - 128 - 14 * Math.sin(t * 0.7 + ny * 4));
        level = bolt < 6 ? (flash ? 6 : 4.6) : bolt < 13 ? 3.4 : 0.5 + light * 2.6 + (ground - 128) / 80;
      } else if (lit && art === 'mind') { // pensamentos: faixas de mana e de sonho que se enrolam
        const swirl = Math.sin(ny * 9 + ground / 24 + t * 0.9);
        shades = swirl > 0 ? MANA : DREAM;
        level = 0.9 + light * 3.4 + Math.abs(swirl) * 1.1;
      } else if (lit && art === 'shield') { // mar, terra e nuvens
        const cloud = clouds[((row + 90) & 255) * 256 + ((column + t * 4) & 255)];
        shades = cloud > 172 || ground <= 138 ? OCEAN : LAND;
        level = cloud > 172 ? 3.4 + light * 3 : 0.6 + light * 3.6;
      } else if (lit) {
        const crack = Math.abs(ground - 118); // rios de lava onde a mancha passa por este valor
        level = crack < 9 ? 5.4 + 0.6 * Math.sin(t * 2 + ground) : crack < 18 ? 3.9 : level + 0.7;
      }
      raster.set(cx + x, cy + y, shades[Math.min(shades.length - 1, Math.max(0, Math.round(level + noise)))]);
    }
  }
  // Atmosfera
  for (let i = 0; i < 3; i++) raster.ring(cx, cy, radius + 1 + i, lit ? toRgb(air) : toRgb('#6a5a78'), (lit ? 0.75 : 0.22) / (i + 1));
}

// Pedaços em órbita: metade passa por trás, metade pela frente
function drawBelt(raster, [cx, cy], radius, t, lit, front, { belt, dust }) {
  const amount = lit ? 46 : 26;
  for (let i = 0; i < amount; i++) {
    const angle = i * 2.399 + t * (0.35 + i % 3 * 0.06);
    const depth = Math.sin(angle);
    if ((depth > 0) !== front) continue;
    const far = radius * (1.42 + i % 5 * 0.07);
    const [ox, oy] = [Math.cos(angle) * far, depth * far * 0.3];
    const [x, y] = [Math.round(cx + ox * 0.97 - oy * 0.24), Math.round(cy + ox * 0.24 + oy * 0.97)];
    raster.add(x, y, lit ? (i % 4 ? toRgb(belt) : WHITE) : toRgb('#a898b0'), (lit ? 0.95 : 0.4) * (front ? 1 : 0.55));
    if (lit && i % 5 === 0) raster.add(x + 1, y, toRgb(dust), 0.7);
  }
}

// Escudo de energia: placa com favos, borda dourada e uma onda que passa por ela
function drawShield(raster, [cx, cy], size, lit, t) {
  const place = (points, by) => points.map(([x, y]) => [cx + x * size * by, cy + y * size * by]);
  const outline = (path, color, light) => { let step = 0; path.forEach((point, index) => { step = raster.line(...point, ...path[(index + 1) % path.length], color, light, step); }); };
  const blue = toRgb('#5ab8ff');
  const outer = place(SHIELD, 1);
  raster.fill(outer, lit ? blue : STEEL, lit ? 0.34 : 0.07);
  const run = (at) => (lit ? 0.85 : 0.28) + (((at - t * 30) % 90 + 90) % 90 < 10 ? (lit ? 0.9 : 0.2) : 0);
  outline(outer, lit ? GOLD : STEEL, run);
  if (size > 14) outline(place(SHIELD, 0.88), lit ? blue : STEEL, lit ? 0.75 : 0.16);
  if (size > 22) for (const [x, y] of SHIELD) for (const dx of [0, 1]) raster.add(Math.round(cx + x * size * 0.94) + dx, Math.round(cy + y * size * 0.94), lit ? WHITE : STEEL, lit ? 0.9 : 0.3); // cravos
  if (!lit || size < 14) return;
  // Favos que acendem quando a onda passa
  const cell = Math.max(5, size * 0.17);
  const wave = (t * 0.45 % 1.6) * size * 1.5;
  const inside = (x, y) => Math.abs(x) < size * 0.68 && y > -size * 0.8 && y < size * (y > size * 0.1 ? 0.92 - Math.abs(x) / size * 0.95 : 1);
  for (let row = -7; row <= 7; row++) for (let column = -6; column <= 6; column++) {
    const [x, y] = [(column + (row & 1) / 2) * cell * 1.732, row * cell * 1.5];
    if (!inside(x, y)) continue;
    const near = Math.max(0, 1 - Math.abs(Math.hypot(x, y) - wave) / (cell * 2));
    const light = 0.13 + near * 0.8;
    for (let i = 0; i < 3; i++) {
      const [a, b] = [i * Math.PI / 3 + Math.PI / 6, (i + 1) * Math.PI / 3 + Math.PI / 6];
      raster.line(cx + x + Math.cos(a) * cell, cy + y + Math.sin(a) * cell, cx + x + Math.cos(b) * cell, cy + y + Math.sin(b) * cell, toRgb('#a8e8ff'), light);
    }
  }
}

function drawMind(raster, [cx, cy], size, radius, lit, t) {
  const path = HEAD.map(([x, y]) => [cx + x * size, cy + y * size]);
  const violet = toRgb('#a07cff');
  raster.fill(path, lit ? toRgb('#5a3cd8') : STEEL, lit ? 0.42 : 0.07);
  let step = 0; // o pescoço fica aberto
  for (let i = 0; i + 1 < path.length; i++) step = raster.line(...path[i], ...path[i + 1], lit ? toRgb('#d8c8ff') : STEEL, (at) => (lit ? 0.85 : 0.28) + (((at - t * 34) % 80 + 80) % 80 < 9 ? (lit ? 0.9 : 0.2) : 0), step);
  if (size < 14) return;
  // Olho fechado; aceso, ele se abre e brilha
  const eye = [Math.round(cx + size * 0.6), Math.round(cy + size * 0.2)];
  const wide = Math.max(2, Math.round(size * 0.1));
  for (let i = -wide; i <= wide; i++) raster.add(eye[0] + i, eye[1], lit ? WHITE : STEEL, lit ? 1 : 0.4);
  if (!lit) return;
  raster.glow(...eye, wide * 3, toRgb('#8fe0ff'), 0.9 + 0.3 * Math.sin(t * 3));
  // Ondas que saem da cabeça
  for (let i = 0; i < 3; i++) {
    const life = (t * 0.32 + i / 3) % 1;
    raster.ring(Math.round(cx), Math.round(cy), Math.round(radius * 1.3 + life * size * 1.25), violet, 0.5 * (1 - life));
  }
  // Raios do planeta até o crânio, sempre trocando de lugar
  for (let i = 0; i < 5; i++) {
    const beat = Math.floor(t * 7 + i * 0.4);
    const target = path[2 + (beat * 7 + i * 5) % 8];
    const angle = Math.atan2(target[1] - cy, target[0] - cx);
    let [x, y] = [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
    for (let part = 1; part <= 4; part++) {
      const wobble = part < 4 ? Math.sin(beat * 12.9 + part * 78.2 + i) * size * 0.07 : 0;
      const along = radius / size + (1 - radius / size) * part / 4;
      const next = [cx + (target[0] - cx) * along + wobble, cy + (target[1] - cy) * along - wobble];
      raster.line(x, y, ...next, toRgb('#bfeaff'), 0.85);
      [x, y] = next;
    }
  }
}

// Pilha gigante: o planeta é o núcleo e as barras enchem de mana
function drawBattery(raster, [cx, cy], size, radius, lit, t) {
  const cyan = toRgb('#5ae0ff');
  const place = (points) => points.map(([x, y]) => [cx + x * size, cy + y * size]);
  const shape = (points, fill, edge, tone = STEEL) => {
    const path = place(points);
    if (fill) raster.fill(path, lit ? cyan : STEEL, fill);
    let step = 0;
    path.forEach((point, index) => { step = raster.line(...point, ...path[(index + 1) % path.length], lit ? tone : STEEL, edge, step); });
  };
  const run = (at) => (lit ? 0.8 : 0.27) + (((at - t * 36) % 100 + 100) % 100 < 10 ? (lit ? 0.9 : 0.2) : 0);
  shape([[-0.7, -0.94], [0.7, -0.94], [0.8, -0.84], [0.8, 0.98], [0.7, 1.08], [-0.7, 1.08], [-0.8, 0.98], [-0.8, -0.84]], lit ? 0.16 : 0.06, run, toRgb('#e0f8ff'));
  for (const side of [-1, 1]) shape([[side * 0.42 - 0.17, -1.12], [side * 0.42 + 0.17, -1.12], [side * 0.42 + 0.17, -0.94], [side * 0.42 - 0.17, -0.94]], lit ? 0.5 : 0.08, lit ? 0.9 : 0.25, GOLD);
  if (size > 14) shape([[-0.68, -0.8], [0.68, -0.8], [0.68, 0.94], [-0.68, 0.94]], 0, lit ? 0.4 : 0.14, cyan);
  // Seis barras: enchem de baixo para cima e recomeçam
  const charge = (t * 0.45 % 1.35) * 6;
  for (let i = 0; i < 6; i++) {
    const bottom = 0.88 - i * 0.28;
    const full = lit ? Math.min(1, Math.max(0, charge - i)) : 0;
    const bar = place([[-0.6, bottom - 0.21], [0.6, bottom - 0.21], [0.6, bottom], [-0.6, bottom]]);
    raster.fill(bar, lit ? cyan : STEEL, lit ? 0.12 + full * 0.5 : 0.05);
    if (full > 0) raster.line(...bar[0], ...bar[1], WHITE, full * 0.7);
  }
  if (!lit || size < 14) return;
  // Arco entre os dois polos e descargas até o planeta
  const arc = (from, to, bend, seed) => {
    const beat = Math.floor(t * 12 + seed);
    let [x, y] = from;
    for (let part = 1; part <= 5; part++) {
      const wobble = part < 5 ? Math.sin(beat * 12.9 + part * 78.2 + seed) * size * bend : 0;
      const next = [from[0] + (to[0] - from[0]) * part / 5 + wobble * 0.4, from[1] + (to[1] - from[1]) * part / 5 + wobble];
      raster.line(x, y, ...next, WHITE, 0.9);
      raster.line(x, y + 1, ...next.map((value, axis) => value + axis), cyan, 0.6);
      [x, y] = next;
    }
  };
  const [left, right] = place([[-0.42, -1.16], [0.42, -1.16]]);
  arc(left, right, 0.12, 1);
  for (const side of [-1, 1]) if (Math.sin(t * 3 + side * 1.7) > -0.2) arc([cx + side * 0.42 * size, cy - 0.94 * size], [cx + side * radius * 0.6, cy - radius * 0.8], 0.07, 5 + side);
}

// Asas que batem devagar, auréola em cima e escudinhos em órbita: as pilhas da Keystone
// ghost: a mesma figura virada de cabeça para baixo, em verde de assombração
function drawFaith(raster, [cx, cy], size, radius, lit, t, ghost = false) {
  const way = ghost ? -1 : 1;
  const gold = toRgb(ghost ? '#48d8b0' : '#ffd468');
  const pale = toRgb(ghost ? '#d8fff0' : '#fff6dc');
  if (lit) for (let i = 0; i < 5; i++) { // feixes de luz que descem do alto
    const x = cx + (i - 2) * size * 0.3 + Math.sin(t * 0.5 + i) * size * 0.05;
    const wide = size * (0.05 + 0.03 * Math.sin(t * 0.9 + i * 2));
    raster.fill([[x - wide, cy - way * size * 1.5], [x + wide, cy - way * size * 1.5], [x + wide * 3 + (i - 2) * size * 0.1, cy + way * size * 0.5], [x - wide * 3 + (i - 2) * size * 0.1, cy + way * size * 0.5]], gold, 0.13);
  }
  const flap = lit ? Math.sin(t * 1.5) * 0.09 : 0;
  for (const side of [-1, 1]) for (let row = 2; row >= 0; row--) {
    const count = 6 - row;
    for (let i = 0; i < count; i++) { // penas, da de cima para a de baixo
      const angle = -0.92 + i * 0.27 + row * 0.12 + flap * (1 + i * 0.1);
      const long = size * (1.32 - row * 0.3 - i * 0.09);
      const root = [cx + side * radius * 0.6, cy - way * (radius * 0.35 - i * size * 0.05)];
      const tip = [root[0] + side * Math.cos(angle) * long, root[1] + way * Math.sin(angle) * long];
      const across = [way * Math.sin(angle) * size * 0.075, Math.cos(angle) * size * 0.075];
      const middle = [root[0] + (tip[0] - root[0]) * 0.7, root[1] + (tip[1] - root[1]) * 0.7];
      const feather = [root, [middle[0] - side * across[0], middle[1] + across[1]], tip, [middle[0] + side * across[0], middle[1] - across[1]]];
      raster.fill(feather, lit ? (row ? pale : gold) : STEEL, lit ? 0.3 : 0.05);
      let step = i * 9;
      for (let k = 0; k < 4; k++) step = raster.line(...feather[k], ...feather[(k + 1) % 4], lit ? (row ? pale : gold) : STEEL, (at) => (lit ? 0.62 : 0.17) + (lit && ((at - t * 26) % 70 + 70) % 70 < 6 ? 0.7 : 0), step);
    }
  }
  // Auréola: elipse em cima do planeta
  const [hx, hy] = [cx, cy - way * radius * 1.42 + (lit ? Math.sin(t * 1.5) * 1.5 : 0)];
  let last = null;
  for (let i = 0; i <= 32; i++) {
    const angle = i * Math.PI / 16;
    const point = [hx + Math.cos(angle) * radius * 0.72, hy + Math.sin(angle) * radius * 0.2];
    if (last) { raster.line(...last, ...point, lit ? pale : STEEL, lit ? 1 : 0.3); if (lit) raster.line(last[0], last[1] + 1, point[0], point[1] + 1, gold, 0.8); }
    last = point;
  }
  if (lit) raster.glow(Math.round(hx), Math.round(hy), Math.max(3, Math.round(radius * 0.8)), gold, 0.45);
}

// Couraça em volta do planeta: placas que se fecham e abrem, e flechas que batem nelas e quebram
function drawIron(raster, [cx, cy], radius, lit, t) {
  const steel = toRgb('#dce8ff');
  const close = lit ? 0.5 + 0.5 * Math.sin(t * 1.3) : 0;
  for (const [row, amount, half] of [[1, 10, 0.24], [0, 8, 0.31]]) for (let i = 0; i < amount; i++) {
    const middle = i * Math.PI * 2 / amount + (lit ? t * (row ? -0.1 : 0.14) : 0);
    const inner = radius * (row ? 1.78 - close * 0.1 : 1.3 - close * 0.12);
    const outer = inner + radius * (row ? 0.24 : 0.32);
    const arc = (far, way) => Array.from({ length: 6 }, (_, k) => { const angle = middle + way * (k / 5 * 2 - 1) * half; return [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far]; });
    const plate = [...arc(inner, 1), ...arc(outer, -1)];
    raster.fill(plate, lit ? steel : STEEL, lit ? (row ? 0.2 : 0.42) : 0.06);
    let step = i * 12;
    plate.forEach((point, k) => { step = raster.line(...point, ...plate[(k + 1) % plate.length], lit ? steel : STEEL, (at) => (lit ? (row ? 0.45 : 0.85) : 0.2) + (lit && ((at - t * 24) % 90 + 90) % 90 < 7 ? 0.7 : 0), step); });
    if (radius > 9) for (const side of [-0.7, 0.7]) raster.add(Math.round(cx + Math.cos(middle + half * side) * (inner + outer) / 2), Math.round(cy + Math.sin(middle + half * side) * (inner + outer) / 2), lit ? WHITE : STEEL, lit ? 1 : 0.35);
  }
  if (!lit) return;
  for (let i = 0; i < 4; i++) {
    const clock = t * 0.75 + i / 4;
    const life = clock % 1;
    const angle = Math.floor(clock) * 2.4 + i * 1.7;
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    const wall = radius * 2.05;
    if (life < 0.45) { // flecha chegando
      const far = wall + (1 - life / 0.45) * radius * 2.4;
      const tail = far + radius * 0.6;
      raster.line(cx + dx * far, cy + dy * far, cx + dx * tail, cy + dy * tail, toRgb('#ffe0a0'), 0.95);
      for (const side of [-1, 1]) {
        raster.line(cx + dx * far, cy + dy * far, cx + dx * (far + radius * 0.16) - dy * side * radius * 0.1, cy + dy * (far + radius * 0.16) + dx * side * radius * 0.1, WHITE, 1);
        raster.line(cx + dx * tail, cy + dy * tail, cx + dx * (tail + radius * 0.14) - dy * side * radius * 0.1, cy + dy * (tail + radius * 0.14) + dx * side * radius * 0.1, toRgb('#ff8a6a'), 0.8);
      }
    } else if (life < 0.8) { // e virando faísca
      const part = (life - 0.45) / 0.35;
      raster.glow(Math.round(cx + dx * wall), Math.round(cy + dy * wall), Math.max(2, Math.round(radius * 0.5 * (1 - part))), toRgb('#ffc070'), 1 - part);
      for (let k = 0; k < 9; k++) {
        const spread = angle + (k - 4) * 0.33;
        raster.add(Math.round(cx + dx * wall + Math.cos(spread) * part * radius * 0.95), Math.round(cy + dy * wall + Math.sin(spread) * part * radius * 0.95 + part * part * radius * 0.4), k % 2 ? toRgb('#ffc070') : WHITE, 1.3 * (1 - part));
      }
    }
  }
}

const SIGNS = [ // corpo a corpo, projétil e área
  ['.......##', '......###', '.....###.', '....###..', '#..###...', '.####....', '..##.....', '.#.##....', '#....#...'],
  ['....#....', '...###...', '..#####..', '.#..#..#.', '....#....', '....#....', '...###...', '..#.#.#..', '..#...#..'],
  ['....#....', '.#..#..#.', '..#...#..', '....#....', '##.###.##', '....#....', '..#...#..', '.#..#..#.', '....#....']
];
const SIGN_COLORS = ['#ff8a6a', '#ffe07a', '#7ad8ff'].map(toRgb);
// Vento em espiral, um sinal por tipo de golpe, e o golpe escolhido passando sem encostar no planeta
function drawWind(raster, [cx, cy], radius, lit, t, choice) {
  const pale = toRgb('#a8ffc8');
  for (let i = 0; i < 5; i++) {
    let last = null;
    for (let k = 0; k <= 14; k++) {
      const far = radius * (1.15 + k * 0.075);
      const angle = i * Math.PI * 0.4 + k * 0.15 - (lit ? t * 0.7 : 0);
      const point = [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far];
      if (last) raster.line(...last, ...point, lit ? pale : STEEL, (lit ? 0.75 : 0.2) * (1 - k / 16));
      last = point;
    }
  }
  const dot = radius * 0.075;
  SIGNS.forEach((sign, index) => {
    const angle = -Math.PI / 2 + index * Math.PI * 2 / 3;
    const [x, y] = [cx + Math.cos(angle) * radius * 1.72, cy + Math.sin(angle) * radius * 1.72];
    const on = lit && index === choice;
    const cell = Math.max(on ? 1.3 : 1, dot * (on ? 1.35 : 0.9));
    const color = lit ? SIGN_COLORS[index] : STEEL;
    if (radius < 7) return;
    raster.darken(Math.round(x), Math.round(y), Math.round(cell * 6), 0.35);
    if (on) raster.glow(Math.round(x), Math.round(y), Math.round(cell * 9), color, 0.6 + 0.2 * Math.sin(t * 3));
    raster.ring(Math.round(x), Math.round(y), Math.round(cell * 6.4), color, on ? 1 : lit ? 0.35 : 0.2);
    const side = Math.round(cell * 9);
    for (let py = 0; py < side; py++) for (let px = 0; px < side; px++) {
      if (sign[Math.floor(py * 9 / side)][Math.floor(px * 9 / side)] === '#') raster.add(Math.round(x - side / 2) + px, Math.round(y - side / 2) + py, on ? WHITE : color, on ? 1 : lit ? 0.45 : 0.3);
    }
  });
  if (!lit || !(choice >= 0)) return;
  const color = SIGN_COLORS[choice];
  for (let i = 0; i < 3; i++) {
    const clock = t * 0.6 + i / 3;
    const life = clock % 1;
    const turn = Math.floor(clock) * 2.4 + i * 2.1;
    const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
    const fade = Math.sin(life * Math.PI);
    const at = (along, across) => [cx + (cos * along - sin * across) * radius, cy + (sin * along + cos * across) * radius];
    if (choice === 0) { // corte em arco que passa raspando
      for (let k = 0; k < 10; k++) for (const wide of [0, 0.06, 0.12]) {
        const angle = -1 + (life * 1.6 - k * 0.05) * 1.6;
        const [one, two] = [angle, angle - 0.08].map((a) => at(Math.cos(a) * (1.4 + wide), Math.sin(a) * (1.4 + wide)));
        raster.line(...one, ...two, wide ? color : WHITE, fade * (1 - k / 10));
      }
    } else if (choice === 1) { // flecha que desvia do planeta
      const path = (s) => at(s, 0.35 + 1.05 * Math.exp(-s * s * 0.5));
      const s = -3.4 + life * 6.8;
      for (let k = 0; k < 8; k++) raster.line(...path(s - k * 0.1), ...path(s - k * 0.1 - 0.1), k < 2 ? WHITE : color, fade * (k < 5 ? 1.1 : 0.5));
    } else { // explosão: a onda se abre em volta do planeta
      const [ox, oy] = at(-2.6, 0);
      let last = null;
      for (let k = -10; k <= 10; k++) {
        const [x, y] = [ox + Math.cos(turn + k * 0.09) * life * radius * 5, oy + Math.sin(turn + k * 0.09) * life * radius * 5];
        const near = Math.hypot(x - cx, y - cy) < radius * 1.3;
        if (last && !near) raster.line(...last, x, y, k & 1 ? WHITE : color, fade);
        last = near ? null : [x, y];
      }
    }
  }
}

const SPIRIT = ['..###..', '.#####.', '.#o#o#.', '.#####.', '.#####.', '..####.', '...###.', '.....##'];
// Os três espíritos dançando em volta do planeta
function drawSpirits(raster, [cx, cy], radius, t) {
  const dot = Math.max(1, Math.round(radius * 0.075));
  for (let i = 0; i < 3; i++) {
    const angle = t * 1.1 + i * Math.PI * 2 / 3;
    const [x, y] = [cx + Math.cos(angle) * radius * 1.65, cy + Math.sin(angle) * radius * 0.7 + Math.sin(t * 3 + i * 2) * radius * 0.08];
    const mirror = Math.sin(angle) > 0;
    raster.glow(Math.round(x), Math.round(y), dot * 6, toRgb('#48d8b0'), 0.5);
    SPIRIT.forEach((line, row) => [...line].forEach((key, column) => {
      if (key === '.') return;
      for (let dy = 0; dy < dot; dy++) for (let dx = 0; dx < dot; dx++) raster.set(Math.round(x + ((mirror ? 6 - column : column) - 3.5) * dot) + dx, Math.round(y + (row - 4) * dot) + dy, key === 'o' ? [4, 30, 28] : row > 5 ? [130, 240, 205] : [214, 255, 240]);
    }));
  }
}

function drawStacks(raster, [cx, cy], radius, t) {
  for (let i = 0; i < 5; i++) {
    const angle = t * 0.9 + i * Math.PI * 2 / 5;
    const [x, y] = [cx + Math.cos(angle) * radius * 1.5, cy + Math.sin(angle) * radius * 0.62 + radius * 0.2];
    const size = Math.max(2, radius * 0.17) * (1 + Math.sin(angle) * 0.25);
    const path = SHIELD.map(([px, py]) => [x + px * size, y + py * size]);
    raster.fill(path, toRgb('#8fe0ff'), 0.6);
    path.forEach((point, index) => raster.line(...point, ...path[(index + 1) % path.length], WHITE, 0.9));
  }
}

export function drawPlanet(raster, { art, radius: wide }, spot, scale, clouds, t, lit, choice) {
  const radius = Math.max(2, Math.round(wide * scale));
  const far = wide * 4.7 * scale;
  if (spot[0] < -far || spot[1] < -far || spot[0] > raster.width + far || spot[1] > raster.height + far) return;
  const look = LOOKS[art];
  const beat = 0.5 + 0.5 * Math.sin(t * 1.4);
  if (lit) {
    raster.glow(...spot, Math.min(150, Math.round(wide * 4.4 * scale)), toRgb(look.aura), 0.5 + beat * 0.12);
    // Raios que giram devagar
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6 + t * 0.08;
      const long = radius * (2.7 + 0.5 * Math.sin(t * 1.1 + i * 1.9));
      raster.line(spot[0] + Math.cos(angle) * radius * 1.2, spot[1] + Math.sin(angle) * radius * 1.2, spot[0] + Math.cos(angle) * long, spot[1] + Math.sin(angle) * long, toRgb(look.ray), (at) => 0.34 * Math.max(0, 1 - at / (long - radius)));
    }
  }
  if (scale > 0.06) {
    if (art === 'swords') for (const tilt of [0.72, -0.72]) drawSword(raster, spot, scale, tilt, lit, t + (tilt > 0 ? 1.4 : 0));
    if (art === 'faith' || art === 'ghost') drawFaith(raster, spot, wide * 2.1 * scale, radius, lit, t, art === 'ghost');
    if (art === 'wind') drawWind(raster, spot, radius, lit, t, choice);
    if (art === 'iron') drawIron(raster, spot, radius, lit, t);
    if (art === 'battery') drawBattery(raster, spot, wide * 2 * scale, radius, lit, t);
    if (art === 'mind') drawMind(raster, spot, wide * 2.1 * scale, radius, lit, t);
    if (art === 'shield') drawShield(raster, spot, wide * 2.15 * scale, lit, t);
  }
  const winged = ['faith', 'ghost', 'iron', 'wind'].includes(art); // já têm o que girar
  if (radius > 5 && !winged) drawBelt(raster, spot, radius, t, lit, false, look);
  if (art !== 'swords' && (!winged || art === 'faith' || art === 'ghost') && radius > 3) raster.darken(...spot, radius + 2, 0.25); // o brasão se destaca do escudo
  drawSphere(raster, spot, radius, clouds, t, lit, art);
  if (radius > 5 && !winged) drawBelt(raster, spot, radius, t, lit, true, look);
  if (art === 'ghost' && lit && radius > 5) drawSpirits(raster, spot, radius, t);
  if (art === 'faith' && lit && radius > 5) drawStacks(raster, spot, radius, t);
  if (lit && radius > 5) for (let i = 0; i < 14; i++) { // faíscas subindo
    const life = (t * 0.35 + i * 0.173) % 1;
    raster.add(Math.round(spot[0] + ((i * 37) % 100 / 50 - 1) * radius * 1.5 + Math.sin(t * 2 + i) * 2), Math.round(spot[1] + radius * (1 - life * 3.4)), toRgb(i % 3 ? look.ray : '#ffe09a'), Math.sin(life * Math.PI));
  }
}
