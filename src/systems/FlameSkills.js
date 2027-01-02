import { BEAM, MANTLE, getBeamFactor, getBeamTargets, getBeamRange } from '../config/afflictions.js';
import { CHARACTER_SKILLS } from '../config/skills.js';
import { stopsShot } from './walls.js';

const shortest = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const SOURCE = { beam: 'beam', mantle: 'mantle' };
const TOUCH = 200; // ms: o manto se renova a cada quadro; isto é só a folga

// As habilidades de um toque da Piromante: o Feixe Solar e o Manto Ardente. Ficam ligadas enquanto ele luta.
export class FlameSkills {
  // onSelfBurn(quanto): o fogo que ela leva. onOff(id, motivo): apagou sozinha
  constructor({ player, enemySystem, attacks, walls, onSelfBurn, onOff }) {
    Object.assign(this, { player, enemySystem, attacks, walls, onSelfBurn, onOff });
    this.on = new Set();
    this.beam = null; // { angle, length, hits, charges } enquanto sai fogo
    this.charges = 0; // do feixe: ele cresce enquanto queima alguém
    this.wait = 0;
    this.pause = 0; // ms até o feixe poder voltar
    this.held = false; // rolando, correndo ou recém-teletransportada: o feixe espera
    this.mantle = null; // { radius }
    this.angle = 0;
  }

  get ids() { return this.attacks.supports.toggles; }
  isOn(id) { return this.on.has(id); }

  toggle(id) {
    if (!this.ids.includes(id)) return false;
    if (this.on.delete(id)) { this.cool(id); return false; }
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

  // Apagou: o feixe recomeça sem carga
  cool(id) { if (CHARACTER_SKILLS[id].toggle === 'beam') this.charges = this.wait = 0; }
  quench(id) { if (!this.on.delete(id)) return; this.cool(id); this.onOff?.(id, CHARACTER_SKILLS[id].toggle); }

  // Movimento corta o feixe: ele volta sozinho, sem carga nenhuma (Carlos)
  interrupt(time = 0) { this.charges = this.wait = 0; this.pause = Math.max(this.pause, time); }

  // moving: está rolando ou correndo agora
  update(delta, moving = false) {
    this.pause = Math.max(0, this.pause - delta);
    this.held = moving || this.pause > 0;
    if (this.held) this.interrupt();
    this.cold = !this.beam; // acabou de acender: já aponta certo
    this.beam = this.mantle = null;
    for (const id of [...this.on]) {
      const flame = this.attacks.getFlame(id);
      if (!flame) { this.on.delete(id); continue; }
      if (flame.skill.toggle === 'beam') { if (!this.held) this.breathe(id, flame, delta); } else this.blaze(id, flame, delta);
    }
  }

  enemies() { return this.enemySystem.group.getChildren().filter((enemy) => enemy.active && !enemy.ghost && !enemy.asleep && !enemy.waiting); }

  // Só sai fogo, e só gasta, com alguém no alcance
  breathe(id, flame, delta) {
    const { player } = this;
    const range = getBeamRange(this.charges);
    const target = this.enemySystem.findNearest(player.x, player.y, range);
    if (!target) return this.fade(flame, delta);
    const { life, mana } = this.attacks.stats;
    const pool = flame.gems.has('lifetap') ? life : mana;
    const cost = flame.cost * delta / 1000;
    if (pool.hp <= cost + (pool === life ? 1 : 0)) { this.quench(id); return; }
    pool.set(pool.hp - cost);
    // Vira depressa, mas não de estalo
    const gap = shortest(Math.atan2(target.y - player.y, target.x - player.x) - this.angle);
    const turn = BEAM.turn * delta / 1000;
    this.angle = this.cold || Math.abs(gap) <= turn ? this.angle + gap : this.angle + Math.sign(gap) * turn;
    const wall = this.reach(this.angle, range);
    const line = this.findInLine(wall);
    // Para no último que consegue pegar: só atravessa quem as cargas deixam
    const most = getBeamTargets(this.charges);
    const hits = line.slice(0, most);
    const length = hits.length === most ? Math.min(wall, hits.at(-1).along) : wall;
    for (const { enemy } of hits) {
      this.enemySystem.afflictions.burn(enemy, SOURCE.beam, flame.dps * getBeamFactor(this.charges), BEAM.linger);
      if (this.charges >= BEAM.charges) this.enemySystem.afflictions.expose(enemy, BEAM.exposure, BEAM.exposed);
      enemy.vision.hit();
    }
    if (hits.length) {
      this.enemySystem.focusOn(hits.find(({ enemy }) => enemy === target)?.enemy ?? hits[0].enemy);
      this.wait = Math.max(0, this.wait) + delta;
      while (this.wait >= flame.step) { this.wait -= flame.step; this.charges = Math.min(BEAM.charges, this.charges + 1); }
    }
    this.beam = { angle: this.angle, length, hits: hits.map(({ enemy }) => enemy), charges: this.charges };
  }

  // Ligado, mas sem ninguém para queimar: perde uma carga no mesmo tempo que leva para ganhar
  fade(flame, delta) {
    this.wait = Math.min(0, this.wait) - delta;
    while (this.wait <= -flame.step) { this.wait += flame.step; this.charges = Math.max(0, this.charges - 1); }
  }

  // Quem está na linha, do mais perto para o mais longe
  findInLine(length) {
    const { x, y } = this.player;
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    return this.enemies().map((enemy) => {
      const [dx, dy] = [enemy.x - x, enemy.y - y];
      return { enemy, along: dx * cos + dy * sin, side: Math.abs(dy * cos - dx * sin) };
    }).filter(({ enemy, along, side }) => along >= 0 && along <= length + enemy.type.radius && side <= BEAM.width + enemy.type.radius && !enemy.immune &&
      !this.enemySystem.monsterMods?.isOutOfReach(enemy, this.player)).sort((a, b) => a.along - b.along);
  }

  // Até a primeira parede
  reach(angle, range) {
    const { x, y } = this.player;
    for (let far = 24; far < range; far += 12) if (stopsShot(this.walls, { x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, radius: 3 })) return far;
    return range;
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
