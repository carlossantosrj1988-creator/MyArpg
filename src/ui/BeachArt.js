import { BeachLife } from './BeachLife.js';
import { BEACH_PROPS, SKIN_SCALE } from '../config/monsterSkins.js';

// O cenário da praia: só desenho, não mexe em nada da luta. Tempo ruim, neblina e mar mexendo.
const P = 4; // lado do bloco do chão
const CHUNK = 128; // blocos por pedaço do chão
const WIDE = CHUNK * P;
const AHEAD = 1000; // o chão é pintado um pouco antes de aparecer
const SAND = [[0x76, 0x71, 0x60], [0x8a, 0x84, 0x6e], [0x9b, 0x94, 0x7a], [0xa8, 0xa1, 0x86]];
const WET = [[0x4f, 0x50, 0x4a], [0x5e, 0x5e, 0x54], [0x6c, 0x69, 0x5b]];
const SHOAL = [[0x4a, 0x5f, 0x66], [0x56, 0x6c, 0x71], [0x63, 0x79, 0x7b]]; // água rasa
const SEA = [[0x1c, 0x2a, 0x36], [0x23, 0x35, 0x42], [0x2c, 0x41, 0x4e], [0x3a, 0x52, 0x5d]];
const ROCK = [[0x24, 0x24, 0x26], [0x33, 0x33, 0x33], [0x45, 0x44, 0x40], [0x58, 0x56, 0x4e]];
const BUSH = [[0x14, 0x1b, 0x1c], [0x1e, 0x29, 0x27], [0x2a, 0x38, 0x32], [0x38, 0x49, 0x3e]];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((value) => value / 16 - 0.47);

const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => {
  const [i, j] = [Math.floor(x), Math.floor(y)], [u, v] = [x - i, y - j];
  const [a, b] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)];
  const top = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * a, low = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * a;
  return top + (low - top) * b;
};
const pick = (tones, value) => tones[Math.max(0, Math.min(tones.length - 1, Math.floor(value * tones.length)))];

// Enfeites pequenos, pintados direto no chão: [cor, x, y, largura, altura], em blocos
const LITTLE = {
  shell: [['#3c3a34', -1, 1, 3, 1], ['#d8c8b8', -1, -1, 3, 2], ['#a88a84', 0, -1, 1, 2]],
  bone: [['#3c3a34', -3, 1, 7, 1], ['#cfc8b0', -3, 0, 7, 1], ['#cfc8b0', -4, -1, 2, 1], ['#cfc8b0', 3, -1, 2, 1], ['#e4dec8', -2, 0, 3, 1]],
  weed: [['#2c3a30', -3, 0, 6, 2], ['#42543e', -2, -1, 3, 2], ['#42543e', 1, 1, 4, 1], ['#56694c', -1, 0, 2, 1]],
  plank: [['#35312b', -6, 1, 12, 2], ['#64574a', -6, -1, 12, 2], ['#7d6e5c', -5, -1, 7, 1], ['#35312b', 1, -1, 1, 2]],
  pebble: [['#4a4a46', -1, 1, 3, 1], ['#7d817c', -1, 0, 3, 1], ['#969a92', 0, -1, 1, 1]],
  skull: [['#35312b', -2, 2, 5, 1], ['#d4ccb2', -2, -2, 5, 3], ['#d4ccb2', -1, 1, 3, 1], ['#1c1a1e', -1, -1, 1, 1], ['#1c1a1e', 1, -1, 1, 1]],
  net: [['#5a5a4a', -6, -2, 12, 1], ['#5a5a4a', -6, 0, 12, 1], ['#5a5a4a', -5, 2, 11, 1], ['#4a4a3e', -5, -2, 1, 5], ['#4a4a3e', -2, -2, 1, 5], ['#4a4a3e', 1, -2, 1, 5], ['#4a4a3e', 4, -2, 1, 5], ['#a88a54', 6, 0, 2, 2]]
};

export class BeachArt {
  constructor(scene, map) {
    Object.assign(this, { scene, map, time: 0 });
    this.chunks = new Map();
    this.serial = 0;
    this.sea = scene.add.graphics().setDepth(1);
    this.build();
    this.weather();
    scene.events.once('shutdown', () => this.destroy());
    for (let i = 0; i < 4; i++) this.paint(i);
  }

  get camera() { return this.scene.cameras.main; }

