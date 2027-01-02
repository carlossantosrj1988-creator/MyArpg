import { BEAM, MANTLE, getBeamFactor } from '../config/afflictions.js';
import { CHARACTER_SKILLS } from '../config/skills.js';
import { stopsShot } from './walls.js';

const shortest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const SOURCE = { beam: 'beam', mantle: 'mantle' };
const TOUCH = 200; // ms: o manto se renova a cada quadro; isto é só a folga

// As habilidades de um toque da Piromante: a Língua de Fogo e o Manto Ardente. Ficam ligadas enquanto ele luta.
export class FlameSkills {
  // onSelfBurn(quanto): o fogo que ela leva. onOff(id, motivo): apagou sozinha
  constructor({ player, enemySystem, attacks, walls, onSelfBurn, onOff }) {
    Object.assign(this, { player, enemySystem, attacks, walls, onSelfBurn, onOff });
    this.on = new Set();
    this.beam = null; // { angle, length, hits } enquanto sai fogo
    this.mantle = null; // { radius }
    this.angle = 0;
  }

  get ids() { return this.attacks.supports.toggles; }
  isOn(id) { return this.on.has(id); }

  toggle(id) {
    if (!this.ids.includes(id)) return false;
    if (this.on.delete(id)) return false;
    if (this.canLight(id)) { this.on.add(id); return true; }
    this.onOff?.(id, CHARACTER_SKILLS[id].toggle);
    return false;
  }

  canLight(id) {
    const { life, mana } = this.attacks.stats;
    const flame = this.attacks.getFlame(id);
    if (!flame) return false;
    if (flame.skill.toggle === 'mantle') return life.hp > life.maxHp * MANTLE.stop / 100;
    return (flame.gems.has('lifetap') ? life.hp - 1 : mana.hp) > flame.cost * 0.25;
  }

  quench(id) { if (this.on.delete(id)) this.onOff?.(id, CHARACTER_SKILLS[id].toggle); }

  update(delta) {
    this.cold = !this.beam; // acabou de acender: já aponta certo
    this.beam = this.mantle = null;
    for (const id of [...this.on]) {
      const flame = this.attacks.getFlame(id);
      if (!flame) { this.on.delete(id); continue; }
      if (flame.skill.toggle === 'beam') this.breathe(id, flame, delta); else this.blaze(id, flame, delta);
    }
  }

  enemies() { return this.enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && !enemy.asleep && !enemy.waiting); }

  // Só sai fogo, e só gasta, com alguém no alcance
  breathe(id, flame, delta) {
    const { player } = this;
    const target = this.enemySystem.findNearest(player.x, player.y, BEAM.range);
    if (!target) return;
    const { life, mana } = this.attacks.stats;
    const pool = flame.gems.has('lifetap') ? life : mana;
    const cost = flame.cost * delta / 1000;
    if (pool.hp <= cost + (pool === life ? 1 : 0)) { this.quench(id); return; }
    pool.set(pool.hp - cost);
    // Vira depressa, mas não de estalo
    const gap = shortest(Math.atan2(target.y - player.y, target.x - player.x) - this.angle);
    const turn = BEAM.turn * delta / 1000;
    this.angle = this.cold || Math.abs(gap) <= turn ? this.angle + gap : this.angle + Math.sign(gap) * turn;
    const length = this.reach(this.angle);
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    const hits = [];
    for (const enemy of this.enemies()) {
      const [dx, dy] = [enemy.x - player.x, enemy.y - player.y];
      const along = dx * cos + dy * sin;
      if (along < 0 || along > length + enemy.type.radius || Math.abs(dy * cos - dx * sin) > BEAM.width + enemy.type.radius || enemy.immune) continue;
      if (this.enemySystem.monsterMods?.isOutOfReach(enemy, player)) continue;
      hits.push(enemy);
      const state = enemy.tongue && this.time(enemy) ? enemy.tongue : enemy.tongue = { stage: 1, wait: 0 };
      state.wait += delta;
      while (state.wait >= flame.step) { state.wait -= flame.step; state.stage = Math.min(BEAM.stages, state.stage + 1); }
      this.enemySystem.afflictions.burn(enemy, SOURCE.beam, flame.dps * getBeamFactor(state.stage), BEAM.linger);
      if (state.stage === BEAM.stages) this.enemySystem.afflictions.expose(enemy, BEAM.exposure, BEAM.exposed);
      enemy.vision.hit();
    }
    if (hits.length) this.enemySystem.focusOn(hits.includes(target) ? target : hits[0]);
    this.beam = { angle: this.angle, length, hits };
  }
  // O raio de antes ainda queima nele? Se apagou, começa do primeiro estágio
  time(enemy) { return enemy.burns?.sources.has(SOURCE.beam); }

  // Até a primeira parede
  reach(angle) {
    const { x, y } = this.player;
    for (let far = 24; far < BEAM.range; far += 12) if (stopsShot(this.walls, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, radius: 3 })) return far;
    return BEAM.range;
  }

  blaze(id, flame, delta) {
    const { player } = this;
    const { life } = this.attacks.stats;
    if (life.hp <= life.maxHp * MANTLE.stop / 100) { this.quench(id); return; }
    this.onSelfBurn?.(flame.self * delta / 1000);
    this.mantle = { radius: flame.radius };
    for (const enemy of this.enemies()) {
      if (enemy.immune || Math.hypot(enemy.x - player.x, enemy.y - player.y) > flame.radius + enemy.type.radius) continue;
      if (this.enemySystem.monsterMods?.isOutOfReach(enemy, player)) continue;
      this.enemySystem.afflictions.burn(enemy, SOURCE.mantle, flame.dps, TOUCH);
      enemy.vision.hit();
    }
  }
}
