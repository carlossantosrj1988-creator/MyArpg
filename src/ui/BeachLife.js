// A praia viva: capim, caranguejo, gaivota, areia no vento, respingo da chuva, pegada e o que boia no mar.
// Só desenho, e só o que está na tela. Nada aqui atrapalha nem ajuda na luta.
const P = 2;
const snap = (value) => Math.round(value / P) * P;
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const SHY = 120; // px: o caranguejo foge de quem chega mais perto que isso
const CRABS = 7, SPLASHES = 26, WISPS = 9, STEPS = 46;
const CRAB = [[0xa8442e, -4, -2, 8, 4], [0xd0684a, -3, -3, 6, 2], [0x1c1416, -2, -5, 1, 2], [0x1c1416, 1, -5, 1, 2]];

export class BeachLife {
  constructor(scene, map, fires) {
    Object.assign(this, { scene, map, fires, splashes: [], steps: [], walked: 0 });
    this.low = scene.add.graphics().setDepth(4.9); // no chão
    this.high = scene.add.graphics().setDepth(12.05); // por cima de todos
    this.crabs = Array.from({ length: CRABS }, (_, i) => ({ seed: i, gone: 0 }));
    this.gull = { wait: 3 };
  }

  update(t, delta, { x: left, y: top, width, height }) {
    const view = { left, top, right: left + width, bottom: top + height, width, height };
    this.low.clear(); this.high.clear();
    this.footprints(delta);
    this.rain(delta, view);
    this.grass(t, view);
    this.flotsam(t, view);
    this.crabsWalk(t, delta, view);
    this.wind(t, view);
    this.embers(t, view);
    this.gulls(t, delta, view);
  }

  dot(g, x, y, color, alpha = 1, w = 1, h = w) { g.fillStyle(color, alpha).fillRect(snap(x), snap(y), P * w, P * h); }

  // Pegadas de quem joga, que a areia vai apagando
  footprints(delta) {
    const { player } = this.scene;
    const last = this.last ?? player;
    const far = Math.hypot(player.x - last.x, player.y - last.y);
    if (!this.last || far > 200) this.last = { x: player.x, y: player.y };
    else if (far > 21) {
      const way = Math.atan2(player.y - last.y, player.x - last.x), side = this.walked++ % 2 ? 6 : -6;
      this.steps.push({ x: player.x - Math.sin(way) * side, y: player.y + 16 + Math.cos(way) * side * 0.5, age: 0 });
      if (this.steps.length > STEPS) this.steps.shift();
      this.last = { x: player.x, y: player.y };
    }
    for (const step of this.steps) { step.age += delta; const alpha = 0.42 * (1 - step.age / 9000); if (alpha > 0) { this.dot(this.low, step.x - 3, step.y, 0x3e382c, alpha, 4, 2); this.dot(this.low, step.x - 3, step.y + 3, 0xd0c8aa, alpha * 0.6, 4, 1); } }
  }

  // Cada gota que cai abre uma coroinha
  rain(delta, { left, top, width, height }) {
    while (this.splashes.length < SPLASHES) this.splashes.push({ x: left + Math.random() * width, y: top + Math.random() * height, age: -Math.random() * 500 });
    for (const one of this.splashes) {
      one.age += delta;
      if (one.age > 260) { Object.assign(one, { x: left + Math.random() * width, y: top + Math.random() * height, age: -Math.random() * 300 }); continue; }
      if (one.age < 0) continue;
      const p = one.age / 260, r = 2 + p * 8;
      for (const [dx, dy] of [[-1, 0], [1, 0], [-0.7, -0.45], [0.7, -0.45], [-0.6, 0.45], [0.6, 0.45]]) this.dot(this.low, one.x + dx * r, one.y + dy * r, 0xdce8ea, 0.65 * (1 - p));
      if (p < 0.5) this.dot(this.low, one.x, one.y - 5 * p * 4, 0xffffff, 0.8);
    }
  }