  prop(name, x, y, depth, flip = false) {
    const { cell, names, feet } = BEACH_PROPS;
    const view = this.scene.add.image(x, y, 'beach-props', names.indexOf(name)).setOrigin(0.5, 0.5 + feet[name] / cell).setScale(SKIN_SCALE).setFlipX(flip).setDepth(depth);
    return view;
  }

  build() {
    this.scene.textures.get('beach-props').setFilter(Phaser.Textures.FilterMode.NEAREST);
    const { solids, gate } = this.map;
    this.props = solids.map(({ kind, x, y, w, h }, i) => {
      const view = this.prop(kind, x, y + h * 0.35, 4, i % 2 > 0);
      if (kind.startsWith('rock')) view.setScale(SKIN_SCALE * w / 82);
      return view;
    });
    this.fires = solids.filter(({ kind }) => kind === 'pit').map(({ x, y }) => ({ x, y }));
    this.gate = this.prop('gate', gate.x, gate.y, 4);
    this.door = this.prop('door', gate.x, gate.y, 4.1);
    this.torches = [-1, 1].map((side) => ({ x: gate.x + side * 74, y: gate.y - 70 }));
    this.flames = this.scene.add.graphics().setDepth(4.2);
    this.life = new BeachLife(this.scene, this.map, this.fires);
  }

  // Sobe e some atrás da trave: o pedaço que passou dela é cortado
  openGate() {
    const { door } = this;
    const from = door.y, { cell } = BEACH_PROPS;
    this.scene.tweens.addCounter({ from: 0, to: 46, duration: 1900, ease: 'Sine.easeInOut', onUpdate: (tween) => {
      const up = Math.round(tween.getValue());
      door.setY(from - up * SKIN_SCALE).setCrop(0, 42 + up, cell, cell);
    } });
  }

  // Um pedaço do chão, da terra de cima até o mar
  paint(index) {
    const { map } = this;
    if (this.chunks.has(index) || index < 0 || index * WIDE >= map.width) return;
    const tall = Math.ceil(map.height / P);
    const key = `beach-${index}-${++this.serial}`;
    const texture = this.scene.textures.createCanvas(key, CHUNK, tall);
    const image = texture.context.createImageData(CHUNK, tall);
    const pixels = image.data;
    const seed = map.seed % 9999;
    for (let column = 0; column < CHUNK; column++) {
      const gx = index * CHUNK + column, x = gx * P;
      const edge = map.cliff(x) + (noise(x / 26, seed) - 0.5) * 14, shore = map.water(x) + (noise(x / 34, seed + 5) - 0.5) * 16;
      const shoal = map.shallow(x) ? 120 * Math.min(1, this.inside(x)) : 0;
      for (let row = 0; row < tall; row++) {
        const y = row * P;
        const grain = BAYER[(row & 3) * 4 + (gx & 3)] * 0.3;
        let color;
        if (y < edge - 46) color = pick(BUSH, noise(x / 42, y / 30 + seed) * 0.75 + noise(x / 13, y / 11) * 0.42 - 0.12 - Math.min(0.3, (edge - 46 - y) / 900) + grain);
        else if (y < edge) { // o barranco: pedra em camadas, clara em cima
          const down = (y - edge + 46) / 46;
          color = pick(ROCK, 0.92 - down * 0.72 + (noise(x / 17, y / 30 + seed) - 0.5) * 0.5 + (noise(x / 7, seed) - 0.5) * 0.3 + grain);
        } else if (y < shore - shoal) {
          const near = shore - shoal - y;
          const damp = near + (noise(x / 50, y / 30 + seed + 30) - 0.5) * 60;
          const pool = noise(x / 110 + 40, y / 70 + seed) > 0.85; // poças
          if (pool) color = pick(WET, 0.1 + noise(x / 20, y / 9) * 0.5 + grain).map((value, i) => value + i * 7);
          else if (damp < 74) color = pick(WET, damp / 80 + grain);
          else {
            const ripple = Math.sin(y / 7 + Math.sin(x / 60) * 3 + noise(x / 40, y / 40) * 6) * 0.07;
            const shadow = y - edge < 26 ? -0.34 * (1 - (y - edge) / 26) : 0;
            color = pick(SAND, 0.3 + noise(x / 90, y / 60 + seed) * 0.45 + noise(x / 15, y / 12) * 0.2 + ripple + shadow + grain);
          }
        } else if (y < shore + 34) color = pick(SHOAL, 0.78 - (y - shore + shoal) / (shoal + 34) * 0.7 + (noise(x / 24, y / 10 + seed) - 0.5) * 0.4 + grain);
        else color = pick(SEA, 0.86 - Math.min(0.75, (y - shore - 34) / 330) + (noise(x / 50, y / 12 + seed) - 0.5) * 0.5 + grain);
        const at = (row * CHUNK + column) * 4;
        pixels[at] = color[0]; pixels[at + 1] = color[1]; pixels[at + 2] = color[2]; pixels[at + 3] = 255;
      }
    }
    texture.context.putImageData(image, 0, 0);
    for (const { kind, x, y, flip } of map.decor) {
      const left = Math.round(x / P) - index * CHUNK;
      if (left < -10 || left > CHUNK + 10) continue;
      for (const [color, dx, dy, w, h] of LITTLE[kind]) { texture.context.fillStyle = color; texture.context.fillRect(left + (flip ? -dx - w : dx), Math.round(y / P) + dy, w, h); }
    }
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.chunks.set(index, this.scene.add.image(index * WIDE, 0, key).setOrigin(0).setScale(P).setDepth(0));
  }
  // 0 na ponta do pedaço de água rasa, 1 no meio: o raso começa e acaba aos poucos
  inside(x) { const { start, length } = this.map.pieceAt(x); return Math.min(x - start, start + length - x) / 130; }

