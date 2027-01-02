import { BEAM } from '../config/afflictions.js';
import { drawRunes } from './fireRunes.js';

const P = 2; // um ponto do desenho, como nos personagens
const snap = (value) => Math.round(value / P) * P;
const TONES = { white: 0xffffff, pale: 0xfff0a0, gold: 0xffb02a, fire: 0xff5a1a, dark: 0x9a1e10, smoke: 0x33201e };
const RUNE = { halo: 0xe8581a, ink: 0xffe890, glow: 0xffffff, tip: 0xffffff, ash: 0xffb02a };
const DEEP = [0x6e120c, 0x86180c, 0xa4240e, 0x86180c]; // a brasa de dentro, onde as runas são escritas
const BURN = 380; // ms de cada labareda no corpo de quem queima
const MOST = 40; // corpos com labareda ao mesmo tempo

const sunRoom = (c) => 6 + c * 10; // o espaço do sol da mão

// O fogo da Piromante: o Feixe Solar, o Manto, as labaredas de quem está queimando e as pegadas de brasa. Só desenho.
export class FlameArt {
  constructor(scene, fx) {
    Object.assign(this, { scene, fx, time: 0, steps: [], sparks: [], walked: 0 });
    this.low = scene.add.graphics().setDepth(5.5); // no chão
    this.high = scene.add.graphics().setDepth(11.6); // por cima dos corpos
  }

  dot(g, x, y, color, size = 1, alpha = 1) { g.fillStyle(color, alpha).fillRect(snap(x - size * P / 2), snap(y - size * P / 2), size * P, size * P); }

  update(delta, flames, afflictions) {
    this.time += delta;
    this.low.clear(); this.high.clear();
    this.footprints(delta);
    if (flames.mantle) this.mantle(flames.mantle);
    if (flames.beam) this.beam(flames.beam); else this.power = 0;
    this.burning(afflictions, delta);
    this.sparks = this.sparks.filter((one) => {
      one.age += delta;
      if (one.age > one.life) return false;
      const p = one.age / one.life;
      one.x += one.dx * delta / 1000; one.y += one.dy * delta / 1000; one.dy += 60 * delta / 1000;
      this.dot(this.high, one.x, one.y, p < 0.35 ? TONES.pale : p < 0.7 ? TONES.gold : TONES.fire, p < 0.5 ? 2 : 1);
      return true;
    });
  }

  spark(x, y, power = 60) { if (this.sparks.length < 90) { const way = Math.random() * Math.PI * 2; this.sparks.push({ x, y, dx: Math.cos(way) * power, dy: Math.sin(way) * power - 50, age: 0, life: 260 + Math.random() * 320 }); } }