  // Capim na beira do barranco, curvando com o vento
  grass(t, { left, right, top }) {
    for (let i = Math.floor(left / 26); i <= right / 26; i++) {
      if (hash(i) < 0.36) continue;
      const x = i * 26 + hash(i + 0.3) * 18, y = this.map.cliff(x) + 2 + hash(i + 0.6) * 8;
      if (y < top - 30) continue;
      const gust = Math.sin(t * 1.9 - x / 130) * 0.5 + Math.sin(t * 4.3 + i) * 0.16 + 0.45;
      for (let blade = 0; blade < 5; blade++) {
        const tall = 6 + Math.floor(hash(i * 7 + blade) * 5), base = x + (blade - 2) * 4;
        for (let k = 0; k < tall; k++) this.dot(this.low, base + gust * k * k * 0.19 + (blade - 2) * k * 0.28, y - k * P, k > tall - 3 ? 0x8fa06a : k > 2 ? 0x5d7350 : 0x35463a, 1);
      }
    }
  }

  // Barril, caixote e tábua subindo e descendo nas ondas
  flotsam(t, { left, right }) {
    for (let i = Math.floor(left / 430) - 1; i <= right / 430 + 1; i++) {
      const x = i * 430 + hash(i + 9) * 300 + Math.sin(t * 0.3 + i) * 12, y = this.map.water(x) + 86 + hash(i + 4) * 60 + Math.sin(t * 1.4 + i * 2) * 5;
      const g = this.low, kind = Math.floor(hash(i + 2) * 3), tilt = Math.round(Math.sin(t * 1.1 + i) * 2);
      if (kind === 0) { this.dot(g, x - 12, y - 10, 0x6a4a30, 1, 12, 7); this.dot(g, x - 12, y - 10 + tilt, 0x8a6440, 1, 12, 2); for (const k of [-8, 6]) this.dot(g, x + k, y - 10, 0x3a3a40, 1, 1, 7); }
      if (kind === 1) { this.dot(g, x - 14, y - 12 + tilt, 0x5a432e, 1, 14, 9); this.dot(g, x - 14, y - 12 + tilt, 0x8a6a48, 1, 14, 2); this.dot(g, x - 14, y - 4 + tilt, 0x7a5a3a, 1, 14, 1); }
      if (kind === 2) { this.dot(g, x - 20, y - 4 + tilt, 0x7d6e5c, 1, 20, 2); this.dot(g, x - 20, y + tilt, 0x46392c, 1, 20, 1); }
      for (let k = -4; k <= 4; k++) this.dot(g, x + k * 6, y + 4 + Math.sin(t * 3 + k + i) * 2, 0xd6dedd, 0.75, 2, 1); // a água em volta
    }
  }

  // Anda de lado, para, e corre quando alguém chega. Sumiu da tela, volta em outro canto
  crabsWalk(t, delta, { left, right, top, bottom, width }) {
    const { player } = this.scene;
    for (const crab of this.crabs) {
      if (crab.x === undefined || crab.x < left - 260 || crab.x > right + 260) {
        crab.x = left + Math.random() * width + (crab.x === undefined ? 0 : (crab.x < left ? 1 : -1) * 120);
        const shore = this.map.water(crab.x);
        crab.y = shore - 20 - Math.random() * 90; crab.way = Math.random() < 0.5 ? -1 : 1; crab.wait = Math.random() * 2000;
      }
      const near = Math.hypot(player.x - crab.x, player.y - crab.y) < SHY;
      if (near) { crab.way = crab.x < player.x ? -1 : 1; crab.wait = -700; }
      crab.wait -= delta;
      const moving = crab.wait < 0;
      if (crab.wait < -900) { crab.wait = 600 + Math.random() * 2200; if (Math.random() < 0.5) crab.way *= -1; }
      if (moving) crab.x += crab.way * delta * (near ? 0.17 : 0.035);
      if (crab.y < top - 20 || crab.y > bottom + 20) continue;
      const y = Math.min(crab.y, this.map.water(crab.x) - 6) - (moving ? Math.abs(Math.sin(t * 22 + crab.seed)) * 2 : 0);
      const step = moving ? Math.floor(t * (near ? 26 : 12) + crab.seed) % 2 : 0;
      this.dot(this.low, crab.x - 10, y + 5, 0x000000, 0.25, 10, 1);
      for (const side of [-1, 1]) {
        for (let leg = 0; leg < 3; leg++) this.dot(this.low, crab.x + side * (9 + leg % 2 * 2) - 1, y - 2 + leg * 3 + (step === leg % 2 ? 1 : 0), 0x7a2e22);
        const claw = near ? 10 : 6 + Math.round(Math.sin(t * 2 + crab.seed) * 1.5); // de garra para cima quando foge
        this.dot(this.low, crab.x + side * 11 - 2, y - claw, 0xd0684a, 1, 2, 3);
      }
      for (const [color, x, dy, w, h] of CRAB) this.dot(this.low, crab.x + x * P, y + dy * P, color, 1, w, h);
    }
  }