  // Nuvens de neblina repetidas em camadas, um véu nas bordas da tela, e chuvisco
  weather() {
    const { scene } = this;
    if (!scene.textures.exists('beach-fog')) {
      const size = 128;
      const texture = scene.textures.createCanvas('beach-fog', size, size);
      const image = texture.context.createImageData(size, size);
      const loop = (x, y, k) => { // emenda sem marca
        const [u, v] = [x / size, y / size], n = (a, b) => noise((u + a) * k + 7, (v + b) * k + 3);
        return (n(0, 0) * (1 - u) + n(-1, 0) * u) * (1 - v) + (n(0, -1) * (1 - u) + n(-1, -1) * u) * v;
      };
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const thick = Math.max(0, (loop(x, y, 4) * 0.65 + loop(x, y, 9) * 0.35 - 0.42) * 2.6) + BAYER[(y & 3) * 4 + (x & 3)] * 0.12;
        const at = (y * size + x) * 4;
        pixelsSet(image.data, at, 0xc4, 0xcd, 0xd0, Math.round(Math.max(0, Math.min(3, Math.floor(thick * 4))) / 3 * 255));
      }
      texture.context.putImageData(image, 0, 0); texture.refresh(); texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
      const veil = scene.textures.createCanvas('beach-veil', 200, 90); // claro nas bordas e limpo no meio, onde a luta acontece
      const edge = veil.context.createImageData(200, 90);
      for (let y = 0; y < 90; y++) for (let x = 0; x < 200; x++) {
        const far = Math.hypot((x - 99.5) / 100, (y - 44.5) / 62);
        const thick = Math.max(0, Math.min(1, (far - 0.6) * 1.5)) + BAYER[(y & 3) * 4 + (x & 3)] * 0.16;
        pixelsSet(edge.data, (y * 200 + x) * 4, 0xa9, 0xb4, 0xba, far < 0.6 ? 0 : Math.round(Math.max(0, Math.floor(thick * 6)) / 6 * 150));
      }
      veil.context.putImageData(edge, 0, 0); veil.refresh(); veil.setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
    this.fog = [{ alpha: 0.2, speed: 16, drift: 1, scale: 6 }, { alpha: 0.13, speed: 34, drift: 1.25, scale: 9 }].map((layer) => ({
      ...layer, view: scene.add.tileSprite(0, 0, 10, 10, 'beach-fog').setOrigin(0).setScrollFactor(0).setDepth(12.1).setAlpha(layer.alpha).setTileScale(layer.scale)
    }));
    this.veil = scene.add.image(0, 0, 'beach-veil').setOrigin(0).setScrollFactor(0).setDepth(12.2);
    this.rain = scene.add.graphics().setScrollFactor(0).setDepth(12.3);
  }

