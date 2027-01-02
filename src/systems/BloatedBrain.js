import { AnimationHitboxSystem } from './AnimationHitboxSystem.js';
import { BLOATED } from '../config/bosses.js';

// A cabeça do chefe da praia: bate devagar e pesado, e avisa antes dos dois golpes de que só dá para sair da frente.
// Números e a origem deles: src/config/bosses.js.
export class BloatedBrain {
  constructor(enemy) {
    this.enemy = enemy;
    this.act = null; // { name, time, ... } o que ele está fazendo agora
    this.clock = { wave: 2500, leap: 5000 };
    this.roars = [...BLOATED.roar.at];
    this.turn = 0;
  }

  get system() { return this.enemy.scene.enemySystem; }

  start(name, angle, duration, more = {}) {
    const { enemy } = this;
    this.act = { name, angle, duration, time: 0, ...more };
    enemy.body.setVelocity(0, 0);
    enemy.facing = angle;
    enemy.attackHitbox = null; enemy.attackHitRegistered = false; enemy.onLand = null;
    enemy.pose(name, angle, duration); // leap não tem pose com o nome dele: usa duas das outras
  }
  stop() { const { enemy } = this; this.act = null; enemy.attackHitbox = null; enemy.strength = 1; enemy.onLand = null; enemy.hitExtra = null; enemy.lift(0); }

  update(target, delta, targetRadius, movement, others) {
    const { enemy } = this;
    for (const name of ['wave', 'leap']) this.clock[name] -= delta * (enemy.attackPace ?? 1);
    if (this.act) { this.act.time += delta; this[this.act.name](delta); return; }

    const dx = target.x - enemy.x, dy = target.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1, angle = Math.atan2(dy, dx);
    enemy.vision.look(distance, delta);
    if (this.roars.length && enemy.hp <= enemy.type.hp * this.roars[0]) { this.roars.shift(); this.start('roar', angle, BLOATED.roar.time); return; }
    if (!enemy.vision.awake) { // largou a briga: volta para o meio da arena
      if (enemy.goHome()) enemy.moveTo(enemy.home, enemy.type.speed, movement, others);
      else { enemy.body.setVelocity(0, 0); enemy.animationSystem?.idle(enemy.sprite, enemy.skin, enemy.facing); }
      return;
    }
    const { wave, leap } = BLOATED;
    if (this.clock.wave <= 0 && distance <= wave.from) { this.clock.wave = wave.every; this.startWave(angle); return; }
    if (this.clock.leap <= 0 && distance >= leap.from) { this.clock.leap = leap.every; this.startLeap(target, angle); return; }
    if (distance <= enemy.type.meleeStrikeRange + targetRadius) {
      const name = this.turn++ % 2 ? 'log' : 'slap';
      this.start(name, angle, 1000 / this.pace);
      enemy.strength = BLOATED[name].strength;
      if (name === 'log') enemy.onLand = (victim) => this.push(victim, angle, BLOATED.log.push);
      return;
    }
    enemy.moveTo(target, enemy.type.run, movement, others);
  }

  // Ataques por segundo de agora, com o que a pedra soma
  get pace() { const { baseAttackSpeed, increasedAttackSpeed = 0 } = this.enemy.type; return baseAttackSpeed * (1 + increasedAttackSpeed / 100); }

  slap() { this.strike(); }
  log() { this.strike(); }
  strike() {
    const { enemy, act } = this;
    const progress = Math.min(1, act.time / act.duration);
    enemy.attackHitbox = enemy.attackHitRegistered ? null : AnimationHitboxSystem.capsuleAtProgress(enemy.x, enemy.y, act.angle, progress, enemy.type.attackHitbox);
    if (progress >= 1) this.stop();
  }

  startWave(angle) {
    const { wave } = BLOATED;
    this.start('wave', angle, wave.wait + wave.rest);
    this.system.waves.add({ enemy: this.enemy, angle, ...wave, x: this.enemy.x + Math.cos(angle) * 30, y: this.enemy.y + Math.sin(angle) * 30 });
  }
  wave() { if (this.act.time >= this.act.duration) this.stop(); }

  // Marca onde vai cair, abaixa, salta e bate no chão. Quem saiu do círculo não leva
  startLeap(target, angle) {
    const { enemy } = this, { leap } = BLOATED;
    const far = Math.min(leap.reach, Math.hypot(target.x - enemy.x, target.y - enemy.y));
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    let free = 0; // a parede segura o salto
    while (free < far && !enemy.scene.enemyMovement.pathBlocked(enemy.x + cos * free, enemy.y + sin * free, cos * 20, sin * 20, enemy.type.radius * 0.8)) free += 20;
    free = Math.min(free, far);
    const from = { x: enemy.x, y: enemy.y }, to = { x: enemy.x + cos * free, y: enemy.y + sin * free };
    this.start('leap', angle, leap.warn + leap.rest, { from, to });
    enemy.pose('charge', angle, leap.crouch * 1.6);
    this.system.waves.addCircle({ enemy, ...to, radius: leap.radius, wait: leap.warn, strength: leap.strength });
  }
  leap() {
    const { enemy, act } = this, { leap } = BLOATED;
    if (act.time >= act.duration) { this.stop(); return; }
    if (act.landed || act.time < leap.crouch) return;
    const air = leap.warn - leap.crouch, part = Math.min(1, (act.time - leap.crouch) / air);
    if (!act.jumped) { act.jumped = true; enemy.pose('wave', act.angle, air / 0.6); } // a tora desce em 60% do desenho, na hora em que ele cai
    enemy.body.reset(act.from.x + (act.to.x - act.from.x) * part, act.from.y + (act.to.y - act.from.y) * part);
    enemy.lift(Math.sin(part * Math.PI) * leap.height);
    if (part < 1) return;
    act.landed = true;
    enemy.lift(0);
    enemy.scene.combatEffects.fx.slam(act.to.x, act.to.y, leap.radius);
  }

  roar() {
    const { enemy, act } = this;
    if (!act.called && act.time >= BLOATED.roar.time * 0.5) { act.called = true; this.system.raiseUndead(enemy, BLOATED.roar); }
    if (act.time >= act.duration) this.stop();
  }

  push(body, angle, distance) {
    body.scene?.tweens.add({ targets: body, x: body.x + Math.cos(angle) * distance, y: body.y + Math.sin(angle) * distance, duration: 160, ease: 'Quad.easeOut' });
  }
}