  // Fiapos de areia correndo no vento
  wind(t, { left, top, width, height }) {
    for (let i = 0; i < WISPS; i++) {
      const speed = 210 + hash(i) * 190, span = width + 360;
      const x = left - 180 + ((hash(i + 3) * span + t * speed - left * 0.15) % span + span) % span, y = top + hash(i + Math.floor((hash(i + 3) * span + t * speed - left * 0.15) / span) * 3.3) * height;
      if (y < this.map.cliff(x) + 10 || y > this.map.water(x) - 20) continue;
      for (let k = 0; k < 15; k++) this.dot(this.high, x - k * 7, y + Math.sin(k * 0.45 + t * 5 + i) * 5, 0xe2dabc, 0.42 * (1 - k / 15), 3, 1);
    }
  }

  // Fagulhas das fogueiras, levadas pelo vento
  embers(t, { left, right }) {
    this.fires.forEach(({ x, y }, n) => {
      if (x < left - 90 || x > right + 90) return;
      for (let i = 0; i < 9; i++) { const p = (t * 0.42 + i / 9 + n * 0.3) % 1; this.dot(this.high, x + Math.sin(i * 3.1 + t * 2) * 12 + p * p * 62, y - 18 - p * 104, p < 0.5 ? 0xffd06a : 0xff7a2c, 1 - p, p < 0.4 ? 2 : 1); }
    });
  }

  // De vez em quando uma gaivota cruza a tela, com a sombra no chão
  gulls(t, delta, { left, right, top, height }) {
    const { gull } = this;
    if (gull.x === undefined) {
      if ((gull.wait -= delta / 1000) > 0) return;
      gull.way = Math.random() < 0.5 ? -1 : 1; gull.x = gull.way > 0 ? left - 60 : right + 60; gull.y = top + height * (0.15 + Math.random() * 0.5); gull.count = 1 + Math.floor(Math.random() * 3);
    }
    gull.x += gull.way * delta * 0.27;
    if (gull.way > 0 ? gull.x > right + 160 : gull.x < left - 160) { gull.x = undefined; gull.wait = 6 + Math.random() * 9; return; }
    for (let i = 0; i < gull.count; i++) {
      const x = gull.x - gull.way * i * 44, y = gull.y + (i % 2 ? 26 : 0) + Math.sin(t * 1.3 + i) * 8, flap = Math.sin(t * 9 + i * 1.7);
      for (let k = 1; k < 8; k++) for (const side of [-1, 1]) {
        const rise = flap * k * 1.7 - (k > 4 ? (k - 4) * flap * 1.1 : 0);
        this.dot(this.low, x + 24 + side * k * 4, y + 92, 0x000000, 0.2, 2, 1);
        this.dot(this.high, x + side * k * 4, y - rise, k > 5 ? 0x3a4048 : 0xdfe6e8, 1, 2, k < 3 ? 2 : 1);
      }
      this.dot(this.high, x - 6, y - 2, 0xf4f8f8, 1, 6, 3); this.dot(this.high, x + gull.way * 8, y - 3, 0xf4f8f8, 1, 2, 2); this.dot(this.high, x + gull.way * 12, y - 2, 0xffb02a, 1, 1, 1);
    }
  }
}
