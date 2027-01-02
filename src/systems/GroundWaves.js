import { PLAYER } from '../config/constants.js';

const P = 4;
const DANGER = 0xff1f3a; // esta cor é só do perigo
const snap = (value) => Math.round(value / P) * P;
const BITS = [0xe0c48c, 0x8a7a5c, 0xffffff];

// A onda no chão do chefe: o caminho acende em vermelho, e depois ela corre por ele. Pega uma vez cada um.
export class GroundWaves {
  constructor(scene) { this.scene = scene; this.list = []; this.view = scene.add.graphics().setDepth(12.5); }

  add(wave) { this.list.push({ ...wave, time: 0, hit: new Set() }); }
  // Um círculo que avisa e estoura de uma vez
  addCircle(circle) { this.list.push({ ...circle, time: 0 }); }
  clear() { this.list = []; this.view.clear(); }

  update(delta) {
    this.view.clear();
    for (const wave of [...this.list]) {
      wave.time += delta;
      if (wave.radius) { this.circle(wave); continue; }
      const ran = (wave.time - wave.wait) / wave.travel;
      if (ran >= 1 || !wave.enemy.active) { this.list.splice(this.list.indexOf(wave), 1); continue; }
      const [cos, sin] = [Math.cos(wave.angle), Math.sin(wave.angle)];
      const at = (along, side) => ({ x: wave.x + cos * along - sin * side, y: wave.y + sin * along + cos * side });
      if (ran < 0) { this.warn(wave, at, wave.time / wave.wait); continue; }
      const front = ran * wave.length;
      for (let i = 0; i < 7; i++) for (let back = 0; back < 3; back++) { // a areia levanta
        const { x, y } = at(front - back * 14, (i - 3) * wave.halfWidth / 3);
        const high = (Math.sin(i * 2.3 + wave.time * 0.03) + 1.4) * 9 * (1 - back * 0.3);
        this.view.fillStyle(BITS[(i + back) % 3], 1).fillRect(snap(x), snap(y - high), P * 2, snap(high) + P);
      }
      for (const { body, life } of this.scene.monsterMods.victims) {
        if (wave.hit.has(body) || life.invulnerable > 0 || life.health.isDead) continue;
        const [dx, dy] = [body.x - wave.x, body.y - wave.y];
        const along = dx * cos + dy * sin, side = Math.abs(dy * cos - dx * sin);
        if (side > wave.halfWidth + PLAYER.radius * 0.7 || along < front - 50 || along > front + PLAYER.radius) continue;
        wave.hit.add(body);
        life.takeHit(wave.enemy, { delivery: 'area', unblockable: true, strength: wave.strength });
      }
    }
  }

  // Enche do meio para a beirada: cheio, bateu
  circle(wave) {
    const { x, y, radius, wait, time, enemy } = wave, g = this.view;
    if (time >= wait || !enemy.active) {
      this.list.splice(this.list.indexOf(wave), 1);
      if (enemy.active) for (const { body, life } of this.scene.monsterMods.victims) {
        if (life.invulnerable > 0 || life.health.isDead || Math.hypot(body.x - x, body.y - y) > radius + PLAYER.radius * 0.5) continue;
        life.takeHit(enemy, { delivery: 'area', unblockable: true, strength: wave.strength });
      }
      return;
    }
    const done = time / wait, blink = done > 0.65 && Math.floor(time / 50) % 2;
    g.fillStyle(DANGER, 0.24).fillCircle(x, y, radius).fillStyle(DANGER, 0.4).fillCircle(x, y, radius * done);
    for (let i = 0; i < 48; i++) { const way = i / 48 * Math.PI * 2; g.fillStyle(blink ? 0xffffff : DANGER, 1).fillRect(snap(x + Math.cos(way) * radius), snap(y + Math.sin(way) * radius), P, P); }
  }

  // O aviso enche do chefe até o fim
  warn(wave, at, done) {
    const g = this.view;
    const strip = (length, color, alpha) => g.fillStyle(color, alpha).fillPoints([at(0, -wave.halfWidth), at(length, -wave.halfWidth), at(length, wave.halfWidth), at(0, wave.halfWidth)], true);
    strip(wave.length, DANGER, 0.22);
    strip(wave.length * done, DANGER, 0.34);
    const blink = done > 0.7 && Math.floor(wave.time / 60) % 2;
    for (let along = 0; along <= wave.length; along += P * 3) for (const side of [-1, 1]) { const { x, y } = at(along, side * wave.halfWidth); g.fillStyle(blink ? 0xffffff : DANGER, 1).fillRect(snap(x), snap(y), P, P); }
  }
}
