import { MOD_RULES } from '../config/monsterMods.js';
import { PLAYER } from '../config/constants.js';

export const ELEMENT = { fire: 0xff7a2c, cold: 0x7fe4ff, lightning: 0xffee6a, chaos: 0xb45aff, physical: 0xe8d8c0 };
const P = 4;
const TAU = Math.PI * 2;
const snap = (value) => Math.round(value / P) * P;
const DANGER = 0xff1f3a; // esta cor é só do perigo

// O que explode no chão. A marca fica por cima de todos os brilhos, para dar para desviar.
export class Hazards {
  constructor(system) {
    this.system = system;
    this.marks = []; this.orbs = [];
    this.view = system.scene.add.graphics().setDepth(12.5);
  }

  clear() { this.marks = []; this.orbs = []; this.view.clear(); }

  // wait: tempo de aviso em ms. amount: o dano inteiro. kind: o tipo dele
  mark({ x, y, radius, wait, kind, amount, onEnd }) { this.marks.push({ x, y, radius, kind, amount, onEnd, left: wait, total: wait }); }

  explode({ x, y, radius, kind, amount }) {
    const { art, victims } = this.system;
    art.explosion(x, y, radius, ELEMENT[kind]);
    for (const { body, life } of victims) {
      if (life.invulnerable > 0 || life.health.isDead || Math.hypot(body.x - x, body.y - y) > radius + PLAYER.radius) continue;
      const total = amount * this.system.getTaken(body);
      life.takeDamage(total, { delivery: 'area', parts: { [kind]: total } });
    }
  }

  update(delta) {
    for (const mark of [...this.marks]) {
      if ((mark.left -= delta) > 0) continue;
      this.marks.splice(this.marks.indexOf(mark), 1);
      mark.onEnd?.();
      this.explode(mark);
    }
    const rule = MOD_RULES.orbs;
    for (const orb of [...this.orbs]) {
      const prey = this.system.getPrey(orb);
      const far = Math.hypot(prey.x - orb.x, prey.y - orb.y) || 1;
      const step = Math.min(far, rule.speed * delta / 1000);
      orb.x += (prey.x - orb.x) / far * step; orb.y += (prey.y - orb.y) / far * step;
      if ((orb.life -= delta) > 0 && far > rule.touch) continue;
      this.orbs.splice(this.orbs.indexOf(orb), 1);
      this.explode({ x: orb.x, y: orb.y, radius: rule.radius, kind: 'fire', amount: orb.amount });
    }
    this.draw();
  }

  draw() {
    const g = this.view;
    const t = this.system.time / 1000;
    g.clear();
    const dot = (x, y, color, alpha, size = 1) => g.fillStyle(color, alpha).fillRect(snap(x), snap(y), P * size, P * size);
    for (const { x, y, radius, kind, left, total } of this.marks) {
      const done = 1 - left / total;
      g.fillStyle(DANGER, 0.14 + 0.16 * done).fillCircle(x, y, radius);
      g.fillStyle(ELEMENT[kind], 0.35).fillCircle(x, y, radius * done); // enche até estourar
      const count = Math.round(radius / 2);
      const blink = left < 450 && Math.floor(t * 16) % 2;
      for (let i = 0; i < count; i++) dot(x + Math.cos(i / count * TAU) * radius, y + Math.sin(i / count * TAU) * radius, blink ? 0xffffff : DANGER, 1, 1);
      for (let i = -2; i <= 2; i++) if (i !== 1) dot(x - 2, y + i * P, 0xffffff, 0.9); // a exclamação
    }
    for (const { x, y, life } of this.orbs) {
      const beat = Math.round(Math.sin(t * 14) + 1) * 2;
      g.fillStyle(DANGER, 0.9).fillRect(snap(x) - 8 - beat / 2, snap(y) - 8 - beat / 2, 16 + beat, 16 + beat);
      g.fillStyle(0xffc62a, 1).fillRect(snap(x) - 6, snap(y) - 6, 12, 12);
      g.fillStyle(0xffffff, 1).fillRect(snap(x) - 4, snap(y) - 4, 4, 4);
      for (let i = 0; i < 4; i++) dot(x + Math.cos(t * 7 + i * TAU / 4) * 15, y + Math.sin(t * 7 + i * TAU / 4) * 15, i % 2 ? 0xffffff : 0xff7a2c, life < 1000 ? 0.5 : 1);
    }
  }
}