  // Feixe Solar. Sem carga: um raio reto e fino, com foguinho correndo pela borda.
  // Com carga: mais largo, a borda ondula, as chamas crescem, e no fim ele serpenteia com labaredas soltas em volta
  beam({ angle, length, hits, charges }) {
    const { x, y: ground } = this.scene.player;
    const y = ground - 8, t = this.time / 1000, low = this.low, high = this.high;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    this.power = (this.power ?? 0) + (charges / BEAM.charges - (this.power ?? 0)) * 0.08; // cresce sem pular
    const c = this.power, wild = c * c;
    const half = 3 + c * 13;
    const bend = (d) => (Math.sin(d * 0.05 - t * 13) * 6 + Math.sin(d * 0.12 - t * 23) * 3) * wild * Math.min(1, d / 90);
    const at = (d, side) => [x + cos * d - sin * side, y + sin * d + cos * side];
    const put = (g, d, side, color, size, alpha) => this.dot(g, ...at(d, side), color, size, alpha);
    const from = 24, step = 4;
    for (let d = from; d < length; d += 16) this.dot(low, x + cos * d, ground + 14 + sin * d, TONES.gold, 8 + c * 9, 0.09 + c * 0.05); // luz no chão
    // A borda: chamas inclinadas para a frente, que correm pelo raio
    for (let d = from; d < length; d += step) {
      const open = Math.min(1, (d - from) / 30 + 0.35), mid = bend(d);
      for (const side of [-1, 1]) {
        const run = Math.sin(d * 0.21 - t * 15 + side) * 0.6 + Math.sin(d * 0.083 - t * 9 - side * 2) * 0.4;
        const rage = Math.sin(d * 0.37 - t * 27 + side * 3) * 0.5 * c;
        const tall = Math.max(0, run + rage + 0.15 + c * 0.35) * (4 + c * 15) * open;
        for (let h = 0; h < tall; h += 3) {
          const k = h / tall;
          put(high, d + h * 0.8, mid + side * (half * open + h), k < 0.3 ? TONES.gold : k < 0.7 ? TONES.fire : TONES.dark, k < 0.5 ? 2 : 1);
        }
      }
    }
    // O raio: faixas de cor de fogo correndo por dentro, e o miolo claro
    const bands = [TONES.fire, 0xff7a1e, TONES.gold, 0xffd24a, TONES.gold, 0xff7a1e];
    const room = Math.max(0, Math.min(1, (c - 0.12) / 0.2)); // o miolo claro se abre e vira a moldura da brasa
    for (const [layer, wide] of [[0, 1], [1, 0.84], [2, 0.34 + room * 0.4], ...(room ? [[3, room * 0.62]] : [])]) for (let d = from; d < length; d += step) {
      const open = Math.min(1, (d - from) / 30 + 0.35), flow = Math.floor(d / 11 - t * 22);
      const color = layer === 0 ? TONES.fire : layer === 1 ? bands[((flow % 6) + 6) % 6] : layer === 3 ? DEEP[((Math.floor(d / 9 - t * 9) % 4) + 4) % 4] : c > 0.45 ? TONES.white : TONES.pale;
      put(high, d, bend(d), color, Math.max(1, Math.round((half * (1 + Math.sin(d * 0.16 - t * 18) * 0.12 * c)) * open * wide * 2 / P)));
    }
    // Por dentro, as runas: uma faísca escreve, a runa acende e se desfaz. Mais carga, mais runas e maiores (Carlos)
    drawRunes((d, side, tone, size) => put(high, d, bend(d) + side, RUNE[tone], size), { t, from: from + sunRoom(c), to: length - half, power: c, tall: half * 0.52, grain: P });
    // Labaredas que se soltam e giram em volta, só com bastante carga
    if (c > 0.3) for (let i = 0; i < Math.round(c * 22); i++) {
      const d = from + ((i * 71 + t * 330) % Math.max(1, length - from)), spin = Math.sin(d * 0.06 - t * 10 + (i % 2) * Math.PI);
      put(high, d, bend(d) + spin * (half + 9 + c * 9), i % 3 ? TONES.gold : TONES.pale, spin > 0 ? 2 : 1);
    }
    // O sol na mão dela
    const sun = 5 + c * 7 + Math.sin(t * 20) * (0.6 + c);
    for (let i = 0; i < 8; i++) { const way = i / 8 * Math.PI * 2 + t * 3; for (let r = sun; r < sun + 4 + c * 7; r += 3) this.dot(high, x + cos * 20 + Math.cos(way) * r, y + sin * 20 + Math.sin(way) * r, TONES.gold, 1); }
    for (const [grow, color] of [[1, TONES.fire], [0.72, TONES.gold], [0.42, TONES.white]]) high.fillStyle(color, 1).fillCircle(snap(x + cos * 20), snap(y + sin * 20), sun * grow);
    // Onde ele bate, e onde atravessa
    const end = at(length, bend(length));
    for (const [grow, color] of [[1, TONES.fire], [0.66, TONES.gold], [0.34, TONES.white]]) high.fillStyle(color, 1).fillCircle(snap(end[0]), snap(end[1]), (half + 4 + Math.sin(t * 31) * 2) * grow);
    for (const enemy of hits) if (Math.random() < 0.15 + c * 0.4) this.spark(enemy.x, enemy.y - 12, 70 + c * 70);
  }

