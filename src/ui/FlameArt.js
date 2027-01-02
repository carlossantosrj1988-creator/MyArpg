import { BEAM } from '../config/afflictions.js';

const P = 2; // um ponto do desenho, como nos personagens
const snap = (value) => Math.round(value / P) * P;
const TONES = { white: 0xffffff, pale: 0xfff0a0, gold: 0xffb02a, fire: 0xff5a1a, dark: 0x9a1e10, smoke: 0x33201e };
const BURN = 380; // ms de cada labareda no corpo de quem queima
const MOST = 40; // corpos com labareda ao mesmo tempo

// O fogo da Piromante: a Língua, o Manto, as labaredas de quem está queimando e as pegadas de brasa. Só desenho.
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
    if (flames.beam) this.beam(flames.beam);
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

  // Um jato que nasce fino na mão, engrossa e se contorce. Quatro camadas, da mais escura para a mais quente
  beam({ angle, length, hits }) {
    const { x, y } = this.scene.player;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const t = this.time / 1000;
    const hot = Math.max(0, ...hits.map(({ tongue }) => (tongue.stage - 1) / (BEAM.stages - 1))); // quanto mais estágio, mais branco
    for (let d = 26; d < length; d += 14) this.dot(this.low, x + cos * d + Math.sin(d + t * 9) * 4, y + 14 + sin * d, TONES.gold, 9, 0.1);
    for (const [color, wide, until] of [[TONES.dark, 1.25, 1], [TONES.fire, 1, 0.985], [TONES.gold, 0.64, 0.95], [hot > 0.5 ? TONES.white : TONES.pale, 0.3 + hot * 0.12, 0.88]]) {
      for (let d = 22; d < length * until; d += 4) {
        const part = d / BEAM.range;
        const thick = (5 + Math.min(1, part * 2.2) * 9 + Math.sin(d * 0.11 - t * 26) * 2.4) * wide * (1 + hot * 0.25);
        const sway = Math.sin(d * 0.045 - t * 15) * 7 * part + Math.sin(d * 0.13 - t * 31) * 2.5 * part;
        this.dot(this.high, x + cos * d - sin * sway, y - 8 + sin * d + cos * sway, color, Math.max(1, Math.round(thick * 2 / P / 1.6)));
      }
    }
    for (let i = 0; i < 9; i++) { // línguas que escapam para cima
      const d = ((i * 47 + t * 420) % length), rise = (i * 13 + t * 90) % 22;
      if (d > 26) this.dot(this.high, x + cos * d, y - 14 - rise + sin * d, rise < 10 ? TONES.gold : TONES.fire, rise < 12 ? 2 : 1);
    }
    for (const enemy of hits) if (Math.random() < 0.35) this.spark(enemy.x, enemy.y - 14, 90);
    if (Math.random() < 0.5) this.spark(x + cos * length, y - 8 + sin * length, 70);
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
