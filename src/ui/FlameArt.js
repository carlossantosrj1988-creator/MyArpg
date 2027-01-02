import { BEAM } from '../config/afflictions.js';
import { SUPPORT_RULES } from '../config/supports.js';
import { drawRunes } from './fireRunes.js';

const P = 2; // um ponto do desenho, como nos personagens
const snap = (value) => Math.round(value / P) * P;
const TONES = { white: 0xffffff, pale: 0xfff0a0, gold: 0xffb02a, fire: 0xff5a1a, dark: 0x9a1e10, smoke: 0x33201e };
const RUNE = { ink: 0xffe890, glow: 0xffffff, tip: 0xffffff, ash: 0xffb02a };
const DEEP = 0x7a160c; // a brasa de dentro, onde as runas são escritas
const BURN = 380; // ms de cada labareda no corpo de quem queima
const MOST = 40; // corpos com labareda ao mesmo tempo

const sunRoom = (c) => 5 + c * 4; // o espaço do sol da mão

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
  // Com carga: mais largo na medida, a borda ondula e as chamas crescem. Limpo de propósito: o Carlos achou a 0.89 poluída
  beam({ rays, hits, charges, spin }) {
    this.power = (this.power ?? 0) + (charges / BEAM.charges - (this.power ?? 0)) * 0.08; // cresce sem pular
    for (const ray of [...rays].reverse()) this.ray(ray); // os do Prisma por baixo
    this.sun();
    if (spin) this.sweep(rays);
    for (const enemy of hits) if (Math.random() < 0.1 + this.power * 0.08) this.spark(enemy.x, enemy.y - 12, 70);
  }

  // Farol: o feixe varre o inimigo, e a passagem aparece como 3 golpes, um ao entrar, um no meio e um ao sair (Carlos).
  // Vale para quem está perto e para quem está longe. Só desenho: o dano continua escorrendo
  sweep(rays) {
    const now = new Map();
    for (const [index, { x, y, angle, hits, child }] of rays.entries()) if (!child) for (const enemy of hits) {
      const side = (enemy.y - y) * Math.cos(angle) - (enemy.x - x) * Math.sin(angle);
      const part = Math.min(2.999, Math.max(0, (1 - side / (BEAM.width + enemy.type.radius)) / 2 * SUPPORT_RULES.lighthouse.strikes));
      now.set(enemy, `${index}-${Math.floor(part)}`);
    }
    for (const [enemy, key] of now) if (this.swept?.get(enemy) !== key) {
      const scale = Math.min(1.5, enemy.type.scale ?? 1);
      this.fx.play('hit', 'gold', enemy.x + (Math.random() - 0.5) * 14, enemy.y - 12 * scale + (Math.random() - 0.5) * 12, { time: 260, scale: 0.72 * scale, angle: Math.floor(Math.random() * 4) * Math.PI / 2 });
      for (let i = 0; i < 2; i++) this.spark(enemy.x, enemy.y - 12, 90);
    }
    this.swept = now;
  }

  // Um feixe. child: nasceu do Prisma, mais fino e sem runas
  ray({ x, y: ground, angle, length, child }) {
    const y = ground - 8, t = this.time / 1000, low = this.low, high = this.high;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const c = this.power, wild = c * c;
    const half = (3 + c * 7) * (child ? 0.6 : 1);
    const bend = (d) => (Math.sin(d * 0.05 - t * 13) * 5 + Math.sin(d * 0.12 - t * 23) * 2) * wild * Math.min(1, d / 90);
    const at = (d, side) => [x + cos * d - sin * side, y + sin * d + cos * side];
    const put = (g, d, side, color, size, alpha) => this.dot(g, ...at(d, side), color, size, alpha);
    const from = child ? 4 : 24, step = child ? 5 : 4;
    for (let d = from; d < length; d += 16) this.dot(low, x + cos * d, ground + 14 + sin * d, TONES.gold, 8 + c * 3, 0.09); // luz no chão
    // A borda: chamas inclinadas para a frente, que correm pelo raio
    for (let d = from; d < length; d += step) {
      const open = Math.min(1, (d - from) / 30 + 0.35), mid = bend(d);
      for (const side of [-1, 1]) {
        const run = Math.sin(d * 0.21 - t * 15 + side) * 0.6 + Math.sin(d * 0.083 - t * 9 - side * 2) * 0.4;
        const rage = Math.sin(d * 0.37 - t * 27 + side * 3) * 0.5 * c;
        const tall = Math.max(0, run + rage + 0.15 + c * 0.35) * (4 + c * 6) * open;
        for (let h = 0; h < tall; h += 3) {
          const k = h / tall;
          put(high, d + h * 0.8, mid + side * (half * open + h), k < 0.3 ? TONES.gold : k < 0.7 ? TONES.fire : TONES.dark, k < 0.5 ? 2 : 1);
        }
      }
    }
    // O raio: faixas de cor de fogo correndo por dentro, e o miolo claro
    const bands = [TONES.fire, 0xff7a1e, TONES.gold, 0xffd24a, TONES.gold, 0xff7a1e];
    const room = Math.max(0, Math.min(1, (c - 0.12) / 0.2)); // o miolo claro se abre e vira a moldura da brasa
    for (const [layer, wide] of [[0, 1], [1, 0.84], ...(room < 1 ? [[2, 0.34]] : []), ...(room ? [[3, room * 0.74]] : [])]) for (let d = from; d < length; d += step) {
      const open = Math.min(1, (d - from) / 30 + 0.35), flow = Math.floor(d / 11 - t * 22);
      const color = layer === 0 ? TONES.fire : layer === 1 ? bands[((flow % 6) + 6) % 6] : layer === 3 ? DEEP : c > 0.45 ? TONES.white : TONES.pale;
      put(high, d, bend(d), color, Math.max(1, Math.round((half * (1 + Math.sin(d * 0.16 - t * 18) * 0.12 * c)) * open * wide * 2 / P)));
    }
    // Por dentro, as runas: uma faísca escreve, a runa acende e se desfaz. Mais carga, mais runas e maiores (Carlos)
    if (!child) drawRunes((d, side, tone, size) => put(high, d, bend(d) + side, RUNE[tone], size), { t, from: from + sunRoom(c), to: length - half, power: c, tall: half * 0.6, grain: P });
    // Onde ele bate, e onde atravessa
    const end = at(length, bend(length));
    for (const [grow, color] of [[1, TONES.fire], [0.66, TONES.gold], [0.34, TONES.white]]) high.fillStyle(color, 1).fillCircle(snap(end[0]), snap(end[1]), (half * 0.7 + (child ? 2.5 : 4) + Math.sin(t * 31)) * grow);
  }

  // O sol de onde os feixes saem: na mão dela, ou no peito quando há mais de um
  sun() {
    const { player, flames } = this.scene;
    const { rays, angle } = flames.beam, t = this.time / 1000;
    const alone = rays.filter(({ child }) => !child).length === 1;
    const [x, y] = [player.x + Math.cos(angle) * (alone ? 20 : 8), player.y - 8 + Math.sin(angle) * (alone ? 20 : 8)];
    const size = 5 + this.power * 3 + Math.sin(t * 20) * 0.6;
    for (let i = 0; i < 8; i++) { const way = i / 8 * Math.PI * 2 + t * 3; for (let r = size; r < size + 4; r += 3) this.dot(this.high, x + Math.cos(way) * r, y + Math.sin(way) * r, TONES.gold, 1); }
    for (const [grow, color] of [[1, TONES.fire], [0.72, TONES.gold], [0.42, TONES.white]]) this.high.fillStyle(color, 1).fillCircle(snap(x), snap(y), size * grow);
  }

  // O chão em brasa até onde ele alcança, e chamas altas na beirada e em volta dela
  // away: o anel está longe, em volta de um inimigo. Ela continua pegando fogo
  mantle({ x, y, radius, away }) {
    const { player } = this.scene;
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
    for (let i = 0; i < 6; i++) this.tongue(i % 2 ? this.high : g, player.x + Math.cos(i * 1.05 + t * 2) * 15, player.y + 12 + Math.sin(i * 1.05 + t * 2) * 7, 22 + Math.sin(t * 13 + i * 2) * 7, i + 3, t);
    if (away) for (let i = 0; i < 7; i++) { // um fio de brasas liga ela ao anel
      const part = (i / 7 + t * 0.9) % 1;
      this.dot(this.low, player.x + (x - player.x) * part, player.y + 8 + (y - player.y) * part + Math.sin(part * 9 - t * 6) * 4, i % 2 ? TONES.gold : TONES.fire, 1, 0.8);
    }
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