  update(delta) {
    this.time += delta;
    const { camera, map } = this;
    const { x: left, y: top, width, height } = camera.worldView.width ? camera.worldView : { x: camera.scrollX, y: camera.scrollY, width: camera.width, height: camera.height };
    const t = this.time / 1000;
    // No máximo um pedaço de chão por quadro, e os que ficaram longe somem
    const [first, last] = [Math.floor((left - AHEAD) / WIDE), Math.floor((left + width + AHEAD) / WIDE)];
    for (let i = Math.floor(left / WIDE); i <= last; i++) if (!this.chunks.has(i) && i >= 0 && i * WIDE < map.width) { this.paint(i); if ((i + 1) * WIDE > left + width) break; }
    if (!this.chunks.has(first + 1)) this.paint(first + 1);
    for (const [index, view] of this.chunks) if (index < first - 1 || index > last + 1) { this.scene.textures.remove(view.texture.key); view.destroy(); this.chunks.delete(index); }

    const g = this.sea.clear();
    const snap = (value) => Math.round(value / P) * P;
    const start = snap(left) - P;
    for (let x = start; x < left + width + P; x += P) { // a espuma vai e volta na areia
      const shore = map.water(x) + (noise(x / 34, map.seed % 9999 + 5) - 0.5) * 16;
      if (shore - 90 > top + height) continue;
      const reach = Math.sin(t * 0.9 + x / 260) * 15 + Math.sin(t * 1.7 + x / 71) * 5;
      const y = snap(shore - 8 - reach);
      g.fillStyle(0x5f777c, 0.55).fillRect(x, y, P, snap(shore - y) + P * 2);
      g.fillStyle(0xd6dedd, (x / P + Math.floor(t * 3)) % 7 ? 0.95 : 0.4).fillRect(x, y, P, P);
      if ((x / P) % 3) g.fillStyle(0xaebcbd, 0.5).fillRect(x, y + P * 2, P, P);
      for (let k = 1; k < 5; k++) { // cristas lá fora
        const wave = Math.sin(x / (60 + k * 17) + t * (0.8 + k * 0.13) + k * 2);
        if (wave > 0.35) g.fillStyle(0x6d868c, 0.28 + wave * 0.2).fillRect(x, snap(shore + 20 + k * 52 - ((t * 14 + k * 9) % 26) + wave * 7), P, P);
      }
    }
    this.burn(t, left, width);
    this.life.update(t, delta, { x: left, y: top, width, height });

    for (const { view, speed, drift, scale } of this.fog) {
      if (view.width !== width || view.height !== height) view.setSize(width, height);
      view.tilePositionX = Math.round((left * drift + this.time * speed / 1000) / scale); view.tilePositionY = Math.round((top * drift + Math.sin(t * 0.2) * 20) / scale);
    }
    this.veil.setDisplaySize(width, height);
    this.rain.clear().fillStyle(0xc8d8de, 0.3);
    for (let i = 0; i < 46; i++) {
      const speed = 520 + i % 5 * 70;
      const y = (i * 97 + t * speed) % (height + 40) - 20;
      this.rain.fillRect(Math.round(((i * 173 - t * 90 - y * 0.18 - left * 0.9) % width + width) % width), Math.round(y), 2, 10 + i % 3 * 4);
    }
  }

  // Fogueiras e tochas: as únicas luzes quentes da praia
  burn(t, left, width) {
    const g = this.flames.clear();
    const flame = (x, y, size, seed) => {
      if (x < left - 80 || x > left + width + 80) return;
      g.fillStyle(0xff9a3c, 0.07 + 0.02 * Math.sin(t * 9 + seed)).fillCircle(x, y, size * 7).fillCircle(x, y, size * 4);
      for (let i = 0; i < 9; i++) {
        const life = (t * 1.5 + i / 9 + seed) % 1;
        const wide = (1 - life) * size * 1.1;
        g.fillStyle([0xfff0b0, 0xffc62a, 0xff7a2c, 0xa83a24][Math.floor(life * 4)], 1);
        g.fillRect(Math.round((x + Math.sin(i * 2.4 + t * 5) * wide * 0.7) / P) * P - P, Math.round((y - life * size * 3) / P) * P, P * (life < 0.5 ? 2 : 1), P * (life < 0.5 ? 2 : 1));
      }
    };
    this.fires.forEach(({ x, y }, i) => flame(x, y - 4, 13, i * 0.37));
    this.torches.forEach(({ x, y }, i) => flame(x, y, 6, i * 0.5));
  }

  destroy() {
    for (const view of this.chunks.values()) this.scene.textures.remove(view.texture.key);
    this.chunks.clear();
  }
}
function pixelsSet(data, at, r, g, b, a) { data[at] = r; data[at + 1] = g; data[at + 2] = b; data[at + 3] = a; }