  // O chão em brasa até onde ele alcança, e chamas altas na beirada e em volta dela
  mantle({ radius }) {
    const { x, y } = this.scene.player;
    const t = this.time / 1000;
    const g = this.low;
    g.fillStyle(TONES.fire, 0.13 + Math.sin(t * 5) * 0.03).fillEllipse(x, y + 8, radius * 2, radius * 2 * 0.92);
    for (let i = 0; i < 34; i++) { // brasas no chão, girando devagar
      const way = i * 2.4 + t * 0.35, far = radius * Math.sqrt((i * 0.618) % 1);
      this.dot(g, x + Math.cos(way) * far, y + 8 + Math.sin(way) * far * 0.92, (i + Math.floor(t * 7)) % 4 ? TONES.fire : TONES.gold, i % 3 ? 1 : 2, 0.75);
    }
    const count = Math.round(radius * 0.5);
    for (let i = 0; i < count; i++) {
      const way = i / count * Math.PI * 2 + Math.sin(t * 0.7) * 0.1;
      const [fx, fy] = [x + Math.cos(way) * radius, y + 8 + Math.sin(way) * radius * 0.92];
      this.tongue(Math.sin(way) > 0 ? this.high : g, fx, fy, 24 + Math.sin(t * 11 + i * 1.9) * 9, i, t);
    }
    for (let i = 0; i < 6; i++) this.tongue(i % 2 ? this.high : g, x + Math.cos(i * 1.05 + t * 2) * 15, y + 12 + Math.sin(i * 1.05 + t * 2) * 7, 22 + Math.sin(t * 13 + i * 2) * 7, i + 3, t);
  }

  tongue(g, x, y, tall, seed, t) {
    for (let h = 0; h < tall; h += 3) {
      const part = h / tall;
      this.dot(g, x + Math.sin(h * 0.25 - t * 12 + seed) * 2.5 * part, y - h, part < 0.25 ? TONES.pale : part < 0.55 ? TONES.gold : part < 0.8 ? TONES.fire : TONES.dark, Math.max(1, Math.round(4.4 * (1 - part))));
    }
  }

  burning(afflictions, delta) {
    let shown = 0;
    for (const enemy of afflictions.sick) {
      if (!enemy.active || enemy.asleep || !afflictions.getDps(enemy) || ++shown > MOST) continue;
      enemy.flare = (enemy.flare ?? 0) - delta;
      if (enemy.flare > 0) continue;
      enemy.flare = BURN * (0.55 + Math.random() * 0.2);
      const scale = enemy.type.scale ?? 1, lit = afflictions.isIgnited(enemy);
      this.fx.play('burn', Math.random() < 0.5 ? 'a' : 'b', enemy.x + (Math.random() - 0.5) * 16 * scale, enemy.y + 12 - Math.random() * 12 * scale, { time: BURN, scale: (lit ? 1 : 0.66) * Math.min(2, scale), follow: enemy, depth: 11.4, flip: false });
    }
  }

  // Por onde ela passa fica brasa, que apaga
  footprints(delta) {
    const { player } = this.scene;
    this.last ??= { x: player.x, y: player.y };
    const far = Math.hypot(player.x - this.last.x, player.y - this.last.y);
    if (far > 21) {
      const way = Math.atan2(player.y - this.last.y, player.x - this.last.x), side = this.walked++ % 2 ? 6 : -6;
      if (far < 200) this.steps.push({ x: player.x - Math.sin(way) * side, y: player.y + 16 + Math.cos(way) * side * 0.5, age: 0 });
      if (this.steps.length > 26) this.steps.shift();
      this.last = { x: player.x, y: player.y };
    }
    for (const step of this.steps) {
      step.age += delta;
      const left = 1 - step.age / 2600;
      if (left <= 0) continue;
      this.dot(this.low, step.x, step.y, left > 0.6 ? TONES.gold : left > 0.3 ? TONES.fire : TONES.dark, left > 0.5 ? 3 : 2, left);
      if (left > 0.7) this.dot(this.low, step.x, step.y - (1 - left) * 50, TONES.gold, 1, left);
    }
  }
}
